import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';
import {sheetFor} from './library.mjs';
import {version,bands} from './style.mjs';

// Run preview.mjs first. Use an isolated profile and simulated public release responses.
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'jn-version-'));
// Add a second band only in the disposable preview, never to the shipped queue.
const fixture=path.join(dir,'preview.html');
const source=fs.readFileSync(new URL('../交互预览.html',import.meta.url),'utf8');
const testBands=[bands[0],{id:'fixture',name:'Test',albumFiles:bands.flatMap(b=>b.albumFiles||[]),defaultPool:bands.flatMap(b=>b.defaultPool||[]),cover:'02-five.webp',accent:'#ffbb99'}];
const fixtureCSS=sheetFor('mmj').replaceAll('"mmj"','"fixture"').replace('#99eedd','#ffbb99');
fs.writeFileSync(fixture,source.replace(JSON.stringify(bands),JSON.stringify(testBands)).replace('"sheets":{',()=>'"sheets":{"fixture":'+JSON.stringify(fixtureCSS)+','));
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
 // A captured pointer releases on the original button even after scrubbing.
 assert.deepEqual(await ev(`(async()=>{
   const host=document.createElement('div');host.className='group/thread-scroll-layout';
   host.innerHTML='<nav data-thread-user-message-navigation-rail-list><button aria-current="true" data-thread-user-message-navigation-item-id="a"></button><button aria-current="true" data-thread-user-message-navigation-item-id="b"></button></nav><div class="thread-scroll-container" style="height:200px;overflow:auto;overflow-anchor:none"><div style="height:500px" data-content-search-unit-key="a"></div><div style="height:800px"></div></div>';
   document.body.append(host);
   const [a,b]=host.querySelectorAll('button'),v=host.lastChild,delay=n=>new Promise(r=>setTimeout(r,n));
   try{
     b.setAttribute('data-scrub-target','true');
     a.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,button:0}));
     a.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
     b.removeAttribute('data-scrub-target');
     await delay(120);
     const target=v.lastChild;target.dataset.contentSearchUnitKey='b';
     target.innerHTML='<div style="overflow:hidden"><div data-user-message-bubble style="width:250px;height:64px;border-radius:20px;background:#30394b"></div></div>';
     await delay(550);
     const selected=b.hasAttribute('data-jn-current-turn')&&!a.hasAttribute('data-jn-current-turn');
     const landed=Math.abs(v.scrollTop-484)<2;
     v.firstChild.style.height='620px';await delay(550);
     const settled=Math.abs(v.scrollTop-604)<2;
     b.click();b.click();
     const bubble=target.querySelector('[data-user-message-bubble]'),style=getComputedStyle(bubble);
     const inside=style.outlineWidth==='2px'&&style.outlineOffset==='-2px'&&bubble.getAnimations().filter(a=>a.id==='jn-landing').length===1;
     a.click();v.dispatchEvent(new WheelEvent('wheel',{bubbles:true}));v.scrollTop=310;
     await delay(550);
     return [selected,landed,settled,inside,v.scrollTop===310];
   }finally{host.remove()}
 })()`),[true,true,true,true,true]);
 console.log('Rail selection, delayed anchors, layout shift and manual cancellation passed.');
 // Loading a history page replaces placeholder IDs and can remount the rail.
 assert.deepEqual(await ev(`(async()=>{
   const host=document.createElement('div');host.className='group/thread-scroll-layout';
   host.innerHTML='<nav data-thread-user-message-navigation-rail-list><button data-thread-user-message-navigation-item-id="turn:0:user"></button></nav><div class="thread-scroll-container" style="height:200px;overflow:auto;overflow-anchor:none"><div style="height:600px"></div><div style="height:600px"></div></div>';
   document.body.append(host);
   const v=host.lastChild,delay=n=>new Promise(r=>setTimeout(r,n));let calls=0;
   try{
     host.querySelector('button').click();
     await delay(2600);
     host.firstChild.outerHTML='<nav data-thread-user-message-navigation-rail-list><button aria-current="true" data-thread-user-message-navigation-item-id="older:0:user"></button><button aria-current="true" data-thread-user-message-navigation-item-id="turn:real"></button><button aria-current="true" data-thread-user-message-navigation-item-id="latest:real"></button></nav>';
     host.querySelectorAll('button')[1].onclick=()=>{calls++;v.lastChild.dataset.contentSearchUnitKey='turn:real'};
     await delay(2200);
     const result=[calls,Math.abs(v.scrollTop-584)<2,host.querySelector('[data-jn-current-turn]')===host.querySelectorAll('button')[1]];
     v.dispatchEvent(new WheelEvent('wheel',{bubbles:true}));v.scrollTop=v.scrollHeight;await delay(100);
     return [...result,host.querySelector('[data-jn-current-turn]')===host.querySelectorAll('button')[2]];
   }finally{host.remove()}
 })()`),[1,true,true,true]);
 console.log('Page replacement, remapped ID, single retry and final marker passed.');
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
 assert.equal(await ev("getComputedStyle(document.documentElement).getPropertyValue('--jn-highlight').trim()"),'#ffbb99');
 assert.equal(await ev("localStorage.getItem('jump-night.band.v1')"),'fixture');
 await checkTear(320,300,2);
 assert.equal(await ev("document.documentElement.dataset.jnBand"),bands[0].id);
 // The rear ticket can still be moving on slower renderers.
 for(let i=0;i<40&&!await ev("!!document.querySelector('.jn-pass-art canvas')&&!document.querySelector('.jn-pass').getAnimations({subtree:true}).length");i++)await wait(50);
 await ev("document.querySelectorAll('.jn-sections button')[1].click();document.querySelector('.jn-pick').click()");
 assert.equal(await ev("document.querySelectorAll('.jn-pick[aria-pressed=true]').length"),2);
 await ev("document.querySelector('[data-reset]').click();document.querySelectorAll('.jn-sections button')[2].click()");
 assert.equal(await ev("document.querySelectorAll('.jn-items img').length"),40);
 assert.equal(await ev("document.querySelectorAll('.jn-pick[aria-pressed=true]').length"),20);
 await ev("document.querySelector('.jn-voice').click();document.querySelectorAll('.jn-option')[1].click();document.querySelector('[data-view=events]').click();document.querySelector('.jn-event').click();document.querySelectorAll('.jn-option')[0].click()");
 assert.equal(await ev("window.__jnPreviewMedia.events.start"),'');
 assert.equal(await ev("window.__jnPreviewMedia.voices['01-done.png']"),'');
 await ev("document.querySelector('.jn-sections button').click()");
 await wait(180);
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
 for(const [tag,status] of [['v'+version,'已是最新正式版'],['v0.10.0','有新版本'],[null,'暂时连不上 GitHub'],['invalid','暂时连不上 GitHub']]){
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
 console.log('Band cycle, persistence, lazy sections, version comparison, retry, offline preview, media choices, narrow layout and Escape passed.');
}finally{
 if(ws?.readyState===1)ws.send(JSON.stringify({id:99999,method:'Browser.close'}));
 ws?.close();
 const timer=setTimeout(()=>browser.kill(),2500);await done;clearTimeout(timer);
 fs.rmSync(dir,{recursive:true,force:true,maxRetries:8,retryDelay:150});
}
