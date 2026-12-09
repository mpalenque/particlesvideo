import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { browser, sleep } from './radiance-browser.mjs';

const output = resolve('performance-check/fullscreen-midi'); mkdirSync(output, { recursive: true });
const production = process.argv.includes('--production'), physical = process.argv.includes('--physical');
const report = { date: new Date().toISOString(), production, physical, checks: [] };
const check = (name, actual, predicate = Boolean) => {
  const pass = predicate(actual); report.checks.push({ name, pass, actual });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`); assert.ok(pass, JSON.stringify(actual));
};
const isolatedOSC = `const WS=window.WebSocket;window.WebSocket=class{constructor(u,...a){
  if(!String(u).includes(':8081'))return new WS(u,...a);this.readyState=3;}send(){}close(){}};`;
const fakeMidi = `window.midiRequests=0;
  window.TestPort=class extends EventTarget {
    constructor(id){super();Object.assign(this,{id,name:'RTX3090 (Port 2)',manufacturer:'test',state:'connected',connection:'closed',opens:0})}
    async open(){this.opens++;if(this.fail)throw new Error('driver ocupado');this.connection='open';return this}
    async close(){this.connection='closed';return this}
    send(data){const e=new Event('midimessage');e.data=new Uint8Array(data);this.dispatchEvent(e)}
  };
  window.testPort=new TestPort('first-id');
  window.testAccess=new EventTarget();testAccess.inputs=new Map([[testPort.id,testPort]]);
  navigator.requestMIDIAccess=()=>{midiRequests++;return new Promise(resolve=>window.acceptMidi=()=>resolve(testAccess))};`;
const b = await browser({ port: 5196, production, configLoader: 'native', profilePrefix: 'vis-fullscreen-midi-',
  cleanupProfile: true, initScript: isolatedOSC + (physical ? '' : fakeMidi) });
const key = async (key, code, windowsVirtualKeyCode) => {
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode });
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode });
};
try {
  await b.waitFor('!!window.vis', 60000);
  if (physical) {
    await b.waitFor('vis.midi.list().some(p=>p.listening)', 15000);
    check('real Windows MIDI ports open successfully', await b.ev('vis.midi.list()'),
      list => list.some(p => /RTX3090/i.test(p.name) && p.listening && p.connection === 'open'));
    check('one Web MIDI owner for all visual engines', await b.ev('({main:!!vis.midi.access,parte2:!!vis.parte2.system.midi.access})'),
      x => x.main && !x.parte2);
  } else {
    check('permission prompt does not block the visual engine', await b.ev('({frames:vis.engine.fps,state:vis.midi.status().state,requests:midiRequests})'),
      x => x.state === 'requesting' && x.requests === 1);
    await key('i', 'KeyI', 73);
    await key('f', 'KeyF', 70);
    await b.waitFor('!!document.fullscreenElement');
    check('F enters fullscreen with only the visual stage', await b.ev(`({menu:getComputedStyle(document.getElementById('scenebar')).display,
      fps:getComputedStyle(document.getElementById('fps')).display,full:document.documentElement.classList.contains('show-fullscreen')})`),
      x => x.full && x.menu === 'none' && x.fps === 'none');
    await b.shot(resolve(output, production ? 'fullscreen-production.png' : 'fullscreen.png'));
    await key('Escape', 'Escape', 27); await b.waitFor('!document.fullscreenElement');
    check('Escape restores the previous controls and FPS visibility', await b.ev(`({menu:getComputedStyle(document.getElementById('scenebar')).display,
      fps:getComputedStyle(document.getElementById('fps')).display,full:document.documentElement.classList.contains('show-fullscreen')})`),
      x => !x.full && x.menu !== 'none' && x.fps !== 'none');
    await key('i', 'KeyI', 73);
    await b.ev('acceptMidi()'); await b.waitFor('vis.midi.status().state===\'listening\'');
    check('permission requests stay coalesced', await b.ev('midiRequests'), x => x === 1);
    await b.ev(`document.getElementById('midi-connect').click()`);
    await b.waitFor(`testPort.opens===2 && testPort.connection==='open'`);
    check('output reconnect button actually reopens an already open MIDI handle', await b.ev('midiRequests'), x => x === 1);
    await b.ev(`testPort.send([0x99,2,127]);vis.midi.setEnabled([testPort.id]);`);
    await b.waitFor('vis.scenes.current===\'2\'');
    check('actual MIDI listener reaches the primary scene router', true);
    await b.ev(`testPort.send([0x99,68,127]);testPort.send([0x9c,0,119]);`);
    await b.waitFor('vis.parte2.active&&vis.params.get(\'parte2.mix.stripes.0.video\')===1');
    check('same MIDI listener selects Parte 2 and triggers a DDS backup', await b.ev('vis.parte2.system.decks[1].substituteFor'), x => x === 63);
    await b.ev(`testPort.state='disconnected';testAccess.inputs.clear();testAccess.dispatchEvent(new Event('statechange'));`);
    await b.waitFor('vis.params.get(\'parte2.mix.stripes.0.video\')===0');
    check('disconnect releases the held video gate', true);
    await b.ev(`testPort=new TestPort('replacement-id');testPort.fail=true;testAccess.inputs.set(testPort.id,testPort);testAccess.dispatchEvent(new Event('statechange'));`);
    await b.waitFor('vis.midi.list()[0]?.error');
    check('failed opens are reported instead of claiming MIDI is connected', await b.ev('vis.midi.list()[0]'), x => !x.listening && !!x.error);
    await b.ev('testPort.fail=false');
    await b.waitFor('vis.midi.list()[0]?.listening', 8000);
    check('automatic recovery opens the replacement ID', await b.ev('({id:vis.midi.list()[0].id,opens:testPort.opens,requests:midiRequests})'),
      x => x.id === 'replacement-id' && x.opens === 2 && x.requests === 1);
    await b.ev(`testPort.send([0x99,2,127]);`); await b.waitFor('vis.scenes.current===\'2\'');
    await b.ev('testPort.connection=\'closed\'');
    await b.waitFor('testPort.connection===\'open\'&&testPort.opens===3', 8000);
    check('silent driver closure recovers automatically', true);
    await b.ev(`const editor=document.createElement('iframe');editor.id='test-editor';editor.src='/editor.html';editor.style.cssText='position:fixed;left:-4000px;width:1000px;height:800px';document.body.append(editor);`);
    await b.waitFor('document.getElementById(\'test-editor\').contentDocument?.getElementById(\'midi-status\')?.textContent.includes(\'conectado\')');
    check('editor receives real MIDI connection status', true);
    await b.ev('document.getElementById(\'test-editor\').remove();');
    await key('f', 'KeyF', 70); await b.waitFor('!!document.fullscreenElement');
    await key('f', 'KeyF', 70); await b.waitFor('!document.fullscreenElement');
    check('F can also leave fullscreen', true);
  }
  check('no uncaught browser errors', b.errors, x => x.length === 0);
} finally {
  writeFileSync(resolve(output, physical ? 'physical.json' : production ? 'production.json' : 'development.json'), JSON.stringify(report, null, 2));
  await b.close();
}
