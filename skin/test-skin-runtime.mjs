// Run with node skin/test-skin-runtime.mjs. Only the fixture page is exercised.
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir=mkdtempSync(join(tmpdir(),'jn-runtime-'));
let browser;
try {
 Object.assign(process.env,{APPDATA:dir,XDG_CONFIG_HOME:dir,HOME:dir});
 const {job,home}=await import('./library.mjs');
 const {css,styleCall}=await import('./style.mjs');
 assert.ok(home.startsWith(dir));
 browser=await chromium.launch({channel:'msedge',args:['--mute-audio']});
 for(const band of ['mmj','n25']){
   assert.equal(job('save',{schema:1,band,updates:false}),true);
   const data=css(true);
   const page=await browser.newPage({viewport:{width:1600,height:900}});
   page.setDefaultTimeout(4500);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(new URL('fixture.html',import.meta.url).href);
   const cdp=await page.context().newCDPSession(page);
   // Preview controls are also held by fixture.html globals. Use a new
   // composer here so no test code keeps the removed one alive.
   await page.evaluate(()=>{
     const footer=document.querySelector('footer');
     footer.replaceWith(footer.cloneNode(true));
   });
   const {result:{objectId}}=await cdp.send('Runtime.evaluate',{expression:'({})'});
   const spec=styleCall(objectId,data,'location.protocol==="file:"');
   assert.equal(spec.functionDeclaration.includes(data.tapAtlas),false);
   assert.equal(spec.arguments[0].value,data);
   const result=await cdp.send('Runtime.callFunctionOn',spec);
   await cdp.send('Runtime.releaseObject',{objectId});
   assert.ok(result.result?.value?.ready,result.exceptionDetails?.text);
   await page.waitForSelector('html[data-jn-band="'+band+'"]');
   const toolbar=page.locator('header [data-app-shell-header-toolbar] > .ms-auto');
   const summary=toolbar.locator('[data-thread-summary-panel-toggle]');
   const share=toolbar.locator('button[aria-label="分享"]');
   const tabs=page.locator('[data-app-shell-header-slot=end] button');
   const paint=el=>el.evaluate(n=>{const s=getComputedStyle(n);return [s.backgroundImage,s.backgroundColor,s.color,s.boxShadow]});
   const group=await toolbar.evaluate(n=>getComputedStyle(n,'::before').backgroundImage);
   if(band==='n25'){
     assert.match(group,/57, 54, 80/);
     const selected=await paint(summary);
     assert.match(selected[0],/101, 90, 137/);
     assert.equal(selected[2],'rgb(244, 239, 255)');
     for(const b of [summary,share,tabs]){
       assert.deepEqual(await b.evaluate(el=>[el.offsetWidth,el.offsetHeight]),[28,28]);
       await b.hover();
       assert.match((await paint(b))[1],b===summary?/104, 95, 145/:/73, 69, 97/);
       await page.mouse.move(1,1);
     }
     for(const [button,key,value] of [[summary,'aria-pressed','true'],[tabs,'aria-pressed','true'],[share,'aria-expanded','true'],[share,'data-state','open']]){
       await button.evaluate((el,[k,v])=>el.setAttribute(k,v),[key,value]);
       assert.deepEqual(await paint(button),selected);
       await button.evaluate((el,k)=>el.removeAttribute(k),key);
       assert.notDeepEqual(await paint(button),selected);
     }
   }else{
     assert.match(group,/41, 56, 74/);
     assert.equal((await paint(summary))[2],'rgb(186, 249, 230)');
   }
   const moving=await page.evaluate(async()=>{
     const button=document.querySelector('button[data-jn-logo]');
     const before=button.getBoundingClientRect();
     button.click();button.click();
     const list=button.getAnimations({subtree:true}).filter(a=>['jn-hop','jn-flash'].includes(a.animationName));
     for(const a of list){a.pause();a.currentTime=280}
     const rect=button.getBoundingClientRect();
     const art=button.querySelector('.jn-emblem').getBoundingClientRect();
     const props=list.map(a=>[a.animationName,a.effect.getKeyframes().every(f=>'transform' in f&&!('backgroundPosition' in f))]);
     for(const a of list)a.finish();
     return {fixed:before.x===rect.x&&before.y===rect.y,raised:art.y<rect.y-4,props};
   });
   assert.ok(moving.fixed&&moving.raised);
   assert.deepEqual(moving.props.sort(),[['jn-flash',true],['jn-hop',true]]);
   await page.locator('button[data-jn-logo]:not(.jn-jump)').waitFor();
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.evaluate(()=>{
     const prior=document.createElement('div');
     prior.dataset.localConversationFinalAssistant='true';
     document.querySelector('article').append(prior);
     document.querySelector('footer textarea').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
     const logo=document.querySelector('[data-jn-logo]');
     logo.click();
     if(logo.getAnimations({subtree:true}).some(a=>a.animationName==='jn-hop'))throw Error('Reduced motion');
     const stamp=document.querySelector('[data-jn-sticker]');
     const mark=document.querySelector('[data-jn-mark]');
     window.refs=[prior,stamp,mark].map(node=>new WeakRef(node));
     document.querySelector('[data-sidebar-navigation-root]').click();
     prior.remove();mark.parentElement.remove();
   });
   // The mutation observer batches composer removal in the next frame.
   // Wait for that flush and a layout commit, even when background frames
   // are throttled. A sleep can finish before either has happened.
   await page.evaluate(async()=>{
     for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
   });
   for(let n=0;n<3;n++){
     await cdp.send('HeapProfiler.collectGarbage');
     if(await page.evaluate(()=>window.refs.every(r=>!r.deref())))break;
     await page.evaluate(()=>new Promise(requestAnimationFrame));
   }
   assert.deepEqual(await page.evaluate(()=>window.refs.map(r=>!!r.deref())),[false,false,false]);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('PASS',band,'toolbar, transfer, logo motion and detached node collection');
 }
}finally{
 await browser?.close();
 rmSync(dir,{recursive:true,force:true});
}
