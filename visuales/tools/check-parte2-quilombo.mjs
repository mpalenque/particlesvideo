import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { browser, sleep } from './radiance-browser.mjs';

const production = process.argv.includes('--production');
const directory = resolve('performance-check/quilombo-correction');
const fixturePath = resolve(process.argv.find(arg => arg.startsWith('--pattern='))?.slice(10)
  || 'tools/fixtures/quilombo-midi.json');
const fixtureBytes = readFileSync(fixturePath);
const fixture = JSON.parse(fixtureBytes);
const beats = 20;
// The source snapshot is read-only. Its scene note 69 is replaced by the new
// cue 83 in this isolated replay; the three musical tracks retain their notes.
const channels = new Map([[30, 13], [28, 11], [10, 1]]);
const tracks = fixture.noteTracks.flatMap((track, index) => {
  if (!channels.has(track)) return [];
  const clip = fixture.notes.results[index].result;
  return [{ track, channel: channels.get(track), name: clip.clip_name, length: clip.length,
    notes: clip.notes.filter(note => !note.mute && note.velocity > 0 && note.start_time >= 0 && note.start_time < beats) }];
});
assert.equal(tracks.length, 3, 'Expected VIDS, BEAM and DRUM in the Ableton snapshot');
const events = tracks.flatMap(track => track.notes.flatMap(note => [
  { beat: note.start_time, channel: track.channel, note: note.pitch, velocity: Math.round(note.velocity), on: true },
  { beat: Math.min(beats, note.start_time + note.duration), channel: track.channel, note: note.pitch, velocity: 0, on: false },
])).sort((a, b) => a.beat - b.beat || Number(a.on) - Number(b.on));
const releases = [...new Set(events.map(event => `${event.channel}/${event.note}`))]
  .map(key => key.split('/').map(Number));
const expectedVidsPulses = events.filter(event => event.on && event.channel === 13 && event.note === 22).length;
const suffix = production ? '-production' : '';
mkdirSync(directory, { recursive: true });
const report = { date: new Date().toISOString(), production, checks: [], replays: [],
  fixture: { path: fixturePath, sha256: createHash('sha256').update(fixtureBytes).digest('hex'), beats,
    tracks: tracks.map(({ notes, ...track }) => ({ ...track, noteCount: notes.length })), events: events.length,
    expectedVidsPulses, scene: 83, tempos: [180, 140] } };
const check = (name, actual, predicate = Boolean) => {
  const pass = Boolean(predicate(actual)); report.checks.push({ name, pass, actual });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`);
  assert.ok(pass, `${name}: ${JSON.stringify(actual)}`);
};
let b;
try {
  b = await browser({ port: production ? 5198 : 5197, production, configLoader: 'native', base: '/?clean',
    profilePrefix: 'vis-parte2-quilombo-', cleanupProfile: true, disableCache: true,
    initScript: `navigator.requestMIDIAccess=async()=>({inputs:new Map(),onstatechange:null});
      const WS=window.WebSocket;window.WebSocket=class{constructor(u,...a){
        if(!String(u).includes(':8081'))return new WS(u,...a);this.readyState=3;}send(){}close(){}};
      window.videoAudioStarts=0;
      const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...a){videoAudioStarts++;return play.apply(this,a)};
      const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){videoAudioStarts++;return start.apply(this,a)};` });
  await b.waitFor('!!window.vis && !!vis.parte2.system', 60000);
  await b.ev(`window.quilomboEvents=${JSON.stringify(events)};window.quilomboReleases=${JSON.stringify(releases)};
    window.releaseQuilomboNotes=()=>{for(const [channel,note] of quilomboReleases)
      vis.midi._parse({data:[0x80+channel-1,note,0]});};
    window.quilomboState=()=>{const s=vis.parte2.system,p=s.compositionParams();return {
      scene:vis.scenes.current,diagnostics:s.quilombo?.diagnostics()??null,
      fullVideo:p.fullVideo.opacity,fullMilky:p.fullMilky.opacity,
      fullMilkyBrightness:p.fullMilky.brightness,fullMilkyHeight:p.fullMilky.height,
      stripeVideo:p.stripes.videoOpacity,stripeMilky:p.stripes.milkyOpacity,
      preset:s.params.get('milky.full.preset'),master:s.params.get('output.master'),fx:s.fx.enabled,
      resolution:s.params.get('output.resolution'),size:s.stats?.size,
      rejectedEffects:Object.fromEntries(['noise','mosaic','threshold','barcode'].map(id=>[id,
        {enabled:s.params.get('fx.'+id+'.enabled'),count:s.fx.bank.state(id).count}])),
      preview:s.params.get('output.preview'),pulse:s.fx.pulseCount,tear:s.fx.bank.state('tear').count,
      time:s.time,frame:s.stats?.frame,mediaFailures:s.library.stats.failures,
      decks:s.decks.map(d=>({requested:d.requestedClipIndex,clip:d.clip?.index,frame:d.frame,
        texture:d.texture?.clipId,status:d.status,substitute:d.substituteFor}))};};
    window.quilomboPixels=async()=>{const s=vis.parte2.system,p=await s.readback();let lit=0,sum=0,hash=2166136261;
      for(let i=0;i<p.length;i+=4){const value=p[i]+p[i+1]+p[i+2];sum+=value;if(value>10)lit++;
        hash=Math.imul(hash^p[i],16777619);hash=Math.imul(hash^p[i+1],16777619);hash=Math.imul(hash^p[i+2],16777619);}
      return {lit,litFraction:lit/(p.length/4),mean:sum/(p.length/4)/3,hash:hash>>>0};};`);
  const state = () => b.ev('quilomboState()');
  const pixels = () => b.ev('quilomboPixels()');
  const cue = async number => {
    await b.ev(`vis.midi._parse({data:[0x99,${number},127]});`);
    await b.waitFor(`vis.scenes.current==='parte2:${number}' && vis.parte2.active`, 30000);
  };
  await cue(70);
  await b.ev(`vis.parte2.system.params.apply({'output.master':0.12,'fx.enabled':false,
    'output.preview':'fullMilky','mix.fullMilky':1,'milky.full.preset':'final',
    'final.button':true,'final.loop':true,'composition.fullMilky.height':0.01,
    'composition.fullVideo.height':0.01,'composition.fullMilky.brightness':0.08,
    'player.full.playing':false,'player.full.loop':false,'player.full.start':0.2,'player.full.end':0.4});
    vis.params.set('master.brightness',0.2);`);
  const restoreIds = ['output.master', 'output.preview', 'fx.enabled', 'composition.fullMilky.height',
    'composition.fullMilky.brightness', 'composition.fullVideo.height', 'player.full.playing',
    'player.full.loop', 'player.full.start', 'player.full.end'];
  const baseline = await b.ev(`Object.fromEntries(${JSON.stringify(restoreIds)}.map(id=>[id,vis.parte2.system.params.get(id)]))`);

  for (const tempo of [180, 140]) {
    await cue(83);
    await b.waitFor('!!vis.parte2.system.quilombo', 20000);
    await b.ev(`vis.parte2.system.params.set('fx.bpm',${tempo});vis.parte2.system.params.set('transport.bpm',${tempo});`);
    await sleep(450);
    const initial = await state();
    check(`${tempo} BPM: QUILOMBO enters with full-size ready Milky, full brightness and closed note gates`, initial,
      s => s.scene === 'parte2:83' && !!s.diagnostics && s.fullMilky === 0 && s.fullVideo === 0
        && s.fullMilkyBrightness === 1 && Math.abs(s.fullMilkyHeight - 0.7061) < 0.001
        && s.master === 1 && s.fx && s.preview === 'composition'
        && s.resolution === '2688x1008' && s.size[0] === 2688 && s.size[1] === 1008);
    check(`${tempo} BPM: the output is black before the notes`, await pixels(), p => p.lit === 0 && p.mean === 0);
    const repeated = await b.ev(`(()=>{const s=vis.parte2.system,before=s.time;
      vis.midi._parse({data:[0x99,83,127]});vis.midi._parse({data:[0x89,83,0]});
      return {before,after:s.time,active:!!s.quilombo};})()`);
    check(`${tempo} BPM: repeated/released scene note preserves the running cue`, repeated,
      s => s.active && Number.isFinite(s.before) && s.before === s.after);

    await b.ev(`window.quilomboReplay={start:performance.now(),sent:0,maxLateMs:0,done:false};
      for(const event of quilomboEvents){const at=event.beat*60000/${tempo};setTimeout(()=>{
        quilomboReplay.maxLateMs=Math.max(quilomboReplay.maxLateMs,performance.now()-quilomboReplay.start-at);
        vis.midi._parse({data:[(event.on?0x90:0x80)+event.channel-1,event.note,event.velocity]});
        quilomboReplay.sent++;},at);}
      setTimeout(()=>{quilomboReplay.done=true;},${beats * 60000 / tempo + 100});`);
    const replay = { tempo, samples: [], captures: [] };
    const captureBeats = [3, 10, 17];
    let nextCapture = 0;
    for (;;) {
      await sleep(120);
      const sample = await b.ev(`(async()=>({elapsedMs:performance.now()-quilomboReplay.start,
        replay:{...quilomboReplay},state:quilomboState(),pixels:await quilomboPixels()}))()`);
      replay.samples.push(sample);
      if (nextCapture < captureBeats.length && sample.elapsedMs >= captureBeats[nextCapture] * 60000 / tempo) {
        const filename = `quilombo-${tempo}-beat${captureBeats[nextCapture]}${suffix}.png`;
        await b.shot(resolve(directory, filename)); replay.captures.push(filename); nextCapture++;
      }
      if (sample.replay.done) break;
      assert.ok(sample.elapsedMs < 20000, 'The 20-beat replay did not finish');
    }
    replay.final = await state();
    replay.visibility = { samples: replay.samples.length,
      visible: replay.samples.filter(s => s.pixels.lit > 1000).length,
      fraction: replay.samples.filter(s => s.pixels.lit > 1000).length / replay.samples.length,
      minLitFraction: Math.min(...replay.samples.map(s => s.pixels.litFraction)),
      maxLitFraction: Math.max(...replay.samples.map(s => s.pixels.litFraction)),
      fullscreenFraction: replay.samples.filter(s => s.state.fullMilky > 0 || s.state.fullVideo > 0).length / replay.samples.length,
      uniqueHashes: new Set(replay.samples.map(s => s.pixels.hash)).size };
    report.replays.push(replay);
    check(`${tempo} BPM: all 20 beats of VIDS/BEAM/DRUM were replayed`, replay.samples.at(-1).replay,
      r => r.sent === events.length && r.done);
    check(`${tempo} BPM: the pattern produces changing images and black intervals`, replay.visibility,
      v => v.samples >= 20 && v.fraction >= 0.35 && v.uniqueHashes >= 10 && v.minLitFraction < .5
        && v.fullscreenFraction <= .5);
    check(`${tempo} BPM: all three tracks reach the QUILOMBO mappings`, replay.final.diagnostics,
      d => d.counts.vids >= expectedVidsPulses && d.counts.beam > 0 && d.counts.drum > 0);
    check(`${tempo} BPM: DDS and Milky block layers both respond`, {
      video: replay.samples.filter(s => s.state.stripeVideo.some(v => v > 0)).length,
      milky: replay.samples.filter(s => s.state.stripeMilky.some(v => v > 0)).length,
      fullscreenDDS: replay.samples.filter(s => s.state.fullVideo > 0).length,
      presets: [...new Set(replay.samples.map(s => s.state.preset))],
    }, s => s.video > 0 && s.milky > 0 && s.fullscreenDDS > 0 && s.presets.length > 1);
    check(`${tempo} BPM: original drum effects continue responding`,
      { before: { pulse: initial.pulse, tear: initial.tear }, after: { pulse: replay.final.pulse, tear: replay.final.tear } },
      s => s.after.pulse > s.before.pulse && s.after.tear > s.before.tear);
    check(`${tempo} BPM: full brightness/effects remain active and media reads succeed`,
      replay.samples.map(s => ({ master: s.state.master, brightness: s.state.fullMilkyBrightness,
        fx: s.state.fx, failures: s.state.mediaFailures })),
      rows => rows.every(s => s.master === 1 && s.brightness === 1 && s.fx && s.failures === 0));
    check(`${tempo} BPM: no noise, mosaic, binary threshold, barcode or resolution reduction`,
      replay.samples.map(s => ({ effects: s.state.rejectedEffects, resolution: s.state.resolution, size: s.state.size })),
      rows => rows.every(s => Object.values(s.effects).every(fx => !fx.enabled && fx.count === 0)
        && s.resolution === '2688x1008' && s.size[0] === 2688 && s.size[1] === 1008));
    await b.ev('releaseQuilomboNotes()');
    await sleep(500);
    check(`${tempo} BPM: releasing all notes returns to black at full gain`,
      { state: await state(), pixels: await pixels() },
      s => s.state.fullMilky === 0 && s.state.fullVideo === 0
        && s.state.fullMilkyBrightness === 1 && s.pixels.lit === 0 && s.pixels.mean === 0);

    // Compare the same sustained block against the previous permanent FULL
    // background. Both readbacks retain the native resolution and full gain.
    await b.ev('vis.midi._parse({data:[0x9a,6,127]})');
    await sleep(200);
    const gatedBlock = await pixels();
    await b.ev("vis.parte2.system.params.set('mix.fullMilky',1)");
    await sleep(80);
    const oldBackground = await pixels();
    await b.ev("vis.parte2.system.params.set('mix.fullMilky',0);vis.midi._parse({data:[0x8a,6,0]})");
    check(`${tempo} BPM: a single Milky block leaves more black than the old permanent background`,
      { gatedBlock, oldBackground },
      p => p.gatedBlock.lit > 1000 && p.gatedBlock.litFraction < .25
        && p.oldBackground.litFraction > p.gatedBlock.litFraction + .005);
    await cue(68);
    check(`${tempo} BPM: leaving QUILOMBO removes its runtime and restores previous controls`,
      await b.ev(`({quilombo:!!vis.parte2.system.quilombo,
        parameters:Object.fromEntries(${JSON.stringify(restoreIds)}.map(id=>[id,vis.parte2.system.params.get(id)]))})`),
      s => !s.quilombo && restoreIds.every(id => s.parameters[id] === baseline[id]));
  }

  await cue(83);
  await b.ev('vis.midi._parse({data:[0x9c,22,100]});vis.midi._parse({data:[0x9a,44,127]});releaseQuilomboNotes()');
  await cue(81);
  await b.waitFor("vis.parte2.system.decks[0].texture?.clipId==='clip-64'");
  await b.ev('vis.midi._parse({data:[0x9c,12,119]});vis.midi._parse({data:[0x8c,12,0]})');
  check('QUILOMBO → BOSQUE preserves its fixed forest loop', await state(),
    s => !s.diagnostics && s.scene === 'parte2:81' && s.decks[0].requested === 64 && s.fullVideo === 1 && s.master === 1);
  await cue(82);
  check('BOSQUE → INCENDIO still waits for VIDS', await state(), s => !s.diagnostics && s.fullVideo === 0);
  await b.ev('vis.midi._parse({data:[0x9c,12,119]})');
  await b.waitFor("vis.parte2.system.decks[0].texture?.clipId==='clip-63'");
  check('INCENDIO still follows the fire VIDS Note On after QUILOMBO', await state(),
    s => s.decks[0].requested === 63 && s.fullVideo === 1);
  await b.ev('vis.midi._parse({data:[0x8c,12,0]})');
  check('INCENDIO still closes on VIDS Note Off after QUILOMBO', await state(), s => s.fullVideo === 0);
  check('The visuals created no audio playback', await b.ev('videoAudioStarts'), n => n === 0);
  check('No browser or GPU errors', { browser: b.errors, engine: await b.ev('vis.parte2.system.diagnostics().errors') },
    s => s.browser.length === 0 && s.engine.length === 0);
} catch (error) { report.error = error.stack || error.message; throw error; }
finally {
  writeFileSync(resolve(directory, `gpu${suffix}.json`), JSON.stringify(report, null, 2) + '\n');
  await b?.close();
}
