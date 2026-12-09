// Read-only observation of the running bridge. Never sends MIDI or rebinds OSC.
import WebSocket from 'ws';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const duration = Number(process.argv[2] ?? 20);
if (!Number.isFinite(duration) || duration < 1 || duration > 60) throw new Error('Duration must be 1..60 seconds');
const report = { date: new Date().toISOString(), seconds: duration, heartbeatCount: 0,
  messages: 0, noteOn: 0, noteOff: 0, byInput: {}, sessions: [], sequenceGaps: 0, duplicates: 0,
  status: null, maxHeartbeatGapMs: 0, disconnected: false };
let lastHeartbeat, session, sequence, timer;
const socket = new WebSocket('ws://localhost:8081');
await new Promise((resolve, reject) => {
  timer = setTimeout(() => reject(new Error('Bridge did not open')), 5000);
  socket.once('open', resolve); socket.once('error', reject);
}).finally(() => clearTimeout(timer));
socket.on('message', raw => {
  const message = JSON.parse(raw);
  if (message.t === 'midiStatus') {
    const stamp = performance.now();
    if (lastHeartbeat != null) report.maxHeartbeatGapMs = Math.max(report.maxHeartbeatGapMs, stamp - lastHeartbeat);
    lastHeartbeat = stamp; report.heartbeatCount++; report.status = message;
    if (message.sessionId && !report.sessions.includes(message.sessionId)) report.sessions.push(message.sessionId);
  } else if (message.t === 'midi') {
    if (session !== message.sessionId) { session = message.sessionId; sequence = null; }
    if (sequence != null && message.seq <= sequence) report.duplicates++;
    else if (sequence != null && message.seq !== sequence + 1) report.sequenceGaps++;
    sequence = message.seq;
    report.messages++;
    report.byInput[message.deviceName] = (report.byInput[message.deviceName] ?? 0) + 1;
    const kind = message.data?.[0] & 0xf0;
    if (kind === 0x90 && message.data[2] > 0) report.noteOn++;
    else if (kind === 0x80 || kind === 0x90) report.noteOff++;
  }
});
socket.on('close', () => { report.disconnected = true; });
socket.on('error', error => { report.error = error.message; });
await new Promise(resolve => setTimeout(resolve, duration * 1000));
const output = resolve('performance-check/midi-stability'); mkdirSync(output, { recursive: true });
writeFileSync(resolve(output, 'live-observation.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
socket.removeAllListeners('close'); socket.close();
if (!report.status?.active || report.disconnected || report.sequenceGaps || report.duplicates) process.exitCode = 1;
