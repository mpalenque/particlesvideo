import { MidiInput as PortInput, normalizeMidiMessage } from '../../vendor/parte2/system/midi.js';

const nameKey = value => String(value ?? '').trim().toLowerCase();
const now = () => globalThis.performance?.now?.() ?? Date.now();
const nativeId = input => `native:${input.id}`;
const ALL_INPUTS_MIGRATION_KEY = 'vis.midiInputs.all.v1';

// One physical input owner for all three engines: explicit open(), persistent
// names, device gate release, and recovery after driver failures or hotplug.
export class MidiInput extends PortInput {
  constructor({ onMessage, onInputsChange, onStatus, onReconnectNative, window = globalThis.window,
    document = globalThis.document, retryMs = 3000, nativeTimeoutMs = 4500,
    activateAllInputs = false, ...options } = {}) {
    super({ ...options, onMessage, storageKey: 'vis.midiInputs', preferredName: null });
    Object.assign(this, { window, document, retryMs, nativeTimeoutMs, onStatus, onReconnectNative });
    this.nativeStatus = { active: false, inputs: [] };
    this._nativeDevices = new Map(); this._nativeNames = new Set(); this._nativeSeq = 0;
    this._lastInputs = ''; this._lastStatus = ''; this._statusAt = 0; this._reportedReceived = 0;
    this.onDevices = list => {
      const signature = JSON.stringify(list);
      if (signature !== this._lastInputs) { this._lastInputs = signature; onInputsChange?.(list); }
    };
    this.onEvent = (type, data) => {
      if (type === 'error') {
        if (['NotAllowedError', 'SecurityError'].includes(data.error?.name)) this.permissionDenied = true;
        console.warn('[vis] MIDI:', data.message);
      }
      if (type === 'status') {
        const signature = JSON.stringify([data.state, data.selectedNames, data.error, data.native, data.relayError]);
        const time = Date.now();
        if (signature !== this._lastStatus || (data.received !== this._reportedReceived && time - this._statusAt >= 250)) {
          this._lastStatus = signature; this._statusAt = time; this._reportedReceived = data.received;
          onStatus?.(data);
        }
      }
    };
    try {
      const saved = JSON.parse(this.storage?.getItem(this.storageKey) ?? 'null');
      this.legacyIds = Array.isArray(saved) && saved.length > 0;
    } catch { this.legacyIds = false; }
    if (activateAllInputs) {
      try {
        if (this.storage?.getItem(ALL_INPUTS_MIGRATION_KEY) !== '1') {
          this.legacyIds = false;
          this.explicitSelection = false;
          this.preferredName = null;
          this.enabledIds.clear();
          this.enabledNames.clear();
          this.saveSelection();
          this.storage?.setItem(ALL_INPUTS_MIGRATION_KEY, '1');
        }
      } catch { /* Sin storage, el arranque automático ya escucha todas las entradas. */ }
    }
    this._wake = () => { if (!this.document?.hidden) void this.recover(); };
    this._gesture = () => { if (!this.access && !this.permissionDenied) void this.init(); };
  }

  async init() {
    this._startRecovery();
    try { await super.init(); this.permissionDenied = false; return !!this.access && !this.disposed; }
    catch { return false; } // A permission prompt or MIDI failure cannot stop output.
  }
  _startRecovery() {
    if (this.recoveryTimer) return;
    this.recoveryTimer = setInterval(() => { void this.recover(); }, this.retryMs);
    this.recoveryTimer.unref?.();
    this.window?.addEventListener('focus', this._wake);
    this.window?.addEventListener('pageshow', this._wake);
    this.document?.addEventListener('visibilitychange', this._wake);
    this.window?.addEventListener('pointerdown', this._gesture);
    this.window?.addEventListener('keydown', this._gesture);
  }
  async recover() {
    if (this.disposed || this._reopening) return false;
    this._expireNative();
    if (this.access) { this.refresh({ retryFailed: true }); return true; }
    if (!this.permissionDenied) return this.init();
    return false;
  }
  setNativeStatus(status) {
    if (this.disposed || !status || !Array.isArray(status.inputs)) return;
    const sessionChanged = status.sessionId !== this.nativeStatus.sessionId;
    if (sessionChanged) this._nativeSeq = 0;
    this.nativeStatus = { ...status, inputs: status.inputs.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string') };
    this._nativeStatusAt = now();
    if (!this.access?.inputs?.size) this._migrateLegacy(this.nativeStatus.inputs.map(p => ({ ...p, id: nativeId(p) })));
    if (status.reset || sessionChanged) this._releaseNative();
    else for (const id of status.resetDeviceIds ?? []) this._releaseNative(id);
    this._syncNativeOwnership();
    this.onDevices(this.listInputs());
    this.publishStatus();
  }
  _expireNative() {
    if (this.nativeStatus.active && now() - this._nativeStatusAt > this.nativeTimeoutMs) {
      this.setNativeStatus({ active: false, inputs: [], reset: true, error: 'El relay MIDI dejó de responder.' });
    }
  }
  _nativeSelected(port) {
    return !this.explicitSelection || this.enabledIds.has(nativeId(port))
      || [...this.enabledNames].some(name => nameKey(name) === nameKey(port.name));
  }
  _healthyNative() {
    return this.nativeStatus?.active ? this.nativeStatus.inputs.filter(p => p.listening === true && this._nativeSelected(p)) : [];
  }
  _releaseNative(id) {
    for (const [key, device] of this._nativeDevices) {
      if (id != null && key !== id) continue;
      this.onMessage({ kind: 'device', action: 'disconnected', deviceId: device.deviceId, timestamp: now() });
      if (this.clock.deviceId === device.deviceId) this.clock.reset();
      this._nativeDevices.delete(key);
    }
  }
  _syncNativeOwnership() {
    const healthy = this._healthyNative(), names = new Set(healthy.map(p => nameKey(p.name)));
    for (const id of this._nativeDevices.keys()) if (!healthy.some(p => p.id === id)) this._releaseNative(id);
    for (const port of this.access?.inputs?.values?.() ?? []) {
      if (names.has(nameKey(port.name)) && !this._nativeNames.has(nameKey(port.name))) {
        this.onMessage({ kind: 'device', action: 'disconnected', deviceId: port.id, timestamp: now() });
        if (this.clock.deviceId === port.id) this.clock.reset();
      }
    }
    this._nativeNames = names;
  }
  _receiveMessage(message) {
    this._expireNative();
    if (this._nativeNames.has(nameKey(message.deviceName))) return false;
    return super._receiveMessage({ ...message, source: 'web' });
  }
  receiveNative(message) {
    this._expireNative();
    if (this.disposed || !this.nativeStatus.active || message.sessionId !== this.nativeStatus.sessionId
      || !Number.isSafeInteger(message.seq) || message.seq <= this._nativeSeq) return false;
    this._nativeSeq = message.seq;
    const port = this._healthyNative().find(p => p.id === message.deviceId);
    if (!port) return false;
    const deviceId = `native:${message.sessionId}:${port.id}`;
    this._nativeDevices.set(port.id, { deviceId });
    return super._receiveMessage({ ...message, deviceId, deviceName: port.name, source: 'native' });
  }
  reconnect() {
    if (this.reconnecting) return this.reconnecting;
    this.onReconnectNative?.();
    if (!this.access) return this.init();
    // A driver may report "open" while its handle no longer delivers messages.
    // An explicit reconnect must close that handle before opening a new one.
    this._reopening = true; this.publishStatus();
    const bindings = [...this.boundInputs.values()];
    for (const { port } of bindings) this._unbind(port.id, { closePort: false });
    this.reconnecting = Promise.allSettled(bindings.map(async ({ port, openTask }) => {
      await openTask;
      await port.close?.();
    })).then(() => {
      this._reopening = false;
      if (!this.disposed) this.refresh({ retryFailed: true });
    }).finally(() => { this._reopening = false; this.reconnecting = null; });
    return this.reconnecting;
  }
  refresh(options) {
    if (this._reopening) return this.listInputs();
    this._migrateLegacy([...(this.access?.inputs?.values() ?? [])]);
    const list = super.refresh(options);
    if (this.explicitSelection) {
      let changed = false;
      for (const port of list) if (port.enabled && port.name && !this.enabledNames.has(port.name)) {
        this.enabledNames.add(port.name); changed = true;
      }
      if (changed) this.saveSelection();
    }
    this._syncNativeOwnership();
    return list;
  }
  _migrateLegacy(ports) {
    // Migrate the old ID-only selection. If those IDs expired, the documented
    // Ableton show port is the only automatic recovery candidate.
    if (this.legacyIds && ports.length) {
      const selected = ports.filter(port => this.enabledIds.has(port.id));
      // Windows currently exposes the incoming side as RTX3090, while Live's
      // outgoing routing is named RTX3090 (Port 2). Both exact names are known.
      const showPort = ['rtx3090 (port 2)', 'rtx3090'].map(name => ports.find(port => port.state !== 'disconnected'
        && String(port.name).trim().toLowerCase() === name)).find(Boolean);
      const known = selected.length ? selected : showPort ? [showPort] : [];
      if (known.length) {
        for (const port of known) this.enabledNames.add(port.name);
        this.legacyIds = false; this.saveSelection();
      }
    }
  }
  listInputs() {
    const web = super.listInputs();
    const native = this.nativeStatus?.inputs ?? [];
    const used = new Set();
    const merged = web.map(port => {
      const peer = native.find(p => nameKey(p.name) === nameKey(port.name));
      if (!peer) return { ...port, source: 'web' };
      used.add(peer.id);
      const listening = this.nativeStatus.active && peer.listening === true && this._nativeSelected(peer);
      return { ...port, listening: listening || port.listening, source: listening ? 'native' : 'web',
        error: listening ? null : port.error, connection: listening ? 'open' : port.connection };
    });
    for (const port of native) if (!used.has(port.id)) {
      const listening = this.nativeStatus.active && port.listening === true && this._nativeSelected(port);
      merged.push({ ...port, id: nativeId(port), enabled: this._nativeSelected(port),
        listening, source: 'native', state: 'connected', connection: listening ? 'open' : 'closed' });
    }
    return merged;
  }
  list() { return this.listInputs(); }
  _refresh() { return this.refresh(); }
  status() {
    const status = super.status();
    const healthy = this._healthyNative();
    status.native = healthy.length > 0;
    status.relayError = this.nativeStatus?.error ?? null;
    if (healthy.length) {
      status.state = 'listening';
      status.selectedNames = [...new Set([...status.selectedNames, ...healthy.map(input => input.name)])];
      status.error = null;
    }
    if (this._reopening && !healthy.length) status.state = 'connecting';
    if (this.explicitSelection && !this.enabledIds.size && !this.enabledNames.size) {
      status.state = 'disabled'; status.error = null;
    }
    if (this.access && !this.listInputs().length && status.state === 'disabled' && !this.explicitSelection) status.state = 'missing';
    return status;
  }
  setEnabled(ids) { this.legacyIds = false; return super.setEnabled(ids); }
  _parse(event, input = event.target) {
    const message = normalizeMidiMessage(event.data, { deviceId: input?.id ?? 'api', deviceName: input?.name,
      timestamp: event.receivedTime ?? event.timeStamp ?? performance.now() });
    if (message) this.onMessage(message);
  }
  dispose() {
    clearInterval(this.recoveryTimer); this.recoveryTimer = null;
    this.window?.removeEventListener('focus', this._wake);
    this.window?.removeEventListener('pageshow', this._wake);
    this.document?.removeEventListener('visibilitychange', this._wake);
    this.window?.removeEventListener('pointerdown', this._gesture);
    this.window?.removeEventListener('keydown', this._gesture);
    this._releaseNative(); this.nativeStatus = { active: false, inputs: [] }; this._nativeNames.clear();
    super.dispose();
  }
}
