import { createRenderer, showFatalError } from './render/Renderer.js';
import { Params } from './core/Params.js';
import { SceneManager } from './core/SceneManager.js';
import { Engine } from './core/Engine.js';
import { Keyboard } from './core/Keyboard.js';
import { Fullscreen } from './core/Fullscreen.js';
import { Settings } from './core/Settings.js';
import { SceneBar } from './core/SceneBar.js';
import { Layer2D } from './layers2d/Layer2D.js';
import { Layer3D } from './layers3d/Layer3D.js';
import { Compositor } from './render/Compositor.js';
import { MidiInput } from './io/MidiInput.js';
import { OscClient } from './io/OscClient.js';
import { Mapper } from './io/Mapper.js';
import { Bridge } from './io/Bridge.js';
import { STAGE } from './config/stage.js';
import { PERFILES } from './config/perfiles.js';
import { SCENES } from './scenes/index.js';
import { BASE } from './scenes/base.js';
import { RadianceController } from './radiance/RadianceController.js';
import { Parte2Controller } from './parte2/Parte2Controller.js';
import { PARTE2_SCENES } from './parte2/scenes.js';
import { ShowInputRouter } from './io/ShowInputRouter.js';

const SHOW_SCENES = [...SCENES, ...PARTE2_SCENES];

async function boot() {
  window.name = 'vis-salida';
  const { renderer, view } = await createRenderer();
  console.info('[vis] WebGPU listo · backend', renderer.backend.constructor.name);

  // El registro tiene que estar completo antes de crear nada (el editor pide el listado al arrancar).
  const params = new Params();
  Compositor.defineParams(params);
  SceneManager.defineParams(params, SHOW_SCENES);
  Layer2D.defineParams(params);
  Layer3D.defineParams(params);
  RadianceController.defineParams(params);
  Parte2Controller.defineParams(params);

  const ctx = { params, stage: STAGE, renderer, scenes: null, mapper: null, bridge: null, settings: null };

  // Se restaura antes de crear nada: los elementos leen los defaults ya corregidos.
  const settings = new Settings(params, SceneManager.ownedParams(SCENES, BASE));
  settings.load();
  ctx.settings = settings;

  const scenes = new SceneManager(ctx, SHOW_SCENES, BASE);
  ctx.scenes = scenes;
  scenes.init();

  const layer2d = new Layer2D(ctx);
  await layer2d.init();
  const layer3d = new Layer3D(ctx);
  await layer3d.init();

  const compositor = new Compositor(ctx, layer2d, layer3d);
  compositor.init();
  await compositor.warmup();

  const engine = new Engine(ctx, { layer2d, layer3d, compositor });
  engine.sim = layer3d.sim;
  engine.initFpsOverlay();
  ctx.engine = engine;
  const radiance = new RadianceController(ctx, view);
  ctx.radiance = radiance;
  // Preparar shaders, Worker, WASM y WAV antes de habilitar los cues del show.
  // Un fallo de Radiance se informa y permite seguir operando las escenas 1–23.
  await radiance.prepare().catch(() => {});
  const parte2 = new Parte2Controller(ctx);
  ctx.parte2 = parte2;
  await parte2.prepare().catch(() => {});

  // IO: todo lo que entra pasa por el Mapper, que solo escribe en Params.
  const mapper = new Mapper(ctx);
  ctx.mapper = mapper;
  await mapper.init();
  scenes.onSceneChange((id) => mapper.onSceneChange(id));
  ctx.input = new ShowInputRouter(ctx);

  const midi = new MidiInput({
    // MidiInput chooses one receiver per physical port and releases gates on loss.
    activateAllInputs: true,
    onMessage: (msg) => ctx.input.dispatch(msg),
    onReconnectNative: () => osc.reconnectMidi(),
    onInputsChange: (list) => bridge.midiInputs(list),
    onStatus: (status) => { ctx.sceneBar?.updateMidi(status); bridge.midiStatus(status); },
  });
  const osc = new OscClient({
    onMessage: (msg) => ctx.input.dispatch(msg),
    onMidi: (msg) => midi.receiveNative(msg),
    onMidiStatus: (status) => midi.setNativeStatus(status),
    onStatus: (status) => bridge.oscStatus(status),
  });

  const bridge = new Bridge(ctx, { midi, osc, mapper });
  ctx.bridge = bridge;
  Object.assign(ctx, { midi, osc });
  bridge.init();

  // Permission prompts and a temporarily unavailable driver cannot stop output.
  void midi.init();
  osc.connect();

  const sceneBar = new SceneBar(ctx);
  ctx.sceneBar = sceneBar;
  sceneBar.init();
  const fullscreen = new Fullscreen();
  ctx.fullscreen = fullscreen;

  new Keyboard(ctx, {
    onToggleFps: () => engine.toggleFps(),
    onToggleSceneBar: () => sceneBar.toggle(),
    onToggleNativeView: () => console.info(`[vis] vista ${view.toggleNative()}`),
    onToggleFullscreen: () => fullscreen.toggle(),
    onExitFullscreen: () => fullscreen.exit(),
  }).init();

  applyQualityPresets(params);
  applyPerfiles(params, settings);

  scenes.goto(SCENES[0].id, { transition: 0 });
  engine.start();

  window.vis = ctx;             // acceso desde la consola en desarrollo
  Object.assign(window.vis, { engine, layer2d, layer3d, midi, osc, settings });
  console.info('[vis] arrancado ·', params.list().length, 'params/actions ·', mapper.mappings.length, 'mapeos');
}

// Presets de calidad: un solo control para bajar carga si hace falta. Se persiste porque
// depende de la máquina, no del show.
// Menos partículas que antes en todos los escalones: los palitos ahora son ~2.7× más largos
// y ~1.7× más gruesos, así que con las cantidades viejas la caja se tapaba sola y volvía a
// verse como un bloque plano. Menos y más grandes = se ve el palito, la oclusión y el rumbo.
const QUALITY = {
  ultra: { count: 262144, bloom: true },
  high: { count: 131072, bloom: true },
  medium: { count: 65536, bloom: true },
  low: { count: 32768, bloom: false },
};

function applyQualityPresets(params) {
  const apply = (name) => {
    const preset = QUALITY[name];
    if (!preset) return;
    params.set('particles.count', preset.count);
    params.set('master.bloomEnabled', preset.bloom);
    localStorage.setItem('vis.quality', name);
  };
  params.onChange('master.quality', apply);
  const saved = localStorage.getItem('vis.quality');
  if (saved && QUALITY[saved]) params.set('master.quality', saved);
  apply(params.get('master.quality'));
}

// Perfiles de máquina (`config/perfiles.js`). Se aplican SÓLO cuando alguien cambia
// `master.perfil`, nunca al arrancar: al arrancar, Settings ya restauró cada ajuste por su
// cuenta (incluido lo que se haya retocado a mano después de elegir el perfil), y volver a
// aplicar la tabla le pasaría por encima a esos retoques. Por eso esto se registra después de
// `settings.load()`.
//
// Cada valor se guarda con `settings.record`, igual que si se hubiera movido en el editor: es
// lo que hace que el perfil sobreviva la recarga y los cambios de escena.
function applyPerfiles(params, settings) {
  const tocados = new Set(Object.values(PERFILES).flatMap(Object.keys));
  params.onChange('master.perfil', (nombre) => {
    const perfil = PERFILES[nombre];
    if (!perfil) return;
    for (const id of tocados) {
      if (!params.has(id)) { console.error(`[vis] el perfil ${nombre} lista un param que no existe: ${id}`); continue; }
      // Lo que este perfil no lista vuelve al valor de fábrica: así pasar de `macLiviano` a
      // `mac` (o a `completo`) no deja colgado nada del perfil anterior.
      const value = id in perfil ? perfil[id] : settings.fabrica.get(id);
      params.set(id, value, { immediate: true });
      settings.record(id, value);
    }
    // El propio selector también: si el cambio vino del editor el Bridge ya lo grabó, pero por
    // OSC, MIDI o consola no pasa por ahí y al recargar el panel mostraría otro perfil.
    settings.record('master.perfil', nombre);
    console.info(`[vis] perfil de máquina: ${nombre}`);
  });
}

boot().catch(showFatalError);
