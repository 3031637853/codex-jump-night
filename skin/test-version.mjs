import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';
import {version,bands} from './style.mjs';

// Run preview.mjs first. Use an isolated profile and simulated public release responses.
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'jn-version-'));
// Add a second band only in the disposable preview, never to the shipped queue.
const fixture=path.join(dir,'preview.html');
const source=fs.readFileSync(new URL('../交互预览.html',import.meta.url),'utf8');
const testBands=[bands[0],{id:'fixture',name:'Test',cover:'02-five.webp',accent:'#ffbb99'}];
fs.writeFileSync(fixture,source.replace(JSON.stringify(bands),JSON.stringify(testBands)));
const browser=spawn(process.env.CHROME||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 ['--headless=new','--no-first-run','--disable-background-networking','--disable-gpu','--mute-audio','--remote-debugging-port=0','--user-data-dir='+dir,pathToFileURL(fixture).href],
 {windowsHide:true,stdio:'ignore'});
const done=once(browser,'exit');
let ws;
try{
 const portFile=path.join(dir,'DevToolsActivePort');
 for(let i=0;i<100&&!fs.existsSync(portFile);i++)await wait(100);
 const port=fs.readFileSync(portFile,'utf8').split(/\s/)[0];
 const page=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(p=>p.url.startsWith('file:'));
 ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;
 const call=(method,params={})=>new Promise((ok,no)=>{
   ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)m.error?no(m.error):ok(m.result)};
   ws.send(JSON.stringify({id:++id,method,params}));
 });
 const ev=async expression=>{
   const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
   if(r.exceptionDetails)throw Error(r.result.description);
   return r.result.value;
 };
 for(let i=0;i<80&&!await ev("!!document.querySelector('[data-jn-logo]')");i++)await wait(100);
 await ev(`window.count=0;window.tag='v0.1.0';window.fetch=async()=>{count++;if(!tag)throw Error('offline');return Response.json({tag_name:tag})};
 window.testMenu=()=>document.querySelector('[data-jn-logo]').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));
 window.openDesign=()=>document.querySelector('.jn-design').click();
 testMenu()`);
 await wait(100);await ev('openDesign()');
 assert.equal(await ev("!!document.querySelector('.jn-status')"),false);
 assert.equal(await ev("document.querySelector('.jn-caption span').textContent"),'1 / 2');
 async function checkTear(width,height,deviceScaleFactor){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor,mobile:false});
   await wait(280);
   assert.equal(await ev("document.querySelector('.jn-under').inert"),true);
   if(width===1280&&process.env.JN_SHOT)fs.writeFileSync(process.env.JN_SHOT,Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
   const metrics=await ev(`new Promise(resolve=>{
     const d=document.querySelector('[data-jn-design]'),start=performance.now();
     const out={frames:0,overflow:0,vertical:d.scrollHeight>d.clientHeight,prints:[...d.querySelectorAll('.jn-pass canvas')].map(c=>[c.width,c.height,Math.round(c.parentElement.clientWidth*devicePixelRatio),Math.round(c.parentElement.clientHeight*devicePixelRatio)])};
     d.querySelector('.jn-tear').click();
     function frame(){out.frames++;out.overflow=Math.max(out.overflow,d.scrollWidth-d.clientWidth);
       if(performance.now()-start<950)requestAnimationFrame(frame);else resolve(out)}
     frame();
   })`);
   console.log(width,deviceScaleFactor,metrics);
   assert.equal(metrics.overflow,0);assert.equal(metrics.prints.length,2);
   for(const [w,h,x,y] of metrics.prints)assert.deepEqual([w,h],[x,y]);
   if(height<350)assert.ok(metrics.vertical);
 }
 await checkTear(1280,800,1);
 assert.equal(await ev("document.documentElement.dataset.jnBand"),'fixture');
 assert.equal(await ev("localStorage.getItem('jump-night.band.v1')"),'fixture');
 await checkTear(320,300,2);
 assert.equal(await ev("document.documentElement.dataset.jnBand"),bands[0].id);
 await ev("window.oldPrint=document.querySelector('.jn-pass-art canvas');document.querySelector('.jn-summary').click()");
 assert.equal(await ev("document.querySelector('.jn-sections button').click();!!oldPrint&&oldPrint===document.querySelector('.jn-pass-art canvas')"),true);
 await ev("document.querySelector('.jn-summary').click()");
 assert.equal(await ev("!!document.querySelector('.jn-pass')"),false);
 assert.equal(await ev('count'),0,'Opening the menu and settings must stay offline');
 assert.equal(await ev("document.querySelector('.jn-status').textContent"),'尚未检查');
 await ev("document.querySelector('.jn-check').click()");await wait(60);
 assert.equal(await ev('count'),1);
 assert.equal(await ev("document.querySelector('.jn-status').textContent"),'暂无更新');
 assert.ok(await ev("document.querySelector('.jn-build').textContent").then(x=>x.includes(version)));
 for(const [tag,status] of [['v0.2.0','有新版本'],['v0.10.0','有新版本'],[null,'暂时连不上 GitHub'],['invalid','暂时连不上 GitHub']]){
   await ev("tag="+JSON.stringify(tag)+";document.querySelector('.jn-check').click()");
   await wait(60);
   assert.equal(await ev("document.querySelector('.jn-status').textContent"),status);
   assert.equal(await ev("document.querySelector('[data-jn-design] a').href.endsWith('/latest')"),status==='有新版本');
 }
 await ev("tag='v0.10.0';document.querySelector('.jn-check').click()");await wait(100);
 await call('Emulation.setDeviceMetricsOverride',{width:320,height:480,deviceScaleFactor:1,mobile:false});
 assert.ok(await ev("(()=>{const d=document.querySelector('[data-jn-design]');return d.scrollWidth<=d.clientWidth&&d.offsetWidth<=innerWidth})()"));
 await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 await wait(100);assert.equal(await ev("!!document.querySelector('[data-jn-design][open]')"),false);
 const count=await ev('count');await ev('testMenu()');await wait(100);
 assert.equal(await ev("document.querySelector('.jn-design small').textContent"),'v'+version);
 await ev('openDesign()');
 assert.equal(await ev("!!document.querySelector('.jn-pass')"),true);
 await ev("document.querySelector('.jn-summary').click()");
 assert.equal(await ev("document.querySelector('.jn-status').textContent"),'尚未检查');
 assert.equal(await ev('count'),count);
 console.log('Band cycle, persistence, lazy sections, version comparison, retry, offline, manual-only checks, no reminders, narrow layout and Escape passed.');
}finally{
 if(ws?.readyState===1)ws.send(JSON.stringify({id:99999,method:'Browser.close'}));
 ws?.close();
 const timer=setTimeout(()=>browser.kill(),2500);await done;clearTimeout(timer);
 fs.rmSync(dir,{recursive:true,force:true,maxRetries:8,retryDelay:150});
}
