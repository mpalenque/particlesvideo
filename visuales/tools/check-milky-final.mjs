import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { browser } from './radiance-browser.mjs';

const dir = resolve('performance-check/milky-final-ripple/frame');
const production = process.argv.includes('--production');
const suffix = production ? '-production' : '';
mkdirSync(dir, { recursive: true });
const report = { date: new Date().toISOString(), production, checks: [] };
const check = (name, value, predicate = Boolean) => {
  const pass = predicate(value); report.checks.push({ name, pass, value });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`); assert.ok(pass, JSON.stringify(value));
};
const b = await browser({ port: 5198, production, configLoader: 'native', base: '/?clean', cleanupProfile: true,
  initScript: `navigator.requestMIDIAccess=async()=>({inputs:new Map()});
  const WS=window.WebSocket;window.WebSocket=class{constructor(u,...a){if(!String(u).includes(':8081'))return new WS(u,...a);this.readyState=3;}send(){}close(){}};` });
const pixels = () => b.ev(`(async()=>{
  const data=await s.readback(),w=s.width,h=s.height;let lit=0,rows=0,hash=2166136261;
  for(let y=0;y<h;y++){let row=0;for(let x=0;x<w;x++){
    const i=(y*w+x)*4,v=data[i]+data[i+1]+data[i+2];
    if(v>120){row++;lit++;} hash=Math.imul(hash^data[i],16777619)>>>0;
  }if(row>w*.01)rows++;}return {lit,rows,hash,width:w,height:h};})()`);
try {
  await b.waitFor('!!window.vis');
  await b.ev(`vis.scenes.goto('parte2:69',{parte2Manual:true})`);
  await b.waitFor('vis.parte2.active');
  await b.ev(`(async()=>{vis.engine.stop();await vis.engine.whenIdle();vis.parte2.canvas.style.visibility='visible';
    setInterval(()=>vis.parte2.tick(performance.now()),250);
    window.s=vis.parte2.system;s.runLook('final');s.params.set('fx.enabled',false);
    s.params.set('composition.fullMilky.height',.01);s.reset();await s.step(90);})()`);
  check('reproduces the saved 0.01 height as a horizontal strip', await pixels(), p => p.lit > 0 && p.rows < 20);
  await b.shot(resolve(dir, `line-before${suffix}.png`));

  // Exercise the real remote editor over the shared bus.
  await b.ev(`window.editorFrame=document.createElement('iframe');editorFrame.src='/parte2.html';
    editorFrame.style.cssText='position:fixed;left:0;top:0;width:2688px;height:1008px;z-index:10000';document.body.append(editorFrame);`);
  await b.waitFor(`editorFrame.contentDocument?.querySelector('#final-restore-frame')`);
  check('FINAL controls are grouped with the explosion action', await b.ev(`(()=>{
    const d=editorFrame.contentDocument,g=d.querySelector('#final-effect-status').closest('details');
    return {open:g.open,ids:[...g.querySelectorAll('[data-parameter]')].slice(0,12).map(n=>n.dataset.parameter)};})()`),
    x => x.open && x.ids.join(',') === 'final.explode,final.fx4,composition.warp.amount,composition.warp.depth,composition.warp.shape,composition.warp.radius,composition.warp.enabled,final.fx1,final.fx2,final.button,final.inkAuto,final.loop');
  await b.ev(`editorFrame.contentDocument.querySelector('#final-restore-frame').click()`);
  await b.waitFor(`s.params.get('composition.fullMilky.height')===.7061`);
  await b.ev(`editorFrame.style.display='none';s.reset();s.step(90)`);
  const restored = await pixels();
  check('restored explosion fills the wall vertically', restored, p => p.rows > p.height * .5 && p.lit > p.width * p.height * .1);
  await b.shot(resolve(dir, `explosion-restored${suffix}.png`));
  await b.ev(`s.step(60)`);
  check('the full explosion continues to evolve', await pixels(), p => p.hash !== restored.hash && p.rows > p.height * .5);

  check('incoming factory CC cannot flatten or overwrite FINAL', await b.ev(`(()=>{
    for(const data of [[0xba,3,0],[0xba,1,110],[0xbb,1,0]])vis.input.dispatch(data);
    return {height:s.params.get('composition.fullMilky.height'),brightness:s.params.get('composition.fullMilky.brightness'),fade:s.params.get('final.growthFade')};})()`),
    p => p.height === .7061 && p.brightness === 1 && p.fade === .12);
  check('vvvv OSC FX1 FX2 FX4 still reach the effect', await b.ev(`(()=>{
    for(const n of [1,2,4])vis.input.dispatch({kind:'osc',address:'/fx'+n,args:[n/10]});
    return [1,2,4].map(n=>s.engine.settings.final['fx'+n]);})()`), p => JSON.stringify(p) === '[0.1,0.2,0.4]');
  for (const key of ['fx1','fx2','fx4']) {
    await b.ev(`s.engine.reset('final');for(const k of ['fx1','fx2','fx4'])s.params.set('final.'+k,0);s.params.set('final.${key}',1);s.step(90)`);
    const moved=await pixels();
    check(`${key} affects the rendered explosion`, moved, p => p.lit > 0 && p.hash !== restored.hash);
  }
  check('Learn assigns the incoming CC without altering wall height', await b.ev(`(()=>{
    s.mapper.learn('web.cc.final.fx4');vis.input.dispatch([0xba,3,64]);vis.input.dispatch([0xba,3,127]);
    return {height:s.params.get('composition.fullMilky.height'),fx4:s.params.get('final.fx4'),enabled:s.mapper.list().find(r=>r.id==='web.cc.final.fx4').enabled};})()`),
    p => p.height === .7061 && p.fx4 === 1 && p.enabled === true);
  await b.ev(`s.params.set('milky.full.preset','full1')`);
  await b.waitFor(`editorFrame.contentWindow.parte2Editor.params.get('milky.full.preset')==='full1'`);
  check('the FINAL highlight follows the actual preset', await b.ev(`editorFrame.contentDocument.querySelector('[data-look="final"]').getAttribute('aria-pressed')`), x => x === 'false');
  await b.ev(`s.params.set('milky.full.preset','final');editorFrame.style.display='block'`);
  await b.waitFor(`editorFrame.contentWindow.parte2Editor.params.get('milky.full.preset')==='final'`);
  await b.shot(resolve(dir, `controls${suffix}.png`));
  check('no browser or GPU errors', { browser: b.errors, engine: await b.ev('s.diagnostics().errors') }, x => !x.browser.length && !x.engine.length);
} finally {
  writeFileSync(resolve(dir, `validation${suffix}.json`), JSON.stringify(report, null, 2));
  await b.close();
}
