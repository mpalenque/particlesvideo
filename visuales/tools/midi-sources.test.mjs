import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate, setTimeout as delay } from 'node:timers/promises';
import { MidiInput } from '../src/io/MidiInput.js';
import { OscClient } from '../src/io/OscClient.js';
import { normalizeMidiMessage } from '../vendor/parte2/system/midi.js';

class Port extends EventTarget {
  constructor(id, name) { super(); Object.assign(this, { id, name, state: 'connected', connection: 'closed' }); }
  async open() { this.connection = 'open'; }
  async close() { this.connection = 'closed'; }
  send(data) { const event = new Event('midimessage'); event.data = data; this.dispatchEvent(event); }
}
const storage = () => { const values = new Map(); return { getItem: k => values.get(k), setItem: (k, v) => values.set(k, v) }; };
const ports = () => [new Port('web-show', 'Show'), new Port('web-control', 'Control')];
const state = (sessionId = 'session-1', overrides = {}) => ({ active: true, sessionId,
  inputs: [{ id: 'win-show', name: 'Show', listening: true }, { id: 'win-control', name: 'Control', listening: false, error: 'Occupied' }], ...overrides });
const note = (seq, overrides = {}) => normalizeMidiMessage([0x90, 60, 127], {
  sessionId: 'session-1', seq, deviceId: 'win-show', deviceName: 'Show', ...overrides });
async function inputFixture(options = {}) {
  const physical = ports(), messages = [], access = new EventTarget(); access.inputs = new Map(physical.map(p => [p.id, p]));
  const input = new MidiInput({ storage: storage(), window: new EventTarget(), document: new EventTarget(),
    navigator: { requestMIDIAccess: async () => access }, onMessage: m => messages.push(m), ...options });
  await input.init(); await setImmediate();
  return { input, physical, messages };
}

test('native owns only healthy selected ports: Web MIDI fallback continues on other inputs, with accurate counts', async () => {
  const { input, physical, messages } = await inputFixture();
  try {
    input.setNativeStatus(state());
    physical[0].send([0x90, 60, 127]);
    input.receiveNative(note(1)); physical[1].send([0x90, 61, 127]);
    assert.deepEqual(messages.filter(m => m.kind === 'note').map(m => [m.note, m.source]), [[60, 'native'], [61, 'web']]);
    assert.equal(input.received, 2);
    assert.deepEqual(input.list().map(p => [p.id, p.source, p.listening]), [['web-show', 'native', true], ['web-control', 'web', true]]);
  } finally { input.dispose(); }
});

test('manual device selection and explicitly empty selection apply equally to both receivers', async () => {
  const { input, physical, messages } = await inputFixture();
  try {
    input.setNativeStatus(state()); input.receiveNative(note(1));
    input.setEnabled(['web-control']); input.receiveNative(note(2)); physical[0].send([0x90, 62, 127]);
    physical[1].send([0x90, 61, 127]);
    assert.equal(input.status().native, false);
    assert.equal(messages.filter(m => m.kind === 'device' && m.deviceId.startsWith('native:')).length, 1);
    input.setEnabled([]); input.receiveNative(note(3)); physical[1].send([0x90, 63, 127]);
    assert.equal(input.status().state, 'disabled');
    assert.deepEqual(messages.filter(m => m.kind === 'note').map(m => m.note), [60, 61]);
  } finally { input.dispose(); }
});

test('source switches and helper resets release only the corresponding held gates; repeated heartbeats do not release', async () => {
  const { input, physical, messages } = await inputFixture();
  try {
    physical[0].send([0x90, 60, 127]); input.setNativeStatus(state());
    assert.equal(messages.filter(m => m.kind === 'device' && m.deviceId === physical[0].id).length, 1);
    input.receiveNative(note(1)); input.setNativeStatus(state()); input.setNativeStatus(state());
    assert.equal(messages.filter(m => m.kind === 'device' && m.deviceId.startsWith('native:')).length, 0);
    input.setNativeStatus(state('session-1', { resetDeviceIds: ['win-show'] }));
    input.receiveNative(note(2)); input.setNativeStatus({ active: false, inputs: [], reset: true });
    physical[0].send([0x90, 62, 127]);
    assert.equal(messages.filter(m => m.kind === 'device' && m.deviceId.startsWith('native:')).length, 2);
    assert.equal(messages.filter(m => m.kind === 'note').at(-1).source, 'web');
  } finally { input.dispose(); }
});

test('duplicates, out-of-order messages and packets from a previous helper session never trigger a second note', async () => {
  const { input, messages } = await inputFixture();
  try {
    input.setNativeStatus(state()); input.receiveNative(note(1)); input.receiveNative(note(1)); input.receiveNative(note(0));
    input.setNativeStatus(state('session-2')); input.receiveNative(note(2)); input.receiveNative(note(1, { sessionId: 'session-2' }));
    assert.equal(messages.filter(m => m.kind === 'note').length, 2);
    assert.equal(new Set(messages.filter(m => m.kind === 'note').map(m => m.deviceId)).size, 2);
  } finally { input.dispose(); }
});

test('stale native status expires on incoming Web MIDI even if background timers were suspended', async () => {
  const { input, physical, messages } = await inputFixture({ nativeTimeoutMs: 1 });
  try {
    input.setNativeStatus(state()); input.receiveNative(note(1)); await delay(5);
    physical[0].send([0x90, 61, 127]);
    assert.equal(input.nativeStatus.active, false);
    assert.equal(messages.filter(m => m.kind === 'note').at(-1).source, 'web');
    assert.equal(messages.filter(m => m.kind === 'device' && m.deviceId.startsWith('native:')).length, 1);
  } finally { input.dispose(); }
});

test('native ports remain usable without browser MIDI permission, including selection and explicit reconnect', async () => {
  let reconnects = 0;
  const { input, messages } = await inputFixture({ navigator: {}, onReconnectNative: () => reconnects++ });
  try {
    input.setNativeStatus(state()); assert.equal(input.status().state, 'listening'); assert.equal(input.status().error, null);
    input.setEnabled(['native:win-show']); input.receiveNative(note(1));
    assert.equal(messages.filter(m => m.kind === 'note').length, 1);
    await input.reconnect(); assert.equal(reconnects, 1);
    input.setEnabled([]); input.receiveNative(note(2));
    assert.equal(messages.filter(m => m.kind === 'note').length, 1);
    assert.equal(input.status().state, 'disabled');
  } finally { input.dispose(); }
});

test('legacy expired Web MIDI IDs migrate by known port name even when only native MIDI is available', async () => {
  const saved = storage(); saved.setItem('vis.midiInputs', JSON.stringify(['expired']));
  const { input } = await inputFixture({ navigator: {}, storage: saved });
  try {
    input.setNativeStatus(state('session-1', { inputs: [{ id: 'show', name: 'RTX3090', listening: true }] }));
    assert.equal(input.status().state, 'listening');
    assert.deepEqual(JSON.parse(saved.getItem('vis.midiInputs')).names, ['RTX3090']);
    input.setEnabled([]); input.setNativeStatus(state('session-1', { inputs: [{ id: 'show', name: 'RTX3090', listening: true }] }));
    assert.equal(input.status().state, 'disabled');
  } finally { input.dispose(); }
});

class Socket {
  static instances = [];
  constructor() { this.readyState = 0; this.sent = []; Socket.instances.push(this); }
  open() { this.readyState = 1; this.onopen?.(); }
  send(raw) { this.sent.push(JSON.parse(raw)); }
  close() { this.readyState = 3; this.onclose?.(); }
  message(m) { this.onmessage?.({ data: JSON.stringify(m) }); }
}
const client = options => { Socket.instances = []; return new OscClient({ WebSocket: Socket, storage: storage(), ...options }); };
test('OSC handshake restores the edited primary while retaining all confirmed inputs and source ports through reconnect', () => {
  const saved=storage(), statuses=[], messages=[];
  saved.setItem('vis.oscPort','2346');
  const osc=client({storage:saved,onStatus:status=>statuses.push(status),onMessage:message=>messages.push(message)});
  try {
    osc.connect();
    const first=osc.ws;
    first.open();
    assert.deepEqual(first.sent[0],{t:'rebind',port:2346});
    assert.deepEqual(statuses.at(-1),{connected:true,udpPort:2346,udpPorts:[]});
    // A bridge sends its previous state before acknowledging the browser's requested primary.
    first.message({t:'status',udpPort:9000,udpPorts:[1002,2346,9000]});
    first.message({t:'osc',udpPort:2346,address:'/3',args:[0.25]});
    first.message({t:'status',udpPort:2346,udpPorts:[1002,2346]});
    first.message({t:'osc',udpPort:1002,address:'/fx1',args:[0.75]});
    assert.deepEqual(statuses.at(-1),{connected:true,udpPort:2346,udpPorts:[1002,2346]});
    assert.deepEqual(messages,[
      {kind:'osc',udpPort:2346,address:'/3',args:[0.25]},
      {kind:'osc',udpPort:1002,address:'/fx1',args:[0.75]},
    ]);
    const staleMessage=first.onmessage;
    first.close();
    assert.deepEqual(statuses.at(-1),{connected:false,udpPort:2346,udpPorts:[]});
    osc.connect();
    const second=osc.ws;
    second.open();
    assert.deepEqual(second.sent[0],{t:'rebind',port:2346});
    staleMessage({data:JSON.stringify({t:'status',udpPort:9000,udpPorts:[9000]})});
    assert.equal(osc.udpPort,2346);
    assert.deepEqual(osc.udpPorts,[]);
    second.message({t:'status',udpPort:2346,udpPorts:[1002,2346]});
    assert.deepEqual(statuses.at(-1),{connected:true,udpPort:2346,udpPorts:[1002,2346]});
    assert.equal(saved.getItem('vis.oscPort'),'2346');
  } finally { osc.dispose(); }
});

test('OSC status preserves explicitly empty readiness and remains compatible with an older bridge', () => {
  const statuses=[], osc=client({onStatus:status=>statuses.push(status)});
  try {
    osc.connect(); osc.ws.open();
    osc.ws.message({t:'status',udpPort:9000,udpPorts:[]});
    assert.deepEqual(statuses.at(-1).udpPorts,[],'configured primary is not proof of a successful bind');
    osc.ws.message({t:'status',udpPort:9000,udpPorts:[1002,2346,0,-1,65536,1234.5,'9000',null]});
    assert.deepEqual(statuses.at(-1).udpPorts,[1002,2346]);
    osc.ws.message({t:'status',udpPort:9000});
    assert.deepEqual(statuses.at(-1).udpPorts,[9000],'legacy bridge supplies only its primary');
  } finally { osc.dispose(); }
});

test('one socket survives repeated connect; stale callbacks cannot close the replacement; dispose cancels recovery', async () => {
  const statuses = [], osc = client({ retryMs: 5, onMidiStatus: s => statuses.push(s) });
  try {
    osc.connect(); osc.connect(); const first = osc.ws, staleClose = first.onclose;
    assert.equal(Socket.instances.length, 1); first.open(); first.close(); await delay(15);
    const second = osc.ws; assert.notEqual(second, first); second.open(); staleClose();
    assert.equal(osc.connected, true); assert.equal(osc.ws, second); assert.equal(statuses.at(-1).active, false);
    osc.dispose(); await delay(15); assert.equal(Socket.instances.length, 2);
  } finally { osc.dispose(); }
});
test('half-open socket times out, releases native ownership and retries without waiting for musical events', async () => {
  let clock = 0; const statuses = [], osc = client({ heartbeatMs: 5, timeoutMs: 10, retryMs: 5, now: () => clock,
    onMidiStatus: s => statuses.push(s) });
  try {
    osc.connect(); const socket = osc.ws; socket.open(); clock = 20; await delay(25);
    assert.equal(socket.readyState, 3); assert.equal(statuses.at(-1).active, false);
    assert.equal(statuses.at(-1).reset, true); assert.ok(Socket.instances.length >= 2);
  } finally { osc.dispose(); }
});
test('heartbeats keep idle shows connected and queued reconnect reaches the native helper once', async () => {
  let clock = 0; const osc = client({ heartbeatMs: 5, timeoutMs: 10, now: () => clock });
  try {
    osc.reconnectMidi(); const socket = osc.ws; socket.open();
    for (let i = 0; i < 6; i++) { clock += 7; socket.message({ t: 'pong' }); await delay(6); }
    assert.equal(osc.connected, true); assert.equal(Socket.instances.length, 1);
    assert.equal(socket.sent.filter(m => m.t === 'reconnectMidi').length, 1);
  } finally { osc.dispose(); }
});
test('native clock timestamps preserve intervals in the browser time domain and reset on helper replacement', () => {
  const messages = [], osc = client({ now: () => 50, onMidi: m => messages.push(m) });
  try {
    osc.connect(); osc.ws.open();
    for (let i = 0; i < 2; i++) osc.ws.message({ t: 'midi', data: [0xf8], timestamp: 100000 + i * 20,
      sessionId: 'one', seq: i + 1, deviceId: 'clock' });
    osc.ws.message({ t: 'midi', data: [0xf8], timestamp: 7, sessionId: 'two', seq: 1, deviceId: 'clock' });
    assert.deepEqual(messages.map(m => m.timestamp), [50, 70, 50]);
    assert.deepEqual(messages.map(m => m.seq), [1, 2, 1]);
  } finally { osc.dispose(); }
});
