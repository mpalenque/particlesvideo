export const INTRO_DNB_CUE = 67;

const unit = value => Math.min(1, Math.max(0, Number(value) || 0));

/** Cue 67 is DNB INTRO1. DNB INTRO uses 68 so repeated MIDI notes cannot
 * accidentally restart the intro or stand in for a new Ableton scene. */
export function enterShowBrightness(system, scene = system.params.get('scene.current'), { restart = false } = {}) {
  const cue = Number(scene);
  const newIntro = cue === INTRO_DNB_CUE && (restart || system.brightnessScene !== cue);
  system.brightnessScene = cue;
  if (cue > INTRO_DNB_CUE) system.fullVideoFade = 1;
  else if (newIntro || restart) system.fullVideoFade = 0;
  else system.fullVideoFade = unit(system.fullVideoFade);
  return system.fullVideoFade;
}

/** Only INTRO1 rises gradually. Later scenes are full brightness even when
 * entered directly or before the intro has completed its 60-second attack. */
export function advanceShowBrightness(system, dt) {
  const cue = Number(system.params.get('scene.current'));
  if (cue > INTRO_DNB_CUE) return (system.fullVideoFade = 1);
  const rising = cue === INTRO_DNB_CUE;
  const seconds = system.params.get(rising ? 'mix.fullVideoAttack' : 'mix.fullVideoDecay');
  const change = Math.max(0, Number(dt) || 0) * (rising ? 1 : -1);
  return (system.fullVideoFade = seconds <= 0 ? Number(rising) : unit(unit(system.fullVideoFade) + change / seconds));
}

/** Automation owns RGB brightness from INTRO1 onward. Video note gates retain
 * their separate opacity; a saved dim layer must not cap the intro or the show. */
export function showVideoBrightness(system, configuredBrightness = 1) {
  const cue = Number(system.params.get('scene.current'));
  if (cue > INTRO_DNB_CUE) return 1;
  return unit(system.fullVideoFade) * (cue === INTRO_DNB_CUE ? 1 : configuredBrightness);
}
