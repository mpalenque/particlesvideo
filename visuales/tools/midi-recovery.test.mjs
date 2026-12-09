import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate, setTimeout as delay } from 'node:timers/promises';
import { MidiInput } from '../src/io/MidiInput.js';

const memory = (saved = null) => {
  const data = new Map(saved == null ? [] : [['vis.midiInputs', JSON.stringify(saved)]]);
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};
class Port extends EventTarget {
  constructor(id, name = 'RTX3090 (Port 2)') {
    super(); Object.assign(this, { id, name, state: 'connected', connection: 'closed', opens: 0, closes: 0 });
  }
  async open() {
    this.opens++;
    if (this.failure) throw new Error('Puerto ocupado');
    this.connection = 'open'; return this;
  }
  async close() { this.closes++; this.connection = 'closed'; return this; }
  send(data) { const e = new Event('midimessage'); e.data = data; this.dispatchEvent(e); }
}
class Access extends EventTarget {
  constructor(...ports) { super(); this.inputs = new Map(ports.map(port => [port.id, port])); }
  changed() { this.dispatchEvent(new Event('statechange')); }
}
const create = (access, options = {}) => new MidiInput({ storage: memory(), window: new EventTarget(),
  document: new EventTarget(), navigator: { requestMIDIAccess: async () => access }, ...options });

test('legacy IDs recover the Ableton port and names survive new IDs and reloads', async () => {
  const storage = memory(['expired-driver-id']), show = new Port('new-id', 'RTX3090'), unrelated = new Port('apc', 'APC40');
  const access = new Access(show, unrelated), input = create(access, { storage });
  try {
    await input.init(); await setImmediate();
    assert.deepEqual(input.list().filter(p => p.listening).map(p => p.id), ['new-id']);
    assert.deepEqual(JSON.parse(storage.getItem('vis.midiInputs')).names, [show.name]);
    const replacement = new Port('third-id', 'RTX3090');
    show.state = 'disconnected'; access.inputs.delete(show.id); access.inputs.set(replacement.id, replacement); access.changed();
    await setImmediate();
    assert.equal(input.list().find(p => p.id === replacement.id).listening, true);
    input.dispose(); await setImmediate();
    const reloaded = create(new Access(new Port('fourth-id', 'RTX3090')), { storage });
    try { await reloaded.init(); await setImmediate(); assert.equal(reloaded.list()[0].listening, true); }
    finally { reloaded.dispose(); }
  } finally { input.dispose(); }
});

test('the show activates every MIDI input once and preserves later manual choices', async () => {
  const storage = memory({ version: 2, mode: 'manual', ids: ['old-loop'], names: ['loopMIDI Port'] });
  const rtp = new Port('rtp', 'RTX3090'), loop = new Port('loop', 'loopMIDI Port');
  const input = create(new Access(rtp, loop), { storage, activateAllInputs: true });
  try {
    await input.init(); await setImmediate();
    assert.deepEqual(input.list().filter(port => port.listening).map(port => port.name), ['RTX3090', 'loopMIDI Port']);
    assert.deepEqual(JSON.parse(storage.getItem('vis.midiInputs')), {
      version: 2, mode: 'preferred', preferredName: null, ids: [], names: [],
    });
    input.setEnabled([rtp.id]); await setImmediate();
  } finally { input.dispose(); }

  const reloaded = create(new Access(new Port('new-rtp', 'RTX3090'), new Port('new-loop', 'loopMIDI Port')),
    { storage, activateAllInputs: true });
  try {
    await reloaded.init(); await setImmediate();
    assert.deepEqual(reloaded.list().filter(port => port.listening).map(port => port.name), ['RTX3090']);
  } finally { reloaded.dispose(); }
});

test('explicitly disabled inputs stay disabled; default selection accepts late ports', async () => {
  const port = new Port('show'), disabled = create(new Access(port), { storage: memory([]) });
  try { await disabled.init(); await disabled.recover(); assert.equal(port.opens, 0); }
  finally { disabled.dispose(); }
  const access = new Access(), automatic = create(access);
  try {
    await automatic.init(); assert.equal(automatic.status().state, 'missing');
    access.inputs.set(port.id, port); access.changed(); await setImmediate();
    assert.equal(automatic.list()[0].listening, true);
  } finally { automatic.dispose(); }
});

test('supervisor recovers failed opens and silently closed ports without duplicate notes or permission requests', async () => {
  const port = new Port('show'); port.failure = true;
  const access = new Access(port), messages = []; let requests = 0;
  const input = create(access, { retryMs: 15, onMessage: m => messages.push(m),
    navigator: { requestMIDIAccess: async () => { requests++; return access; } } });
  try {
    await Promise.all([input.init(), input.init()]); await setImmediate();
    assert.equal(input.list()[0].listening, false); assert.equal(port.opens, 1);
    port.failure = false;
    await delay(55);
    assert.equal(input.status().state, 'listening'); assert.equal(port.opens, 2); assert.equal(port.closes, 0);
    port.send([0x99, 69, 127]);
    port.connection = 'closed'; // Simulate a driver losing its handle without a statechange.
    await delay(55);
    assert.equal(port.opens, 3); assert.equal(requests, 1);
    port.send([0x99, 70, 127]);
    assert.deepEqual(messages.filter(m => m.kind === 'note').map(m => m.note), [69, 70]);
    assert.equal(input.list()[0].listening, true);
  } finally { input.dispose(); }
});

test('disconnect releases held notes once and repeated refresh does not claim a dead input is listening', async () => {
  const port = new Port('show'), access = new Access(port), messages = [];
  const input = create(access, { onMessage: m => messages.push(m) });
  try {
    await input.init(); await setImmediate(); port.send([0x90, 0, 127]);
    port.state = 'disconnected'; access.changed(); input.refresh(); input.refresh();
    assert.equal(input.list()[0].listening, false);
    assert.equal(messages.filter(m => m.kind === 'device').length, 1);
    port.send([0x90, 0, 127]);
    assert.equal(messages.filter(m => m.kind === 'note').length, 1);
  } finally { input.dispose(); }
});

test('transient access failures retry, while permission denial waits for an explicit retry', async () => {
  const access = new Access(new Port('show')); let calls = 0;
  const input = create(access, { navigator: { requestMIDIAccess: async () => {
    if (++calls === 1) throw new Error('Driver no listo'); return access;
  } } });
  try {
    assert.equal(await input.init(), false);
    assert.equal(await input.recover(), true); await setImmediate();
    assert.equal(input.status().state, 'listening');
  } finally { input.dispose(); }
  calls = 0;
  const denied = create(access, { navigator: { requestMIDIAccess: async () => {
    if (++calls === 1) throw new DOMException('Permiso MIDI bloqueado', 'NotAllowedError'); return access;
  } } });
  try {
    assert.equal(await denied.init(), false); await denied.recover(); await denied.recover();
    assert.equal(calls, 1);
    assert.equal(await denied.init(), true); await setImmediate();
    assert.equal(denied.status().state, 'listening');
  } finally { denied.dispose(); }
});

test('a failed open from a replaced port cannot poison the new binding', async () => {
  const old = new Port('same-id'); let rejectOld;
  old.open = () => new Promise((_, reject) => { rejectOld = reject; });
  const access = new Access(old), input = create(access);
  try {
    await input.init(); await setImmediate();
    const next = new Port('same-id'); access.inputs.set(next.id, next); access.changed(); await setImmediate();
    rejectOld(new Error('El puerto anterior desapareció')); await setImmediate();
    assert.equal(input.status().state, 'listening'); assert.equal(input.list()[0].error, null);
  } finally { input.dispose(); }
});

test('explicit reconnect repairs an open but silent handle and waits for close without racing recovery', async () => {
  const show = new Port('show'), disabled = new Port('disabled', 'Other controller'), access = new Access(show, disabled);
  const events = [], input = create(access, { onMessage: m => events.push(m) });
  try {
    await input.init(); await setImmediate(); input.setEnabled([show.id]); await setImmediate();
    let finishClose;
    show.close = () => { show.closes++; return new Promise(resolve => { finishClose = () => { show.connection = 'closed'; resolve(); }; }); };
    show.send([0x90, 60, 127]);
    const first = input.reconnect(), again = input.reconnect();
    assert.equal(first, again); await setImmediate();
    input.refresh(); await input.recover(); access.changed();
    assert.equal(show.opens, 1); assert.equal(show.closes, 1);
    assert.equal(input.status().state, 'connecting');
    finishClose(); await first; await setImmediate();
    assert.equal(show.opens, 2); assert.equal(show.connection, 'open');
    assert.equal(disabled.opens, 1); assert.equal(input.list().find(p => p.id === disabled.id).enabled, false);
    show.send([0x90, 61, 127]);
    assert.deepEqual(events.filter(m => m.kind === 'note').map(m => m.note), [60, 61]);
    assert.equal(events.filter(m => m.kind === 'device' && m.deviceId === show.id).length, 1);
  } finally { input.dispose(); }
});

test('the status publishes actual MIDI reception instead of only the open-port state', async () => {
  const port = new Port('show'), statuses = [], input = create(new Access(port), { onStatus: s => statuses.push(s) });
  try {
    await input.init(); await setImmediate();
    port.send([0x99, 60, 127]); await delay(260); await input.recover();
    assert.equal(statuses.at(-1).received, 1);
    assert.equal(statuses.at(-1).lastMessage.note, 60);
  } finally { input.dispose(); }
});
