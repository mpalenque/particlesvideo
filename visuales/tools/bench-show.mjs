// Banco de medición del show: cuánto cuesta DE VERDAD cada escena, en cualquier máquina.
//
// Por qué existe. `walk-scenes` y `check-show-performance` miden fps y los ms de CPU del frame,
// y los dos números mienten para decidir si otra máquina aguanta: los fps están clavados al
// vsync (60 es 60 con la placa al 5 % o al 95 %) y los ms de CPU no incluyen lo que la GPU sigue
// dibujando después de que el JavaScript terminó. En la RTX 3090 todo da "60 fps, 2 ms" y eso no
// dice nada de una Mac con un tercio de la GPU.
//
// Este banco mide tres cosas por caso, siempre con la página a su ritmo normal:
//
//   real   Los intervalos reales entre frames con el motor intacto. Es la verdad de la máquina
//          donde corre: p50/p95/p99, el peor, y qué porcentaje se pasó de 20 ms.
//   serie  El costo de UN frame completo sin encimar con el siguiente: se espera a que la GPU
//          termine antes de arrancar otro. CPU + GPU + ida y vuelta al proceso de GPU. Es una
//          cota superior (no deja que CPU y GPU trabajen a la vez), pero vale para los tres
//          motores y es el número que escala: si acá da 3 ms, una GPU cinco veces más lenta
//          todavía entra en los 16,6.
//   gpu    El tiempo de GPU de cada pasada, con timestamp queries. En WebGPU (Parte 1 y Parte 2)
//          sale desglosado por pasada: se ve si pesa la simulación, el MSAA, el AO o el bloom.
//          En Fluids (WebGL2) sale un total por frame con EXT_disjoint_timer_query.
//
// El banco no toca el código del show: todo lo que engancha lo inyecta desde afuera, en un
// Chrome propio con perfil temporal (los valores de fábrica, no los ajustes guardados de nadie).
//
//   node tools/bench-show.mjs                          todo, contra http://localhost:5173
//   node tools/bench-show.mjs --grupos parte1          sólo las escenas 1–23 y 27–29
//   node tools/bench-show.mjs --escenas 10,21,23       sólo esas
//   node tools/bench-show.mjs --variantes base,sinMsaa,sinAo,p65k --escenas 12,21
//   node tools/bench-show.mjs --set render.msaa=false,ao.samples=8
//   node tools/bench-show.mjs --grupos fluids --variantes base,campo512 --tramos 3
//   node tools/bench-show.mjs --libre --escenas 12,14 --variantes base,sinMsaa,sinAo
//   node tools/bench-show.mjs --ventana --etiqueta m4pro --comparar docs/perf/base-rtx3090.json
//
// `--ventana` abre Chrome con ventana real en vez de headless: en la Mac es el modo que vale,
// con la ventana puesta en la salida del proyector (ver PLAN-MAC-M4PRO.md).
//
// `--libre` le saca a Chrome el vsync y el tope de 60 fps. Es el modo para COMPARAR variantes:
// con el tope puesto la GPU trabaja un rato y descansa, baja de frecuencia, y dos variantes que
// cuestan distinto terminan dando casi los mismos ms (medido en la 3090: sacar el AO bajaba el
// render y "subía" el cómputo, y el total no se movía). Sin tope la placa va al 100 % y el
// intervalo real entre frames ES el costo del frame. No sirve para saber si el show llega a 60:
// para eso se mide sin `--libre`.
//
// Trampas al leer los números:
//   · Un solo Chrome midiendo a la vez. Dos se pisan la GPU y los números bajan.
//   · No editar `src/` mientras corre contra `npm run dev`: el HMR recarga la página.
//   · Con poca carga la GPU baja de frecuencia y las escenas livianas dan "ms" inflados. Lo que
//     importa son las pesadas.
//   · `serie` no incluye lo que tarda el compositor del navegador en presentar.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirPagina, sleep } from './lib/chrome.mjs';

const raiz = dirname(dirname(fileURLToPath(import.meta.url)));

// ─── argumentos ─────────────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const valor = (nombre, defecto) => {
  const i = argv.indexOf(`--${nombre}`);
  if (i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--')) return argv[i + 1];
  const pegado = argv.find(a => a.startsWith(`--${nombre}=`));
  return pegado ? pegado.slice(nombre.length + 3) : defecto;
};
const bandera = nombre => argv.includes(`--${nombre}`);
const lista = texto => String(texto || '').split(',').map(s => s.trim()).filter(Boolean);

if (bandera('ayuda') || bandera('help')) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).map(l => l.slice(3)).join('\n'));
  process.exit(0);
}

const URL_PEDIDA = valor('url', 'http://localhost:5173');
const ETIQUETA = valor('etiqueta', process.platform === 'darwin' ? 'mac' : process.platform === 'win32' ? 'pc' : 'linux');
const GRUPOS = lista(valor('grupos', 'parte1,fluids,parte2'));
const ESCENAS = lista(valor('escenas', ''));
const SEG_REAL = Number(valor('segundos', 5));
const SEG_SERIE = Number(valor('serie', 4));
const SEG_GPU = Number(valor('gpu', 3));
const ASENTAR = Number(valor('asentar', 4));
const VENTANA = bandera('ventana');
const LIBRE = bandera('libre');
const CAPTURAS = bandera('capturas');
const COMPARAR = valor('comparar', '');
// La secuencia de la 25 dura 152 s y cuesta lo mismo de punta a punta (el campo de luz es de
// resolución fija): para comparar variantes alcanza con los primeros tramos.
const TRAMOS = Number(valor('tramos', 40));
const ARGS_CHROME = argv.filter(a => a.startsWith('--chrome=')).map(a => a.slice(9));
const sello = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
const SALIDA = resolve(raiz, valor('salida', join('performance-check', 'bench', `${ETIQUETA}-${sello}`)));

// Las palancas de calidad que ya existen como params. Cada variante es un juego de valores que
// se aplica ANTES de entrar a la escena y se devuelve al terminar. `@pixelRatio` no es un param:
// achica el buffer de dibujo de Parte 1 para simular una salida más chica que 2688 px.
const VARIANTES = {
  base: {},
  sinMsaa: { 'render.msaa': false },
  sinAo: { 'ao.enabled': false },
  ao8: { 'ao.samples': 8 },
  aoCuarto: { 'ao.resolutionScale': 0.25 },
  sinBloom: { 'master.bloomEnabled': false },
  p98k: { 'particles.count': 98304 },
  p65k: { 'particles.count': 65536 },
  p32k: { 'particles.count': 32768 },
  dormir: { 'particles.sleepHidden': true },
  campo512: { 'fluids.quality': 'balanced' },
  campo512ss15: { 'fluids.quality': 'balanced', 'fluids.supersample': 1.5 },
  campo256: { 'fluids.quality': 'safe' },
  ss15: { 'fluids.supersample': 1.5 },
  ss1: { 'fluids.supersample': 1 },
  escala07: { '@pixelRatio': 0.714 },       // 2688 → 1920 de ancho
};
const variantesPedidas = lista(valor('variantes', 'base'));
const SET = valor('set', '');
if (SET) {
  VARIANTES.set = Object.fromEntries(lista(SET).map(par => {
    const [id, crudo] = par.split('=');
    const v = crudo === 'true' ? true : crudo === 'false' ? false : Number.isNaN(Number(crudo)) ? crudo : Number(crudo);
    return [id, v];
  }));
  if (!argv.some(a => a.startsWith('--variantes'))) variantesPedidas.splice(0, variantesPedidas.length, 'set');
  else variantesPedidas.push('set');
}
for (const v of variantesPedidas) if (!VARIANTES[v]) { console.error(`Variante desconocida: ${v}. Hay: ${Object.keys(VARIANTES).join(', ')}`); process.exit(1); }

// ─── lo que se inyecta en la página ─────────────────────────────────────────────────────────

// Corre ANTES que cualquier script de la página.
function prepararPagina() {
  // Aislamiento: la medición no puede depender de qué puertos MIDI tenga la máquina ni de si
  // está el puente OSC. Mismo criterio que los `check-*` del proyecto.
  navigator.requestMIDIAccess = async () => ({ inputs: new Map(), outputs: new Map(), onstatechange: null });
  const WS = window.WebSocket;
  window.WebSocket = class {
    constructor(u, ...a) { if (!String(u).includes(':8081')) return new WS(u, ...a); this.readyState = 3; }
    send() {} close() {} addEventListener() {} removeEventListener() {}
  };

  // Contador de GPU para WebGPU. A cada pasada de render o de cómputo se le agregan dos marcas
  // de tiempo (principio y fin) y al terminar el frame se leen. Sirve igual para three (Parte 1)
  // y para el motor propio de Parte 2, que usa otro GPUDevice. Sólo cuenta mientras `on` está
  // en true, así el resto de la medición corre sin nada agregado.
  const P = window.__gpuProf = { on: false, devs: new Map(), firmas: new Map(), desbordes: 0, disponible: false };
  if (!navigator.gpu || !window.GPUAdapter) return;
  const CAP = 512;                     // 2 consultas por pasada → hasta 256 pasadas por frame
  const pedir = GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice = function (desc = {}) {
    const rasgos = new Set(desc.requiredFeatures || []);
    if (this.features.has('timestamp-query')) rasgos.add('timestamp-query');
    return pedir.call(this, { ...desc, requiredFeatures: [...rasgos] });
  };
  const crearEncoder = GPUDevice.prototype.createCommandEncoder;
  GPUDevice.prototype.createCommandEncoder = function (d) { const e = crearEncoder.call(this, d); e.__dev = this; return e; };
  // La vista no sabe de qué textura salió y hace falta para nombrar la pasada por su tamaño.
  const crearVista = GPUTexture.prototype.createView;
  GPUTexture.prototype.createView = function (d) {
    const v = crearVista.call(this, d); v.__tex = this; v.__mip = (d && d.baseMipLevel) || 0; return v;
  };
  const estado = dev => {
    let s = P.devs.get(dev);
    if (!s && dev.features.has('timestamp-query')) {
      s = { qs: dev.createQuerySet({ type: 'timestamp', count: CAP }), n: 0, pases: [], libres: [],
        res: dev.createBuffer({ size: CAP * 8, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC }) };
      P.devs.set(dev, s); P.disponible = true;
    }
    return s;
  };
  const firma = (tipo, d) => {
    if (tipo === 'compute') return 'cómputo';
    const colores = (d.colorAttachments || []).filter(Boolean);
    const v = colores[0] ? colores[0].view : d.depthStencilAttachment && d.depthStencilAttachment.view;
    const t = v && (v.__tex || v);
    if (!t || !t.width) return 'render ?';
    const mip = (v && v.__mip) || 0;
    return `render ${Math.max(1, t.width >> mip)}×${Math.max(1, t.height >> mip)} ${t.format}`
      + `${t.sampleCount > 1 ? ` MSAA×${t.sampleCount}` : ''}${colores.length > 1 ? ` MRT×${colores.length}` : ''}`;
  };
  for (const [nombre, tipo] of [['beginRenderPass', 'render'], ['beginComputePass', 'compute']]) {
    const original = GPUCommandEncoder.prototype[nombre];
    GPUCommandEncoder.prototype[nombre] = function (d) {
      if (P.on && this.__dev && !(d && d.timestampWrites)) {
        const s = estado(this.__dev);
        if (s && s.n + 2 <= CAP) {
          const i = s.n; s.n += 2;
          s.pases.push({ i, tipo, firma: firma(tipo, d || {}) });
          // Copia: three guarda y reusa sus descriptores, no se le puede dejar la marca puesta.
          d = { ...(d || {}), timestampWrites: { querySet: s.qs, beginningOfPassWriteIndex: i, endOfPassWriteIndex: i + 1 } };
        } else if (s) P.desbordes++;
      }
      return original.call(this, d);
    };
  }
  // Lee las marcas del frame que acaba de terminar. Devuelve los ms de cómputo y de render.
  P.resolver = async () => {
    let computo = 0, render = 0, pasadas = 0;
    for (const [dev, s] of P.devs) {
      if (!s.n) continue;
      const cuenta = s.n, pases = s.pases; s.n = 0; s.pases = [];
      const lectura = s.libres.pop() || dev.createBuffer({ size: CAP * 8, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
      const enc = crearEncoder.call(dev);
      enc.resolveQuerySet(s.qs, 0, cuenta, s.res, 0);
      enc.copyBufferToBuffer(s.res, 0, lectura, 0, cuenta * 8);
      dev.queue.submit([enc.finish()]);
      await lectura.mapAsync(GPUMapMode.READ, 0, cuenta * 8);
      const t = new BigUint64Array(lectura.getMappedRange(0, cuenta * 8).slice(0));
      lectura.unmap(); s.libres.push(lectura);
      for (const p of pases) {
        const ms = Number(t[p.i + 1] - t[p.i]) / 1e6;
        if (!(ms >= 0 && ms < 1000)) continue;      // pasada que no llegó a ejecutarse o reloj dado vuelta
        if (p.tipo === 'compute') computo += ms; else render += ms;
        pasadas++;
        const f = P.firmas.get(p.firma) || { ms: 0, n: 0 };
        f.ms += ms; f.n++; P.firmas.set(p.firma, f);
      }
    }
    return { computo, render, pasadas };
  };
}

// Corre cuando `window.vis` ya existe.
function instalarBanco() {
  const vis = window.vis, eng = vis.engine, P = window.__gpuProf;
  const B = window.__banco = { modo: 'libre', real: [], serie: [], gpu: [], errores: [], cuadros: 0, frames: 0 };
  const motor = B.motor = () => (vis.parte2 && vis.parte2.ownsFrame) ? 'parte2' : (vis.radiance && vis.radiance.ownsFrame) ? 'fluids' : 'parte1';
  const glFluids = () => { try { return vis.radiance.runtime.renderer.renderer.getContext(); } catch { return null; } };
  const macrotarea = () => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });

  // "La GPU terminó todo lo que le mandé". En WebGPU lo da la cola del device; en WebGL2 hay que
  // plantar una valla y consultarla de a una macrotarea (dentro de la misma tarea no cambia).
  const esperarGl = async gl => {
    const valla = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const desde = performance.now();
    for (;;) {
      await macrotarea();
      const e = gl.clientWaitSync(valla, 0, 0);
      if (e !== gl.TIMEOUT_EXPIRED || performance.now() - desde > 1000) break;
    }
    gl.deleteSync(valla);
  };
  const gpuLibre = () => {
    const m = motor();
    if (m === 'parte2') return vis.parte2.system.engine.device.queue.onSubmittedWorkDone();
    if (m === 'fluids') { const gl = glFluids(); return gl ? esperarGl(gl) : Promise.resolve(); }
    return vis.renderer.backend.device.queue.onSubmittedWorkDone();
  };

  // Intervalos reales: se cuelga del final de cada frame del motor, sin tocar el frame.
  const fpsOriginal = eng._updateFps.bind(eng);
  let anterior = 0;
  eng._updateFps = function (dt) {
    const ahora = performance.now();
    B.cuadros++;
    if (B.modo === 'real' && anterior) B.real.push([ahora - anterior, this.frameMs, this.simMs || 0, this.renderMs || 0]);
    anterior = ahora;
    fpsOriginal(dt);
  };

  // GPU de Fluids: una consulta de tiempo transcurrido alrededor de todo lo que el frame le
  // manda a WebGL. El frame de Fluids es sincrónico dentro del tick, por eso alcanza con abrir
  // la consulta antes y cerrarla apenas vuelve.
  let glConExt = null, ext = null;
  const tickGl = async tick => {
    const gl = glFluids();
    if (gl && glConExt !== gl) { glConExt = gl; ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); }
    if (!gl || !ext) { B.sinTimerGl = true; return tick(); }
    const q = gl.createQuery();
    gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
    const promesa = tick();
    gl.endQuery(ext.TIME_ELAPSED_EXT);
    await promesa;
    await esperarGl(gl);
    let listo = false;
    for (let i = 0; i < 60 && !listo; i++) { listo = gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE); if (!listo) await macrotarea(); }
    const cortado = gl.getParameter(ext.GPU_DISJOINT_EXT);
    const ms = listo && !cortado ? gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6 : -1;
    gl.deleteQuery(q);
    return ms;
  };

  // El tick medido reemplaza al del motor SÓLO en los modos `serie` y `gpu`. Lleva su propia
  // bandera de ocupado: el motor tiene un perro guardián que vuelve a llamar al tick si pasan
  // 500 ms sin frame, y no se tiene que encimar con una espera en curso.
  const tickOriginal = eng._tick.bind(eng);
  let ocupado = false;
  const tickMedido = async () => {
    if (ocupado) return;
    ocupado = true;
    try {
      const modo = B.modo, antes = B.cuadros;
      if (modo === 'serie') {
        const t0 = performance.now(); await tickOriginal();
        const t1 = performance.now(); await gpuLibre();
        const t2 = performance.now(); await gpuLibre();       // segunda espera, vacía: el piso de la ida y vuelta
        const t3 = performance.now();
        if (B.cuadros > antes && B.modo === 'serie') B.serie.push([t1 - t0, t2 - t1, t3 - t2]);
      } else if (modo === 'gpu') {
        if (motor() === 'fluids') {
          const ms = await tickGl(tickOriginal);
          if (ms >= 0 && B.cuadros > antes && B.modo === 'gpu') B.gpu.push([0, ms]);
        } else if (P && P.resolver) {
          P.on = true; await tickOriginal(); P.on = false;
          const r = await P.resolver();
          if (r.pasadas && B.cuadros > antes && B.modo === 'gpu') { B.gpu.push([r.computo, r.render]); B.frames++; }
        } else await tickOriginal();
      } else await tickOriginal();
    } catch (e) { B.errores.push(String((e && e.stack) || e)); if (P) P.on = false; }
    finally { ocupado = false; }
  };

  B.empezar = modo => {
    B.modo = modo;
    if (modo === 'serie' || modo === 'gpu') eng._tick = tickMedido; else delete eng._tick;
    if (modo === 'real') { B.real = []; anterior = 0; }
    if (modo === 'serie') B.serie = [];
    if (modo === 'gpu') { B.gpu = []; B.frames = 0; if (P) P.firmas.clear(); }
  };

  // Estímulos: lo que el show le manda a la escena mientras se mide (el kick, la acción
  // principal). Van por los mismos caminos que usa el show: acciones de Params y el parser MIDI.
  let relojes = [];
  B.estimulo = pares => {
    for (const r of relojes) clearInterval(r);
    relojes = [];
    for (const [ms, codigo] of pares || []) {
      const f = new Function(codigo);
      relojes.push(setInterval(() => { try { f(); } catch (e) { B.errores.push(`estímulo: ${e}`); } }, ms));
    }
  };
  // Una secuencia MIDI en loop (un clip de Ableton pasado a milisegundos).
  let secuencia = null;
  B.secuencia = (eventos, duracionMs) => {
    if (secuencia) clearInterval(secuencia);
    secuencia = null;
    if (!eventos) return;
    const inicio = performance.now();
    let i = 0, vuelta = 0;
    secuencia = setInterval(() => {
      const t = performance.now() - inicio, v = Math.floor(t / duracionMs), local = t - v * duracionMs;
      if (v !== vuelta) { for (; i < eventos.length; i++) vis.midi._parse({ data: eventos[i].d }); i = 0; vuelta = v; }
      for (; i < eventos.length && eventos[i].t <= local; i++) vis.midi._parse({ data: eventos[i].d });
    }, 4);
  };

  const est = valores => {
    if (!valores.length) return null;
    const s = [...valores].sort((a, b) => a - b), q = p => s[Math.min(s.length - 1, Math.floor(s.length * p))];
    const r3 = x => Math.round(x * 1000) / 1000;
    return { n: s.length, media: r3(s.reduce((a, b) => a + b, 0) / s.length), p50: r3(q(.5)), p95: r3(q(.95)), p99: r3(q(.99)), max: r3(s[s.length - 1]) };
  };
  // Los primeros frames de cada modo son la transición (cambia el tick, se crean las consultas).
  const sinArranque = a => a.slice(Math.min(8, Math.floor(a.length / 4)));

  B.terminar = () => {
    B.empezar('libre');
    const real = sinArranque(B.real), serie = sinArranque(B.serie), gpu = sinArranque(B.gpu);
    const pisos = serie.map(x => x[2]).sort((a, b) => a - b), piso = pisos.length ? pisos[Math.floor(pisos.length / 2)] : 0;
    const firmas = P ? [...P.firmas].map(([f, v]) => ({ pasada: f, ms: Math.round(v.ms / Math.max(1, B.frames) * 1000) / 1000, porFrame: Math.round(v.n / Math.max(1, B.frames) * 10) / 10 }))
      .sort((a, b) => b.ms - a.ms).slice(0, 14) : [];
    const salida = {
      motor: motor(),
      real: real.length ? {
        intervalo: est(real.map(x => x[0])),
        sobre20: Math.round(real.filter(x => x[0] > 20).length / real.length * 1000) / 10,
        sobre34: real.filter(x => x[0] > 34).length,
        cpu: est(real.map(x => x[1])), sim: est(real.map(x => x[2])), render: est(real.map(x => x[3])),
      } : null,
      serie: serie.length ? {
        cpu: est(serie.map(x => x[0])), espera: est(serie.map(x => x[1])), piso: Math.round(piso * 1000) / 1000,
        total: est(serie.map(x => Math.max(0, x[0] + x[1] - piso))),
      } : null,
      gpu: gpu.length ? {
        computo: est(gpu.map(x => x[0])), render: est(gpu.map(x => x[1])), total: est(gpu.map(x => x[0] + x[1])),
        pasadas: firmas, desbordes: P ? P.desbordes : 0,
      } : null,
      errores: B.errores.splice(0),
    };
    if (B.sinTimerGl) salida.sinTimerGl = true;
    return salida;
  };
}

// ─── casos ──────────────────────────────────────────────────────────────────────────────────

// El kick del show dispara un rayo en todas las escenas (donde no hay rayos no hace nada) y la
// acción principal es la barra espaciadora. `resetInBox` queda afuera a propósito: dispararlo
// cada dos segundos deja la masa siempre a medio nacer, que es el estado MÁS barato.
const ESTIMULO_PARTE1 = [
  [500, `vis.params.trigger('ray.spawn','random')`],
  [2000, `const m=vis.scenes.mainAction; if(!m) return; const [a,g]=Array.isArray(m)?m:[m,undefined]; if(a!=='particles.resetInBox') vis.params.trigger(a,g)`],
];
// Lo que JEJE FLUID le manda a la 26: kick, contratiempo (paso de losetas) y acentos.
const ESTIMULO_FLUIDS_26 = [
  [500, `vis.params.trigger('fluids.seq.pulse')`],
  [500, `vis.params.trigger('fluids.seq.step')`],
  [2000, `vis.params.trigger('fluids.seq.tile')`],
  [4000, `vis.params.trigger('fluids.seq.sweep')`],
];
// El kick y el redoblante que le llegan a Parte 2 por el canal 1.
const ESTIMULO_PARTE2 = [
  [500, `vis.midi._parse({data:[0x90,36,127]}); setTimeout(()=>vis.midi._parse({data:[0x80,36,0]}),120)`],
  [1000, `vis.midi._parse({data:[0x90,37,127]}); setTimeout(()=>vis.midi._parse({data:[0x80,37,0]}),120)`],
];

const P2_MEZCLAS = ['parte2.mix.fullVideo', 'parte2.mix.fullMilky', ...Array.from({ length: 6 }, (_, i) => [`parte2.mix.stripes.${i}.video`, `parte2.mix.stripes.${i}.milky`]).flat()];
const p2Franjas = tipo => Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`parte2.mix.stripes.${i}.${tipo}`, 1]));
// Parte 2 se mide por CAPAS, no por cue: el costo de un cue es la suma de las capas que tiene
// prendidas, y qué capas prende cada cue lo deciden las notas de Ableton, no la página.
const P2_CAPAS = [
  ['vacía', {}],
  ['video completo', { 'parte2.mix.fullVideo': 1 }],
  ['6 franjas de video', p2Franjas('video')],
  ['6 franjas Milky', p2Franjas('milky')],
  ['Milky completo · full1', { 'parte2.mix.fullMilky': 1, 'parte2.milky.full.preset': 'full1' }],
  ['Milky completo · full2', { 'parte2.mix.fullMilky': 1, 'parte2.milky.full.preset': 'full2' }],
  ['Milky completo · full3', { 'parte2.mix.fullMilky': 1, 'parte2.milky.full.preset': 'full3' }],
  ['Milky completo · fullsplash', { 'parte2.mix.fullMilky': 1, 'parte2.milky.full.preset': 'fullsplash' }],
  ['Milky completo · final + BOTÓN', { 'parte2.mix.fullMilky': 1, 'parte2.milky.full.preset': 'final', 'parte2.final.button': true, 'parte2.final.loop': true }],
  ['todo prendido', { 'parte2.mix.fullVideo': 1, ...p2Franjas('video'), ...p2Franjas('milky'), 'parte2.mix.fullMilky': 1,
    'parte2.milky.full.preset': 'final', 'parte2.final.button': true, 'parte2.final.loop': true, 'parte2.ink.enabled': true }],
];

// El clip real de QUILOMBO, leído de Ableton el 2026-09-09 (ver tools/check-parte2-quilombo.mjs).
function eventosQuilombo(bpm = 180) {
  const archivo = join(raiz, 'tools', 'fixtures', 'quilombo-midi.json');
  if (!existsSync(archivo)) return null;
  const f = JSON.parse(readFileSync(archivo, 'utf8')), beats = 20, canales = new Map([[30, 13], [28, 11], [10, 1]]);
  const msPorBeat = 60000 / bpm, eventos = [];
  f.noteTracks.forEach((pista, i) => {
    if (!canales.has(pista)) return;
    const canal = canales.get(pista) - 1;
    for (const n of f.notes.results[i].result.notes) {
      if (n.mute || n.velocity <= 0 || n.start_time < 0 || n.start_time >= beats) continue;
      eventos.push({ t: n.start_time * msPorBeat, d: [0x90 + canal, n.pitch, Math.max(1, Math.round(n.velocity))] });
      eventos.push({ t: Math.min(beats - 0.01, n.start_time + n.duration) * msPorBeat, d: [0x80 + canal, n.pitch, 0] });
    }
  });
  eventos.sort((a, b) => a.t - b.t || (a.d[0] & 0x10) - (b.d[0] & 0x10));
  return { eventos, duracionMs: beats * msPorBeat };
}

// ─── corrida ────────────────────────────────────────────────────────────────────────────────

async function servidor() {
  const responde = async url => { try { return (await fetch(url, { signal: AbortSignal.timeout(3000) })).ok; } catch { return false; } };
  if (await responde(URL_PEDIDA)) return { url: URL_PEDIDA, cerrar: async () => {} };
  if (argv.some(a => a.startsWith('--url'))) throw new Error(`No contesta nadie en ${URL_PEDIDA}`);
  // Nadie levantó `npm run dev`: se levanta un Vite propio con la configuración del proyecto
  // (hace falta para que sirva los medios de Parte 2), sin HMR.
  console.log(`No hay servidor en ${URL_PEDIDA}; levanto uno propio en el 5199…`);
  const { createServer } = await import('vite');
  const s = await createServer({ root: raiz, server: { host: '127.0.0.1', port: 5199, strictPort: true, hmr: false }, logLevel: 'error' });
  await s.listen();
  return { url: 'http://127.0.0.1:5199', cerrar: () => s.close() };
}

const srv = await servidor();
mkdirSync(SALIDA, { recursive: true });
const pagina = await abrirPagina({
  // sinrespaldo: con --ventana el Chrome no es headless y el perfil descartable se cargaría con el
  // respaldo del repo (tools/respaldo-repo.mjs); el banco mide el show de fábrica, como la base.
  url: `${srv.url}/?clean&sinrespaldo`, ventana: VENTANA, prefijoPerfil: 'vis-bench-',
  initScript: `(${prepararPagina.toString()})();`,
  // developer-features saca la cuantización de 100 µs de las timestamp queries.
  args: ['--enable-webgpu-developer-features', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    ...(LIBRE ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []), ...ARGS_CHROME],
});
const { ev, waitFor } = pagina;
const informe = { etiqueta: ETIQUETA, fecha: new Date().toISOString(), url: srv.url, ventana: VENTANA, libre: LIBRE,
  segundos: { asentar: ASENTAR, real: SEG_REAL, serie: SEG_SERIE, gpu: SEG_GPU }, entorno: null, casos: [] };
let fallo = null;

const medir = async (caso, { asentar = ASENTAR } = {}) => {
  const etiqueta = `${caso.grupo} · ${caso.nombre}${caso.variante && caso.variante !== 'base' ? ` [${caso.variante}]` : ''}`;
  if (asentar) await sleep(asentar * 1000);
  const telemetria = caso.grupo === 'fluids' ? `(()=>{const t=vis.radiance.runtime?.telemetry?.();return t?{particulas:t.particles,solverFrame:t.solverFrame,solverMs:t.solverMs,idaVueltaMs:t.roundTripMs,edadMs:t.snapshotAgeMs,escala:t.scale,resolucion:t.radianceResolution,memoriaMb:Math.round(t.memoryMb),dibujos:t.drawCalls,tiempo:vis.radiance.session?.time}:null})()` : null;
  const antes = telemetria ? await ev(telemetria) : null;
  await ev(`__banco.empezar('real')`); await sleep(SEG_REAL * 1000);
  const despues = telemetria ? await ev(telemetria) : null;
  if (SEG_SERIE > 0) { await ev(`__banco.empezar('serie')`); await sleep(SEG_SERIE * 1000); }
  if (SEG_GPU > 0) { await ev(`__banco.empezar('gpu')`); await sleep(SEG_GPU * 1000); }
  const r = await ev(`__banco.terminar()`);
  const extra = {};
  if (antes && despues) {
    extra.fluids = { ...despues, solverHz: Math.round((despues.solverFrame - antes.solverFrame) / SEG_REAL * 10) / 10, desde: antes.tiempo };
  } else if (caso.grupo === 'parte2') {
    extra.parte2 = await ev(`(()=>{const s=vis.parte2.system,c=s.compositionParams();return {escena:s.params.get('scene.current'),videoCompleto:c.fullVideo.opacity,milkyCompleto:c.fullMilky.opacity,preset:s.params.get('milky.full.preset'),franjasVideo:c.stripes.videoOpacity,franjasMilky:c.stripes.milkyOpacity,pasadas:s.stats.passes,cpuMs:Math.round(s.stats.cpuMs*100)/100,descartados:s.stats.dropped||0,medios:s.library?.stats,errores:s.diagnostics().errors.slice(0,3)}})()`).catch(e => ({ error: String(e) }));
  } else {
    extra.parte1 = await ev(`({particulas:vis.engine.sim?.numParticles ?? null, cuenta:vis.params.get('particles.count'), rayos:vis.params.get('rays.enabled')})`).catch(() => null);
  }
  const fila = { id: caso.id, grupo: caso.grupo, nombre: caso.nombre, variante: caso.variante || 'base', ...r, ...extra };
  informe.casos.push(fila);
  if (CAPTURAS) await pagina.shot(join(SALIDA, `${caso.id}${fila.variante !== 'base' ? `-${fila.variante}` : ''}.png`.replace(/[^\w.\-]+/g, '_'))).catch(() => {});
  const f = x => x == null ? '   —  ' : x.toFixed(2).padStart(6);
  console.log(`${etiqueta.padEnd(58).slice(0, 58)} real p50 ${f(r.real?.intervalo.p50)} p95 ${f(r.real?.intervalo.p95)} máx ${f(r.real?.intervalo.max)} >20ms ${String(r.real?.sobre20 ?? '—').padStart(5)}% | serie p50 ${f(r.serie?.total.p50)} p95 ${f(r.serie?.total.p95)} | gpu cómputo ${f(r.gpu?.computo.p50)} render ${f(r.gpu?.render.p50)}`);
  if (r.errores?.length) console.log(`   ! ${r.errores[0].split('\n')[0]}`);
  writeFileSync(join(SALIDA, 'bench.json'), JSON.stringify(informe, null, 1));
  return fila;
};

const aplicarVariante = async nombre => {
  const valores = VARIANTES[nombre];
  const previos = {};
  for (const [id, v] of Object.entries(valores)) {
    if (id === '@pixelRatio') { previos[id] = 1; await ev(`vis.renderer.setPixelRatio(${v}); window.dispatchEvent(new Event('resize'))`); continue; }
    previos[id] = await ev(`vis.params.get(${JSON.stringify(id)})`);
    await ev(`vis.params.set(${JSON.stringify(id)}, ${JSON.stringify(v)}, {immediate:true})`);
  }
  return async () => {
    for (const [id, v] of Object.entries(previos)) {
      if (id === '@pixelRatio') await ev(`vis.renderer.setPixelRatio(1); window.dispatchEvent(new Event('resize'))`);
      else await ev(`vis.params.set(${JSON.stringify(id)}, ${JSON.stringify(v)}, {immediate:true})`);
    }
  };
};

try {
  await waitFor('!!window.vis?.scenes && !!window.vis?.engine', 120000);
  await sleep(1500);
  await ev(`(${instalarBanco.toString()})()`);
  informe.entorno = await ev(`(async()=>{
    const a = await navigator.gpu?.requestAdapter?.(), i = a?.info || {};
    let gl = null; try { const c = document.createElement('canvas').getContext('webgl2'); const e = c.getExtension('WEBGL_debug_renderer_info'); gl = e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : c.getParameter(c.RENDERER); } catch {}
    const cuadros = await new Promise(ok => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 1000 ? requestAnimationFrame(f) : ok(n); }; requestAnimationFrame(f); });
    return { navegador: navigator.userAgent, plataforma: navigator.platform, nucleos: navigator.hardwareConcurrency,
      gpu: { fabricante: i.vendor, arquitectura: i.architecture, dispositivo: i.device, descripcion: i.description }, webgl: gl,
      timestampQuery: !!a?.features?.has('timestamp-query'), bc: !!a?.features?.has('texture-compression-bc'),
      dpr: devicePixelRatio, ventana: [innerWidth, innerHeight], pantalla: [screen.width, screen.height],
      buffer: [vis.renderer.domElement.width, vis.renderer.domElement.height], rafPorSegundo: cuadros,
      calidad: vis.params.get('master.quality') };
  })()`);
  console.log(`\n${ETIQUETA} · ${informe.entorno.gpu.descripcion || informe.entorno.webgl || 'GPU desconocida'} · rAF ${informe.entorno.rafPorSegundo}/s · buffer ${informe.entorno.buffer.join('×')}\n`);
  if (!informe.entorno.timestampQuery) console.log('Esta GPU/Chrome no expone timestamp-query: la columna de GPU de WebGPU va a salir vacía.\n');

  const todas = await ev(`vis.scenes.list().map(s=>({id:String(s.id),name:s.name}))`);
  const deParte1 = todas.filter(s => /^\d+$/.test(s.id) && ![24, 25, 26].includes(Number(s.id)))
    .filter(s => !ESCENAS.length || ESCENAS.includes(s.id));

  for (const variante of variantesPedidas) {
    const restaurar = await aplicarVariante(variante);
    const soloFluids = Object.keys(VARIANTES[variante]).every(id => id.startsWith('fluids.')) && variante !== 'base';
    const soloParte1 = Object.keys(VARIANTES[variante]).some(id => !id.startsWith('fluids.'));

    // ── Parte 1 ──
    if (GRUPOS.includes('parte1') && !soloFluids) {
      for (const s of deParte1) {
        await ev(`__banco.estimulo(null); vis.scenes.goto(${JSON.stringify(s.id)},{transition:0,force:true})`);
        await waitFor(`vis.scenes.current===${JSON.stringify(s.id)} && !vis.parte2?.ownsFrame && !vis.radiance?.ownsFrame`, 60000);
        await ev(`__banco.estimulo(${JSON.stringify(ESTIMULO_PARTE1)})`);
        await medir({ id: `e${s.id.padStart(2, '0')}`, grupo: 'parte1', nombre: `${s.id} ${s.name}`, variante });
      }
      await ev(`__banco.estimulo(null)`);
    }

    // ── Fluids: 24 previa, 25 la secuencia entera por tramos, 26 el final reactivo ──
    const pideFluids = ESCENAS.length ? ESCENAS.some(id => ['24', '25', '26'].includes(id)) : true;
    if (GRUPOS.includes('fluids') && pideFluids && !(soloParte1 && variante !== 'base' && !Object.keys(VARIANTES[variante]).some(id => id.startsWith('fluids.')))) {
      const ir = async id => {
        await ev(`vis.scenes.goto('${id}',{transition:0,force:true})`);
        await waitFor(`vis.scenes.current==='${id}' && vis.radiance.active && !vis.radiance.pending && !vis.radiance._switching`, 120000);
      };
      await ev(`__banco.estimulo(null)`);
      await ir('24');
      await medir({ id: 'f24', grupo: 'fluids', nombre: '24 previa', variante });
      await ir('25');
      await waitFor(`vis.radiance.session.playing`, 60000).catch(() => {});
      const duracion = await ev(`vis.radiance.session.duration || 152.694`);
      // La secuencia corre a su tiempo (el reloj es el audio de la página): cada tramo se mide
      // donde cae, sin saltos, y queda rotulado con el segundo en que arrancó.
      const tramo = SEG_REAL + SEG_SERIE + SEG_GPU + 1;
      for (let n = 0; n < TRAMOS; n++) {
        const t = await ev(`vis.radiance.session.time`);
        if (!(t >= 0) || t + tramo > duracion) break;
        await medir({ id: `f25-${String(Math.round(t)).padStart(3, '0')}`, grupo: 'fluids', nombre: `25 secuencia · desde ${Math.round(t)} s`, variante }, { asentar: n ? 0 : 1 });
      }
      await ir('26');
      await ev(`__banco.estimulo(${JSON.stringify(ESTIMULO_FLUIDS_26)})`);
      await medir({ id: 'f26', grupo: 'fluids', nombre: '26 final reactivo', variante });
      await medir({ id: 'f26b', grupo: 'fluids', nombre: '26 final reactivo · 20 s después', variante });
      await ev(`__banco.estimulo(null)`);
    }

    // ── Parte 2: por capas, más los cues con medio propio ──
    if (GRUPOS.includes('parte2') && variante === 'base' && (!ESCENAS.length || ESCENAS.some(id => id.startsWith('parte2')))) {
      const cue = async n => {
        await ev(`vis.midi._parse({data:[0x99,${n},127]})`);
        await waitFor(`vis.scenes.current==='parte2:${n}' && vis.parte2.active && !vis.parte2.switching`, 120000);
        await ev(`vis.midi._parse({data:[0x89,${n},0]})`);
      };
      await cue(72);
      await sleep(1500);
      await ev(`__banco.estimulo(${JSON.stringify(ESTIMULO_PARTE2)})`);
      const apagado = { ...Object.fromEntries(P2_MEZCLAS.map(id => [id, 0])), 'parte2.final.button': false, 'parte2.final.loop': false, 'parte2.ink.enabled': false };
      for (const [nombre, capas] of P2_CAPAS) {
        await ev(`for (const [id,v] of Object.entries(${JSON.stringify({ ...apagado, ...capas })})) vis.params.set(id, v, {immediate:true})`);
        await medir({ id: `p2-${nombre}`, grupo: 'parte2', nombre, variante });
      }
      await ev(`for (const [id,v] of Object.entries(${JSON.stringify(apagado)})) vis.params.set(id, v, {immediate:true}); __banco.estimulo(null)`);
      for (const [n, nombre] of [[81, '81 BOSQUE'], [82, '82 INCENDIO']]) {
        await cue(n);
        await ev(`__banco.estimulo(${JSON.stringify(ESTIMULO_PARTE2)})`);
        await medir({ id: `p2-cue${n}`, grupo: 'parte2', nombre, variante });
        await ev(`__banco.estimulo(null)`);
      }
      const q = eventosQuilombo();
      if (q) {
        await cue(83);
        await ev(`__banco.secuencia(${JSON.stringify(q.eventos)}, ${q.duracionMs})`);
        await medir({ id: 'p2-cue83', grupo: 'parte2', nombre: '83 QUILOMBO (clip real a 180 bpm)', variante });
        await ev(`__banco.secuencia(null)`);
      }
      await ev(`vis.scenes.goto('1',{transition:0,force:true})`);
      await waitFor(`vis.scenes.current==='1' && !vis.parte2.ownsFrame`, 30000).catch(() => {});
    }
    await restaurar();
  }
} catch (error) { fallo = error; console.error(`\nEl banco se cortó: ${error.message}`); }

informe.erroresDePagina = pagina.errores.filter(e => !/NotAllowedError|WebSocket|ws:\/\//i.test(String(e))).slice(0, 30);
await pagina.cerrar();
await srv.cerrar();

// ─── salida ─────────────────────────────────────────────────────────────────────────────────
const n2 = x => x == null ? '—' : x.toFixed(2);
const lineas = [`# Banco del show · ${informe.etiqueta} · ${informe.fecha.slice(0, 16).replace('T', ' ')}`, ''];
if (informe.entorno) {
  const e = informe.entorno;
  lineas.push(`- GPU: ${e.gpu.descripcion || e.webgl || '?'} (${e.gpu.fabricante || '?'} · ${e.gpu.arquitectura || '?'})`,
    `- ${e.navegador}`,
    `- ${informe.ventana ? 'Con ventana' : 'Headless'}${informe.libre ? ' · SIN tope de fps (modo de comparación)' : ''} · rAF ${e.rafPorSegundo}/s · buffer ${e.buffer.join('×')} · dpr ${e.dpr} · ventana ${e.ventana.join('×')}`,
    `- timestamp-query: ${e.timestampQuery ? 'sí' : 'NO'} · texturas BC: ${e.bc ? 'sí' : 'NO'}`,
    `- Tiempos en ms. real = intervalo entre frames con el motor intacto; serie = un frame completo esperando a la GPU; gpu = timestamp queries.`, '');
}
const base = COMPARAR && existsSync(resolve(raiz, COMPARAR)) ? JSON.parse(readFileSync(resolve(raiz, COMPARAR), 'utf8')) : null;
const deBase = fila => base?.casos.find(c => c.id === fila.id && c.variante === fila.variante);
for (const grupo of ['parte1', 'fluids', 'parte2']) {
  const filas = informe.casos.filter(c => c.grupo === grupo);
  if (!filas.length) continue;
  lineas.push(`## ${grupo}`, '',
    `| caso | variante | real p50 | p95 | máx | >20 ms | CPU frame | serie p50 | serie p95 | GPU cómputo | GPU render | GPU p95 |${base ? ' ×serie | ×GPU |' : ''}`,
    `|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|${base ? '---:|---:|' : ''}`);
  for (const c of filas) {
    const b = deBase(c);
    const razon = (x, y) => x != null && y ? `×${(x / y).toFixed(1)}` : '—';
    lineas.push(`| ${c.nombre} | ${c.variante} | ${n2(c.real?.intervalo.p50)} | ${n2(c.real?.intervalo.p95)} | ${n2(c.real?.intervalo.max)} | ${c.real ? `${c.real.sobre20} %` : '—'} | ${n2(c.real?.cpu.media)} | ${n2(c.serie?.total.p50)} | ${n2(c.serie?.total.p95)} | ${n2(c.gpu?.computo.p50)} | ${n2(c.gpu?.render.p50)} | ${n2(c.gpu?.total.p95)} |`
      + (base ? ` ${razon(c.serie?.total.p50, b?.serie?.total.p50)} | ${razon(c.gpu?.total.p50, b?.gpu?.total.p50)} |` : ''));
  }
  lineas.push('');
}
// El desglose por pasada de los casos más pesados: es lo que dice DÓNDE se va el tiempo.
const pesados = informe.casos.filter(c => c.gpu?.pasadas?.length).sort((a, b) => b.gpu.total.p50 - a.gpu.total.p50).slice(0, 8);
if (pesados.length) {
  lineas.push('## Dónde se va la GPU (los casos más pesados)', '');
  for (const c of pesados) {
    lineas.push(`**${c.nombre}${c.variante !== 'base' ? ` [${c.variante}]` : ''}** — ${n2(c.gpu.total.p50)} ms`, '',
      ...c.gpu.pasadas.filter(p => p.ms >= 0.005).map(p => `- ${p.ms.toFixed(3)} ms · ${p.pasada} (${p.porFrame} por frame)`), '');
  }
}
const conFluids = informe.casos.filter(c => c.fluids);
if (conFluids.length) {
  lineas.push('## Fluids: el solver (CPU, en un Worker)', '', '| caso | variante | partículas | solver Hz | ms por paso | ida y vuelta | escala | campo |', '|---|---|---:|---:|---:|---:|---:|---:|');
  for (const c of conFluids) lineas.push(`| ${c.nombre} | ${c.variante} | ${c.fluids.particulas} | ${c.fluids.solverHz} | ${n2(c.fluids.solverMs)} | ${n2(c.fluids.idaVueltaMs)} | ${c.fluids.escala} | ${c.fluids.resolucion ?? '—'} |`);
  lineas.push('');
}
if (informe.erroresDePagina.length) lineas.push('## Errores de la página', '', ...informe.erroresDePagina.map(e => `- ${String(e).split('\n')[0]}`), '');
writeFileSync(join(SALIDA, 'bench.json'), JSON.stringify(informe, null, 1));
writeFileSync(join(SALIDA, 'bench.md'), lineas.join('\n'));
console.log(`\nInforme: ${join(SALIDA, 'bench.md')}`);
if (fallo) process.exit(1);
