import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseDDSHeader } from '../vendor/parte2/system/dds-format.js';
import { browser, sleep } from './radiance-browser.mjs';

// A fresh browser profile and isolated Vite server keep this media check away
// from the running show's session, Ableton, native relay, and Web MIDI ports.
const production = process.argv.includes('--production');
const output = resolve('performance-check/parte2-bosque-incendio');
mkdirSync(output, { recursive: true });
const clips = [
  { index: 64, name: 'bosqu', label: 'bosque', frameCount: 361, velocity: 121 },
  { index: 63, name: 'INCENDIO00', label: 'incendio', frameCount: 222, velocity: 119 },
];
const report = { date: new Date().toISOString(), production, checks: [],
  fixture: { scene: 68, fullVideoAttackSeconds: 0,
    reason: 'Only the isolated fixture skips the existing 60-second brightness attack for clear captures.' } };
const check = (name, actual, predicate = Boolean) => {
  const pass = predicate(actual);
  report.checks.push({ name, pass, actual });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`);
  assert.ok(pass, `${name}: ${JSON.stringify(actual)}`);
};
let b;
try {
  b = await browser({ port: production ? 5196 : 5195, production, configLoader: 'native', base: '/?clean',
    profilePrefix: 'vis-parte2-bosque-', cleanupProfile: true, disableCache: true,
    initScript: `navigator.requestMIDIAccess=async()=>({inputs:new Map(),onstatechange:null});
      const WS=window.WebSocket;window.WebSocket=class{constructor(u,...a){
        if(!String(u).includes(':8081'))return new WS(u,...a);this.readyState=3;}send(){}close(){}};` });
  await b.waitFor("window.vis?.parte2?.status==='ready' && !!vis.parte2.system", 60000);
  const response = await fetch(new URL('parte2/api/catalog', b.url));
  assert.equal(response.status, 200);
  const catalog = await response.json();
  report.catalogTotals = catalog.totals;
  for (const expected of clips) {
    const clip = catalog.clips.find(item => item.index === expected.index);
    const root = catalog.roots.find(item => item.id === clip?.rootId);
    check(`${expected.label}: original catalog index/count and complete E: source`, { clip, root: root?.path },
      x => x.clip?.id === `clip-${expected.index}` && x.clip.name === expected.name
        && x.clip.frameCount === expected.frameCount && x.clip.availableFrames === expected.frameCount
        && x.clip.fps === 30 && x.clip.complete && !x.clip.placeholder && !x.clip.headerError
        && x.clip.width === 2220 && x.clip.height === 940
        && /^E:[/\\]PARTE2-MEDIA[/\\]/i.test(x.root || ''));
    const frames = [0, Math.floor((expected.frameCount - 1) / 2), expected.frameCount - 1];
    const hashes = [];
    for (const frame of frames) {
      const dds = await fetch(new URL(`parte2/media/clip-${expected.index}/${frame}.dds`, b.url));
      assert.equal(dds.status, 200);
      const bytes = new Uint8Array(await dds.arrayBuffer());
      const header = parseDDSHeader(bytes);
      hashes.push(createHash('sha256').update(bytes).digest('hex'));
      check(`${expected.label}: DDS frame ${frame} is complete native-size BC1`,
        { frame, header, bytes: bytes.byteLength, placeholder: dds.headers.get('x-media-placeholder') },
        x => x.header.format === 'bc1-rgba-unorm' && x.header.width === 2220 && x.header.height === 940
          && x.header.mipCount === 1 && x.bytes === x.header.totalBytes && !x.placeholder);
    }
    check(`${expected.label}: source frames contain changing imagery`, { frames, hashes },
      x => new Set(x.hashes).size > 1);
  }

  await b.ev(`vis.midi._parse({data:[0x99,68,127]});`);
  await b.waitFor("vis.scenes.current==='parte2:68' && vis.parte2.active");
  await b.ev(`vis.params.set('parte2.mix.fullVideoAttack',0);`);
  const state = deck => b.ev(`(()=>{const s=vis.parte2.system,d=s.decks[${deck}];
    return {scene:vis.scenes.current,requested:d.requestedClipIndex,actual:d.clip?.index,
      substituteFor:d.substituteFor,status:d.status,frame:d.frame,phase:d.phase,
      texture:d.texture?{clipId:d.texture.clipId,frame:d.texture.frame,width:d.texture.width,height:d.texture.height}:null,
      gate:s.params.get('${deck === 0 ? 'mix.fullVideo' : 'mix.stripes.4.video'}')};})()`);
  const waitForClip = (deck, index) => b.waitFor(`(()=>{const d=vis.parte2.system.decks[${deck}];
    return d.requestedClipIndex===${index} && d.clip?.index===${index} && d.substituteFor===null
      && d.status==='playing' && d.texture?.clipId==='clip-${index}';})()`, 20000);
  const pixels = () => b.ev(`(async()=>{const p=await vis.parte2.system.readback();let lit=0,sum=0,hash=2166136261;
    for(let i=0;i<p.length;i+=4){const value=p[i]+p[i+1]+p[i+2];sum+=value;if(value>10)lit++;
      hash=Math.imul(hash^p[i],16777619);hash=Math.imul(hash^p[i+1],16777619);hash=Math.imul(hash^p[i+2],16777619);}
    return {lit,sum,hash:hash>>>0};})()`);

  for (const expected of clips) {
    // Successive Note Ons keep the fullscreen gate open as in the original clip.
    await b.ev(`vis.midi._parse({data:[0x9c,12,${expected.velocity}]});`);
    await waitForClip(0, expected.index);
    check(`${expected.label}: scene 68 / ch13 note12 selects the supplied footage`, await state(0),
      x => x.scene === 'parte2:68' && x.gate === 1 && x.actual === expected.index
        && x.requested === expected.index && x.substituteFor === null
        && x.texture.clipId === `clip-${expected.index}` && x.texture.width === 2220 && x.texture.height === 940);
    const first = await state(0);
    await b.waitFor(`vis.parte2.system.decks[0].frame!==${first.frame}`, 10000);
    await sleep(250);
    const a = await pixels();
    await sleep(650);
    const c = await pixels();
    check(`${expected.label}: fullscreen output is visible and changing`, { first, next: await state(0), pixels: [a, c] },
      x => x.next.frame !== x.first.frame && x.pixels.every(p => p.lit > 1000) && x.pixels[0].hash !== x.pixels[1].hash);
    await b.shot(resolve(output, `${expected.label}${production ? '-production' : ''}.png`));
  }

  // Observe short accents without requiring asynchronous disk reads to finish
  // at an exact millisecond deadline. The gate/selection must remain correct.
  report.shortTransitions = await b.ev(`(async()=>{const rows=[];
    for(const [velocity,index,holdMs] of [[121,64,250],[119,63,62],[121,64,250],[119,63,42],[121,64,250]]){
      const start=performance.now();vis.midi._parse({data:[0x9c,12,velocity]});
      const s=vis.parte2.system,d=s.decks[0];const row={velocity,index,holdMs,requested:d.requestedClipIndex,
        actual:d.clip.index,substituteFor:d.substituteFor,gate:s.params.get('mix.fullVideo'),textureRetained:!!d.texture};
      await new Promise(r=>setTimeout(r,holdMs));row.elapsedMs=performance.now()-start;
      row.textureAtEnd=d.texture?.clipId;row.frameAtEnd=d.texture?.frame;row.statusAtEnd=d.status;rows.push(row);
    }return rows;})()`);
  check('42/62 ms accents preserve requested selection, an open gate and a visible texture', report.shortTransitions,
    rows => rows.every(x => x.requested === x.index && x.actual === x.index
      && x.substituteFor === null && x.gate === 1 && x.textureRetained));
  await waitForClip(0, 64);
  await b.ev(`vis.midi._parse({data:[0x8c,12,0]});`);
  check('Fullscreen Note Off closes its gate', (await state(0)).gate, x => x === 0);

  for (const expected of clips) {
    await b.ev(`vis.midi._parse({data:[0x9c,4,${expected.velocity}]});`);
    await waitForClip(5, expected.index);
    const first = await state(5);
    await b.waitFor(`vis.parte2.system.decks[5].frame!==${first.frame}`, 10000);
    check(`${expected.label}: representative block index 4 / ch13 note4 uses the supplied moving clip`,
      { first, next: await state(5) }, x => x.first.gate === 1 && x.next.frame !== x.first.frame
        && x.next.requested === expected.index && x.next.actual === expected.index && x.next.substituteFor === null
        && x.next.texture.clipId === `clip-${expected.index}`);
  }
  await b.ev(`vis.midi._parse({data:[0x8c,4,0]});`);
  await sleep(100);
  check('Block Note Off closes its gate', (await state(5)).gate, x => x === 0);
  check('No browser or GPU errors', { browser: b.errors, engine: await b.ev('vis.parte2.system.diagnostics().errors') },
    x => x.browser.length === 0 && x.engine.length === 0);
} catch (error) {
  report.error = error.stack || error.message;
  throw error;
} finally {
  writeFileSync(resolve(output, production ? 'validation-production.json' : 'validation.json'), JSON.stringify(report, null, 2) + '\n');
  await b?.close();
}
