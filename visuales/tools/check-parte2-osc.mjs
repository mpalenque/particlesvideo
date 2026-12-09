import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { createSocket } from 'node:dgram';
import osc from 'osc';
import WebSocket from 'ws';

const tcp = createServer(); await new Promise(resolve => tcp.listen(0, '127.0.0.1', resolve));
const wsPort = tcp.address().port; await new Promise(resolve => tcp.close(resolve));
async function freeUDP() {
  const socket = createSocket('udp4'); await new Promise(resolve => socket.bind(0, '127.0.0.1', resolve));
  const port = socket.address().port; await new Promise(resolve => socket.close(resolve)); return port;
}
const ports = new Set();
while (ports.size < 4) ports.add(await freeUDP());
const [mainPort, partPort, abletonPort, editedPort] = ports;
const child = spawn(process.execPath, ['tools/osc-bridge.mjs'], { windowsHide: true,
  env: { ...process.env, MIDI_BRIDGE: '0', WS_PORT: String(wsPort), OSC_PORT: String(mainPort),
    PARTE2_OSC_PORT: String(partPort), ABLETON_OSC_PORT: String(abletonPort) }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = '', ws; const sender = createSocket('udp4');
await new Promise(resolve => sender.bind(0, '127.0.0.1', resolve));
child.stdout.on('data', data => { logs += data; }); child.stderr.on('data', data => { logs += data; });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(check, description) {
  for (let i = 0; i < 100 && !check(); i++) await sleep(50);
  assert.ok(check(), `${description}\n${logs}`);
}
try {
  await until(() => [mainPort, partPort, abletonPort].every(port => logs.includes(`escuchando UDP ${port}`)), 'three UDP inputs ready');
  ws = new WebSocket(`ws://127.0.0.1:${wsPort}`);
  const received = []; ws.on('message', data => received.push(JSON.parse(String(data))));
  await new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject); });
  async function checkMessages(samples) {
    received.length = 0;
    for (const [port, address, value] of samples) {
      const packet = osc.writePacket({ address, args: [{ type: 'f', value }] }, { metadata: true });
      await new Promise((resolve, reject) => sender.send(packet, port, '127.0.0.1', error => error ? reject(error) : resolve()));
    }
    await until(() => received.filter(m => m.t === 'osc').length >= samples.length, 'OSC packets received');
    await sleep(80);
    const messages = received.filter(m => m.t === 'osc');
    assert.equal(messages.length, samples.length, 'each packet delivered exactly once');
    assert.deepEqual(messages.map(m => [m.address, ...m.args]).sort(), samples.map(([, address, value]) => [address, value]).sort());
    assert.deepEqual(messages.map(m => [m.udpPort, m.address, ...m.args]).sort(), [...samples].sort(), 'source UDP port is preserved');
    assert.ok(!received.some(message => message.t === 'error'), JSON.stringify(received));
  }
  await until(() => received.some(m => m.t === 'status' && m.udpPort === mainPort), 'primary status');
  assert.deepEqual(received.filter(m => m.t === 'status').at(-1).udpPorts, [mainPort, partPort, abletonPort].sort((a, b) => a - b));
  await checkMessages([[mainPort, '/fx1', .25], [partPort, '/fx2', .75], [abletonPort, '/1', .5], [abletonPort, '/3', 1]]);
  for (const port of [abletonPort, partPort, editedPort]) {
    received.length = 0;
    ws.send(JSON.stringify({ t: 'rebind', port }));
    const listening = [...new Set([port, partPort, abletonPort])].sort((a, b) => a - b);
    await until(() => received.some(m => m.t === 'status' && m.udpPort === port && JSON.stringify(m.udpPorts) === JSON.stringify(listening)), 'edited primary listening status');
    await checkMessages([[port, '/primary', .25], [partPort, '/fx2', .75], [abletonPort, '/1', .5], [abletonPort, '/3', 1]]);
  }
  assert.ok(!logs.includes('EADDRINUSE'), logs);
  console.log('PASS three isolated OSC UDP inputs → WebSocket; /1 + /3 and historical controls delivered once before/after primary rebinds');
} finally { sender.close(); ws?.terminate(); child.kill(); }
