import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { browser, sleep } from './radiance-browser.mjs';
import { DEFAULT_MAPPINGS, MAPPINGS_VERSION } from '../vendor/parte2/system/mappings.js';

const directory = resolve('performance-check/show-repair/gpu');
const production = process.argv.includes('--production'), suffix = production ? '-production' : '';
mkdirSync(directory, { recursive: true });
const ids = ['vvvv.full.milky.preset', 'vvvv.full.milky.gate', 'vvvv.button'];
const saved = { version: 6, mappings: DEFAULT_MAPPINGS.map(row => ids.includes(row.id) ? { ...row, enabled: false } : row) };
const fixture = JSON.parse(readFileSync(new URL('./fixtures/final-show-midi.json', import.meta.url), 'utf8'));
const report = { date: new Date().toISOString(), production, fixture: 'tools/fixtures/final-show-midi.json', checks: [] };
const check = (name, value, predicate = Boolean) => {
  const pass = predicate(value); report.checks.push({ name, value, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`); assert.ok(pass, `${name}: ${JSON.stringify(value)}`);
};
const b = await browser({ port: 5196, production, configLoader: 'native', base: '/?clean',
  profilePrefix: 'vis-final-brightness-', cleanupProfile: true,
  initScript: `localStorage.setItem('parte2.mappings',${JSON.stringify(JSON.stringify(saved))});
    navigator.requestMIDIAccess=async()=>({inputs:new Map()});
    const WS=window.WebSocket;window.WebSocket=class{constructor(u,...a){
      if(!String(u).includes(':8081'))return new WS(u,...a);this.readyState=3;}send(){}close(){}};` });
const send = data => b.ev(`vis.midi._parse({data:${JSON.stringify(data)}})`);
const cue = async number => {
  await send([0x99, number, 127]);
  await b.waitFor(`vis.parte2.active && vis.scenes.current==='parte2:${number}' && !vis.parte2.switching`);
  await send([0x89, number, 0]);
};
const state = () => b.ev(`(()=>{
  const s=vis.parte2.system,p=s.compositionParams(),t=s.engine.states.get('final');
  return {scene:s.params.get('scene.current'),mode:s.controlMode,automation:s.params.get('scene.automation'),
    preset:s.params.get('milky.full.preset'),gate:s.params.get('mix.fullMilky'),button:s.params.get('final.button'),
    loop:s.params.get('final.loop'),inkTime:t.inkTime,inkFrame:t.inkFrame,
    height:p.fullMilky.height,brightness:p.fullMilky.brightness,videoBrightness:p.fullVideo.brightness,
    stripeVideo:p.stripes.videoBrightness,stripeMilky:p.stripes.milkyBrightness,
    fade:s.fullVideoFade,master:s.outputMaster(),width:s.width,heightPixels:s.height};})()`);
const pixels = () => b.ev(`(async()=>{
  const s=vis.parte2.system,data=await s.readback(),w=s.width,h=s.height;let lit=0,rows=0,hash=2166136261;
  for(let y=0;y<h;y++){let row=0;for(let x=0;x<w;x++){
    const i=(y*w+x)*4,v=data[i]+data[i+1]+data[i+2];
    if(v>120){row++;lit++;}hash=Math.imul(hash^data[i],16777619)>>>0;
  }if(row>w*.01)rows++;}return {lit,rows,hash,width:w,height:h};})()`);
try {
  await b.waitFor('!!window.vis && !!vis.parte2.system', 60000);
  check('v6 FINAL inspection state migrates before show input', await b.ev(`(()=>{
    const s=vis.parte2.system;return {version:JSON.parse(localStorage.getItem('parte2.mappings')).version,
      rows:s.mapper.list().filter(r=>${JSON.stringify(ids)}.includes(r.id)).map(r=>({id:r.id,enabled:r.enabled}))};})()`),
    x => x.version === MAPPINGS_VERSION && x.rows.length === 3 && x.rows.every(row => row.enabled));
  await cue(70);
  check('host MIDI parser enters the final show at native resolution', await state(),
    x => x.scene === 70 && x.mode === 'show' && x.automation && x.width === 2688 && x.heightPixels === 1008);

  const transition = fixture.tracks.find(t => t.name === 'VIDS' && t.clip_index === 73);
  const progression = [];
  for (const note of transition.notes.filter(n => n.pitch === 13).sort((a, b) => a.start_time - b.start_time)) {
    await send([0x8c, 13, 0]); await send([0x9c, 13, Math.round(note.velocity)]);
    progression.push((await state()).preset);
  }
  check('real transition row preserves its full preset progression', progression,
    x => JSON.stringify(x) === JSON.stringify(['full1','full3','full2','fullsplash','final','fullsplash','full3','final']));

  const vids = fixture.tracks.find(t => t.name === 'VIDS' && t.clip_index === 74);
  const drum = fixture.tracks.find(t => t.name === 'DRUM' && t.clip_index === 74);
  const finalNote = vids.notes.find(n => n.pitch === 13 && n.start_time === vids.info.start_marker);
  const buttonNote = drum.notes.find(n => n.pitch === 0 && n.start_time === drum.info.start_marker);
  await send([0x8c, 13, 0]); await send([0x9c, 13, Math.round(finalNote.velocity)]);
  await send([0x90, 0, Math.round(buttonNote.velocity)]);
  check('real FINAL and DRUM notes open the full layer and BOTON', await state(),
    x => x.preset === 'final' && x.gate === 1 && x.button && !x.loop && x.height === .7061 && x.brightness === 1 && x.master === 1);
  await b.waitFor(`vis.parte2.system.engine.states.get('final').inkTime>1.5`, 15000);
  const first = await pixels(); await sleep(800); const second = await pixels();
  check('FINAL renders an evolving full-height explosion', { first, second },
    x => x.first.rows > 504 && x.second.rows > 504 && x.first.lit > 10000 && x.second.lit > 10000 && x.first.hash !== x.second.hash);
  await b.shot(resolve(directory, `final-explosion${suffix}.png`));
  for (const data of [[0xba,3,0],[0xba,1,110],[0xbb,1,0]]) await send(data);
  check('factory CC messages cannot flatten or dim FINAL', await b.ev(`(()=>{
    const s=vis.parte2.system;return {height:s.params.get('composition.fullMilky.height'),brightness:s.compositionParams().fullMilky.brightness,
      growth:s.params.get('final.growthFade')};})()`), x => x.height === .7061 && x.brightness === 1 && x.growth === .12);
  await send([0x80, 0, 0]);
  check('BOTON release resets INK while VIDS keeps its layer open', await state(),
    x => !x.button && x.inkTime === 0 && x.gate === 1 && x.preset === 'final');
  await send([0x90, 0, 127]);
  await b.waitFor(`vis.parte2.system.engine.states.get('final').inkTime>.25`, 15000);
  check('BOTON retrigger starts a fresh explosion', await state(), x => x.button && x.inkTime > 0 && x.inkTime < 1);
  await send([0x8c, 13, 0]);
  check('VIDS release closes the layer without releasing DRUM', await state(), x => x.gate === 0 && x.button && x.preset === 'full1');
  await send([0x80, 0, 0]);

  await b.ev(`(()=>{const s=vis.parte2.system;s.params.apply({'mix.fullVideoAttack':1,'output.master':.2,
    'composition.fullVideo.brightness':.2,'composition.fullMilky.brightness':.2,
    'composition.stripes.videoBrightness':.2,'composition.stripes.milkyBrightness':.2});vis.params.set('master.brightness',.2);})()`);
  await cue(67);
  await send([0x9c, 12, 30]);
  await b.waitFor(`vis.parte2.system.fullVideoFade>.1 && vis.parte2.system.fullVideoFade<.9`, 15000);
  const intro = await state();
  check('INTRO1 raises content brightness through its fade', intro,
    x => x.scene === 67 && x.fade > 0 && x.fade < 1 && x.videoBrightness === x.fade && x.master === 1);
  await send([0x99, 67, 127]); await send([0x89, 67, 0]);
  check('repeated INTRO1 scene notes preserve the running fade', await state(), x => x.fade >= intro.fade);
  await cue(68);
  check('DNB INTRO immediately finishes brightness despite stale dim controls', await state(),
    x => x.fade === 1 && x.videoBrightness === 1 && x.brightness === 1 && x.stripeVideo === 1 && x.stripeMilky === 1 && x.master === 1);
  await b.waitFor(`vis.parte2.system.decks[0].texture && vis.parte2.system.decks[0].status==='playing'`, 15000);
  await b.shot(resolve(directory, `post-intro-full-brightness${suffix}.png`));
  await send([0x8c, 12, 0]);
  check('full brightness preserves the video NoteOff gaps', await b.ev(`vis.parte2.system.compositionParams().fullVideo.opacity`), x => x === 0);
  await b.ev('vis.parte2.system.fullVideoFade=.1'); await cue(69);
  check('direct final-scene entry has maximum brightness immediately', await state(),
    x => x.fade === 1 && x.videoBrightness === 1 && x.master === 1);
  await b.ev(`vis.params.set('master.blackout',true)`); await sleep(50);
  check('explicit blackout still controls the bright show', await state(), x => x.master === 0);
  await b.ev(`vis.params.set('master.blackout',false)`);
  check('no browser, GPU or media errors', { browser: b.errors, engine: await b.ev('vis.parte2.system.diagnostics().errors') },
    x => !x.browser.length && !x.engine.length);
} catch (error) {
  report.error = error.stack;
  try { report.lastState = await state(); await b.shot(resolve(directory, `failure${suffix}.png`)); } catch {}
  throw error;
} finally {
  writeFileSync(resolve(directory, `final-brightness${suffix}.json`), JSON.stringify(report, null, 2));
  await b.close();
}
