// El estado del show que guarda el navegador, versionado en el repo.
//
// Los mapeos MIDI/OSC, los ajustes del editor, la sesión de Parte 2 y el documento de Fluids viven
// en el localStorage de Chrome: por perfil y por dirección, o sea atados a UNA computadora. Hasta
// el 2026-12-09 pasarlos a otra máquina era bajar un JSON desde /respaldo.html y llevarlo a mano.
// Manuel lo cortó: «el mapeo sí o sí lo tenés que poner en el repo así se le carga al otro».
//
// Este plugin hace las dos puntas, sólo en el servidor de desarrollo, que es el que levantan los
// lanzadores (el build de producción no lo lleva, y ahí /respaldo.html avisa que no está):
//
//   guardar  POST /__respaldo/guardar     /respaldo.html manda el estado y queda escrito en
//                                         config/respaldo-show.json, listo para commit y push.
//   cargar   GET  /__respaldo/sembrar.js  un navegador SIN estado del show lo carga solo la primera
//                                         vez que abre cualquier página.
//            GET  /__respaldo/estado.json el archivo tal cual, para «Cargar el del repo».
//
// Por qué la carga va como script clásico inyectado en el <head> y no dentro del arranque del show:
// tiene que terminar ANTES de que cualquier módulo lea localStorage (Settings, Mapper, la sesión de
// Parte 2 y el documento de Fluids leen al construirse). Un script clásico en línea corre antes que
// los módulos, que son diferidos, y el <script src> que escribe con document.write frena el parser
// hasta que termina. Un await al tope de un módulo no alcanza: los módulos hermanos no lo esperan.
// Así no se toca ni una línea del arranque.
//
// Reglas de la carga automática, en este orden:
//   1. Si el navegador ya tiene la marca, nada: cuesta un getItem por carga.
//   2. Chrome headless (las herramientas de tools/) y ?sinrespaldo no se siembran nunca: miden y
//      prueban el show de fábrica con perfiles descartables, y un respaldo cargado les cambiaría
//      el resultado.
//   3. Si ya hay CUALQUIER clave del show, se anota «propio» y no se toca nada: la computadora que
//      ya tiene su estado no se pisa jamás sola. Traer lo del repo a un navegador con estado es una
//      decisión de quien opera, y para eso está el botón de /respaldo.html.
//   4. Recién ahí se escribe el respaldo, sin las claves que dependen de la máquina.

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const proyecto = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const RUTA_RESPALDO = 'config/respaldo-show.json';
// Vive en localStorage junto al estado, pero no es estado del show: /respaldo.html no la lista.
export const MARCA = 'vis.respaldo.repo';
// Todo lo que el show guarda empieza así. El filtro importa porque el origen es localhost:5173 y
// cualquier otro proyecto que haya corrido en ese puerto dejó sus claves en el mismo perfil: sin
// filtro terminarían en un repo público.
const PREFIJOS = ['vis.', 'parte2.'];
const esDelShow = (clave) => clave !== MARCA && PREFIJOS.some(p => clave.startsWith(p));

// El almacenamiento de un origen no pasa de unos 10 MB; el margen es por el escapado del JSON.
const TOPE_BYTES = 48 * 1024 * 1024;

const SEMILLA = `(function(){try{
var L=localStorage,M=${JSON.stringify(MARCA)};
if(L.getItem(M)!==null)return;
if(/HeadlessChrome/.test(navigator.userAgent)||/[?&]sinrespaldo(?:[=&]|$)/.test(location.search))return;
for(var i=0;i<L.length;i++){var k=L.key(i);if(k!==M&&(${PREFIJOS.map(p => `k.indexOf(${JSON.stringify(p)})===0`).join('||')})){L.setItem(M,'{"origen":"propio"}');return;}}
document.write('<script src="/__respaldo/sembrar.js"><\\/script>');
}catch(e){}})();`;

function validar(respaldo) {
  const claves = respaldo?.claves;
  if (respaldo?.formato !== 1 || !claves || typeof claves !== 'object' || Array.isArray(claves)) {
    throw new Error('no es un respaldo de /respaldo.html');
  }
  const limpias = Object.fromEntries(Object.entries(claves)
    .filter(([clave, valor]) => esDelShow(clave) && typeof valor === 'string')
    .sort(([a], [b]) => a.localeCompare(b)));
  if (!Object.keys(limpias).length) throw new Error('el respaldo no trae ninguna clave del show');
  const deMaquina = Array.isArray(respaldo.deMaquina)
    ? respaldo.deMaquina.filter(c => typeof c === 'string' && c in limpias).sort()
    : [];
  return {
    formato: 1,
    origen: String(respaldo.origen ?? ''),
    fecha: String(respaldo.fecha ?? new Date().toISOString()),
    plataforma: String(respaldo.plataforma ?? ''),
    deMaquina,
    claves: limpias,
  };
}

export async function leerRespaldo(archivo = path.join(proyecto, RUTA_RESPALDO)) {
  try { return validar(JSON.parse(await readFile(archivo, 'utf8'))); }
  catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function scriptDeSiembra(respaldo) {
  if (!respaldo) return '// No hay config/respaldo-show.json: no hay nada que cargar.\n';
  const transferibles = Object.fromEntries(
    Object.entries(respaldo.claves).filter(([clave]) => !respaldo.deMaquina.includes(clave)));
  const marca = { origen: 'repo', fecha: respaldo.fecha };
  const aviso = `claves del repo (${RUTA_RESPALDO}, guardado el ${respaldo.fecha.slice(0, 10)}).`;
  // El lanzador abre la salida y el editor casi a la vez: las dos páginas pueden llegar acá sin
  // haber visto la marca de la otra. Por eso se vuelve a mirar antes de escribir.
  return `(function(){try{
var M=${JSON.stringify(MARCA)};
if(localStorage.getItem(M)!==null)return;
var claves=${JSON.stringify(transferibles)};
var n=0;
for(var k in claves){localStorage.setItem(k,claves[k]);n++;}
var marca=${JSON.stringify(marca)};
marca.cargado=new Date().toISOString();
localStorage.setItem(M,JSON.stringify(marca));
console.info('[respaldo] Este navegador no tenía nada del show: se cargaron '+n+' '+${JSON.stringify(aviso)});
}catch(e){console.warn('[respaldo] No se pudo cargar el respaldo del repo:',e);}})();
`;
}

// Con `vite --host` el servidor escucha en toda la red, y un POST simple lo puede mandar cualquier
// página que el navegador tenga abierta. Escribir un archivo del repo sólo se le permite a la
// propia página del show, abierta en esta computadora.
function puedeEscribir(req) {
  const remoto = req.socket.remoteAddress ?? '';
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remoto)) return 'sólo desde esta computadora';
  let origen;
  try { origen = new URL(req.headers.origin ?? ''); } catch { return 'falta el origen'; }
  if (origen.host !== req.headers.host) return 'origen ajeno';
  if (!['localhost', '127.0.0.1', '[::1]'].includes(origen.hostname)) return 'origen ajeno';
  // application/json obliga al navegador a pedir permiso (preflight) si el pedido viene de otro
  // sitio, y acá ese permiso no se contesta.
  if (!String(req.headers['content-type'] ?? '').startsWith('application/json')) return 'tipo de contenido inesperado';
  return null;
}

async function cuerpo(req) {
  const partes = [];
  let total = 0;
  for await (const parte of req) {
    total += parte.length;
    if (total > TOPE_BYTES) throw new Error('el respaldo es demasiado grande');
    partes.push(parte);
  }
  return Buffer.concat(partes).toString('utf8');
}

function responder(res, estado, tipo, texto) {
  res.statusCode = estado;
  res.setHeader('Content-Type', `${tipo}; charset=utf-8`);
  // Nunca del caché: el archivo cambia con un git pull y la siembra tiene que ver el nuevo.
  res.setHeader('Cache-Control', 'no-store');
  res.end(texto);
}
const json = (res, estado, objeto) => responder(res, estado, 'application/json', JSON.stringify(objeto));

export function respaldoRepoPlugin({ archivo = path.join(proyecto, RUTA_RESPALDO) } = {}) {
  async function atender(req, res, next) {
    const ruta = (req.url ?? '').split('?')[0];
    if (req.method === 'GET' && ruta === '/sembrar.js') {
      return responder(res, 200, 'text/javascript', scriptDeSiembra(await leerRespaldo(archivo)));
    }
    if (req.method === 'GET' && ruta === '/estado.json') {
      const respaldo = await leerRespaldo(archivo);
      return respaldo ? json(res, 200, respaldo) : json(res, 404, { ok: false, error: `no existe ${RUTA_RESPALDO}` });
    }
    if (req.method === 'POST' && ruta === '/guardar') {
      const motivo = puedeEscribir(req);
      if (motivo) return json(res, 403, { ok: false, error: motivo });
      let respaldo;
      try { respaldo = validar(JSON.parse(await cuerpo(req))); }
      catch (error) { return json(res, 400, { ok: false, error: error.message }); }
      const texto = `${JSON.stringify(respaldo, null, 2)}\n`;
      // Escritura atómica: si se corta a la mitad, el respaldo anterior sigue entero.
      await mkdir(path.dirname(archivo), { recursive: true });
      await writeFile(`${archivo}.tmp`, texto);
      await rename(`${archivo}.tmp`, archivo);
      return json(res, 200, {
        ok: true, archivo: RUTA_RESPALDO, claves: Object.keys(respaldo.claves).length, bytes: Buffer.byteLength(texto),
      });
    }
    return next();
  }

  return {
    name: 'respaldo-repo',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__respaldo', (req, res, next) => {
        atender(req, res, next).catch(error => json(res, 500, { ok: false, error: error.message }));
      });
    },
    transformIndexHtml() {
      return [{ tag: 'script', children: SEMILLA, injectTo: 'head-prepend' }];
    },
  };
}
