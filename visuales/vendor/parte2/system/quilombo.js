import { LED_DISPLAY_PARAMETERS } from './display-profile.js';

export const QUILOMBO_CLIPS = [45, 46, 47, 48, 52, 53, 54, 55, 56, 57, 58, 60, 61, 62];
export const QUILOMBO_FULL = ['full1', 'full3', 'full2', 'fullsplash'];
const VIDS_FX = ['slices', 'thirds', 'tear', 'cut'];
const BEAM_FX = ['slices', 'cut', 'thirds', 'tear', 'mute', 'cut'];
const ACCENT_FX = ['thirds', 'slices', 'cut', 'mute', 'tear'];
export const QUILOMBO_DRUM_FX = { 1: 'slices', 3: 'thirds', 5: 'cut', 8: 'mute', 38: 'cut',
  43: 'tear', 49: 'mute', 51: 'thirds', 52: 'slices', 53: 'tear' };
// These post effects replace image detail with generated pixels or binary data.
// Keep them off throughout this cue, including requests from ordinary PERC rows.
export const QUILOMBO_DISABLED_FX = ['noise', 'mosaic', 'threshold', 'barcode'];
const DECKS = ['player.full', ...Array.from({ length: 6 }, (_, i) => `players.${i}`)];
const META = { source: 'quilombo', transient: true };
const noteKey = (group, message) => `${group}:${message.deviceId ?? 'host'}:${message.channel}:${message.note}`;

/** Scoped performance state. The original Milky graphs and ordinary VIDS rows
 * keep running; this cue supplies image gates for the previously unused notes. */
export class QuilomboState {
  constructor(system) {
    this.system = system; this.held = new Map(); this.counts = { vids: 0, beam: 0, drum: 0 };
    const p = system.params;
    const values = {
      'transport.playing': true, 'transport.sync': 'internal', 'scene.automation': true,
      'output.preview': 'composition', 'output.master': 1, 'media.fallback': true,
      'fx.enabled': true, 'fx.intensity': 1, 'milky.warm': true, 'milky.autoSeed': true,
      'milky.bank': 'original', 'milky.fullBank': 'original', 'milky.bankRotate': 'off',
      'milky.full.preset': 'full1', 'milky.full.bypass': false, 'milky.externalSeed': false,
      'milky.full.ddsBlend': 0, 'mix.fullMilky': 0, 'mix.fullVideo': 0,
      'final.button': false, 'final.loop': false,
      'composition.fullVideo.enabled': true, 'composition.fullVideo.brightness': 1,
      'composition.fullMilky.enabled': true, 'composition.fullMilky.brightness': 1,
      'composition.fullVideo.blend': 'normal', 'composition.fullMilky.blend': 'normal',
      'composition.stripes.enabled': true, 'composition.stripes.videoBrightness': 1,
      'composition.stripes.milkyBrightness': 1, 'composition.stripes.blend': 'normal',
      'composition.overlay.enabled': false,
      ...Object.fromEntries(Object.entries(LED_DISPLAY_PARAMETERS).filter(([id]) => id.startsWith('composition.'))),
    };
    for (const effect of new Set([...VIDS_FX, ...BEAM_FX, ...ACCENT_FX, ...Object.values(QUILOMBO_DRUM_FX)])) {
      values[`fx.${effect}.enabled`] = true;
    }
    for (const effect of QUILOMBO_DISABLED_FX) values[`fx.${effect}.enabled`] = false;
    for (const [i, deck] of DECKS.entries()) {
      Object.assign(values, { [`${deck}.clip`]: QUILOMBO_CLIPS[i], [`${deck}.playing`]: true,
        [`${deck}.speed`]: 1, [`${deck}.slow`]: 0, [`${deck}.start`]: 0, [`${deck}.end`]: 1,
        [`${deck}.loop`]: true, [`${deck}.reverse`]: false, [`${deck}.pingpong`]: false });
    }
    for (let i = 0; i < 6; i++) {
      values[`mix.stripes.${i}.video`] = 0; values[`mix.stripes.${i}.milky`] = 0;
      values[`milky.stripes.${i}.preset`] = i % 4;
    }
    this.saved = { parameters: Object.fromEntries(Object.keys(values).map(id => [id, p.get(id)])),
      phases: system.decks.map(deck => deck.phase) };
    p.apply(values, META);
    for (const deck of DECKS) p.set(`${deck}.seek`, 0, META);
    system.engine.trigger('seed', QUILOMBO_FULL);
  }
  set(id, value) { this.system.params.set(id, value, META); }
  clip(prefix, index) { this.set(`${prefix}.clip`, QUILOMBO_CLIPS[index % QUILOMBO_CLIPS.length]); }
  full(index) {
    const id = QUILOMBO_FULL[index % QUILOMBO_FULL.length];
    this.set('milky.full.preset', id); this.system.engine.trigger('kick', [id]);
  }
  handle(group, message) {
    if (!['vids', 'beam', 'drum'].includes(group) || message?.kind !== 'note') return false;
    const key = noteKey(group, message);
    if (!message.on || !(message.velocity > 0)) { this.held.delete(key); return true; }
    const n = Number(message.note), count = ++this.counts[group];
    const state = { group, deviceId: message.deviceId, channel: message.channel, note: n,
      videoBlock: -1, milkyBlock: -1, fullVideo: 0, fullMilky: 0 };
    let effect;
    if (group === 'vids') {
      const phrase = Math.floor((count - 1) / 4);
      this.full(phrase); this.clip('player.full', phrase);
      // These notes touch end-to-start in Ableton. A gate on every one would
      // still draw FULL continuously: accent one hit, then expose three blocks.
      if ((count - 1) % 4 === 0) { state.fullVideo = .55; state.fullMilky = 1; }
      else {
        state.milkyBlock = (count - 1) % 6;
        this.set(`milky.stripes.${state.milkyBlock}.preset`, phrase % 4);
        this.system.engine.trigger('kick', [this.system.aIds()[phrase % 4]]);
      }
      effect = VIDS_FX[(count - 1) % VIDS_FX.length];
    } else if (group === 'beam' && n >= 43) {
      this.full(n - 43); this.clip('player.full', n + Math.floor(count / 4));
      if (n === 43 || n === 47) { state.fullVideo = .65; state.fullMilky = 1; }
      else {
        state.milkyBlock = n % 6;
        this.set(`milky.stripes.${state.milkyBlock}.preset`, (n - 43) % 4);
        this.system.engine.trigger('kick', [this.system.aIds()[(n - 43) % 4]]);
      }
      effect = ACCENT_FX[(n - 43) % ACCENT_FX.length];
      this.system.fx?.trigger('pulse');
    } else {
      const block = ((n % 6) + 6) % 6, family = Math.floor(n / 6) % 3;
      this.set(`milky.stripes.${block}.preset`, (Math.floor(n / 6) + count) % 4);
      if (group === 'drum') { state.milkyBlock = block; effect = QUILOMBO_DRUM_FX[n] ?? 'slices'; }
      else {
        if (family !== 1) { state.videoBlock = block; this.clip(`players.${block}`, n + Math.floor(count / 8)); }
        if (family !== 0) state.milkyBlock = block;
        effect = BEAM_FX[n % BEAM_FX.length];
      }
    }
    this.held.set(key, state);
    this.system.fx?.trigger(effect);
    return true;
  }
  releaseDevice(deviceId, channel) {
    for (const [key, note] of this.held) if ((deviceId == null || note.deviceId === deviceId)
      && (channel == null || note.channel === channel)) this.held.delete(key);
  }
  releaseAll() { this.held.clear(); }
  diagnostics() {
    let videoMask = 0, milkyMask = 0, fullVideoOpacity = 0, fullMilkyOpacity = 0;
    for (const note of this.held.values()) {
      if (note.videoBlock >= 0) videoMask |= 1 << note.videoBlock;
      if (note.milkyBlock >= 0) milkyMask |= 1 << note.milkyBlock;
      fullVideoOpacity = Math.max(fullVideoOpacity, note.fullVideo);
      fullMilkyOpacity = Math.max(fullMilkyOpacity, note.fullMilky);
    }
    return { counts: { ...this.counts }, held: this.held.size, videoMask, milkyMask, fullVideoOpacity, fullMilkyOpacity };
  }
  compose(p) {
    const state = this.diagnostics();
    // Prewarming runs the graphs without drawing a permanent background. Notes
    // own opacity; brightness stays at full gain even in the black intervals.
    p.fullMilky.enabled = true; p.fullMilky.brightness = 1;
    p.fullMilky.opacity = Math.max(p.fullMilky.opacity, state.fullMilkyOpacity);
    p.fullVideo.enabled = true; p.fullVideo.brightness = 1;
    p.fullVideo.opacity = Math.max(p.fullVideo.opacity, state.fullVideoOpacity);
    p.stripes.enabled = true;
    for (let i = 0; i < 6; i++) {
      if (state.videoMask & 1 << i) p.stripes.videoOpacity[i] = Math.max(p.stripes.videoOpacity[i], .85);
      if (state.milkyMask & 1 << i) p.stripes.milkyOpacity[i] = 1;
    }
  }
  restore() {
    this.releaseAll(); this.system.params.apply(this.saved.parameters, META);
    for (const [i, deck] of DECKS.entries()) this.system.params.set(`${deck}.seek`, this.saved.phases[i], META);
  }
}
