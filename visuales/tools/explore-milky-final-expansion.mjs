import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { browser } from './radiance-browser.mjs';

const detail = process.argv.includes('--detail');
const live = process.argv.includes('--live');
const warp = process.argv.includes('--warp');
const directory = resolve('performance-check/milky-final-expansion', warp ? 'warp' : live ? 'live' : detail ? 'detail' : '.');
mkdirSync(directory, { recursive: true });
const water = { 'composition.warp.enabled': true, 'fx.enabled': true, 'fx.pulse.warp': false,
  'fx.warp.enabled': false, 'warp.technique': 'original', 'warp.control': 'fullMilky' };
const variants = warp ? [
  ['base', 'FINAL base / agua apagada', {}],
  ['water-015', 'Agua amount=-.15 depth1 shape0', { ...water, 'composition.warp.amount': -.15 }],
  ['water-031', 'Agua amount=-.31 ORIGINAL', { ...water, 'composition.warp.amount': -.31 }],
  ['water-06', 'Agua amount=-.6', { ...water, 'composition.warp.amount': -.6 }],
  ['water-1', 'Agua amount=-1', { ...water, 'composition.warp.amount': -1 }],
  ['water-plus031', 'Agua amount=+.31', { ...water, 'composition.warp.amount': .31 }],
  ['water-depth2', 'Agua amount=-.31 depth2', { ...water, 'composition.warp.amount': -.31, 'composition.warp.depth': 2 }],
  ['water-shape-1', 'Agua amount=-.31 shape=-1', { ...water, 'composition.warp.amount': -.31, 'composition.warp.shape': -1 }],
] : live ? [
  ['base', 'Base original continua', {}],
  ['live-025', 'A1.5s escala -.25; a3s vuelve .03', { 'final.unsharpShape': -.25 }],
  ['live-04', 'A1.5s escala -.4; a3s vuelve .03', { 'final.unsharpShape': -.4 }],
  ['live-06', 'A1.5s escala -.6; a3s vuelve .03', { 'final.unsharpShape': -.6 }],
] : detail ? [
  ['base', 'Base original', {}],
  ['unsharp-01', 'Unsharp escala = -0.1', { 'final.unsharpShape': -.1 }],
  ['unsharp-025', 'Unsharp escala = -0.25', { 'final.unsharpShape': -.25 }],
  ['unsharp-04', 'Unsharp escala = -0.4', { 'final.unsharpShape': -.4 }],
  ['unsharp-06', 'Unsharp escala = -0.6', { 'final.unsharpShape': -.6 }],
  ['unsharp-08', 'Unsharp escala = -0.8', { 'final.unsharpShape': -.8 }],
  ['fx2-1', 'FX2 = 1', { 'final.fx2': 1 }],
  ['fx2-neutral', 'FX2 = 0.3516', { 'final.fx2': .3515625 }],
] : [
  ['base', 'Base original', {}],
  ['fx2-neutral', 'FX2 = 0.3516', { 'final.fx2': .3515625 }],
  ['fx2-07', 'FX2 = 0.7', { 'final.fx2': .7 }],
  ['fx2-1', 'FX2 = 1', { 'final.fx2': 1 }],
  ['growth-speed-0', 'Growth velocidad = 0 (base 100)', { 'final.growthSpeed': 0 }],
  ['growth-speed-300', 'Growth velocidad = 300', { 'final.growthSpeed': 300 }],
  ['growth-displace-0', 'Growth desplazamiento = 0 (base .54)', { 'final.growthDisplace': 0 }],
  ['growth-displace-2', 'Growth desplazamiento = 2', { 'final.growthDisplace': 2 }],
  ['displace-015', 'Principal = -0.15 (base -0.047)', { 'final.displaceAmount': -.15 }],
  ['displace-05', 'Principal = -0.5', { 'final.displaceAmount': -.5 }],
  ['displace-plus015', 'Principal = +0.15', { 'final.displaceAmount': .15 }],
  ['unsharp-minus1', 'Unsharp escala = -1 (base .03)', { 'final.unsharpShape': -1 }],
  ['unsharp-plus1', 'Unsharp escala = +1', { 'final.unsharpShape': 1 }],
  ['secondary-0', 'Secundario = 0 (base .105)', { 'final.secondaryAmount': 0 }],
  ['secondary-05', 'Secundario = 0.5', { 'final.secondaryAmount': .5 }],
  ['warp-2', 'Multiplicador deformacion = 2', { 'milky.warp': 2 }],
  ['fx4-1', 'FX4 = 1 (control rechazado)', { 'final.fx4': 1 }],
];
const framePlan = live ? [[90,90],[30,120],[60,180],[1,181],[29,210],[60,270]]
  : detail ? [[30,30],[60,90],[30,120],[60,180]] : [[30,30],[60,90],[30,120]];
const report = { date: new Date().toISOString(), scope: live
  ? 'Isolated live change after 90 frames, restore base after 180 frames. No feedback reset during control changes.'
  : 'Isolated equal-history GPU exploration. Values apply before the first frame.', variants: [] };
const b = await browser({ port: 5194, configLoader: 'native', base: '/?clean',
  profilePrefix: 'vis-final-expansion-', cleanupProfile: true,
  initScript: `navigator.requestMIDIAccess=async()=>({inputs:new Map()});
    const WS=window.WebSocket;window.WebSocket=class{constructor(u,...a){
      if(!String(u).includes(':8081'))return new WS(u,...a);this.readyState=3;}send(){}close(){}};` });
try {
  await b.waitFor('!!window.vis');
  await b.ev(`vis.scenes.goto('parte2:69',{parte2Manual:true})`);
  await b.waitFor('vis.parte2.active && !vis.parte2.switching');
  await b.ev(`(async()=>{
    vis.engine.stop();await vis.engine.whenIdle();window.s=vis.parte2.system;
    s.runLook('final');s.params.set('fx.enabled',false);s.params.set('transport.playing',false);
    s.params.set('final.loop',false);vis.parte2.canvas.style.visibility='visible';
    window.base=s.params.snapshot();window.shots=[];
  })()`);
  for (const [id, label, changes] of variants) {
    await b.ev(`s.params.apply(window.base);s.params.apply(${JSON.stringify(live ? {} : changes)});s.reset()`);
    const samples = [];
    for (const [count, frame] of framePlan) {
      if (live && frame === 120) await b.ev(`s.params.apply(${JSON.stringify(changes)})`);
      if (live && frame === 181) await b.ev(`s.params.set('final.unsharpShape',.03)`);
      await b.ev(`s.step(${count})`);
      samples.push(await b.ev(`(async()=>{
        const data=await s.readback(),w=s.width,h=s.height;
        let lit=0,sum=0,edge=0,left=w,right=-1,top=h,bottom=-1;
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const i=(y*w+x)*4,v=(data[i]+data[i+1]+data[i+2])/3;sum+=v;
          if(x>0){const j=i-4;edge+=Math.abs(v-(data[j]+data[j+1]+data[j+2])/3);}
          if(v>40){lit++;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
        }
        const native=document.createElement('canvas');native.width=w;native.height=h;
        native.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data),w,h),0,0);
        const thumb=document.createElement('canvas');thumb.width=672;thumb.height=252;
        thumb.getContext('2d').drawImage(native,0,0,672,252);
        window.shots.push({id:${JSON.stringify(id)},label:${JSON.stringify(label)},frame:${frame},src:thumb.toDataURL('image/png')});
        return {frame:s.engine.states.get('final').frame,inkFrame:s.engine.states.get('final').inkFrame,
          mean:sum/(w*h),horizontalEdgeMean:edge/(w*h),litFraction:lit/(w*h),bounds:[left,top,right,bottom]};
      })()`));
    }
    report.variants.push({ id, label, changes, samples });
    console.log(`${id}: ${samples.map(s => `${s.frame}f ${(s.litFraction * 100).toFixed(1)}%`).join(', ')}`);
  }
  const height = 78 + Math.ceil(variants.length / 4) * 294;
  await b.send('Emulation.setDeviceMetricsOverride', { width: 2752, height, deviceScaleFactor: 1, mobile: false });
  for (const [,frame] of framePlan) {
    await b.ev(`(()=>{
      let panel=document.getElementById('exploration');if(!panel){panel=document.createElement('div');panel.id='exploration';document.body.append(panel);}
      panel.style.cssText='position:fixed;inset:0;z-index:999999;background:#111;color:#eee;padding:16px;overflow:hidden;font:18px Arial';
      panel.replaceChildren();const title=document.createElement('h2');title.textContent='Milky FINAL: ${frame} frames (${frame / 60} s), misma historia, sin OSC/MIDI real';
      title.style.cssText='height:34px;margin:0 0 12px;font-size:24px';panel.append(title);
      const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(4,672px);gap:12px 10px';panel.append(grid);
      for(const shot of window.shots.filter(x=>x.frame===${frame})){
        const card=document.createElement('div');card.style.cssText='height:282px;background:#222';
        const label=document.createElement('div');label.style.cssText='height:30px;padding:5px;box-sizing:border-box;font-size:17px';label.textContent=shot.label;card.append(label);
        const img=document.createElement('img');img.width=672;img.height=252;img.src=shot.src;card.append(img);grid.append(card);
      }
    })()`);
    await b.waitFor(`Array.from(document.querySelectorAll('#exploration img')).every(x=>x.complete)`);
    await b.shot(resolve(directory, `contact-${frame}.png`));
  }
  report.errors = { browser: b.errors, engine: await b.ev('s.diagnostics().errors') };
} finally {
  writeFileSync(resolve(directory, 'exploration.json'), JSON.stringify(report, null, 2));
  await b.close();
}
