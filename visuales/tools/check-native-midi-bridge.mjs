import assert from 'node:assert/strict';
import { EventEmitter, once } from 'node:events';
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { NativeMidiRelay } from './native-midi-relay.mjs';
import { createBridge } from './osc-bridge.mjs';
import { browser, sleep } from './radiance-browser.mjs';

// This check never opens real MIDI or OSC inputs. Its only socket is ephemeral.
const production = process.argv.includes('--production');
const directory = await mkdtemp(join(tmpdir(), 'vis-native-fixture-'));
const helperPath = join(directory, 'helper.mjs');
await writeFile(helperPath, `
import { createInterface } from 'node:readline';
const sessionId='isolated-'+process.pid;
const input={id:'fixture-native',name:'loopMIDI Port',listening:true,error:null};
let seq=0,reconnects=0,lastEvent;
const send=message=>process.stdout.write(JSON.stringify(message)+'\\n');
const status=active=>send({t:'midiStatus',active,inputs:[{...input,listening:active}],sessionId,received:seq,reconnects});
const note=data=>{lastEvent={t:'midi',data,deviceId:input.id,deviceName:input.name,sessionId,seq:++seq,timestamp:performance.now()+1000000000};send(lastEvent);};
status(true);
const heartbeat=setInterval(()=>status(true),100);
createInterface({input:process.stdin}).on('line',line=>{
  const command=JSON.parse(line);
  if(command.t==='emit') note(command.data);
  if(command.t==='burst') for(let i=0;i<command.count;i++) note([0xbf,119,i%128]);
  if(command.t==='replay'&&lastEvent) send(lastEvent);
  if(command.t==='reconnect'){reconnects++;status(false);status(true);}
  if(command.t==='hang') clearInterval(heartbeat);
}).on('close',()=>process.exit(0));
`, 'utf8');
class IsolatedUDP extends EventEmitter { open() {} close() {} }
const nativeMidi = new NativeMidiRelay({enabled:true,command:process.execPath,args:[helperPath],cwd:directory,
  heartbeatTimeoutMs:1200,restartMs:700,log:()=>{}});
const bridge = createBridge({wsPort:0,udpPort:9000,parte2Port:0,UDPPort:IsolatedUDP,nativeMidi,log:()=>{},error:()=>{}});
if (!bridge.wss.address()) await once(bridge.wss,'listening');
const socketUrl = `ws://127.0.0.1:${bridge.wss.address().port}`;
const commands = command => new Promise((resolve,reject) => {
  const child=nativeMidi.context?.child;
  if (!child?.stdin.writable) return reject(new Error('Isolated helper unavailable'));
  child.stdin.write(JSON.stringify(command)+'\n',error=>error?reject(error):resolve());
});
const note = data => commands({t:'emit',data});
const report={date:new Date().toISOString(),production,isolated:true,checks:[]};
const check = (name, actual, predicate=Boolean) => {
  const pass=predicate(actual);report.checks.push({name,pass,actual});
  console.log(`${pass?'PASS':'FAIL'} ${name}`);assert.ok(pass,JSON.stringify(actual));
};
const initScript = `
  const RealWebSocket=window.WebSocket;
  window.WebSocket=class extends RealWebSocket {
    constructor(url,...args){super(String(url)==='ws://localhost:8081'?${JSON.stringify(socketUrl)}:url,...args);}
  };
  window.TestMidiPort=class extends EventTarget {
    constructor(){super();Object.assign(this,{id:'fixture-web',name:'loopMIDI Port',manufacturer:'isolated',state:'connected',connection:'closed',opens:0});}
    async open(){this.opens++;this.connection='open';return this;}
    async close(){this.connection='closed';return this;}
    send(data){const event=new Event('midimessage');event.data=new Uint8Array(data);this.dispatchEvent(event);}
  };
  window.testPort=new TestMidiPort();
  const access=new EventTarget();access.inputs=new Map([[testPort.id,testPort]]);
  Object.defineProperty(navigator,'requestMIDIAccess',{configurable:true,value:async()=>access});
`;
let page;
const ready = () => page.waitFor('vis.midi.nativeStatus.active && vis.midi.status().native',10000);
try {
  page=await browser({port:5198,production,configLoader:'native',profilePrefix:'vis-native-midi-',cleanupProfile:true,initScript});
  await page.waitFor('!!window.vis && testPort.connection===\'open\'',60000);
  await ready();
  check('healthy cached native status arrives before the first MIDI event',await page.ev('({native:vis.midi.status().native,received:vis.midi.status().received})'),value=>value.native&&value.received===0);
  await page.ev(`
    vis.params.define({id:'audit.midiGate',type:'float',min:0,max:1,default:0,transient:true,sceneReset:false});
    vis.params.define({id:'audit.midiVelocity',type:'float',min:0,max:1,default:0,transient:true,sceneReset:false});
    vis.mapper.setMappings([...vis.mapper.mappings,
      {id:'audit-midi-gate',source:{kind:'note',channel:16,note:115},target:'audit.midiGate',mode:'gate'},
      {id:'audit-midi-velocity',source:{kind:'note',channel:16,note:116},target:'audit.midiVelocity',mode:'velocity'}]);
    window.auditMessages=[];const original=vis.midi.onMessage;
    vis.midi.onMessage=message=>{auditMessages.push(message);if(auditMessages.length>5000)auditMessages.shift();return original(message);};
  `);
  await note([0x99,2,127]);await note([0x89,2,0]);
  await page.waitFor("vis.scenes.current==='2'");
  check('helper pipe → WebSocket → real scene router selects scene 2',true);
  await note([0x9f,116,64]);await note([0x9f,115,96]);
  await page.waitFor("vis.params.get('audit.midiGate')>0");
  check('native velocity and held gate preserve MIDI values',await page.ev("[vis.params.get('audit.midiVelocity'),vis.params.get('audit.midiGate')]"),values=>Math.abs(values[0]-64/127)<1e-9&&Math.abs(values[1]-96/127)<1e-9);
  await note([0x9f,115,0]);await page.waitFor("vis.params.get('audit.midiGate')===0");
  check('velocity zero Note On releases the held gate',true);
  const beforeWeb=await page.ev('vis.midi.status().received');
  await page.ev('testPort.send([0x99,3,127])');await sleep(120);
  check('Web MIDI duplicate is suppressed while its native port is healthy',await page.ev('({received:vis.midi.status().received,scene:vis.scenes.current})'),value=>value.received===beforeWeb&&value.scene==='2');
  const beforeBurst=await page.ev('vis.midi.status().received');
  await commands({t:'burst',count:2000});
  await page.waitFor(`vis.midi.status().received>=${beforeBurst+2000}`);
  check('2000 ordered messages arrive without drops or duplicates',await page.ev('vis.midi.status().received'),received=>received===beforeBurst+2000);
  await commands({t:'replay'});await sleep(120);
  check('replayed helper sequence is discarded',await page.ev('vis.midi.status().received'),received=>received===beforeBurst+2000);
  check('native timestamps are translated to the browser clock',await page.ev('Math.abs(vis.midi.status().lastMessage.timestamp-performance.now())'),difference=>difference<2000);

  await note([0x9f,115,127]);await page.waitFor("vis.params.get('audit.midiGate')===1");
  const crashedSession=await page.ev('vis.midi.nativeStatus.sessionId');
  nativeMidi.context.child.kill('SIGKILL');
  await page.waitFor("!vis.midi.status().native && vis.params.get('audit.midiGate')===0",5000);
  await page.ev('testPort.send([0x99,3,127]);testPort.send([0x9f,115,64])');
  await page.waitFor("vis.scenes.current==='3' && vis.params.get('audit.midiGate')>0",5000);
  check('helper crash releases native gates and Web MIDI takes over',true);
  await page.waitFor(`vis.midi.status().native && vis.midi.nativeStatus.sessionId!==${JSON.stringify(crashedSession)} && vis.params.get('audit.midiGate')===0`,10000);
  await note([0x99,2,127]);await page.waitFor("vis.scenes.current==='2'");
  check('helper restart restores native MIDI and releases the fallback gate',true);

  await note([0x9f,115,127]);await page.waitFor("vis.params.get('audit.midiGate')===1");
  for (const client of bridge.wss.clients) client.terminate();
  await page.waitFor("!vis.osc.connected && !vis.midi.status().native && vis.params.get('audit.midiGate')===0",5000);
  await page.ev('testPort.send([0x99,3,127]);testPort.send([0x9f,115,96])');
  await page.waitFor("vis.scenes.current==='3' && vis.params.get('audit.midiGate')>0",5000);
  check('socket loss releases held notes and fallback MIDI keeps dispatching',true);
  await ready();await page.waitFor("vis.params.get('audit.midiGate')===0");
  await note([0x99,2,127]);await page.waitFor("vis.scenes.current==='2'");
  check('socket reconnect receives current native status and resumes MIDI',true);

  await note([0x9f,115,127]);await page.waitFor("vis.params.get('audit.midiGate')===1");
  const hungSession=await page.ev('vis.midi.nativeStatus.sessionId');
  await commands({t:'hang'});
  await page.waitFor("!vis.midi.status().native && vis.params.get('audit.midiGate')===0",5000);
  check('missing helper heartbeat releases gates even while its process exists',true);
  await page.waitFor(`vis.midi.status().native && vis.midi.nativeStatus.sessionId!==${JSON.stringify(hungSession)}`,10000);
  await note([0x99,3,127]);await page.waitFor("vis.scenes.current==='3'");
  await note([0x99,2,127]);await page.waitFor("vis.scenes.current==='2'");
  check('hung helper is replaced and real scene dispatch recovers',true);

  const opens=await page.ev('testPort.opens');
  await page.ev("document.getElementById('midi-connect').click()");
  await page.waitFor(`vis.midi.nativeStatus.reconnects>=1 && testPort.opens>${opens} && vis.midi.status().native`,5000);
  check('output reconnect button reopens native and Web MIDI inputs',true);
  check('browser has no uncaught errors',page.errors,errors=>errors.length===0);
} finally {
  const output=resolve('performance-check/native-midi-stability');
  await mkdir(output,{recursive:true});
  await writeFile(join(output,production?'production.json':'development.json'),JSON.stringify(report,null,2));
  try { await page?.close(); }
  finally {
    const child=nativeMidi.context?.child;
    const closed=child?once(child,'close').catch(()=>{}):Promise.resolve();
    bridge.shutdown();await closed;
    assert.ok(resolve(directory).startsWith(resolve(tmpdir())+sep+'vis-native-fixture-'));
    await rm(directory,{recursive:true,force:true});
  }
}
