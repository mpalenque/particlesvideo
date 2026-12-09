// Un solo lugar que sabe DÓNDE está Chrome y cómo se lo abre para medir o capturar.
//
// Hasta el 2026-12-09 cada herramienta de `tools/` traía pegada la ruta de Windows
// (`C:\Program Files\Google\Chrome\Application\chrome.exe`), así que en la Mac del show no
// arrancaba ninguna. La ruta se resuelve acá; el que necesita además una página ya conectada por
// CDP usa `abrirPagina`.
//
// Para apuntar a otro Chrome (Canary, Chromium, una versión fija) alcanza con la variable de
// entorno CHROME_PATH: gana sobre todo lo demás.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';

export const sleep = ms => new Promise(r => setTimeout(r, ms));

export function chromePath() {
  const pedido = process.env.CHROME_PATH;
  if (pedido) {
    if (existsSync(pedido)) return pedido;
    throw new Error(`CHROME_PATH apunta a un archivo que no existe: ${pedido}`);
  }
  const candidatos = process.platform === 'win32' ? [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  ] : process.platform === 'darwin' ? [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    join(homedir(), 'Applications', 'Google Chrome.app', 'Contents', 'MacOS', 'Google Chrome'),
  ] : [
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ];
  const hallado = candidatos.filter(Boolean).find(p => existsSync(p));
  if (!hallado) {
    throw new Error('No encuentro Google Chrome. Instalalo o indicá el ejecutable con la variable CHROME_PATH.\n'
      + `Busqué en:\n  ${candidatos.filter(Boolean).join('\n  ')}`);
  }
  return hallado;
}

// Lo mínimo para que una página de medición se comporte igual en las tres plataformas:
// WebGPU habilitado, sin los carteles del primer arranque y sin que Chrome le baje el ritmo a
// una pestaña que no está al frente (en headless no hay "frente" y los timers quedarían a 1 Hz).
export const FLAGS_BASE = [
  '--enable-unsafe-webgpu',
  '--no-first-run', '--no-default-browser-check',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows',
];

/**
 * Abre un Chrome propio (perfil temporal, puerto de depuración libre) y devuelve cómo hablarle.
 * `ventana: true` lo abre con ventana real: es lo único que mide la presentación en la salida
 * de video de verdad, que es lo que importa en la Mac.
 */
export async function abrirChrome({ ventana = false, ancho = 2688, alto = 1008, args = [], prefijoPerfil = 'vis-chrome-' } = {}) {
  const perfil = mkdtempSync(join(tmpdir(), prefijoPerfil));
  const proc = spawn(chromePath(), [
    ...(ventana ? [] : ['--headless=new']),
    '--remote-debugging-port=0', `--user-data-dir=${perfil}`,
    ...FLAGS_BASE, `--window-size=${ancho},${alto}`, ...args, 'about:blank',
  ], { stdio: 'ignore', windowsHide: true });
  let salio = false;
  proc.on('exit', () => { salio = true; });

  const archivoPuerto = join(perfil, 'DevToolsActivePort');
  const limite = Date.now() + 30000;
  while (!existsSync(archivoPuerto)) {
    if (salio) throw new Error('Chrome se cerró antes de abrir el puerto de depuración');
    if (Date.now() > limite) { proc.kill(); throw new Error('Chrome no abrió el puerto de depuración en 30 s'); }
    await sleep(50);
  }
  // El archivo aparece antes de terminar de escribirse: se reintenta hasta leer un número.
  let puerto = 0;
  while (!puerto && Date.now() < limite) {
    puerto = Number(readFileSync(archivoPuerto, 'utf8').split('\n')[0]) || 0;
    if (!puerto) await sleep(30);
  }

  const cerrar = async () => {
    if (!salio) { proc.kill(); for (let i = 0; i < 60 && !salio; i++) await sleep(50); }
    // En Windows Chrome suelta los archivos del perfil un rato después de morir. Se borra SÓLO
    // la carpeta que creó este proceso, y si no se deja no es un error de la medición.
    for (let i = 0; i < 10; i++) {
      try { rmSync(perfil, { recursive: true, force: true }); return; } catch { await sleep(200); }
    }
  };
  return { proc, puerto, perfil, cerrar };
}

/**
 * Chrome + una página navegada a `url`, con lo que hace falta para manejarla:
 * `ev(expresión)`, `waitFor(expresión)`, `shot(archivo)`, `send(método CDP)`.
 *
 * `initScript` corre antes que cualquier script de la página (ahí se aísla MIDI/OSC).
 * `metricas: false` deja el tamaño real de la ventana en vez de emular 2688 × 1008 a dpr 1.
 */
export async function abrirPagina({ url, initScript = '', ventana = false, metricas = !ventana, ancho = 2688, alto = 1008,
  args = [], prefijoPerfil, permisos = ['midi', 'midiSysex'] } = {}) {
  const chrome = await abrirChrome({ ventana, ancho, alto, args, prefijoPerfil });
  const errores = [], logs = [];
  let ws, id = 0;
  const pendientes = new Map();
  try {
    const objetivos = await (await fetch(`http://127.0.0.1:${chrome.puerto}/json/list`)).json();
    const pagina = objetivos.find(o => o.type === 'page');
    if (!pagina) throw new Error('Chrome no expuso ninguna página');
    ws = new WebSocket(pagina.webSocketDebuggerUrl, { perMessageDeflate: false });
    await new Promise((ok, mal) => { ws.once('open', ok); ws.once('error', mal); });
  } catch (error) { await chrome.cerrar(); throw error; }

  ws.on('message', crudo => {
    const m = JSON.parse(crudo);
    if (m.id && pendientes.has(m.id)) {
      const { ok, mal, reloj } = pendientes.get(m.id);
      pendientes.delete(m.id); clearTimeout(reloj);
      if (m.error) mal(new Error(m.error.message)); else ok(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      errores.push(d.exception?.description || d.text);
    } else if (m.method === 'Runtime.consoleAPICalled') {
      const texto = m.params.args.map(a => a.value ?? a.description ?? '').join(' ');
      logs.push({ tipo: m.params.type, texto });
      if (m.params.type === 'error') errores.push(texto);
    }
  });
  ws.on('close', () => {
    for (const { mal, reloj } of pendientes.values()) { clearTimeout(reloj); mal(new Error('Chrome cerró la conexión')); }
    pendientes.clear();
  });

  const send = (method, params = {}, ms = 120000) => new Promise((ok, mal) => {
    const n = ++id;
    const reloj = setTimeout(() => { pendientes.delete(n); mal(new Error(`CDP sin respuesta: ${method}`)); }, ms);
    pendientes.set(n, { ok, mal, reloj });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const ev = async (expression, ms) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true }, ms);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const waitFor = async (expression, ms = 60000) => {
    const limite = Date.now() + ms;
    for (;;) {
      // Una navegación en curso tira error de contexto: no es que la condición sea falsa.
      try { if (await ev(expression)) return; } catch { /* se reintenta */ }
      if (Date.now() > limite) throw new Error(`No se cumplió en ${ms} ms: ${expression}`);
      await sleep(100);
    }
  };
  const shot = async archivo => {
    const { writeFileSync } = await import('node:fs');
    const r = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(archivo, Buffer.from(r.data, 'base64'));
  };
  const cerrar = async () => { try { ws.close(); } catch { /* ya estaba cerrada */ } await chrome.cerrar(); };

  try {
    await send('Runtime.enable'); await send('Page.enable');
    if (initScript) await send('Page.addScriptToEvaluateOnNewDocument', { source: initScript });
    if (metricas) await send('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: 1, mobile: false });
    if (permisos.length && url) {
      // Sin esto Chrome pregunta por Web MIDI y en una corrida desatendida nadie contesta.
      await send('Browser.grantPermissions', { origin: new URL(url).origin, permissions: permisos }).catch(() => {});
    }
    if (url) await send('Page.navigate', { url });
  } catch (error) { await cerrar(); throw error; }
  return { ev, send, waitFor, shot, cerrar, errores, logs, url, chrome };
}
