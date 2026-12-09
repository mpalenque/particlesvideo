import { EventEmitter } from 'node:events';
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const helperPath = fileURLToPath(new URL('./windows-midi-bridge.py', import.meta.url));
const validText = value => typeof value === 'string' && value.length > 0 && value.length <= 512;

/** One supervised helper, one ordered pipe. Silence in the music is never a failure. */
export class NativeMidiRelay extends EventEmitter {
  constructor({ enabled = process.platform === 'win32' && process.env.MIDI_BRIDGE !== '0',
    command = process.env.PYTHON || 'python', args = ['-u', helperPath],
    cwd = resolve(dirname(helperPath), '..'), spawnProcess = spawn,
    restartMs = 2000, heartbeatTimeoutMs = 5000, maxLineBytes = 64 * 1024,
    now = () => performance.now(), log = message => console.error(`[midi-bridge] ${message}`),
  } = {}) {
    super();
    Object.assign(this, { enabled, command, args, cwd, spawnProcess, restartMs, heartbeatTimeoutMs, maxLineBytes, now, log });
    this.status = { t: 'midiStatus', active: false, inputs: [], sessionId: null, received: 0 };
    this.context = null;
    this.stopping = false;
    this.restartTimer = null;
    this.watchdog = null;
  }

  getStatus() { return structuredClone(this.status); }

  start() {
    if (!this.enabled || this.context || this.watchdog || this.stopping) return;
    this.watchdog = setInterval(() => {
      const context = this.context;
      if (context && this.now() - context.heartbeatAt > this.heartbeatTimeoutMs) {
        this.fail(context, 'heartbeat-timeout');
      }
    }, Math.max(10, Math.min(250, this.heartbeatTimeoutMs / 4)));
    this.launch();
  }

  publish(message) {
    if (message.t === 'midiStatus') this.status = message;
    this.emit('message', message);
  }

  inactive(reason) {
    this.publish({ ...this.status, active: false, reset: true, error: reason,
      inputs: this.status.inputs.map(input => ({ ...input, listening: false })) });
  }

  launch() {
    this.restartTimer = null;
    if (this.stopping || this.context) return;
    const context = { child: null, buffer: '', sessionId: null, seq: 0, heartbeatAt: this.now() };
    this.context = context;
    this.inactive('starting');
    try {
      const child = this.spawnProcess(this.command, this.args, {
        cwd: this.cwd, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true,
      });
      context.child = child;
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', chunk => this.read(context, chunk));
      child.stdout.on('error', error => this.fail(context, `stdout: ${error.message}`));
      child.stdin.on('error', error => this.fail(context, `stdin: ${error.message}`));
      child.stderr.setEncoding('utf8');
      child.stderr.on('data', chunk => this.log(chunk.trimEnd()));
      child.stderr.on('error', () => {});
      // A failed executable emits error + close, and does not necessarily emit exit.
      child.once('error', error => this.fail(context, `spawn: ${error.message}`));
      child.once('exit', (code, signal) => this.fail(context, `exit: ${code ?? signal}`));
      child.once('close', (code, signal) => this.fail(context, `close: ${code ?? signal}`));
      child.stdout.once('end', () => this.fail(context, 'stdout-closed'));
    } catch (error) {
      this.fail(context, `spawn: ${error.message}`);
    }
  }

  fail(context, reason) {
    if (this.context !== context) return;
    this.context = null; // Discard all buffered events and callbacks from this generation.
    context.buffer = '';
    this.inactive(reason);
    context.child?.stdin?.destroy();
    try { context.child?.kill('SIGKILL'); } catch { /* Already gone. */ }
    if (this.stopping) return;
    this.log(`${reason}; reintentando en ${this.restartMs} ms`);
    if (!this.restartTimer) this.restartTimer = setTimeout(() => this.launch(), this.restartMs);
  }

  read(context, chunk) {
    if (this.context !== context) return;
    context.buffer += chunk;
    let end;
    while (this.context === context && (end = context.buffer.indexOf('\n')) !== -1) {
      const line = context.buffer.slice(0, end);
      context.buffer = context.buffer.slice(end + 1);
      if (Buffer.byteLength(line) > this.maxLineBytes) return this.fail(context, 'oversized-line');
      if (!line.trim()) continue;
      let message;
      try { message = JSON.parse(line); } catch { return this.fail(context, 'invalid-json'); }
      this.accept(context, message);
    }
    if (this.context === context && Buffer.byteLength(context.buffer) > this.maxLineBytes) {
      this.fail(context, 'oversized-line');
    }
  }

  accept(context, message) {
    if (!message || !validText(message.sessionId)) return this.fail(context, 'invalid-session');
    if (message.t === 'midiStatus') {
      if (typeof message.active !== 'boolean' || !Array.isArray(message.inputs) || message.inputs.length > 512 ||
        !message.inputs.every(input => input && validText(input.id) && validText(input.name) && typeof input.listening === 'boolean') ||
        !Number.isSafeInteger(message.received) || message.received < 0) return this.fail(context, 'invalid-status');
      if (context.sessionId && message.sessionId !== context.sessionId) return this.fail(context, 'changed-session');
      context.sessionId = message.sessionId;
      context.heartbeatAt = this.now();
      const status = { ...message, active: message.active && message.inputs.some(input => input.listening) };
      this.publish(status); // Always precedes events, including the first event after recovery.
      return;
    }
    if (message.t !== 'midi') return this.fail(context, 'invalid-message-type');
    // A helper cannot publish MIDI before announcing its current listening ports.
    if (!context.sessionId || message.sessionId !== context.sessionId || !this.status.active) return;
    if (!Number.isSafeInteger(message.seq) || message.seq <= context.seq) return;
    const data = message.data;
    if (!Array.isArray(data) || data.length < 1 || data.length > 3 ||
      !data.every(byte => Number.isInteger(byte) && byte >= 0 && byte <= 255) || data[0] < 0x80 ||
      !validText(message.deviceId) || !validText(message.deviceName) || !Number.isFinite(message.timestamp)) return this.fail(context, 'invalid-midi');
    const expectedLength = data[0] < 0xf0 ? ([0xc0, 0xd0].includes(data[0] & 0xf0) ? 2 : 3)
      : ({ 0xf1: 2, 0xf2: 3, 0xf3: 2 }[data[0]] || 1);
    if (data.length !== expectedLength || data.slice(1).some(byte => byte > 127)) return this.fail(context, 'invalid-midi-length');
    if (!this.status.inputs.some(input => input.id === message.deviceId && input.listening)) return;
    context.seq = message.seq;
    // timestamp belongs to the helper clock; consumers must stamp receipt on their own clock.
    this.publish(message);
  }

  reconnect() {
    const context = this.context;
    if (!context || this.stopping || !context.child?.stdin?.writable) return false;
    this.inactive('reconnecting');
    try {
      context.child.stdin.write('{"t":"reconnect"}\n', error => error && this.fail(context, `reconnect: ${error.message}`));
      return true;
    } catch (error) {
      this.fail(context, `reconnect: ${error.message}`);
      return false;
    }
  }

  stop() {
    if (this.stopping) return;
    this.stopping = true;
    clearTimeout(this.restartTimer);
    clearInterval(this.watchdog);
    this.restartTimer = null;
    this.watchdog = null;
    const context = this.context;
    if (context) this.fail(context, 'stopped');
    else this.inactive('stopped');
  }
}
