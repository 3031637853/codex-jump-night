// Runs in a muted fixture. No connection to Codex, user's media.json or preferences writes.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {apply,bands,bandMedia,css,media,themeBundle} from './style.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const [mmj,night]=bands;
const files=night.defaultPool;
const voices=files.map(name=>name.match(/^\d+-(\w+)\.png$/)[1]);
const loaded=x=>x.stickers.filter(s=>s.url).map(s=>s.name);
const selected=(config,extra={})=>{
 const lib=media(undefined,true);
 lib.settings={themes:{n25:config},...extra};
 return bandMedia(night,lib);
};
assert.equal(night.id,'n25');
assert.equal(new Set(voices).size,20);
for(const person of ['kanade','mafuyu','ena','mizuki']){
 assert.equal(voices.filter(n=>n.startsWith(person+'_')).length,5);
}
assert.deepEqual(new Set(voices),new Set(Object.keys(night.voiceLabels)));
assert.ok([...Object.values(night.defaultEvents),night.longTask.to].every(n=>files.includes(n)));
const pack=selected({});
assert.deepEqual(loaded(pack),files);
for(const n of voices)assert.equal(typeof pack.audio[n],'string');
for(const n of Object.keys(mmj.voiceLabels))assert.equal(pack.audio[n],true);
assert.deepEqual(loaded(selected({pool:['missing.png']})),files);
const off=Object.fromEntries(Object.keys(night.defaultEvents).map(k=>[k,'']));
assert.deepEqual(loaded(selected({pool:[],events:off})),[]);
const custom=selected({pool:['01-done.png'],events:{...off,start:files[2]}},{voices:{'01-done.png':'thanks',[files[2]]:''}});
assert.deepEqual(loaded(custom),['01-done.png',files[2]]);
assert.equal(typeof custom.audio.thanks,'string');
assert.equal(custom.audio.done,true);
assert.equal(custom.audio[voices[2]],true);
const missing=media(undefined,true);
missing.stickers=missing.stickers.filter(x=>!files.includes(x.name));
assert.deepEqual(loaded(bandMedia(night,missing)),[]);
const snap=process.env.JN_REACTION_SHOTS;
if(snap)mkdirSync(snap,{recursive:true});
const identity=Object.fromEntries(voices.map(k=>[createHash('sha256').update(Buffer.from(pack.audio[k],'base64')).digest('hex'),k]));
assert.equal(Object.keys(identity).length,20);
const browser=await chromium.launch({channel:'msedge',args:['--mute-audio','--disable-gpu']});
try{
 const p=await browser.newPage({viewport:{width:1520,height:900},reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(5200);
 await p.goto(new URL('fixture.html#home',import.meta.url).href);
 // Identify the actual MP3 submitted to the browser, including cached buffers.
 await p.evaluate(async hashes=>{
   const decoded=new WeakMap(),decode=AudioContext.prototype.decodeAudioData,start=AudioBufferSourceNode.prototype.start;
   window.spoken=[];
   AudioContext.prototype.decodeAudioData=async function(bytes){
     const digest=crypto.subtle.digest('SHA-256',bytes);
     const buf=await decode.call(this,bytes);
     const key=Array.from(new Uint8Array(await digest),v=>v.toString(16).padStart(2,'0')).join('');
     if(hashes[key])decoded.set(buf,hashes[key]);
     return buf;
   };
   AudioBufferSourceNode.prototype.start=function(...args){
     if(decoded.has(this.buffer))spoken.push(decoded.get(this.buffer));
     return start.apply(this,args);
   };
   const now=performance.now.bind(performance);
   window.jump=0;performance.now=()=>now()+jump;
 },identity);
 // Start on N25 with no watcher: the active group must be entirely self-contained.
 const ui={...css(true),...pack,bands,prefs:{schema:1,band:'n25',updates:false},sheets:{n25:themeBundle('n25').source}};
 await p.evaluate(apply,ui);
 const logo=p.locator('[data-jn-logo]').first();
 const art=p.locator('[data-jn-album]').first();
 await logo.waitFor();
 await art.waitFor();
 const matches=async(kind,file)=>{
   const stamp=p.locator('[data-jn-sticker="'+kind+'"]');
   await stamp.waitFor();
   const item=pack.stickers.find(x=>x.name===file);
   assert.ok(item?.url,kind);
   assert.ok(await stamp.evaluate(async(el,url)=>{
     const i=new Image();i.src=el.style.backgroundImage.slice(5,-2);await i.decode();
     return i.src===url&&i.naturalWidth>=250&&getComputedStyle(el).visibility==='visible';
   },item.url),kind+' displays '+file);
 };
 for(let i=0;i<=20;i++){
   const j=i%20;
   await (i%2?art:logo).click();
   await matches(voices[j],files[j]);
   await p.waitForFunction(k=>spoken.length>=k,i+1);
   assert.equal(await p.evaluate(()=>spoken.at(-1)),voices[j]);
   if(!i&&snap){
     const r=await p.locator('[data-jn-mark]').first().boundingBox();
     const a=await p.locator('[data-jn-sticker]').boundingBox();
     const x=Math.min(r.x,a.x)-12,y=Math.min(r.y,a.y)-12;
     await p.screenshot({path:join(snap,'队徽表情.png'),clip:{x,y,width:Math.max(r.x+r.width,a.x+a.width)-x+12,height:Math.max(r.y+r.height,a.y+a.height)-y+12}});
   }
 }
 assert.deepEqual(await p.evaluate(()=>spoken),[...voices,voices[0]]);
 await logo.dispatchEvent('contextmenu');
 await p.locator('button[aria-label="试听角色语音"]').click();
 await p.waitForFunction(()=>spoken.at(-1)==='kanade_thanks');
 await p.click('.jn-design');
 await p.locator('.jn-sections button').nth(2).click();
 const picks=p.locator('.jn-pick[aria-pressed=true]');
 assert.equal(await picks.count(),20);
 assert.equal(await p.locator('.jn-pick').count(),40);
 assert.deepEqual(await picks.evaluateAll(els=>els.map(el=>el.title)),files);
 await p.waitForFunction(()=>document.querySelector('.jn-pick img')?.naturalWidth>0);
 if(snap)await p.locator('[data-jn-design]').screenshot({path:join(snap,'表情设置.png')});
 for(let i=0;i<20;i+=3)await picks.nth(i).scrollIntoViewIfNeeded();
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('.jn-pick[aria-pressed=true] img')).every(x=>x.naturalWidth));
 assert.deepEqual(await p.evaluate(()=>__jnJobs.filter(s=>s.startsWith('/job/')).map(s=>JSON.parse(s.slice(5))[1]).filter(k=>['audio','stickers'].includes(k))),[]);
 await p.locator('[data-view=events]').click();
 const eventRow=p.locator('.jn-event');
 assert.equal(await eventRow.count(),9);
 assert.doesNotMatch(await p.locator('.jn-items').innerText(),/遥的生日|爱莉生日|雫的生日|关闭/);
 if(snap)await p.locator('[data-jn-design]').screenshot({path:join(snap,'场景设置.png')});
 await eventRow.first().click();
 assert.equal(await p.locator('.jn-option[aria-pressed=true]').getAttribute('data-choice'),night.defaultEvents.start);
 await p.keyboard.press('Escape');await p.keyboard.press('Escape');
 await p.evaluate(()=>{document.querySelector('#new').setAttribute('aria-label','新聊天');document.querySelector('#new').click()});
 await matches('cheer',night.defaultEvents.cheer);
 await p.click('.send');
 await matches('start',night.defaultEvents.start);
 const finish=async seconds=>p.evaluate(seconds=>{
   jump+=seconds*1000;
   const msg=document.createElement('div');msg.dataset.localConversationFinalAssistant='true';
   document.querySelector('main').append(msg);document.querySelector('.send').ariaLabel='发送';
 },seconds);
 await finish(5);
 await matches('done',night.defaultEvents.done);
 await p.click('.send');
 await matches('start',night.defaultEvents.start);
 await finish(92);
 await matches('done',night.longTask.to);
 await p.evaluate(()=>{
   const button=document.querySelector('.send');
   button.onclick=()=>{
     const row=document.createElement('div');row.dataset.composerRailItem='present';
     row.innerHTML='<button aria-label="立即发送">立即发送</button><button aria-label="引导">引导</button>';
     document.querySelector('main').append(row);
     row.lastChild.onclick=()=>{
       const anchor=document.createElement('div');anchor.dataset.userMessageBubble='';
       row.replaceWith(anchor);
     };
   };
   button.click();
 });
 await matches('wait',night.defaultEvents.wait);
 await p.evaluate(()=>document.querySelector('[data-composer-rail-item] button[aria-label="引导"]').click());
 await matches('steer',night.defaultEvents.steer);
 for(const [id,label] of [['retry','重试'],['thanks','点赞']]){
   await p.evaluate(label=>{
     const turn=document.createElement('div');turn.dataset.turnKey='test';
     const action=document.createElement('button');action.ariaLabel=label;
     turn.append(action);document.querySelector('main').append(turn);action.click();
   },label);
   await matches(id,night.defaultEvents[id]);
 }
 await p.evaluate(()=>{
   const b=document.createElement('button');b.dataset.threadUserMessageNavigationItemId='mock';
   b.innerHTML='<span></span>';document.querySelector('main').append(b);
   b.firstChild.dataset.bookmarked='';
 });
 await matches('save',night.defaultEvents.save);
 await p.evaluate(()=>{
   const s=document.querySelector('[data-sidebar-navigation-root]');
   s.insertAdjacentHTML('afterbegin','<input type="search" value="test"><span>没有搜索结果</span>');
 });
 await matches('empty',night.defaultEvents.empty);
 assert.deepEqual(errors,[]);
 console.log('PASS 20 original voice/sticker pairs, ticket and badge loop, N25 preview, first load, scenes, short/long results and shared overrides');
}finally{await browser.close()}
