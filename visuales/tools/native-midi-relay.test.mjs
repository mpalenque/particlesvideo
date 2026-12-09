import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter, once } from 'node:events';
import { PassThrough } from 'node:stream';
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { NativeMidiRelay } from './native-midi-relay.mjs';
import { createBridge, validPort } from './osc-bridge.mjs';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(check, timeout = 5000) {
  const end = performance.now() + timeout;
  while (!check()) {
    if (performance.now() >= end) assert.fail('Timed out waiting for isolated relay fixture');
    await sleep(10);
  }
}
const fixtureSource = `
import { readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
const [mode, statePath] = process.argv.slice(2);
let attempt = 0;
try { attempt = Number(readFileSync(statePath, 'utf8')); } catch {}
writeFileSync(statePath, String(++attempt));
const sessionId = 'fixture-' + process.pid;
let seq = 0;
const input = {id:'fixture:ñ', name:'loopMIDI prueba ñ', listening:true, error:null};
const send = message => process.stdout.write(JSON.stringify(message) + '\\n');
const status = active => send({t:'midiStatus', sessionId, received:seq, active, inputs:[{...input,listening:active}]});
const midi = () => send({t:'midi',sessionId,seq:++seq,data:[seq % 2 ? 144 : 128,60,seq % 2 ? 127 : 0],deviceId:input.id,deviceName:input.name,timestamp:1234567890});
if (mode === 'split') {
  const message = Buffer.from(JSON.stringify({t:'midiStatus',sessionId,received:0,active:true,inputs:[input]}) + '\\n');
  const cut = message.indexOf(Buffer.from('ñ')) + 1;
  process.stdout.write(message.subarray(0, cut));
  setTimeout(() => { process.stdout.write(message.subarray(cut)); for (let i=0;i<1500;i++) midi(); }, 5);
} else status(true);
if (attempt === 1 && mode === 'crash-once') setTimeout(() => process.exit(17), 40);
else if (attempt === 1 && mode === 'malformed-once') setTimeout(() => process.stdout.write('{oops}\\n'), 40);
else if (attempt === 1 && mode === 'oversize-once') setTimeout(() => process.stdout.write('x'.repeat(70000)), 40);
else if (!(attempt === 1 && mode === 'hang-once')) setInterval(() => status(true), 30);
createInterface({input:process.stdin}).on('line', line => {
  if (JSON.parse(line).t === 'reconnect') { status(false); status(true); midi(); }
}).on('close', () => process.exit(0));
`;

async function fixture(t, mode = 'quiet', options = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'midi-relay-test-'));
  const filename = join(directory, 'fake-helper.mjs');
  await writeFile(filename, fixtureSource, 'utf8');
  const messages = [];
  const relay = new NativeMidiRelay({ enabled: true, command: process.execPath,
    args: [filename, mode, join(directory, 'attempt.txt')], cwd: directory,
    restartMs: 30, heartbeatTimeoutMs: 1500, log: () => {}, ...options });
  relay.on('message', message => messages.push(message));
  t.after(async () => {
    const child = relay.context?.child;
    const closed = child && child.exitCode === null ? once(child, 'close').catch(() => {}) : Promise.resolve();
    relay.stop();
    await closed;
    assert.ok(resolve(directory).startsWith(resolve(tmpdir()) + sep + 'midi-relay-test-'));
    await rm(directory, { recursive: true, force: true });
  });
  relay.start();
  return { relay, messages };
}

test('ordered pipe reassembles split UTF-8 lines and forwards 1500 note events losslessly after status', async t => {
  const { messages } = await fixture(t, 'split');
  await until(() => messages.filter(message => message.t === 'midi').length === 1500);
  const notes = messages.filter(message => message.t === 'midi');
  assert.deepEqual(notes.map(message => message.seq), Array.from({length:1500}, (_, i) => i + 1));
  assert.ok(messages.findIndex(message => message.active) < messages.findIndex(message => message.t === 'midi'));
  assert.equal(notes[0].deviceName, 'loopMIDI prueba ñ');
});

test('helper crash immediately releases browser state and restarts into a new session', async t => {
  const { relay, messages } = await fixture(t, 'crash-once');
  await until(() => new Set(messages.filter(message => message.active).map(message => message.sessionId)).size === 2);
  const firstActive = messages.findIndex(message => message.active);
  const reset = messages.findIndex((message, i) => i > firstActive && message.reset && !message.active);
  assert.ok(reset > firstActive);
  assert.ok(messages.slice(reset + 1).some(message => message.active && message.sessionId !== messages[firstActive].sessionId));
  assert.ok(relay.getStatus().active);
});

test('watchdog recovers a live hung helper using status heartbeats', async t => {
  const { messages } = await fixture(t, 'hang-once', {heartbeatTimeoutMs:300});
  await until(() => messages.some(message => message.error === 'heartbeat-timeout'));
  await until(() => new Set(messages.filter(message => message.active).map(message => message.sessionId)).size >= 2);
});

test('musical silence with healthy heartbeats never restarts the helper', async t => {
  const { relay, messages } = await fixture(t, 'quiet', {heartbeatTimeoutMs:300});
  await until(() => relay.getStatus().active);
  await sleep(650);
  assert.equal(new Set(messages.filter(message => message.active).map(message => message.sessionId)).size, 1);
  assert.equal(messages.filter(message => message.t === 'midi').length, 0);
  assert.ok(!messages.some(message => message.error === 'heartbeat-timeout'));
});

test('missing executable recovers even when spawn error has no exit event', async t => {
  let attempts = 0;
  const { relay } = await fixture(t, 'quiet', {
    spawnProcess(command, args, options) {
      return spawn(++attempts === 1 ? join(options.cwd, 'does-not-exist.exe') : command, args, options);
    },
  });
  await until(() => relay.getStatus().active);
  assert.equal(attempts, 2);
  await sleep(100);
  assert.equal(attempts, 2, 'error/close callbacks must coalesce into one retry');
});

for (const [mode, reason] of [['malformed-once', 'invalid-json'], ['oversize-once', 'oversized-line']]) {
  test(`${mode} resets unsafe state and recovers with bounded pipe buffering`, async t => {
    const { messages } = await fixture(t, mode);
    await until(() => messages.some(message => message.error === reason));
    await until(() => new Set(messages.filter(message => message.active).map(message => message.sessionId)).size === 2);
    assert.ok(messages.find(message => message.error === reason).reset);
  });
}

test('explicit reconnect reaches helper stdin and status precedes resumed notes', async t => {
  const { relay, messages } = await fixture(t);
  await until(() => relay.getStatus().active);
  messages.length = 0;
  assert.equal(relay.reconnect(), true);
  await until(() => messages.some(message => message.t === 'midi'));
  assert.equal(messages[0].error, 'reconnecting');
  assert.ok(messages.findIndex(message => message.active) < messages.findIndex(message => message.t === 'midi'));
});

function fakeChild() {
  const child = new EventEmitter();
  Object.assign(child, {stdin:new PassThrough(),stdout:new PassThrough(),stderr:new PassThrough(),killed:0,
    kill() { this.killed++; return true; }});
  return child;
}
const sampleStatus = sessionId => ({t:'midiStatus',sessionId,active:true,received:0,
  inputs:[{id:'p',name:'loopMIDI Port',listening:true,error:null}]});
const sampleMidi = (sessionId, seq) => ({t:'midi',sessionId,seq,data:[144,60,127],deviceId:'p',deviceName:'loopMIDI Port',timestamp:1234567890});

test('ignores replayed/out-of-session messages and all data from retired processes', t => {
  const children = [];
  const relay = new NativeMidiRelay({enabled:true,log:()=>{},restartMs:60000,spawnProcess:() => {
    const child = fakeChild(); children.push(child); return child;
  }});
  t.after(() => relay.stop());
  const messages = [];
  relay.on('message', message => messages.push(message));
  relay.start();
  const context = relay.context;
  const write = message => context.child.stdout.write(JSON.stringify(message) + '\n');
  write(sampleMidi('one',1));
  write(sampleStatus('one'));
  write(sampleMidi('one',1));
  write(sampleMidi('one',1));
  write(sampleMidi('old',2));
  write(sampleMidi('one',2));
  assert.deepEqual(messages.filter(message => message.t === 'midi').map(message => message.seq), [1,2]);
  relay.fail(context,'test-crash');
  const count = messages.length;
  write(sampleStatus('one'));
  write(sampleMidi('one',3));
  assert.equal(messages.length,count);
  assert.equal(children[0].killed,1);
});

test('stop kills its helper and cancels all future restart work', async t => {
  const { relay } = await fixture(t);
  await until(() => relay.getStatus().active);
  const child = relay.context.child;
  const closed = once(child,'close');
  relay.stop();
  await closed;
  await sleep(60);
  assert.equal(relay.context,null);
  assert.equal(relay.restartTimer,null);
  assert.equal(relay.watchdog,null);
  assert.equal(relay.getStatus().active,false);
});

class FakeServer extends EventEmitter {
  constructor(options) { super(); this.options=options; this.clients=new Set(); }
  close() { this.closed=true; }
}
class FakeClient extends EventEmitter {
  constructor() { super(); this.readyState=1; this.bufferedAmount=0; this.messages=[]; this.pings=0; }
  send(message, callback) { this.messages.push(JSON.parse(message)); callback?.(); }
  terminate() { this.readyState=3; this.terminated=true; }
  ping() { this.pings++; }
}
function bridgeFixture(t, options={}) {
  const sockets=[];
  class UDPPort extends EventEmitter {
    constructor(options) { super(); this.options=options; this.opens=0; this.closes=0; sockets.push(this); }
    open() { this.opens++; }
    close() { this.closes++; }
  }
  const nativeMidi = Object.assign(new EventEmitter(), {enabled:true, reconnects:0,
    getStatus:() => sampleStatus('healthy'), start(){}, stop(){this.stopped=true;}, reconnect(){this.reconnects++;}});
  const bridge=createBridge({udpPort:9000,wsPort:8081,parte2Port:1002,abletonPort:2346,nativeMidi,UDPPort,
    Server:FakeServer,log:()=>{},error:()=>{},...options});
  t.after(() => bridge.shutdown());
  const connect = () => {
    const client=new FakeClient(); bridge.wss.clients.add(client); bridge.wss.emit('connection',client); return client;
  };
  return {...bridge,sockets,connect};
}

test('new browser gets healthy cached MIDI status first, application ping/pong and native reconnect', t => {
  const {connect,nativeMidi}=bridgeFixture(t);
  const client=connect();
  assert.deepEqual(client.messages[0],sampleStatus('healthy'));
  client.emit('message',Buffer.from('{"t":"ping"}'));
  assert.equal(client.messages.at(-1).t,'pong');
  client.emit('message',Buffer.from('{"t":"reconnectMidi"}'));
  client.emit('message',Buffer.from('{"t":"reconnectMidi"}'));
  assert.equal(nativeMidi.reconnects,1);
});

test('reconnecting browsers cannot repeatedly close/rebind OSC; invalid ports are rejected', t => {
  const {connect,sockets}=bridgeFixture(t);
  for (let i=0;i<10;i++) connect().emit('message',Buffer.from('{"t":"rebind","port":9000}'));
  assert.equal(sockets.length,3);
  assert.ok(sockets.every(socket => socket.closes===0));
  const client=connect();
  for (const port of [0,-1,65536,9000.5,'9001',null]) {
    assert.equal(validPort(port),false);
    client.emit('message',Buffer.from(JSON.stringify({t:'rebind',port})));
    assert.equal(client.messages.at(-1).t,'error');
  }
  assert.equal(sockets.length,3);
  client.emit('message',Buffer.from('{"t":"rebind","port":9001}'));
  assert.equal(sockets.length,4);
  assert.equal(sockets.find(socket=>socket.options.localPort===9000).closes,1);
  assert.equal(sockets.find(socket=>socket.options.localPort===1002).closes,0);
  assert.equal(sockets.find(socket=>socket.options.localPort===2346).closes,0);
});

test('Ableton /1 and /3 share the WebSocket with both existing OSC inputs', t => {
  const {connect,sockets}=bridgeFixture(t);
  const client=connect();
  assert.deepEqual(sockets.map(socket=>socket.options.localPort),[9000,1002,2346]);
  for (const socket of sockets) {
    for (const address of ['/1','/3']) socket.emit('message',{address,args:[{type:'f',value:0.75}]});
  }
  const received=client.messages.filter(message=>message.t==='osc');
  assert.equal(received.length,6);
  assert.deepEqual(received.map(message=>message.address),['/1','/3','/1','/3','/1','/3']);
  assert.ok(received.every(message=>message.args[0]===0.75));
  assert.deepEqual(received.map(message=>message.udpPort),[9000,9000,1002,1002,2346,2346]);
});

test('editing primary to either fixed port reuses its socket and preserves Ableton after editing away', t => {
  const {connect,sockets,openUdp}=bridgeFixture(t);
  const client=connect();
  const ableton=sockets.find(socket=>socket.options.localPort===2346);
  const parte2=sockets.find(socket=>socket.options.localPort===1002);
  for (const port of [2346,1002,2346,9001]) {
    assert.equal(openUdp(port),true);
    assert.equal(ableton.closes,0);
    assert.equal(parte2.closes,0);
    assert.deepEqual(client.messages.at(-1),{t:'status',udpPort:port,udpPorts:[]});
    assert.equal(sockets.filter(socket=>socket.options.localPort===2346).length,1);
    assert.equal(sockets.filter(socket=>socket.options.localPort===1002).length,1);
  }
  client.messages.length=0;
  ableton.emit('message',{address:'/3',args:[{type:'f',value:1}]});
  assert.deepEqual(client.messages,[{t:'osc',address:'/3',args:[1],udpPort:2346}]);
  assert.equal(sockets.find(socket=>socket.options.localPort===9000).closes,1);
});

test('matching fixed ports use one receiver, including when the primary moves away', t => {
  const {connect,sockets,openUdp}=bridgeFixture(t,{udpPort:2346,parte2Port:2346});
  const client=connect();
  assert.equal(sockets.length,1);
  assert.equal(openUdp(9001),true);
  assert.equal(sockets.length,2);
  assert.equal(sockets[0].closes,0);
  sockets[0].emit('message',{address:'/1',args:[{type:'f',value:0.25}]});
  assert.equal(client.messages.filter(message=>message.t==='osc').length,1);
});

test('both fixed inputs remain independently configurable or disabled', t => {
  const disabled=bridgeFixture(t,{parte2Port:0,abletonPort:0});
  assert.deepEqual(disabled.sockets.map(socket=>socket.options.localPort),[9000]);
  const custom=bridgeFixture(t,{parte2Port:0,abletonPort:2347});
  assert.deepEqual(custom.sockets.map(socket=>socket.options.localPort),[9000,2347]);
  custom.openUdp(9001);
  assert.equal(custom.sockets.find(socket=>socket.options.localPort===2347).closes,0);
});

test('OSC status advertises only listening sockets and updates on ready, failed bind, close and rebind', t => {
  const {connect,sockets,openUdp}=bridgeFixture(t);
  const client=connect();
  assert.deepEqual(client.messages.at(-1),{t:'status',udpPort:9000,udpPorts:[]});
  const main=sockets.find(socket=>socket.options.localPort===9000);
  const parte2=sockets.find(socket=>socket.options.localPort===1002);
  const ableton=sockets.find(socket=>socket.options.localPort===2346);
  main.emit('ready');
  ableton.emit('error',new Error('bind EADDRINUSE'));
  assert.deepEqual(client.messages.at(-1).udpPorts,[9000]);
  assert.ok(client.messages.some(message=>message.t==='error' && message.message.includes('2346')));
  ableton.emit('ready');
  parte2.emit('ready');
  assert.deepEqual(connect().messages.at(-1),{t:'status',udpPort:9000,udpPorts:[1002,2346,9000]});
  ableton.emit('error',new Error('Malformed OSC packet'));
  assert.deepEqual(client.messages.at(-1).udpPorts,[1002,2346,9000]);
  parte2.emit('close');
  assert.deepEqual(client.messages.at(-1).udpPorts,[2346,9000]);
  openUdp(2346);
  assert.deepEqual(client.messages.at(-1),{t:'status',udpPort:2346,udpPorts:[2346]});
  assert.equal(ableton.closes,0);
});

test('slow clients are disconnected rather than retaining stale queued MIDI', t => {
  const {connect,broadcast}=bridgeFixture(t,{maxBufferedAmount:100});
  const slow=connect();
  const healthy=connect();
  slow.bufferedAmount=101;
  broadcast(sampleMidi('healthy',1));
  assert.equal(slow.terminated,true);
  assert.equal(healthy.messages.at(-1).t,'midi');
});

test('protocol ping detects half-open clients; responsive clients remain connected', async t => {
  const {connect}=bridgeFixture(t,{heartbeatMs:25});
  const stale=connect();
  const healthy=connect();
  healthy.ping=function(){this.pings++;this.emit('pong');};
  await until(()=>stale.terminated);
  assert.equal(healthy.readyState,1);
  assert.ok(healthy.pings>=2);
});

test('shutdown terminates connected browsers and stops the supervised helper once', t => {
  const {connect,shutdown,nativeMidi,wss,sockets}=bridgeFixture(t);
  const client=connect();
  shutdown(); shutdown();
  assert.equal(client.terminated,true);
  assert.equal(nativeMidi.stopped,true);
  assert.equal(wss.closed,true);
  assert.ok(sockets.every(socket=>socket.closes===1));
});

test('fatal WebSocket server failure closes owned resources and notifies the CLI supervisor', t => {
  let fatal;
  const {wss,nativeMidi}=bridgeFixture(t,{onFatal:error=>{fatal=error;}});
  const error=new Error('listen EADDRINUSE');
  wss.emit('error',error);
  assert.equal(fatal,error);
  assert.equal(wss.closed,true);
  assert.equal(nativeMidi.stopped,true);
});
