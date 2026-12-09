import osc from 'osc';
import { WebSocketServer } from 'ws';
import { pathToFileURL } from 'node:url';
import { NativeMidiRelay } from './native-midi-relay.mjs';

export const validPort = port => Number.isInteger(port) && port > 0 && port <= 65535;
const configuredPort = (value, fallback, allowDisabled = false) => {
  const port = Number(value ?? fallback);
  if (!validPort(port) && !(allowDisabled && port === 0)) throw new Error(`Puerto inválido: ${value}`);
  return port;
};

/** Factory keeps transport tests isolated from the running show and its ports. */
export function createBridge({
  udpPort = configuredPort(process.env.OSC_PORT, 9000),
  wsPort = configuredPort(process.env.WS_PORT, 8081),
  parte2Port = configuredPort(process.env.PARTE2_OSC_PORT, 1002, true),
  abletonPort = configuredPort(process.env.ABLETON_OSC_PORT, 2346, true),
  nativeMidi = new NativeMidiRelay(), Server = WebSocketServer, UDPPort = osc.UDPPort,
  maxBufferedAmount = 256 * 1024, heartbeatMs = 5000, log = console.log, error = console.error,
  onFatal = () => {},
} = {}) {
  const wss = new Server({ port: wsPort, maxPayload: 64 * 1024, perMessageDeflate: false });
  let stopping = false;
  const udpSockets = new Map();
  const readySockets = new Set();
  let lastReconnect = -Infinity;
  const send = (client, message) => {
    if (client.readyState !== 1) return false;
    if (client.bufferedAmount > maxBufferedAmount) { client.terminate(); return false; }
    try {
      client.send(typeof message === 'string' ? message : JSON.stringify(message), sendError => {
        if (sendError) client.terminate();
      });
      return true;
    } catch { client.terminate(); return false; }
  };
  const broadcast = message => {
    const encoded = JSON.stringify(message);
    for (const client of wss.clients) send(client, encoded);
  };
  const status = () => ({ t: 'status', udpPort,
    udpPorts: [...udpSockets].filter(([, socket]) => readySockets.has(socket)).map(([port]) => port).sort((a, b) => a - b) });
  const publishStatus = () => broadcast(status());
  const makeUdp = port => {
    const socket = new UDPPort({ localAddress: '0.0.0.0', localPort: port, metadata: true });
    socket.on('message', message => broadcast({ t: 'osc', address: message.address,
      args: message.args.map(argument => argument.value), udpPort: port }));
    socket.on('ready', () => {
      if (udpSockets.get(port) !== socket) return;
      readySockets.add(socket);
      log(`[osc-bridge] escuchando UDP ${port}`);
      publishStatus();
    });
    socket.on('error', cause => {
      error(`[osc-bridge] UDP ${port}: ${cause.message}`);
      broadcast({ t: 'error', message: `UDP ${port}: ${cause.message}` });
      publishStatus(); // A malformed packet does not close an otherwise healthy UDP input.
    });
    socket.on('close', () => {
      readySockets.delete(socket);
      if (udpSockets.get(port) === socket) udpSockets.delete(port);
      publishStatus();
    });
    return socket;
  };
  const openUdp = port => {
    if (!validPort(port)) return false;
    if (udpSockets.has(port) && port === udpPort) {
      publishStatus();
      return true; // Browser reconnects keep listeners intact.
    }
    udpPort = port;
    // Fixed inputs survive editor changes. Reuse their sockets if one becomes the primary port.
    const wanted = new Set([udpPort, parte2Port, abletonPort].filter(Boolean));
    for (const [currentPort, socket] of udpSockets) {
      if (wanted.has(currentPort)) continue;
      readySockets.delete(socket);
      socket.close();
      udpSockets.delete(currentPort);
    }
    for (const currentPort of wanted) {
      if (udpSockets.has(currentPort)) continue;
      const socket = makeUdp(currentPort);
      udpSockets.set(currentPort, socket);
      socket.open();
    }
    publishStatus();
    return true;
  };
  wss.on('connection', client => {
    client.isAlive = true;
    client.on('error', () => client.terminate());
    client.on('pong', () => { client.isAlive = true; });
    send(client, nativeMidi.getStatus()); // A new client must know the source before any note arrives.
    send(client, status());
    client.on('message', raw => {
      if (stopping) return;
      let message;
      try { message = JSON.parse(raw); } catch { return; }
      if (message?.t === 'ping') {
        send(client, { t: 'pong' });
      } else if (message?.t === 'rebind') {
        if (!openUdp(message.port)) send(client, { t: 'error', message: 'Puerto UDP inválido' });
      } else if (message?.t === 'reconnectMidi' && performance.now() - lastReconnect > 500) {
        lastReconnect = performance.now();
        nativeMidi.reconnect();
      }
    });
  });
  const heartbeat = setInterval(() => {
    for (const client of wss.clients) {
      if (!client.isAlive || client.bufferedAmount > maxBufferedAmount) { client.terminate(); continue; }
      client.isAlive = false;
      try { client.ping(); } catch { client.terminate(); }
    }
  }, heartbeatMs);
  const onMidi = message => broadcast(message);
  nativeMidi.on('message', onMidi);
  const shutdown = () => {
    if (stopping) return;
    stopping = true;
    clearInterval(heartbeat);
    nativeMidi.stop(); // Publishes immediate release before closing clients.
    nativeMidi.off('message', onMidi);
    for (const client of wss.clients) client.terminate();
    for (const socket of udpSockets.values()) socket.close();
    udpSockets.clear();
    readySockets.clear();
    wss.close();
  };
  wss.on('error', cause => { error(`[osc-bridge] WebSocket: ${cause.message}`); shutdown(); onFatal(cause); });
  openUdp(udpPort);
  nativeMidi.start();
  log(`[osc-bridge] UDP ${[...udpSockets.keys()].join(' + ')} → ws://localhost:${wsPort}`);
  log(`[midi-bridge] ${nativeMidi.enabled ? 'Windows MIDI → pipe supervisado → WebSocket' : 'desactivado'}`);
  return { wss, nativeMidi, openUdp, broadcast, shutdown };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const bridge = createBridge({ onFatal: () => { process.exitCode = 1; } });
  process.once('SIGINT', bridge.shutdown);
  process.once('SIGTERM', bridge.shutdown);
  process.once('exit', () => bridge.nativeMidi.stop());
}
