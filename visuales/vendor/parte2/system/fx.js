/**
 * Impulsos y bancos de Parte 2 (extensión web, no está en el patch vvvv).
 *
 * Un impulso es una envolvente disparada por una acción (nota MIDI): sube de
 * golpe, se sostiene `hold` segundos y cae en `release` segundos. Con release 0
 * el corte es seco, que es lo que pide la estética Ikeda: el efecto entra y sale
 * al click, sin fundidos que lo ablanden. El compositor lee `frame()` cada
 * frame y decide qué pasadas correr; esta clase no toca la GPU, así que se
 * prueba entera en Node.
 *
 * Todo lo aleatorio (qué mitad se corta, hacia dónde se desplaza una franja)
 * sale del PRNG determinista que le pasa el controlador: el mismo set de notas
 * da el mismo show, y por eso se puede ensayar.
 */
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export class Envelope {
  constructor({ hold = 0, release = 0 } = {}) {
    this.hold = hold; this.release = release;
    this.value = 0; this.age = Infinity; this.level = 0;
  }
  trigger(level = 1) { this.level = clamp(level); this.age = 0; this.value = this.level; return this; }
  advance(dt, { hold = this.hold, release = this.release } = {}) {
    if (!Number.isFinite(this.age)) return 0;
    this.age += Math.max(0, dt);
    if (this.age <= hold) this.value = this.level;
    else if (release > 0) {
      const t = clamp((this.age - hold) / release);
      // Caída exponencial: un release de 300 ms deja el efecto en 5 % al terminar,
      // en vez de arrastrar una cola lineal que se lee como "se apaga de a poco".
      this.value = t >= 1 ? 0 : this.level * Math.exp(-3 * t) * (1 - t);
    } else this.value = 0;
    if (this.value <= 0.001) { this.value = 0; this.age = Infinity; }
    return this.value;
  }
  get active() { return this.value > 0; }
}

/** Duración de una figura a un tempo dado. `beats` es en negras (1 = negra, .5 = corchea). */
export const beatsToSeconds = (beats, bpm) => beats * 60 / Math.max(1, Number(bpm) || 120);

/**
 * Registro de impulsos. Cada definición dice qué elige al azar al disparar y qué
 * hold/release tiene por defecto; los valores vivos vienen de los parámetros
 * públicos (`fx.<id>.hold`, `fx.<id>.release`, `fx.<id>.amount`) para que se
 * puedan mover por MIDI/OSC/editor sin tocar código.
 */
export class ImpulseBank {
  constructor(definitions, { random = Math.random } = {}) {
    this.random = random;
    this.defs = new Map(definitions.map(def => [def.id, def]));
    this.states = new Map(definitions.map(def => [def.id, { env: new Envelope(def), choice: {}, count: 0 }]));
  }
  ids() { return [...this.defs.keys()]; }
  has(id) { return this.defs.has(id); }
  state(id) { return this.states.get(id); }
  /** Dispara un impulso. `arg` es el argumento crudo de la acción (nota o número). */
  trigger(id, arg, context = {}) {
    const def = this.defs.get(id), state = this.states.get(id);
    if (!def) return null;
    state.count++;
    state.choice = def.choose ? def.choose(this.random, { ...context, arg, count: state.count, previous: state.choice }) : {};
    state.env.trigger(1);
    return state.choice;
  }
  /** Avanza todas las envolventes con los tiempos vivos que devuelve `timing(id)`. */
  advance(dt, timing = () => ({})) {
    for (const [id, state] of this.states) state.env.advance(dt, timing(id));
  }
  value(id) { return this.states.get(id)?.env.value ?? 0; }
  active() { return [...this.states].filter(([, state]) => state.env.active).map(([id]) => id); }
  release(id) {
    const states = id ? [this.states.get(id)].filter(Boolean) : [...this.states.values()];
    for (const state of states) { state.env.value = 0; state.env.age = Infinity; }
  }
}

/**
 * Bancos de presets Milky A para los seis bloques. El índice 0..3 que elige la
 * velocity de la nota (canal 13, notas 6–11) se conserva tal cual; el banco
 * decide a qué cuatro estados apunta. 'original' es el patch sin cambios.
 */
export const A_BANKS = {
  original: ['1a', '3a', '2a', 'splash'],
};
export const FULL_BANKS = {
  original: ['full1', 'full3', 'full2', 'fullsplash', 'final'],
};

export function registerBank(target, name, ids) {
  if (!Array.isArray(ids) || !ids.length) throw new TypeError(`El banco ${name} necesita una lista de presets.`);
  target[name] = [...ids];
  return target;
}

/**
 * Qué banco rige ahora. `mode` 'off' deja el elegido; 'cue' alterna con cada
 * cue de escena (contador de cues); 'kick' alterna cada `every` disparos del
 * impulso maestro. Siempre devuelve un nombre existente para que un JSON viejo
 * o una sesión con un banco borrado no rompa el render.
 */
export function resolveBank(banks, { selected = 'original', mode = 'off', counter = 0, every = 1, order = Object.keys(banks) } = {}) {
  const names = order.filter(name => banks[name]);
  if (!names.length) return 'original';
  if (mode === 'off' || names.length < 2) return banks[selected] ? selected : names[0];
  const start = Math.max(0, names.indexOf(selected));
  const steps = Math.floor(Math.max(0, counter) / Math.max(1, every));
  return names[(start + steps) % names.length];
}

/**
 * Tabla de impulsos. Tiempos por defecto pensados a 180 BPM: semicorchea 83 ms,
 * corchea 167 ms, negra 333 ms. `steps` cuantiza la caída en escalones (nunca una
 * curva continua: en Ikeda el evento es el flanco). `choose` decide al disparar lo
 * que después queda fijo durante todo el impulso: nada cambia frame a frame.
 */
const nextBlock = (previous, avoid) => { let block = ((previous ?? -1) + 1) % 6; if (block === avoid) block = (block + 1) % 6; return block; };
export const IMPULSES = [
  { id: 'cut', label: 'Corte a la mitad', hold: .167, release: 0, amount: 1, on: true,
    // arg 'v' fuerza corte vertical (línea horizontal, mitades en X); 'h' horizontal; sin arg alterna.
    choose: (random, ctx) => ({ axis: ctx.arg === 'v' ? 1 : ctx.arg === 'h' ? 0 : ctx.count % 2, position: .5, mode: 0, sign: random() < .5 ? -1 : 1 }) },
  // 18 bandas de 56 px; offsets en múltiplos de 56 para que la grilla de 448 cierre al terminar.
  { id: 'slices', label: 'Franjas cuantizadas', hold: .083, release: .083, steps: 2, amount: 1, on: true,
    choose: (random, ctx) => ({ seed: Math.floor(random() * 997), count: 18, axis: ctx.arg === 'v' ? 1 : 0 }) },
  // La banda del medio se corre un bloque entero (8 × 56 px) y vuelve en escalones 8 → 5 → 3.
  { id: 'thirds', label: 'Tercios', hold: .083, release: .25, steps: 3, amount: 1, on: true,
    choose: random => ({ sign: random() < .5 ? -1 : 1 }) },
  // Siempre 1 bit puro: lo que escalona es el NIVEL del umbral (.35 → .5 → .65), no una mezcla.
  { id: 'threshold', label: 'Umbral 1 bit', hold: .083, release: .167, steps: 3, amount: 1, on: true,
    choose: () => ({}) },
  { id: 'mosaic', label: 'Mosaico', hold: .083, release: .167, steps: 3, amount: 1, on: true,
    // 56 px = 8 celdas por bloque de 448; arg 'big' arranca en 112.
    choose: (random, ctx) => ({ base: ctx.arg === 'big' ? 112 : 56 }) },
  { id: 'mute', label: 'Bloque en negro', hold: .083, release: 0, amount: 1, on: true,
    // Round-robin 0→5: el orden se lee; nunca los seis a la vez (eso es blackout).
    choose: (random, ctx) => ({ block: nextBlock(ctx.previous?.block) }) },
  // Apagado por defecto: roza la banda que invierte en la 26. Se prende si Manuel lo quiere.
  { id: 'neg', label: 'Negativo de bloque', hold: .083, release: 0, amount: 1, on: false,
    // arg numérico = bloque (nota % 6); 'all' = cuadro entero; sin arg, round-robin sin repetir.
    choose: (random, ctx) => ctx.arg === 'all' ? { block: -1 }
      : { block: ctx.arg !== true && Number.isFinite(Number(ctx.arg)) ? Number(ctx.arg) % 6 : nextBlock(ctx.previous?.block, ctx.previous?.block) } },
  { id: 'freeze', label: 'Congelar cuadro', hold: .333, release: 0, amount: 1, on: true, capture: true, choose: () => ({}) },
  { id: 'barcode', label: 'Código de barras', hold: .167, release: 0, amount: 1, on: true,
    choose: (random, ctx) => ({ width: ctx.arg === 'fine' ? 2 : 4 }) },
  // Celdas de 14 px (divide 448 y 1008) y un cuarto de la imagen: ráfaga de dato, no estática de TV.
  { id: 'noise', label: 'Ruido binario', hold: .083, release: 0, amount: .25, on: true,
    choose: random => ({ seed: Math.floor(random() * 997), scale: 14 }) },
  // Desgarro: tres bandas de 24 px corridas un bloque entero, una tanda nueva cada semicorchea
  // durante 200 ms (la semilla cambia con el escalón, no frame a frame).
  { id: 'tear', label: 'Desgarro', hold: .2, release: 0, amount: 1, on: true,
    choose: (random, ctx) => ({ seed: Math.floor(random() * 997), axis: ctx.arg === 'v' ? 1 : 0 }) },
  { id: 'permute', label: 'Permutación de bloques', hold: .333, release: 0, amount: .5, on: false,
    choose: random => ({ seed: Math.floor(random() * 997) }) },
];
export const IMPULSE_IDS = IMPULSES.map(impulse => impulse.id);

/**
 * Nota de PERC (canal 2) → impulso y argumento. El set manda 36–49; 50–53 quedan para
 * Learn. Default editable: cada acción `fx.*` tiene además su nota pública en el canal 16.
 */
export const PERCUSSION_TABLE = {
  36: ['cut', 'h'], 37: ['tear'], 38: ['threshold'], 39: ['barcode'], 40: ['slices'], 41: ['mosaic'],
  42: ['mute'], 43: ['cut', 'v'], 44: ['thirds'], 45: ['noise'], 46: ['barcode', 'fine'], 47: ['mosaic', 'big'],
  48: ['neg'], 49: ['freeze'], 50: ['neg', 'all'], 51: ['permute'], 52: ['tear', 'v'], 53: ['slices', 'v'],
};

const quantize = (value, steps) => steps ? Math.ceil(clamp(value) * steps - 1e-6) / steps : value;
const bits = blocks => blocks.reduce((mask, block) => mask | (1 << block), 0);

/**
 * Estado vivo de los impulsos dentro del sistema Parte 2. Lee los parámetros
 * públicos (`fx.*`), recibe las acciones y produce los uniforms del compositor.
 */
export class FxState {
  constructor({ params, random = Math.random }) {
    this.params = params;
    this.bank = new ImpulseBank(IMPULSES, { random });
    this.warp = new Envelope({ hold: .083, release: .25 });
    this.captureHold = false; this.pulseCount = 0; this.cueCount = 0;
    this.heldBlocks = 0;
  }
  get enabled() { return this.params.get('fx.enabled') !== false; }
  intensity() { return this.params.get('fx.intensity') ?? 1; }
  impulseEnabled(id) { return this.enabled && this.params.get(`fx.${id}.enabled`) !== false; }
  amount(id) { return (this.params.get(`fx.${id}.amount`) ?? 1) * this.intensity(); }
  timing(id) { return { hold: this.params.get(`fx.${id}.hold`), release: this.params.get(`fx.${id}.release`) }; }

  /** Acciones `fx.*` y las señales originales que se reutilizan (kick1 → pulse, percussion → perc). */
  trigger(id, arg, meta = {}) {
    if (!this.enabled) return null;
    if (id === 'release') { this.bank.release(); this.warp.value = 0; this.warp.age = Infinity; return 'release'; }
    if (id === 'pulse') {
      this.pulseCount++;
      if (this.params.get('fx.pulse.warp') !== false && this.params.get('fx.warp.enabled') !== false) this.warp.trigger(1);
      const every = Math.max(1, Math.round(this.params.get('fx.pulse.every') ?? 4));
      if (this.params.get('fx.pulse.mute') !== false && this.pulseCount % every === 0) return this.fire('mute') ?? 'pulse';
      return 'pulse';
    }
    if (id === 'perc') {
      const note = Number(meta?.source?.note ?? arg);
      const entry = PERCUSSION_TABLE[note];
      if (!entry) return null;
      return this.fire(entry[0], entry[1] ?? (entry[0] === 'neg' ? note : undefined));
    }
    return this.fire(id, arg);
  }
  fire(id, arg) {
    if (!this.bank.has(id) || !this.impulseEnabled(id)) return null;
    this.bank.trigger(id, arg);
    if (this.bank.defs.get(id).capture) this.captureHold = true;
    return id;
  }
  /** Gates por bloque (canal 7 notas 1–6, `graphics.blocks.*`): congelan su bloque mientras se sostienen. */
  setHeldBlocks(mask) {
    if (mask && !this.heldBlocks) this.captureHold = true;
    this.heldBlocks = mask;
  }
  cue() { this.cueCount++; this.bank.release(); this.warp.value = 0; this.warp.age = Infinity; }
  advance(dt) {
    this.bank.advance(dt, id => this.timing(id));
    this.warp.advance(dt, { hold: this.params.get('fx.warp.hold') ?? .083, release: this.params.get('fx.warp.release') ?? .25 });
  }
  warpValue() { return this.enabled && this.params.get('fx.warp.enabled') !== false ? this.warp.value * (this.params.get('fx.warp.amount') ?? .25) : 0; }
  /** Envolvente cuantizada en escalones (1, 2/3, 1/3 con steps 3), sin la cantidad. */
  q(id) { return quantize(this.bank.state(id).env.value, this.bank.defs.get(id).steps); }
  level(id) { return this.q(id) * this.amount(id); }
  choice(id) { return this.bank.state(id).choice; }

  /** Uniforms del frame para `Compositor.post()`. `null` cuando no hay nada que dibujar ni congelar. */
  frame() {
    const capture = this.captureHold; this.captureHold = false;
    if (!this.enabled) return null;
    const active = this.bank.active();
    const frozenBlocks = this.params.get('fx.freeze.enabled') !== false ? this.heldBlocks : 0;
    if (!active.length && !frozenBlocks && !capture) return null;
    const geom = new Array(16).fill(0), color = new Array(16).fill(0);
    const on = id => active.includes(id) && this.impulseEnabled(id);
    // Corte: un bloque (448 px) si las mitades se corren en X, 224 px si se corren en Y.
    if (on('cut')) { const c = this.choice('cut'); geom[0] = this.level('cut') * (c.axis ? 448 / 2688 : 224 / 1008) * c.sign; geom[1] = c.axis; geom[2] = c.position; geom[3] = c.mode; }
    // Unidades de 56 px: tercios 8 (un bloque), franjas hasta 4 (224 px), desgarro 8 con
    // b.w = 2/3 (modo desgarro horizontal/vertical) y la semilla cambiando por semicorchea.
    if (on('thirds')) { const c = this.choice('thirds'); geom[4] = 8 * this.level('thirds') * c.sign; geom[5] = 3; geom[6] = -1; geom[7] = 0; }
    else if (on('tear')) { const c = this.choice('tear'); geom[4] = 8 * (this.amount('tear') > 0 ? 1 : 0); geom[5] = 42; geom[6] = c.seed + Math.floor(this.bank.state('tear').env.age / .083); geom[7] = 2 + c.axis; }
    else if (on('slices')) { const c = this.choice('slices'); geom[4] = 4 * this.level('slices'); geom[5] = c.count; geom[6] = c.seed; geom[7] = c.axis; }
    if (on('mosaic')) { const c = this.choice('mosaic'); const size = Math.round(c.base * this.level('mosaic')); geom[8] = size >= 2 ? size : 0; }
    if (on('permute')) { const c = this.choice('permute'); geom[10] = this.level('permute'); geom[11] = c.seed; }
    if (on('freeze')) { geom[12] = Math.min(1, this.level('freeze')); geom[15] = 0; }
    else if (frozenBlocks) { geom[12] = 1; geom[15] = frozenBlocks; }
    if (on('neg')) { const c = this.choice('neg'); color[0] = this.level('neg'); color[1] = c.block < 0 ? 0 : bits([c.block]); }
    // Umbral: 1 bit siempre; el nivel sube .35 → .5 → .65 con los escalones (la imagen se quema a datos).
    if (on('threshold')) { color[2] = this.amount('threshold') > 0 ? 1 : 0; color[3] = .35 + (1 - this.q('threshold')) * .45; }
    color[5] = this.params.get('fx.mono') ?? 0;
    if (on('mute')) { const c = this.choice('mute'); color[9] = this.level('mute'); color[14] = bits([c.block]); }
    if (on('noise')) { const c = this.choice('noise'); color[10] = this.level('noise'); color[11] = c.seed; color[12] = c.scale; color[13] = 0; }
    if (on('barcode')) { const c = this.choice('barcode'); color[15] = this.level('barcode') > 0 ? c.width : 0; }
    const anything = geom.some((value, i) => value !== 0 && i !== 15) || color.some((value, i) => value !== 0 && i !== 5);
    return { active: !!anything, captureHold: capture, geom, color };
  }
}
