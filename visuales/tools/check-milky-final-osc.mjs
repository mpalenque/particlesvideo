import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { browser } from './radiance-browser.mjs';

// Isolated Chrome profile, no live MIDI or the show's WebSocket. OSC messages
// enter the same host input router that normally receives the UDP bridge.
const production = process.argv.includes('--production');
const suffix = production ? '-production' : '';
const directory = resolve('performance-check/milky-final-ripple');
mkdirSync(directory, { recursive: true });
const report = { date: new Date().toISOString(), production,
  scope: 'Host OSC router, mappings, engine, GPU pixels and remote editor; no live Ableton/UDP input.', checks: [] };
const check = (name, value, predicate = Boolean) => {
  const pass = predicate(value); report.checks.push({ name, pass, value });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`);
  assert.ok(pass, `${name}: ${JSON.stringify(value)}`);
};
const b = await browser({ port: 5195, production, configLoader: 'native', base: '/?clean',
  profilePrefix: 'vis-final-ripple-', cleanupProfile: true,
  initScript: `navigator.requestMIDIAccess=async()=>({inputs:new Map()});
    const WS=window.WebSocket;window.WebSocket=class{constructor(u,...a){
      if(!String(u).includes(':8081'))return new WS(u,...a);this.readyState=3;}send(){}close(){}};` });

// Keep image arrays inside the page so CDP only transfers meaningful metrics.
const pixels = (name, reference) => b.ev(`(async()=>{
  const data=await s.readback(),w=s.width,h=s.height,previous=window.oscPixels[${JSON.stringify(reference)}];
  let lit=0,rows=0,hash=2166136261,sum=0,changed=0,difference=0;
  for(let y=0;y<h;y++){let row=0;for(let x=0;x<w;x++){
    const i=(y*w+x)*4,v=(data[i]+data[i+1]+data[i+2])/3;
    sum+=v;if(v>40){lit++;row++;}
    let delta=0;for(let c=0;c<3;c++){
      hash=Math.imul(hash^data[i+c],16777619)>>>0;
      if(previous)delta+=Math.abs(data[i+c]-previous[i+c]);
    }
    if(delta/3>16)changed++;difference+=delta/3;
  }if(row>w*.01)rows++;}
  window.oscPixels[${JSON.stringify(name)}]=data;
  const t=s.engine.states.get('final');
  return {width:w,height:h,frame:t.frame,time:t.time,inkFrame:t.inkFrame,rows,hash,
    litFraction:lit/(w*h),mean:sum/(w*h),changedFraction:changed/(w*h),meanAbsoluteDifference:difference/(w*h)};
})()`);
const warm = () => b.ev(`(async()=>{
  for(const key of ['fx1','fx2','fx4'])s.params.set('final.'+key,0);
  s.params.set('composition.warp.enabled',false);s.params.set('composition.warp.amount',-.31);
  s.reset();await s.step(90);
})()`);
const osc = (address, value) => b.ev(`vis.input.dispatch({kind:'osc',address:${JSON.stringify(address)},args:[${value}]})`);
const step = count => b.ev(`s.step(${count})`);
const visibleDifference = p => p.litFraction > .05 && p.rows > p.height * .5
  && p.changedFraction > .1 && p.meanAbsoluteDifference > 5;

try {
  await b.waitFor('!!window.vis');
  await b.ev(`vis.scenes.goto('parte2:69',{parte2Manual:true})`);
  await b.waitFor('vis.parte2.active && !vis.parte2.switching');
  await b.ev(`(async()=>{
    vis.engine.stop();await vis.engine.whenIdle();
    window.s=vis.parte2.system;window.oscPixels={};
    s.runLook('final');s.params.set('fx.enabled',false);
    s.params.set('scene.automation',true);s.params.set('scene.current',69);
    s.params.set('transport.playing',false);
    vis.parte2.canvas.style.visibility='visible';
    setInterval(()=>vis.parte2.tick(performance.now()),250);
  })()`);
  check('numbered addresses restore the main ripple on /3 and keep water on /4', await b.ev(`s.mapper.list()
    .filter(row=>['ableton.osc.1','ableton.osc.2','ableton.osc.3','ableton.osc.4'].includes(row.id))
    .map(row=>({id:row.id,address:row.source.address,target:row.target,enabled:row.enabled!==false}))`),
  rows => rows.length === 4 && rows.some(r => r.address === '/4' && r.target === 'composition.warp.amount' && r.enabled)
    && rows.some(r => r.address === '/3' && r.target === 'final.fx4' && r.enabled)
    && [1,2].every(n => rows.some(r => r.address === '/' + n && r.target === 'final.fx' + n && r.enabled)));
  await osc('/4', .625); await osc('/1', .375);
  check('host router enables the water effect during automated FINAL 69', await b.ev(`({
    water:s.compositionParams().warp,fx4:s.engine.settings.final.fx4,fx1:s.engine.settings.final.fx1,
    hostWater:vis.params.get('parte2.composition.warp.amount'),host1:vis.params.get('parte2.final.fx1'),
    height:s.params.get('composition.fullMilky.height'),brightness:s.params.get('composition.fullMilky.brightness')})`),
  p => p.water.enabled && p.water.amount === -.19375 && p.fx4 === 0 && p.fx1 === .375 && p.hostWater === -.19375 && p.host1 === .375
    && p.height === .7061 && p.brightness === 1);
  await osc('/2', .45); await osc('/3', .25);
  check('/2 and /3 update their own effects while retaining the water setting', await b.ev(`({
    water:s.compositionParams().warp,fx1:s.engine.settings.final.fx1,
    fx2:s.engine.settings.final.fx2,fx4:s.engine.settings.final.fx4})`),
  p => p.water.enabled && p.water.amount === -.19375 && p.fx1 === .375 && p.fx2 === .45 && p.fx4 === .25);
  await osc('/4', 0);
  check('/4 at zero leaves the main ripple active', await b.ev(`({
    water:s.compositionParams().warp,fx4:s.engine.settings.final.fx4})`),
    p => !p.water.enabled && p.fx4 === .25);

  await warm();
  const baseline90 = await pixels('baseline90');
  await b.shot(resolve(directory, `baseline-water${suffix}.png`));
  await step(30);
  const baseline120 = await pixels('baseline120');
  check('baseline explosion is visible at LED resolution', { baseline90, baseline120 },
    p => [p.baseline90,p.baseline120].every(i => i.width === 2688 && i.height === 1008 && i.litFraction > .1 && i.rows > 504));
  await b.shot(resolve(directory, `baseline${suffix}.png`));

  await warm();
  const repeat90 = await pixels('repeat90', 'baseline90');
  await step(30);
  const repeat120 = await pixels('repeat120', 'baseline120');
  check('identical histories and times reproduce exactly the same pixels', { repeat90, repeat120 },
    p => p.repeat90.frame === 90 && p.repeat120.frame === 120
      && p.repeat90.hash === baseline90.hash && p.repeat120.hash === baseline120.hash
      && p.repeat90.meanAbsoluteDifference === 0 && p.repeat120.meanAbsoluteDifference === 0);

  await warm(); await osc('/3', 1); await step(30);
  const ripple = await pixels('osc3', 'baseline120');
  check('/3 restores visible ring displacement while soft water stays off',
    { pixels: ripple, water: await b.ev('s.compositionParams().warp') },
    p => !p.water.enabled && p.pixels.frame === 120 && p.pixels.time === baseline120.time && visibleDifference(p.pixels));
  await b.shot(resolve(directory, `osc-3-ripple${suffix}.png`));

  await warm(); await osc('/fx4', 1); await step(30);
  const original4 = await pixels('original4', 'osc3');
  check('/3 reproduces the original /fx4 ripple pixel for pixel at identical history', original4,
    p => p.frame === ripple.frame && p.time === ripple.time && p.hash === ripple.hash && p.meanAbsoluteDifference === 0);

  await warm(); await osc('/3', .5); await step(30);
  const rippleMidpoint = await pixels('osc3half', 'baseline120');
  check('/3 has a distinct intermediate ripple amount', rippleMidpoint,
    p => p.frame === 120 && p.hash !== ripple.hash && p.hash !== baseline120.hash && visibleDifference(p));

  await warm(); await osc('/3', 1); await osc('/3', 0); await step(30);
  const rippleOff = await pixels('rippleOff', 'baseline120');
  check('/3 at zero restores the original image with no ring displacement', rippleOff,
    p => p.frame === 120 && p.hash === baseline120.hash && p.meanAbsoluteDifference === 0);

  await warm(); await osc('/4', 1); await b.ev('s.render(0)');
  const water = await pixels('osc4', 'baseline90');
  check('/4 expands and deforms the current image without advancing feedback', water,
    p => p.frame === 90 && p.time === baseline90.time && visibleDifference(p));
  await b.shot(resolve(directory, `osc-4-water${suffix}.png`));

  await osc('/4', .5); await b.ev('s.render(0)');
  const midpoint = await pixels('osc4half', 'baseline90');
  check('/4 has a distinct intermediate amount', midpoint,
    p => p.frame === 90 && p.hash !== water.hash && p.hash !== baseline90.hash && visibleDifference(p));

  await osc('/4', 0); await b.ev('s.render(0)');
  const restored = await pixels('waterOff', 'baseline90');
  check('/4 at zero immediately restores the exact unwarped image', restored,
    p => p.frame === 90 && p.hash === baseline90.hash && p.meanAbsoluteDifference === 0);
  await b.ev(`s.params.set('composition.warp.amount',-.31);s.params.set('composition.warp.enabled',true);s.render(0)`);
  const originalWater = await pixels('originalWater', 'osc4');
  check('/4 uses the original NormalGlow composition effect unchanged', originalWater,
    p => p.hash === water.hash && p.meanAbsoluteDifference === 0);

  await warm(); await osc('/1', 1); await step(30);
  const drift = await pixels('osc1', 'baseline120');
  check('/1 visibly reshapes the feedback over 30 frames', drift,
    p => p.frame === 120 && p.time === baseline120.time && visibleDifference(p));
  await b.shot(resolve(directory, `osc-1-feedback${suffix}.png`));

  await warm(); await osc('/fx1', 1); await step(30);
  const original1 = await pixels('original1', 'osc1');
  check('/1 renders exactly the original /fx1 effect', original1,
    p => p.hash === drift.hash && p.meanAbsoluteDifference === 0);

  await warm(); await osc('/4', .65); await step(30);
  const water120 = await pixels('water120');
  for (const number of [2,3]) {
    await warm(); await osc('/4', .65); await osc('/' + number, 1); await step(30);
    const varied = await pixels('osc' + number, 'water120');
    check(`/${number} changes the rendered variation while water stays on`,
      { pixels: varied, water: await b.ev('s.compositionParams().warp'), referenceFrame: water120.frame },
      p => p.water.enabled && p.water.amount === -.2015 && p.pixels.frame === p.referenceFrame && visibleDifference(p.pixels));
    await b.shot(resolve(directory, `osc-${number}-with-water${suffix}.png`));
  }

  await warm();
  for (const [address,value] of [['/3',.35],['/1',.65],['/2',.45],['/4',.65]]) await osc(address,value);
  await step(30);
  const combined = await pixels('combined', 'baseline120');
  check('all four controls work together while retaining full-height image', combined,
    p => p.frame === 120 && visibleDifference(p) && p.hash !== drift.hash);
  await b.shot(resolve(directory, `osc-all-four${suffix}.png`));

  check('original kick gates and explicit manual water coexist', await b.ev(`(()=>{
    s.params.set('composition.warp.enabled',false);s.params.set('events.kickWarp',true);
    const gates=[65,66,67,68].map(scene=>{s.params.set('scene.current',scene);return s.compositionParams().warp.enabled});
    s.params.set('scene.current',69);const finalWithoutManual=s.compositionParams().warp.enabled;
    s.params.set('events.kickWarp',false);s.params.set('scene.current',68);const released=s.compositionParams().warp.enabled;
    s.params.set('scene.current',69);vis.input.dispatch({kind:'osc',address:'/4',args:[.65]});
    return {gates,finalWithoutManual,released,manual:s.compositionParams().warp.enabled};
  })()`), p => p.gates.every(Boolean) && !p.finalWithoutManual && !p.released && p.manual);

  await b.ev(`window.editorFrame=document.createElement('iframe');editorFrame.src='/parte2.html';
    editorFrame.style.cssText='position:fixed;left:0;top:0;width:2688px;height:1008px;z-index:10000';
    document.body.append(editorFrame);`);
  await b.waitFor(`editorFrame.contentDocument?.querySelector('#final-effect-status')`);
  check('remote editor exposes the main ripple before water and FINAL feedback', await b.ev(`(()=>{
    const g=editorFrame.contentDocument.querySelector('#final-effect-status').closest('details');
    return {open:g.open,ids:[...g.querySelectorAll('[data-parameter]')].slice(0,12).map(n=>n.dataset.parameter)};
  })()`), p => p.open && p.ids.join(',') === 'final.explode,final.fx4,composition.warp.amount,composition.warp.depth,composition.warp.shape,composition.warp.radius,composition.warp.enabled,final.fx1,final.fx2,final.button,final.inkAuto,final.loop');
  await b.waitFor(`editorFrame.contentWindow.parte2Editor?.params.get('composition.warp.amount')===-.2015
    && editorFrame.contentWindow.parte2Editor.params.get('final.fx1')===.65`);
  await b.shot(resolve(directory, `controls${suffix}.png`));
  check('OSC updates reach the remote editor', await b.ev(`({
    water:editorFrame.contentWindow.parte2Editor.params.get('composition.warp.amount'),
    fx1:editorFrame.contentWindow.parte2Editor.params.get('final.fx1'),
    fx2:editorFrame.contentWindow.parte2Editor.params.get('final.fx2'),
    fx4:editorFrame.contentWindow.parte2Editor.params.get('final.fx4')})`),
    p => p.water === -.2015 && p.fx1 === .65 && p.fx2 === .45 && p.fx4 === .35);
  check('no browser, GPU or media errors', { browser: b.errors, engine: await b.ev('s.diagnostics().errors') },
    p => !p.browser.length && !p.engine.length);
} catch (error) {
  report.error = error.stack;
  try { await b.shot(resolve(directory, `failure${suffix}.png`)); } catch {}
  throw error;
} finally {
  writeFileSync(resolve(directory, `validation${suffix}.json`), JSON.stringify(report, null, 2));
  await b.close();
}
