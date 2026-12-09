/**
 * Banco «ikeda»: presets Milky nuevos para la parte final (extensión web, 2026-09-09).
 *
 * Pedido de Manuel: más variedad de Milky como ruido y como desplazamiento, y que
 * ya estén "usándose" cuando llega la nota. Referencia: Ryoji Ikeda. Por eso todos
 * son blanco y negro estrictos (saturación 0, sin rojo), con direcciones fijas o
 * cardinales (nunca diagonales ni aleatorias continuas), y con el pulso de la
 * semilla atado al TEMPO (`fx.bpm`, 180 en el set) en vez de al segundo fijo del
 * patch: la textura respira con la negra antes de que se abra el gate.
 *
 * Dos reglas que salieron del panel de diseño y que hay que respetar al retocar:
 * - Líneas de 2 texels como mínimo. Un A de 560 × 896 se proyecta a 448 × 1008: en
 *   horizontal se comprime 0,8× y una línea de 1 texel se cae o parpadea en la pared.
 * - Grillas sólo ortogonales (`seedOrthogonal`): el wireframe original dibuja la
 *   diagonal FeralTic, y "sólo líneas rectas" no existe sin ese flag.
 *
 * Corren por `stepFull` (el grafo parametrizable de los FULL) a la resolución de
 * los A (800 × 1280 × escala), así se pueden usar en los seis bloques. Los cuatro
 * A originales (1a, 3a, 2a, splash) no se tocan: son el banco `original`, y es el
 * banco por DEFECTO. El de acá se elige a mano con `milky.bank`, y reemplaza el
 * índice de velocity 0..3 de las notas 6–11:
 *
 *   velocity → índice   original   ikeda
 *   0                   1a         trama     (retícula de 2 texels que colapsa al centro)
 *   1                   3a         barras    (barras horizontales, doble feedback en X)
 *   2                   2a         2a        (sin reemplazo: ver la nota del banco abajo)
 *   3                   splash     reticula  (SPLASH cuantizado a la corchea)
 *
 * El Milky completo (nota 13) NO tiene reemplazo en ningún índice: la nota de abajo
 * explica por qué.
 *
 * Los valores de arranque se verificaron con capturas (PLAN-PARTE2-FX.md); se
 * afinan en vivo desde `milky.<id>.*` como los demás.
 */
const A_RESOLUTION = [800, 1280];
const commonA = {
  fullLegacy: true, ikeda: true,
  originalResolution: A_RESOLUTION, originalTextureFormat: 'rgba8unorm',
  blendMode: 'exclusion', normalTechnique: 'normalMap', displaceTechnique: 'redGreenXY',
  displaceMapSmooth: 0, secondaryTechnique: 'redGreenXY', secondaryMapSmooth: 0,
  seed: 'quad', seedColor: [1, 1, 1, 1], seedBackground: [0, 0, 0, 1], seedSelection: 'internal',
  seedRotation: 0, seedScale: .81, seedAspectAlignment: 'fitIn', seedOrthogonal: true,
  seedPulsePeriod: 1, seedPulseFrames: 1, seedTrigger: 'periodic', seedPulseBeats: 1,
  outputStage: 'unsharp', feedbackSource: 'unsharp', hscb: null,
  ditherEnabled: true, postBlendEnabled: true, secondaryEnabled: true,
  flowBlur: .5, flowIterations: 1, saturation: 0, postBlendOpacity: 1,
  randomSequenceVerified: false,
};

export const IKEDA_A_PRESETS = [
  {
    ...commonA, id: 'trama', name: 'IKEDA · TRAMA', graph: '1a',
    description: 'Retícula blanca de 2 texels con 16 celdas, sin diagonales, estampada por negra; las anteriores se encogen al centro y el dither las corroe: un test pattern que colapsa.',
    // Sin flow (nada orgánico): el único movimiento es el zoom al centro del displace
    // principal (dirección (.006,.006)). SIN glow: con glow .3–.6 todo el bloque quedaba
    // gris mugriento (probado en capturas); sin glow y umbral 4 la grilla es blanca y nítida
    // sobre negro, y de las copias viejas sobreviven sólo trazos.
    seedWireframe: true, seedGridCells: 16, seedLineWidth: 2, seedScale: 2,
    ditherThreshold: 4, postBlendMode: 'disabled', postBlendEnabled: false,
    secondaryMode: 'flow', secondaryEnabled: false, secondaryAmount: 0, secondaryDirection: [1, 1],
    normalRadius: 1, normalDepth: -.14, displaceAmount: .25, direction: [.006, .006],
    opacity: .6, unsharpAmount: .8, unsharpShape: .24, hasSecondaryFeedback: false,
  },
  {
    ...commonA, id: 'barras', name: 'IKEDA · BARRAS', graph: '3a',
    description: 'Campo casi negro con barras blancas horizontales que se estiran y se cortan; sólo eje X.',
    // Umbral BAJO: sobrevive poco blanco y queda en barras aisladas. Todo el
    // desplazamiento es horizontal (dirección (1,0) en los dos feedbacks).
    seedScale: .6, ditherThreshold: 3.2,
    postBlendMode: 'reflect', postBlendBase: 'dither',
    secondaryMode: 'displace', secondaryAmount: -.01, secondaryDirection: [1, 0],
    normalRadius: 12, normalDepth: .46, displaceAmount: .06, direction: [1, 0],
    opacity: .7, unsharpAmount: 1, unsharpShape: .04, hasSecondaryFeedback: true,
    // El kick invierte el sentido del estiramiento; la snare lo vuelve columnas hasta la siguiente.
    kickFlipX: true, snareColumns: true,
  },
  {
    ...commonA, id: 'reticula', name: 'IKEDA · RETÍCULA', graph: 'splash',
    description: 'SPLASH cuantizado a la corchea: la estructura salta a una posición nueva cada 167 ms y se queda quieta.',
    // Igual que SPLASH pero la dirección aleatoria cambia en la corchea (no cada
    // segundo) y con la mitad de rango: se percibe como test pattern que cambia al
    // click, no como agua.
    seedScale: 1, ditherThreshold: 5.49,
    postBlendMode: 'reflect', postBlendBase: 'dither',
    secondaryMode: 'displace', secondaryAmount: .08, secondaryDirection: [.36, -.14],
    secondaryDirectionAnimation: 'randomSpread', randomDirectionWidth: .5, randomDirectionBeats: .5,
    normalRadius: 12, normalDepth: .46, displaceAmount: .03, direction: [-.3, -.3],
    opacity: .82, unsharpAmount: 1, unsharpShape: .04, hasSecondaryFeedback: true,
  },
];

const commonFull = {
  fullLegacy: true, ikeda: true,
  originalResolution: [3840, 1280], originalTextureFormat: 'rgba8unorm',
  blendMode: 'exclusion', normalTechnique: 'normalMap', displaceTechnique: 'redGreenXY',
  displaceMapSmooth: 0, secondaryTechnique: 'redGreenXY', secondaryMapSmooth: 0,
  seed: 'quad', seedColor: [1, 1, 1, 1], seedBackground: [0, 0, 0, 1], seedSelection: 'internal',
  seedRotation: 0, seedAspectAlignment: 'fitIn', seedOrthogonal: true,
  seedPulsePeriod: 1, seedPulseFrames: 1, seedTrigger: 'periodic', seedPulseBeats: 1,
  outputStage: 'unsharp', feedbackSource: 'unsharp', hscb: null,
  ditherEnabled: true, postBlendEnabled: true, secondaryEnabled: true,
  flowBlur: .5, flowIterations: 1, saturation: 0, postBlendOpacity: 1, randomSequenceVerified: false,
};

/**
 * El banco NO tiene presets para el Milky completo. Hubo dos, `horizonte` y `pixelFull`, y se
 * sacaron el 2026-09-09 después de verlos en la pared contra los del patch: al lado de la
 * estrella simétrica de FULL1 y del degradado con textura de FULL3, `horizonte` era un campo
 * plano de líneas horizontales con un rectángulo gris (Manuel: «se ve una línea horizontal en
 * vez del efecto completo») y `pixelFull` un damero estático que no se movía. El Milky completo
 * ocupa los 8 m de pared: es el peor lugar para un preset que no está a la altura. Comparación
 * lado a lado en `performance-check/parte2-fx/final/`.
 *
 * Por eso el banco del Milky completo es la IDENTIDAD: los cinco índices del selector siguen
 * dando los presets del patch, elija el banco que elija. Si algún día hay un FULL nuevo que
 * gane la comparación, se pone acá y se cambia el índice que corresponda.
 */
export const IKEDA_FULL_PRESETS = [];

export const IKEDA_PRESETS = [...IKEDA_A_PRESETS, ...IKEDA_FULL_PRESETS];
// Índice 2 = `2a` del patch: el preset `pixel` que estaba acá usaba el mismo grafo que
// `pixelFull` (dither por celdas de 8) y daba el mismo damero estático, así que se sacó.
export const IKEDA_A_BANK = ['trama', 'barras', '2a', 'reticula'];
export const IKEDA_FULL_BANK = ['full1', 'full3', 'full2', 'fullsplash', 'final'];
