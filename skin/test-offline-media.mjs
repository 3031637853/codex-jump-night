// Run with Node 22+ and Playwright. Only touches temporary files and a muted Edge fixture.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {bandMedia,css,media} from './style.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const sandbox=mkdtempSync(join(tmpdir(),'jn-media-'));
let browser,worker,finished;
try{
 const env={...process.env,APPDATA:sandbox,HOME:sandbox,XDG_CONFIG_HOME:sandbox};
 const fixture=new URL('fixture.html',import.meta.url).href;
 const lib=media(undefined,true);
 lib.settings={art:[],pool:['02-welcome.png'],voices:{'02-welcome.png':'thanks'},events:{done:'01-done.png'},themes:{other:{art:['02-five.webp'],pool:['06-wait.png']}}};
 const first=bandMedia({id:'mmj',cover:'01-four.webp',longTask:{from:'01-done.png',to:'08-pass.png'}},structuredClone(lib));
 const other=bandMedia({id:'other',cover:'02-five.webp'},structuredClone(lib));
 const used=list=>list.filter(x=>x.url).map(x=>x.name);
 assert.deepEqual(used(first.stickers),['01-done.png','02-welcome.png','08-pass.png']);
 assert.deepEqual(used(first.albums),['01-four.webp']);
 assert.equal(typeof first.audio.thanks,'string');assert.equal(first.audio.welcome,true);
 assert.deepEqual(used(other.stickers),['06-wait.png']);assert.deepEqual(used(other.albums),['02-five.webp']);
 const before=performance.now(),data=css(true);
 console.log('Pack ms',Math.round(performance.now()-before),'bytes',Buffer.byteLength(JSON.stringify(data)));
 const socket=createServer();socket.listen(0,'127.0.0.1');await once(socket,'listening');
 const port=socket.address().port;await new Promise(ok=>socket.close(ok));
 browser=await chromium.launch({channel:'msedge',args:['--disable-gpu','--mute-audio','--remote-debugging-port='+port]});
 // Restrict the temporary watcher to this exact local test page.
 const code=readFileSync(new URL('watch.mjs',import.meta.url),'utf8')
   .replace(/from '(\.\/\w+.mjs)'/g,(_,f)=>"from '"+new URL(f,import.meta.url).href+"'")
   .replace('/^app:\\/\\/(?:-|codex)\\//.test(t.url)','t.url.split("#")[0]==='+JSON.stringify(fixture))
   .replaceAll('/^app:\\\\/\\\\/(?:-|codex)\\\\//.test(location.href)','location.href.split("#")[0]==='+JSON.stringify(fixture));
 const script=join(sandbox,'test.mjs');writeFileSync(script,code);
 const p=await browser.newPage({viewport:{width:1420,height:890}});p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
   window.played=0;
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer.duration>.23)played++;return start.apply(this,args)};
 });
 await p.goto(fixture+'#home');
 worker=spawn(process.execPath,[script,String(port)],{env,windowsHide:true,stdio:'inherit'});
 finished=once(worker,'exit');
 await p.waitForFunction(()=>window.__jumpNightSlide&&document.querySelector('[data-jn-logo]'));
 worker.kill();await finished;
 console.log('Test watcher stopped, PID',worker.pid);
 const logo=p.locator('[data-jn-logo]').first();
 await logo.click();await p.waitForSelector('[data-jn-sticker]');
 await p.waitForFunction(()=>played>0);
 const unique=await p.evaluate(async()=>{
   const frames=new Set();
   for(let j=0;j<20;j++){
     document.querySelector('[data-jn-logo]').click();
     const stamp=document.querySelector('[data-jn-sticker]'),img=new Image();
     if(!stamp||getComputedStyle(stamp).visibility==='hidden')throw Error('Sticker hidden');
     img.src=stamp.style.backgroundImage.slice(5,-2);await img.decode();frames.add(img.src);
   }
   return frames.size;
 });
 assert.equal(unique,20);
 assert.equal(await p.evaluate(()=>{
   const seen=new Set();for(let j=0;j<3;j++){seen.add(window.__jumpNightSlide);document.querySelector('[data-jn-album]').click()}
   return seen.size;
 }),3);
 await p.locator('.send').click();await p.waitForSelector('[data-jn-sticker=start]');
 await p.evaluate(()=>{const final=document.createElement('div');final.dataset.localConversationFinalAssistant='true';document.querySelector('main').append(final);document.querySelector('button.send').setAttribute('aria-label','发送')});
 await p.waitForSelector('[data-jn-sticker=done]');
 await logo.dispatchEvent('contextmenu');await p.click('.jn-design');
 await p.waitForFunction(()=>document.querySelector('.jn-pass-art canvas')?.width>250);
 await p.locator('.jn-sections button').nth(2).click();
 const imgs=p.locator('.jn-items img');
 for(let j=0;j<20;j+=3)await imgs.nth(j).scrollIntoViewIfNeeded();
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('.jn-items img')).filter(x=>x.naturalWidth).length===20);
 assert.equal(await p.evaluate(()=>window.__jnJobs.filter(x=>/^\x2fjob\x2f/.test(x)&&['stickers','audio','albums'].includes(JSON.parse(x.slice(5))[1])).length),0);
 assert.deepEqual(errors,[]);
 console.log('PASS separate pools, 20 stickers, audio playback, start/done, three tickets, cover canvas and 20 thumbnails with no watcher');
}finally{
 if(worker?.exitCode===null&&worker.signalCode===null){worker.kill();await finished}
 await browser?.close();rmSync(sandbox,{recursive:true,force:true});
}
