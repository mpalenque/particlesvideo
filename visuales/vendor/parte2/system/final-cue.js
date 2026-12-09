/** Escena FINAL del set (cue 69): sólo el Milky completo.
 *
 * Su clip de VIDS manda una sola nota, la 13 (preset y compuerta del Milky completo).
 * No pide ninguna franja ni el video completo, así que cualquier imagen que aparezca ahí
 * es un resto de antes. Pasa de dos maneras y las dos se vieron en la pared:
 *   · una compuerta que quedó abierta porque su Note Off nunca llegó (notas de 5 ms, o
 *     notas que cruzan el final del loop de su clip);
 *   · un cue con estado propio —BOSQUE 81, INCENDIO 82, QUILOMBO 83— que guarda el
 *     mezclador al entrar y lo vuelve a aplicar al salir: si la franja estaba abierta en
 *     ese instante, al salir se reabre sola y ya no queda ninguna nota que la cierre.
 *
 * Por eso el cue cierra esas capas al entrar y además las mantiene en cero mientras dura,
 * en la composición de cada frame: así ni un Note On tardío ni una restauración pueden
 * volver a encenderlas. No toca el Milky completo ni la tinta —la nota 13 sigue mandando
 * su preset y su compuerta como siempre— ni ningún otro cue.
 */
export const FINAL_CUE = 69;
export const isFinalCue = number => Number(number) === FINAL_CUE;

const META = { source: 'final-cue', transient: true };
const TAU = Math.PI * 2;
const wave = (seconds, period, phase) => .5 + .5 * Math.sin(TAU * seconds / period + phase);
const mix = (from, to, amount) => from + (to - from) * amount;

/** Los cuatro controles recorren zonas útiles con períodos distintos para que el
 * movimiento no se lea como un único vaivén. La entrada gradual evita un salto al cue. */
export function finalAutoFx(scene, elapsed = 0, base = {}) {
  if (!isFinalCue(scene)) return null;
  const seconds = Math.max(0, Number(elapsed) || 0);
  const x = Math.min(1, seconds / 2.5);
  const fade = x * x * (3 - 2 * x);
  const target = {
    fx1: .28 + .5 * wave(seconds, 13, .35),
    fx2: .2 + .62 * wave(seconds, 17, 2.1),
    fx4: .06 + .56 * wave(seconds, 11, 4.2),
    warpAmount: -(.07 + .15 * wave(seconds, 23, 5.15)),
  };
  return Object.fromEntries(Object.entries(target).map(([id, value]) => [id,
    mix(Number.isFinite(Number(base[id])) ? Number(base[id]) : 0, value, fade)]));
}

/** Al entrar: deja el mezclador en cero para que el editor y el monitor MIDI digan lo
 * mismo que se ve. El valor es temporal, no se guarda en la sesión. */
export function enterFinalCue(system, number) {
  if (!isFinalCue(number)) return false;
  const values = { 'mix.fullVideo': 0 };
  for (let i = 0; i < 6; i++) {
    values[`mix.stripes.${i}.video`] = 0;
    values[`mix.stripes.${i}.milky`] = 0;
  }
  system.params.apply(values, META);
  return true;
}

/** Cada frame, después de la automatización, del cue de video y del QUILOMBO: el último
 * que escribe es el que manda. */
export function composeFinalCue(scene, composition) {
  if (!isFinalCue(scene)) return composition;
  composition.fullVideo.opacity = 0;
  for (let i = 0; i < 6; i++) {
    composition.stripes.videoOpacity[i] = 0;
    composition.stripes.milkyOpacity[i] = 0;
  }
  return composition;
}
