import { normalizeMidiMessage } from '../../vendor/parte2/system/midi.js';

// One socket and retry loop; heartbeat silence is independent of musical silence.
export class OscClient {
  constructor({ onMessage, onStatus, onMidi, onMidiStatus, url = 'ws://localhost:8081',
    WebSocket = globalThis.WebSocket, storage = globalThis.localStorage,
    retryMs = 2000, heartbeatMs = 1000, timeoutMs = 4500, now = () => performance.now() } = {}) {
    Object.assign(this, { url, onMessage, onStatus, onMidi, onMidiStatus, WebSocket, storage,
      retryMs, heartbeatMs, timeoutMs, now });
    this.ws = null; this.connected = false; this.disposed = false;
    this.udpPort = Number(storage?.getItem('vis.oscPort')) || 9000;
    this.udpPorts = [];
    this._retry = null; this._watchdog = null;
  }
  connect() {
    if (this.disposed || this.ws && this.ws.readyState < 2) return;
    clearTimeout(this._retry); this._retry = null;
    let socket;
    try { socket = new this.WebSocket(this.url); }
    catch { this._offline(); this._scheduleRetry(); return; }
    this.ws = socket; this._lastResponse = this.now();
    socket.onopen = () => {
      if (this.ws !== socket || this.disposed) return;
      this.connected = true; this._lastResponse = this.now();
      this._send({ t: 'rebind', port: this.udpPort });
      this._send({ t: 'ping' });
      if (this._reconnectMidiPending) this.reconnectMidi();
      this._status();
    };
    socket.onclose = () => this._drop(socket);
    socket.onerror = () => this._drop(socket);
    socket.onmessage = e => {
      if (this.ws !== socket || this.disposed) return;
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (!m || typeof m !== 'object') return;
      this._lastResponse = this.now();
      if (m.t === 'osc') this.onMessage?.({ kind: 'osc', address: m.address, args: m.args ?? [], udpPort: m.udpPort });
      else if (m.t === 'midi') {
        // Preserve clock intervals, translated into browser performance time.
        if (!Number.isFinite(m.timestamp)) return;
        if (this._clockSession !== m.sessionId) {
          this._clockSession = m.sessionId; this._clockOffset = this.now() - m.timestamp;
        }
        const midi = normalizeMidiMessage(m.data, { deviceId: m.deviceId, deviceName: m.deviceName,
          timestamp: m.timestamp + this._clockOffset, sourceTimestamp: m.timestamp, sessionId: m.sessionId, seq: m.seq });
        if (midi) this.onMidi?.(midi);
      } else if (m.t === 'midiStatus') this.onMidiStatus?.(m);
      else if (m.t === 'status' && Number.isInteger(m.udpPort)) {
        this.udpPort = m.udpPort;
        this.udpPorts = (Array.isArray(m.udpPorts) ? m.udpPorts : [m.udpPort])
          .filter(port => Number.isInteger(port) && port > 0 && port <= 65535);
        this._status();
      }
      else if (m.t === 'error') console.error('[vis] osc-bridge:', m.message);
    };
    clearInterval(this._watchdog);
    this._watchdog = setInterval(() => {
      if (this.ws !== socket) return;
      if (this.now() - this._lastResponse > this.timeoutMs) this._drop(socket);
      else this._send({ t: 'ping' });
    }, this.heartbeatMs);
    this._watchdog.unref?.();
  }
  _offline() {
    this.connected = false; this.udpPorts = []; this._clockSession = null;
    this.onMidiStatus?.({ active: false, inputs: [], reset: true });
    this._status();
  }
  _drop(socket) {
    if (this.ws !== socket) return;
    this.ws = null; clearInterval(this._watchdog); this._watchdog = null;
    socket.onopen = socket.onclose = socket.onerror = socket.onmessage = null;
    try { socket.close(); } catch { /* An opening socket may already be closed. */ }
    this._offline(); this._scheduleRetry();
  }
  reconnectMidi() {
    this._reconnectMidiPending = !this._send({ t: 'reconnectMidi' });
    if (this._reconnectMidiPending) this.connect();
  }
  setPort(port) {
    port = Number(port);
    if (!Number.isInteger(port) || port < 1 || port > 65535) return;
    this.udpPort = port;
    this.storage?.setItem('vis.oscPort', String(port));
    this._send({ t: 'rebind', port });
  }
  _send(obj) {
    if (this.ws?.readyState !== 1) return false;
    try { this.ws.send(JSON.stringify(obj)); return true; }
    catch { this._drop(this.ws); return false; }
  }
  _status() { this.onStatus?.({ connected: this.connected, udpPort: this.udpPort, udpPorts: this.udpPorts }); }
  _scheduleRetry() {
    if (this._retry || this.disposed) return;
    this._retry = setTimeout(() => { this._retry = null; this.connect(); }, this.retryMs);
    this._retry.unref?.();
  }
  dispose() {
    this.disposed = true;
    clearTimeout(this._retry); this._retry = null;
    if (this.ws) this._drop(this.ws);
    else this._offline();
  }
}
