import { LED_DISPLAY_PARAMETERS } from './display-profile.js';
import { isQuilomboCue } from './quilombo-mappings.js';

export const PARTE2_FIRST_CUE = 60;
export const PARTE2_LAST_CUE = 83;
export const NAMED_VIDEO_CUES = Object.freeze({
  81: Object.freeze({ scene: 81, clip: 64, name: 'BOSQUE', mode: 'loop' }),
  82: Object.freeze({ scene: 82, clip: 63, name: 'INCENDIO', mode: 'midi' }),
});
export const namedVideoCue = number => NAMED_VIDEO_CUES[Number(number)] || null;
export const scopedShowCue = number => !!namedVideoCue(number) || isQuilomboCue(number);
export const parte2CueName = number => namedVideoCue(number)?.name ?? (isQuilomboCue(number) ? 'QUILOMBO' : '');
export const effectiveShowScene = number => namedVideoCue(number) ? 68 : Number(number);

/** Only extend stock ranges; a learned scene source and its enable choice survive. */
export function hostedSceneMappings(rows) {
  return rows.map(row => {
    const source = row.source, range = source?.noteRange;
    const stock = row.id === 'vvvv.scene' && !row.learned && source?.kind === 'note' && source.channel === 10
      && source.note == null && !source.notes && ((range?.[0] === 0 && range[1] === 71)
        || (range?.[0] === 60 && [80, 82, PARTE2_LAST_CUE].includes(range[1])));
    return stock ? { ...row, source: { ...source, noteRange: [PARTE2_FIRST_CUE, PARTE2_LAST_CUE] },
      label: 'Parte 2 — canal 10 / notas 60–83' } : row;
  });
}

const VIDEO_BASELINE = {
  'transport.playing': true, 'transport.sync': 'internal', 'scene.automation': true,
  'output.preview': 'composition', 'output.master': 1, 'fx.enabled': true,
  'mix.fullVideo': 1, 'mix.fullMilky': 0,
  'final.button': false, 'final.loop': false,
  'composition.fullVideo.enabled': true, 'composition.fullVideo.brightness': 1,
  'composition.fullVideo.blend': 'normal', 'composition.fullVideo.uvScaleX': 1,
  'composition.fullVideo.uvScaleY': .82, 'composition.fullVideo.uvX': 0,
  'composition.fullVideo.uvY': .06, 'composition.fullVideo.uvRotation': 0, 'composition.fullVideo.wrap': false,
  'composition.fullMilky.enabled': true, 'composition.stripes.enabled': true,
  'composition.overlay.enabled': false,
  'player.full.playing': true, 'player.full.speed': 1, 'player.full.slow': 0,
  'player.full.start': 0, 'player.full.end': 1, 'player.full.loop': true,
  'player.full.reverse': false, 'player.full.pingpong': false,
  // Reuse the LED layout without changing resolution or any Milky graph controls.
  ...Object.fromEntries(Object.entries(LED_DISPLAY_PARAMETERS).filter(([id]) =>
    id.startsWith('composition.fullVideo.') || id.startsWith('composition.view.'))),
  ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => [
    [`mix.stripes.${i}.video`, 0], [`mix.stripes.${i}.milky`, 0],
  ]).flat()),
};

const VIDEO_GATE_ROWS = {
  'vvvv.full.video': 'mix.fullVideo', 'vvvv.full.milky.gate': 'mix.fullMilky', 'vvvv.button': 'final.button',
  ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => [
    [`vvvv.video.${i}.gate`, `mix.stripes.${i}.video`],
    [`vvvv.milky.${i}.gate`, `mix.stripes.${i}.milky`],
  ]).flat()),
};

/** Keep the mapped value even while BOSQUE masks it. A VIDS note can arrive
 * just before scene 82, and the mapper still owns its held/released state. */
export function rememberNamedVideoControl(system, id, value, meta) {
  if (VIDEO_GATE_ROWS[meta.mappingId] !== id && !(meta.mappingId === 'vvvv.full.clip' && id === 'player.full.clip')) return;
  if (meta.normalized) {
    const spec = system.params.def(id), n = Math.max(0, Math.min(1, value));
    value = spec.type === 'bool' ? n >= .5 : spec.min + n * (spec.max - spec.min);
  }
  system.videoMidiControls ??= {};
  system.videoMidiControls[meta.mappingId] = value;
}

/** Only BOSQUE is latched. INCENDIO follows the original VIDS selection/gate. */
export function conflictsWithNamedVideo(system, id, meta) {
  return system.videoCue?.mode === 'loop' && ((id === 'player.full.clip' && meta.mappingId === 'vvvv.full.clip')
    || (id === 'mix.fullVideo' && meta.mappingId === 'vvvv.full.video'));
}

function activeVideoGates(system) {
  return Object.fromEntries(Object.entries(VIDEO_GATE_ROWS).map(([row, id]) => {
    const active = system.mapper?.states.get(row)?.active;
    const value = active ? system.videoMidiControls?.[row] ?? system.params.get(id) : id === 'final.button' ? false : 0;
    return [id, value];
  }));
}

export function enterNamedVideoCue(system, number) {
  const cue = namedVideoCue(number);
  if (!cue || system.videoCue?.scene === cue.scene) return false;
  if (!system.videoCue) {
    const values = { ...VIDEO_BASELINE, 'player.full.clip': cue.clip };
    system.videoCueSaved = {
      parameters: Object.fromEntries(Object.keys(values).map(id => [id, system.params.get(id)])),
      phase: system.decks[0].phase,
    };
  }
  const gates = cue.mode === 'midi' ? activeVideoGates(system) : {};
  const midiOpen = cue.mode === 'midi' && gates['mix.fullVideo'] > 0;
  const clip = midiOpen ? system.videoMidiControls?.['vvvv.full.clip'] ?? system.params.get('player.full.clip') : cue.clip;
  system.videoCue = cue;
  system.params.apply({ ...VIDEO_BASELINE, ...gates, 'player.full.clip': clip }, { source: 'named-video-cue', transient: true });
  // Preserve a shot that was already running before its scene note arrived.
  if (!midiOpen) system.params.set('player.full.seek', 0, { source: 'named-video-cue', transient: true });
  return true;
}

export function releaseNamedVideoCue(system) {
  if (!system.videoCue) return false;
  const saved = system.videoCueSaved;
  system.videoCue = null; system.videoCueSaved = null;
  system.params.apply(saved.parameters, { source: 'named-video-exit', transient: true });
  system.params.set('player.full.seek', saved.phase, { source: 'named-video-exit', transient: true });
  return true;
}

/** Saving a session must not bake a temporary cue's mixer/player overrides in. */
export function persistentVideoCueParameters(system) {
  return { ...system.params.snapshot({ persistent: true }), ...system.videoCueSaved?.parameters, ...system.quilombo?.saved.parameters };
}
