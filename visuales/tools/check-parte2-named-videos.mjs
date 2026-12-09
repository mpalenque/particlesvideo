import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { browser, sleep } from './radiance-browser.mjs';

const production = process.argv.includes('--production');
const directory = resolve('performance-check/parte2-bosque-incendio');
mkdirSync(directory, { recursive: true });
const report = { date: new Date().toISOString(), production, checks: [] };
const check = (name, actual, predicate = Boolean) => {
  const pass = Boolean(predicate(actual)); report.checks.push({ name, pass, actual });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`); assert.ok(pass, JSON.stringify(actual));
};
let b;
try {
  b = await browser({ port: production ? 5196 : 5195, production, configLoader: 'native', base: '/?clean',
    profilePrefix: 'vis-parte2-named-', cleanupProfile: true, disableCache: true,
    initScript: `navigator.requestMIDIAccess=async()=>({inputs:new Map(),onstatechange:null});
      const WS=window.WebSocket;window.WebSocket=class{constructor(u,...a){
        if(!String(u).includes(':8081'))return new WS(u,...a);this.readyState=3;}send(){}close(){}};
      window.videoAudioStarts=0;
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(...args){window.videoAudioStarts++;return play.apply(this,args)};
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){window.videoAudioStarts++;return start.apply(this,args)};` });
  await b.waitFor('!!window.vis && !!vis.parte2.system', 60000);
  const state = () => b.ev(`(()=>{const s=vis.parte2.system,d=s.decks[0],p=s.compositionParams();return {
    scene:vis.scenes.current,clip:d.clip.index,requested:d.requestedClipIndex,substitute:d.substituteFor,
    frame:d.frame,phase:d.phase,playing:d.playing,loop:d.loop,start:d.start,end:d.end,speed:d.speed,
    texture:d.texture?.clipId,video:p.fullVideo,master:s.params.get('output.master'),
    preview:s.params.get('output.preview'),fade:s.fullVideoFade,fx:s.fx.enabled,
    finalButton:s.params.get('final.button'),finalLoop:s.params.get('final.loop'),
    fullMilky:s.params.get('mix.fullMilky'),warp:p.warp.enabled};})()`);
  const pixels = () => b.ev(`(async()=>{const p=await vis.parte2.system.readback();let lit=0,sum=0,hash=2166136261;
    for(let i=0;i<p.length;i+=4){sum+=p[i]+p[i+1]+p[i+2];if(p[i]+p[i+1]+p[i+2]>10)lit++;
      hash=Math.imul(hash^p[i],16777619);hash=Math.imul(hash^p[i+1],16777619);}
    return {lit,sum,hash:hash>>>0};})()`);

  // Start from the same kind of persistent FINAL/debug state used in rehearsal,
  // with dimming and a stopped/trimmed video. Dedicated cues must stand alone.
  await b.ev(`vis.scenes.goto('parte2:70',{parte2Manual:true});`);
  await b.waitFor("vis.scenes.current==='parte2:70' && vis.parte2.active");
  await b.ev(`vis.parte2.system.params.apply({
    'mix.fullVideo':0,'mix.fullMilky':1,'milky.full.preset':'final','final.button':true,'final.loop':true,
    'output.preview':'fullMilky','output.master':0.12,'fx.enabled':false,
    'composition.fullVideo.enabled':false,'composition.fullVideo.brightness':0.08,
    'composition.fullVideo.height':0.01,'player.full.playing':false,'player.full.loop':false,
    'player.full.start':0.2,'player.full.end':0.4,'player.full.speed':0.5,
    'mix.fullVideoAttack':60});vis.params.set('master.brightness',0.2);`);
  const baseline = await b.ev(`vis.parte2.system.exportSession()`);

  for (const { cue, clip, label } of [{ cue:81,clip:64,label:'bosque' }]) {
    await b.ev(`vis.midi._parse({data:[0x99,${cue},127]});`);
    await b.waitFor(`vis.scenes.current==='parte2:${cue}' && vis.parte2.system.decks[0].texture?.clipId==='clip-${clip}'`);
    check(`${label}: named scene alone opens the correct silent loop at full brightness`, await state(),
      s => s.clip === clip && s.requested === clip && s.substitute === null && s.playing && s.loop
        && s.start === 0 && s.end === 1 && s.speed === 1 && s.video.enabled
        && s.video.opacity === 1 && s.video.brightness === 1 && s.master === 1
        && s.preview === 'composition' && s.fx && !s.finalButton && !s.finalLoop && s.fullMilky === 0);
    const first = await pixels(); await sleep(600); const second = await pixels();
    check(`${label}: rendered footage is visible and moving`, { first, second },
      p => p.first.lit > 100000 && p.second.lit > 100000 && p.first.hash !== p.second.hash);
    // Repeating the one-shot scene note and releasing it must not close or restart the video.
    const repeated = await b.ev(`(()=>{const d=vis.parte2.system.decks[0],before=d.phase;
      vis.midi._parse({data:[0x99,${cue},127]});vis.midi._parse({data:[0x89,${cue},0]});
      return {before,after:d.phase,playing:d.playing};})()`);
    check(`${label}: repeated cue and Note Off preserve playback phase`, repeated,
      s => s.playing && Math.abs(s.before-s.after)<0.001);
    await b.ev(`for(const v of [20,119,121]){vis.midi._parse({data:[0x9c,12,v]});vis.midi._parse({data:[0x8c,12,0]});}`);
    check(`${label}: old VIDS selection and gate cannot replace or close the named video`, await state(),
      s => s.clip === clip && s.requested === clip && s.video.opacity === 1 && s.video.brightness === 1);
    await b.ev(`vis.parte2.system.decks[0].seek(0.99)`);
    await b.waitFor('vis.parte2.system.decks[0].phase<0.15',10000);
    check(`${label}: video wraps and keeps playing`, await state(), s => s.phase<0.15 && s.playing && s.loop);
    await b.ev(`vis.midi._parse({data:[0x90,0,127]});vis.midi._parse({data:[0x90,2,127]});`);
    check(`${label}: kick warp and percussion effects still respond`, await b.ev(`(()=>{const s=vis.parte2.system;return {
      pulse:s.fx.pulseCount,tear:s.fx.bank.state('tear').count,warp:s.compositionParams().warp.enabled,
      active:s.fx.frame()?.active,preview:s.params.get('output.preview')};})()`),
      s => s.pulse>0 && s.tear>0 && s.warp && s.active && s.preview==='composition');
    await b.shot(resolve(directory, `${label}-effects${production?'-production':''}.png`));
    await b.ev(`vis.midi._parse({data:[0x80,0,0]});vis.midi._parse({data:[0x80,2,0]});`);
    await sleep(700);
    await b.shot(resolve(directory, `${label}-named${production?'-production':''}.png`));
  }
  await b.ev(`vis.midi._parse({data:[0x99,82,127]});`);
  await b.waitFor("vis.scenes.current==='parte2:82'");
  check('INCENDIO waits for the rhythmic VIDS gate instead of staying lit', await state(),
    s => s.video.opacity===0 && s.video.brightness===1 && s.master===1 && s.loop && s.playing && s.fx);
  for (const {velocity,clip,label} of [
    {velocity:119,clip:63,label:'fire'}, {velocity:121,clip:64,label:'forest'}, {velocity:20,clip:10,label:'other-video'},
  ]) {
    await b.ev(`vis.midi._parse({data:[0x9c,12,${velocity}]});`);
    await b.waitFor(`vis.parte2.system.decks[0].texture?.clipId==='clip-${clip}'`);
    check(`INCENDIO: MIDI selects ${label} and opens it at full brightness`, await state(),
      s=>s.clip===clip && s.requested===clip && s.substitute===null && s.video.opacity===1 && s.video.brightness===1);
    const first=await pixels(); await sleep(400); const second=await pixels();
    check(`INCENDIO: ${label} footage is visible and moving`,{first,second},
      p=>p.first.lit>1000 && p.second.lit>1000 && p.first.hash!==p.second.hash);
    const repeated=await b.ev(`(()=>{const s=vis.parte2.system,before=s.decks[0].phase;
      vis.midi._parse({data:[0x99,82,127]});vis.midi._parse({data:[0x89,82,0]});
      return {before,after:s.decks[0].phase,opacity:s.compositionParams().fullVideo.opacity};})()`);
    check(`INCENDIO: repeating/releasing its scene note preserves the ${label} VIDS gate`, repeated,
      s=>Math.abs(s.before-s.after)<0.001 && s.opacity===1);
    await b.shot(resolve(directory,`incendio-rhythm-${label}${production?'-production':''}.png`));
    await b.ev(`vis.midi._parse({data:[0x8c,12,0]});`);
    check(`INCENDIO: Note Off closes ${label}`, await state(),s=>s.video.opacity===0);
    await sleep(100);
    check(`INCENDIO: the gap after ${label} is dark`,await pixels(),p=>p.lit===0);
  }
  await b.ev(`vis.midi._parse({data:[0x9c,4,107]});`);
  await b.waitFor("vis.parte2.system.decks[5].texture?.clipId==='clip-57'");
  check('INCENDIO: the original block videos still fill the gaps',await b.ev(`(()=>{const s=vis.parte2.system;return {
    full:s.compositionParams().fullVideo.opacity,block:s.params.get('mix.stripes.4.video'),clip:s.decks[5].clip.index};})()`),
    s=>s.full===0&&s.block===1&&s.clip===57);
  await sleep(100);
  check('INCENDIO: the block video renders while fullscreen is off',await pixels(),p=>p.lit>1000);
  await b.shot(resolve(directory,`incendio-rhythm-block${production?'-production':''}.png`));
  await b.ev(`vis.midi._parse({data:[0x8c,4,0]});vis.midi._parse({data:[0x9c,12,119]});`);
  await b.waitFor("vis.parte2.system.decks[0].texture?.clipId==='clip-63'");
  await b.ev(`vis.midi._parse({data:[0x90,0,127]});vis.midi._parse({data:[0x90,2,127]});`);
  check('INCENDIO: rhythmic playback keeps kick/tear effects active',await b.ev(`(()=>{const s=vis.parte2.system;return {
    pulse:s.fx.pulseCount,tear:s.fx.bank.state('tear').count,active:s.fx.frame()?.active,warp:s.compositionParams().warp.enabled};})()`),
    s=>s.pulse>1&&s.tear>1&&s.active&&s.warp);
  await b.shot(resolve(directory,`incendio-rhythm-effects${production?'-production':''}.png`));
  await b.ev(`vis.midi._parse({data:[0x80,0,0]});vis.midi._parse({data:[0x80,2,0]});
    vis.parte2.system.decks[0].seek(0.99);`);
  await b.waitFor('vis.parte2.system.decks[0].phase<0.15',10000);
  check('INCENDIO: a held rhythmic video still loops',await state(),s=>s.phase<0.15&&s.loop&&s.video.opacity===1);
  await b.ev(`vis.midi._parse({data:[0x8c,12,0]});`);
  check('No video/audio playback starts were created', await b.ev(`({starts:videoAudioStarts,
    elements:[...document.querySelectorAll('audio,video')].map(e=>({paused:e.paused,src:e.currentSrc})),
    mediaRequests:performance.getEntriesByType('resource').filter(e=>/bosque\.mp4|incendio\.mp4/i.test(e.name)).map(e=>e.name)})`),
    s => s.starts===0 && s.elements.every(e=>e.paused) && s.mediaRequests.length===0);
  await b.ev(`vis.midi._parse({data:[0x99,68,127]});`);
  await b.waitFor("vis.scenes.current==='parte2:68'");
  const after = await b.ev('vis.parte2.system.exportSession()');
  const restored = ['output.master','output.preview','composition.fullVideo.brightness','composition.fullVideo.height',
    'player.full.playing','player.full.loop','player.full.start','player.full.end','player.full.speed','fx.enabled'];
  check('Leaving the named scenes restores the scoped prior controls', Object.fromEntries(restored.map(id=>[id,
    {before:baseline.parameters[id],after:after.parameters[id]}])), rows=>Object.values(rows).every(r=>r.before===r.after));
  await b.ev(`vis.midi._parse({data:[0x9c,12,20]});`);
  check('Original fullscreen MIDI selection works again in scene 68', await b.ev(`vis.parte2.system.decks[0].requestedClipIndex`), n=>n===10);
  check('No browser or GPU errors', { browser:b.errors,engine:await b.ev('vis.parte2.system.diagnostics().errors') },
    s=>!s.browser.length&&!s.engine.length);
} catch(error) { report.error=error.stack||error.message; throw error; }
finally {
  writeFileSync(resolve(directory,production?'rhythm-production.json':'rhythm.json'),JSON.stringify(report,null,2)+'\n');
  await b?.close();
}
