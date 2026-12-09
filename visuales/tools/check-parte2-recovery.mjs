import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { browser, sleep } from './radiance-browser.mjs';

const output = resolve('performance-check/parte2-repair');
mkdirSync(output, { recursive: true });
const production = process.argv.includes('--production');
const report = { date: new Date().toISOString(), production, checks: [] };
const check = (name, actual, predicate = Boolean) => {
  const pass = predicate(actual); report.checks.push({ name, pass, actual });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`);
  assert.ok(pass, `${name}: ${JSON.stringify(actual)}`);
};
const b = await browser({ port: 5197, production, configLoader: 'native', base: '/?clean',
  profilePrefix: 'vis-parte2-repair-', cleanupProfile: true, disableCache: true,
  initScript: `navigator.requestMIDIAccess=async()=>({inputs:new Map()});
    const WS=window.WebSocket;window.WebSocket=class{constructor(u,...a){
      if(!String(u).includes(':8081'))return new WS(u,...a);this.readyState=3;}send(){}close(){}};` });
try {
  await b.waitFor('!!window.vis', 60000);
  const catalog = await (await fetch(new URL('parte2/api/catalog', b.url))).json();
  check('65 or more complete animations, no automatic placeholders', catalog.totals,
    value => value.completeClips >= 65 && !catalog.clips.some(clip => clip.placeholder));
  const availableClips = catalog.clips.filter(clip => clip.complete && !clip.headerError).map(clip => clip.index);
  const expectedClip = requested => availableClips.includes(requested)
    ? requested : availableClips[requested % availableClips.length];
  for (const frame of [52, 300, 600]) {
    const response = await fetch(new URL(`parte2/ink/${String(frame).padStart(6, '0')}.dds`, b.url));
    check(`FINAL INK ${frame} is the real DDS`, { status: response.status,
      placeholder: response.headers.get('x-media-placeholder'), bytes: (await response.arrayBuffer()).byteLength },
    x => x.status === 200 && !x.placeholder && x.bytes > 900000);
  }
  await b.ev(`vis.midi._parse({data:[0x99,68,127]});`);
  await b.waitFor('vis.parte2.active');
  await b.ev(`window.repairNotes=[0,1,2,3,4,5,12];
    for(const n of repairNotes)vis.midi._parse({data:[0x9c,n,20]});`);
  await b.waitFor(`vis.parte2.system.decks.every(d=>d.status==='playing'&&d.texture)`);
  for (const velocity of [119, 121, 123, 125, 126, 80]) {
    check(`velocity ${velocity}: seven gates retain a visible texture during the switch`, await b.ev(`(()=>{
      for(const n of repairNotes){vis.midi._parse({data:[0x8c,n,0]});vis.midi._parse({data:[0x9c,n,${velocity}]});}
      return vis.parte2.system.decks.map(d=>({requested:d.requestedClipIndex,clip:d.clip.index,visible:!!d.texture}));
    })()`), rows => rows.every(d => d.visible && d.requested === Math.floor(velocity / 127 * 68) % 68
      && d.clip === expectedClip(d.requested)));
    await b.waitFor('vis.parte2.system.decks.every(d=>d.status===\'playing\'&&d.texture?.clipId===d.clipId)');
  }
  const frames = await b.ev('vis.parte2.system.decks.map(d=>d.frame)');
  await sleep(1100);
  check('all seven DDS transports advance', await b.ev('vis.parte2.system.decks.map(d=>d.frame)'),
    next => next.every((frame, i) => frame !== frames[i]));
  await b.shot(resolve(output, production ? 'dds-production.png' : 'dds.png'));

  await b.ev(`window.realDDSLoad=vis.parte2.system.library.load;
    vis.parte2.system.library.load=async function(c,f){if(c.index===49)throw Object.assign(new Error('simulated missing DDS'),{code:'MISSING_FRAME'});return realDDSLoad.call(this,c,f)};
    vis.params.set('parte2.players.0.clip',49);`);
  await b.waitFor('vis.parte2.system.decks[1].substituteFor===49 && vis.parte2.system.decks[1].status===\'playing\'');
  check('a read failure switches to animated backup while preserving the requested clip', await b.ev(`(()=>{
    const s=vis.parte2.system,d=s.decks[1];return {requested:s.params.get('players.0.clip'),actual:d.clip.index,
      available:s.library.isPlayable(d.clipId),visible:!!d.texture,quarantined:s.library.failedClips.has('clip-49')};})()`),
  x => x.requested === 49 && x.actual !== 49 && x.available && x.visible && x.quarantined);
  await b.ev(`vis.parte2.system.remapMedia({rootId:'show-1'})`);
  await b.waitFor('vis.parte2.system.decks[1].clip.index===49&&vis.parte2.system.decks[1].status===\'playing\'');
  check('rescanning restored media returns to the requested clip', true);

  await b.ev(`for(const n of repairNotes)vis.midi._parse({data:[0x8c,n,0]});
    vis.midi._parse({data:[0x99,70,127]});vis.midi._parse({data:[0x9c,13,1]});vis.midi._parse({data:[0x90,0,127]});`);
  const hiddenFrame = await b.ev(`vis.parte2.system.engine.states.get('final').frame`);
  await sleep(2000);
  check('BOTON advances INK while another Milky is selected, without rendering FINAL', await b.ev(`(()=>{
    const s=vis.parte2.system,t=s.engine.states.get('final');return {preset:s.params.get('milky.full.preset'),frame:t.frame,inkTime:t.inkTime};})()`),
  x => x.preset === 'full1' && x.frame === hiddenFrame && x.inkTime > 1.8);
  await b.ev(`vis.midi._parse({data:[0x8c,13,0]});vis.midi._parse({data:[0x9c,13,127]});`);
  await b.waitFor('vis.parte2.system.engine.states.get(\'final\').inkFrame>350');
  await b.shot(resolve(output, production ? 'final-production.png' : 'final.png'));
  const pixels = async () => b.ev(`(async()=>{const p=await vis.parte2.system.readback();let sum=0,lit=0;
    for(let i=0;i<p.length;i+=4){sum+=p[i]+p[i+1]+p[i+2];if(p[i]+p[i+1]+p[i+2]>10)lit++;}return {sum,lit};})()`);
  const first = await pixels(); await sleep(700); const second = await pixels();
  check('FINAL has visible, changing output from real INK', { first, second },
    x => x.first.lit > 1000 && x.second.lit > 1000 && x.first.sum !== x.second.sum);
  await b.ev(`vis.midi._parse({data:[0x8c,13,0]});vis.midi._parse({data:[0x9c,13,1]});vis.midi._parse({data:[0x80,0,0]});`);
  check('releasing BOTON resets FINAL even when it is hidden', await b.ev(`vis.parte2.system.engine.states.get('final').inkTime`), x => x === 0);
  check('no browser/GPU errors', { browser: b.errors, engine: await b.ev('vis.parte2.system.diagnostics().errors') },
    x => !x.browser.length && !x.engine.length);
} finally {
  writeFileSync(resolve(output, production ? 'recovery-production.json' : 'recovery.json'), JSON.stringify(report, null, 2));
  await b.close();
}
