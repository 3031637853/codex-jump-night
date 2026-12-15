// Isolated desktop preferences, real N25 assets and a fresh renderer on each start.
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir=mkdtempSync(join(tmpdir(),'jn-n25-'));
let browser;
try {
 Object.assign(process.env,{APPDATA:dir,XDG_CONFIG_HOME:dir,HOME:dir});
 const {job,preferences,home}=await import('./library.mjs');
 assert.ok(home.startsWith(dir));
 const {apply,css,themeBundle}=await import('./style.mjs');
 const initial=css(true);
 assert.equal(initial.bands[0].id,'mmj');
 assert.equal(initial.bands[1].id,'n25');
 assert.ok(initial.albums.filter(a=>a.url).every(a=>!a.name.startsWith('n25-')));
 const errors=[];
 browser=await chromium.launch({channel:'msedge',args:['--mute-audio']});
 async function open(data,hash){
   const p=await browser.newPage({viewport:{width:1707,height:1019},deviceScaleFactor:hash?1:1.5,reducedMotion:'reduce'});
   p.setDefaultTimeout(5500);
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await p.goto(new URL('fixture.html',import.meta.url).href+hash);
   await p.exposeFunction('jnTest',(op,arg)=>op==='theme'?themeBundle(arg):job(op,arg));
   await p.evaluate(()=>{
     window.switchSounds=[];
     window.__jnWakeArt=msg=>{
       if(!msg?.startsWith('/job/'))return;
       const [id,k,arg]=JSON.parse(__jnJobs.shift().slice(5));
       if(k==='audio'&&arg.startsWith('switch_'))switchSounds.push(arg);
       jnTest(k,arg).then(result=>__jnReply(id,result));
     };
     const f=document.querySelector('footer');
     document.querySelector('[data-app-shell-frame]').style.gridTemplateColumns='52px 285px minmax(0,1fr)';
     f.classList.add('thread-scroll-layout');
     if(location.hash!=='#home')f.dataset.threadScrollFooter='';
   });
   await p.evaluate(apply,data);
   await p.waitForSelector('[data-jn-stage]');
   return p;
 }
 async function tear(p,id){
   await p.locator('[data-jn-logo]').first().dispatchEvent('contextmenu');
   await p.click('.jn-design');
   const queued=p.locator('.jn-under:not(.jn-deep) .jn-tear');
   await p.waitForFunction(()=>getComputedStyle(document.querySelector('.jn-under:not(.jn-deep) .jn-tear i')).backgroundImage.startsWith('url('));
   assert.equal(await queued.getAttribute('data-ticket-band'),id);
   const logo=await queued.locator('i').evaluate(e=>getComputedStyle(e).backgroundImage);
   const requested=await p.evaluate(()=>switchSounds.slice());
   const cue='switch_'+id;
   await p.click('button.jn-tear');
   await p.waitForSelector('html[data-jn-band="'+id+'"]',{state:'attached'});
   await p.waitForFunction(()=>!document.querySelector('.jn-pass').getAnimations({subtree:true}).length);
   assert.equal(await p.locator('button.jn-tear').getAttribute('data-ticket-band'),id);
   assert.equal(await p.locator('button.jn-tear i').evaluate(e=>getComputedStyle(e).getPropertyValue('--jn-pass-logo').trim()===window.getComputedStyle(e).getPropertyValue('--jn-unit').trim()),true);
   assert.ok(logo.length>1000);
   assert.deepEqual(await p.evaluate(()=>switchSounds),requested.includes(cue)?requested:[...requested,cue]);
   await p.keyboard.press('Escape');
   assert.equal(preferences().band,id);
 }
 // A theme sheet may already be prepared while another band is still selected.
 // Check both the stage and the pseudo-elements with that sheet left mounted.
 async function checkStageIsolation(page,band,thread){
   const result=await page.locator('[data-jn-stage]').evaluate(el=>{
     const root=document.documentElement,band=root.dataset.jnBand;
     const stage=()=>['','::before','::after'].map(p=>{
       const s=getComputedStyle(el,p);
       return {
         clear:s.backgroundImage==='none'&&s.backgroundColor==='rgba(0, 0, 0, 0)',
         art:s.backgroundImage.includes('url('),
         hidden:s.content==='none',
         filter:s.filter!=='none'||s.backdropFilter!=='none'
       };
     });
     const current=stage();
     try{
       root.dataset.jnBand='isolation-probe';
       return {band,current,neutral:stage(),thread:el.parentElement.hasAttribute('data-jn-thread-page')};
     }finally{root.dataset.jnBand=band}
   });
   assert.equal(result.band,band);
   assert.equal(result.thread,thread);
   assert.ok(result.neutral.every((s,i)=>s.clear&&!s.filter&&(!i||s.hidden)),
     'Shared stage must stay clear while '+band+' is loaded');
   assert.ok(result.current.every(s=>!s.filter),'No runtime blur on the reading stage');
   const [base,left,right]=result.current;
   if(band==='mmj'){
     assert.ok(base.clear&&left.art&&!right.clear,'MMJ should keep its own edge art');
   }else{
     assert.ok(!base.clear&&!base.art,'Home and thread must use the same continuous sky without the old panorama');
     assert.ok(left.art&&right.art&&!left.hidden&&!right.hidden,'The artwork belongs in the two gutters');
   }
 }
 // The sky is fixed. Only the two edge sprites should move, and their
 // keyframes must respect the OS preference and the logo menu's pause.
 async function checkAmbience(page,night){
   const air=page.locator('[data-jn-stage] > [data-jn-ambience]');
   assert.equal(await air.count(),1);
   const probe=()=>air.evaluate(el=>{
     const s=getComputedStyle(el);
     const motion=['::before','::after'].map(p=>{
       const v=getComputedStyle(el,p);
       return [v.animationName,v.animationPlayState,v.pointerEvents];
     });
     return {motion,grain:s.backgroundImage.includes('url('),filter:s.filter,hit:s.pointerEvents};
   });
   // Only the ticket follows the pointer. Check that neither background
   // sprite gets an offset, including while the ambient animation is running.
   const checkStill=async()=>assert.ok(await air.evaluate(async el=>{
     const pane=el.closest('main'),box=pane.getBoundingClientRect();
     for(const x of [box.left+2,box.right-2]){
       pane.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:x,clientY:box.top+2}));
       await new Promise(requestAnimationFrame);
       if(el.style.length||['::before','::after'].some(side=>getComputedStyle(el,side).translate!=='none'))return false;
     }
     pane.dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'}));
     return true;
   }),'Pointer movement must not reposition the background');
   await checkStill();
   let r=await probe();
   assert.equal(r.grain,night);
   assert.equal(r.filter,'none');
   assert.ok(r.motion.every(([name])=>name==='none'),'Reduced motion');
   await page.emulateMedia({reducedMotion:'no-preference'});
   r=await probe();
   if(night){
     assert.equal(r.hit,'none');
     assert.deepEqual(r.motion.map(v=>v[0]),['jn-n25-drift','jn-n25-ripple']);
     assert.ok(r.motion.every(([,play,hit])=>play==='running'&&hit==='none'));
     await checkStill();
     await page.evaluate(()=>document.documentElement.setAttribute('data-jn-light-paused',''));
     assert.ok((await probe()).motion.every(([,play])=>play==='paused'));
     await page.evaluate(()=>document.documentElement.removeAttribute('data-jn-light-paused'));
     assert.ok((await probe()).motion.every(([,play])=>play==='running'));
   }else{
     assert.ok(r.motion.every(([name])=>name==='none'),'N25 motion should leave with its theme');
     await checkStill();
   }
   await page.emulateMedia({reducedMotion:'reduce'});
 }
 // Compare the actual painted layers, including both edge sprites. A welcome
 // screen has no thread footer. Never require a fake footer to get the sky.
 const scene=page=>page.locator('[data-jn-stage]').evaluate(el=>{
   const layer=(node,pseudo)=>getComputedStyle(node,pseudo).backgroundImage;
   const air=el.querySelector('[data-jn-ambience]');
   return [layer(el),layer(el,'::before'),layer(el,'::after'),layer(air),layer(air,'::before'),layer(air,'::after')];
 });
 const utility=page=>page.locator('[data-composer-utility-rail]').evaluate(el=>{
   const style=getComputedStyle(el.parentElement);
   const mark=el.closest('[data-codex-composer-root]').querySelector('[data-jn-mark]');
   const edge=mark.getBoundingClientRect().top+parseFloat(getComputedStyle(mark).getPropertyValue('--lift'));
   const hits=[...el.querySelectorAll('button')].every(btn=>{
     const r=btn.getBoundingClientRect();
     return btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   });
   return {fill:style.backgroundImage,line:style.borderTopColor,gap:el.getBoundingClientRect().bottom-edge,hits};
 });
 const p=await open(initial,'#home');
 // The stage mounts before ResizeObserver chooses the wide or inset controls.
 await p.waitForSelector('[data-codex-composer-root][data-composer-placement=home][data-jn-side-rail]');
 await checkStageIsolation(p,'mmj',false);
 const mint=await utility(p);
 assert.match(mint.fill,/48, 71, 75/);
 await p.fill('textarea','保留草稿');
 await tear(p,'n25');
 await checkStageIsolation(p,'n25',false);
 assert.equal(await p.inputValue('textarea'),'保留草稿');
 await checkAmbience(p,true);
 // The 337 px sidebar leaves just 92 px outside each text edge here.
 // Before the first turn, keep the whole door and steps above a tall draft.
 const skySize=page=>page.locator('[data-jn-stage]').evaluate(stage=>{
   const art=getComputedStyle(stage,'::after'),left=getComputedStyle(stage,'::before');
   const ripple=getComputedStyle(stage.firstElementChild,'::after');
   return {pane:stage.clientWidth,left:parseFloat(left.width),width:parseFloat(art.width),
     lift:parseFloat(art.bottom),opacity:+art.opacity,light:parseFloat(ripple.bottom),
     span:parseFloat(ripple.width),edge:parseFloat(ripple.right),wash:getComputedStyle(stage).backgroundImage.includes('radial-gradient')};
 });
 const resizeStage=async(page,width,height)=>{
   await page.setViewportSize({width,height});
   await page.waitForFunction(()=>{
     const s=document.querySelector('[data-jn-stage]');
     return Math.abs(parseFloat(s.style.getPropertyValue('--jn-gutter-r'))-(s.clientWidth-776)/2)<3;
   });
 };
 await resizeStage(p,1298,817);
 const compact=await skySize(p);
 assert.ok(compact.wash&&compact.left>=260&&compact.width>=250&&compact.lift>185&&compact.opacity>.45&&compact.opacity<.7,JSON.stringify(compact));
 assert.ok(Math.abs(compact.light-compact.lift-compact.width*.421)<1,'Reflection and door share a baseline');
 await p.locator('textarea').evaluate(el=>el.style.height='155px');
 assert.deepEqual(await skySize(p),compact,'Draft height must not move the landscape');
 await p.locator('textarea').evaluate(el=>el.style.removeProperty('height'));
 await resizeStage(p,1707,1019);
 const homeSky=await scene(p);
 const violet=await utility(p);
 assert.match(violet.fill,/59, 56, 85/);
 assert.match(violet.line,/205, 196, 247/);
 assert.ok(violet.hits&&Math.abs(violet.gap)<5);
 const model=p.locator('#model');
 const modelBorder=()=>model.evaluate(el=>[getComputedStyle(el).borderColor,getComputedStyle(el).boxShadow]);
 assert.match((await modelBorder())[1],/214, 199, 255/);
 await model.evaluate(el=>{
   el.dataset.composerNavigationTarget='reasoning';
   el.dataset.selectedReasoningEffort='xhigh';
 });
 assert.equal((await modelBorder())[0],'rgba(0, 0, 0, 0)');
 await model.hover();
 assert.match((await modelBorder())[1],/207, 196, 255/);
 const project=p.locator('[data-composer-utility-rail] button').last();
 await p.keyboard.press('Tab');
 await project.focus();
 assert.equal(await project.evaluate(el=>getComputedStyle(el).outlineColor),'rgb(211, 198, 255)');
 await project.hover();
 assert.match(await project.evaluate(el=>getComputedStyle(el).backgroundColor),/207, 192, 255/);
 await project.evaluate(el=>el.setAttribute('aria-expanded','true'));
 assert.match(await project.evaluate(el=>getComputedStyle(el).backgroundColor),/185, 168, 255/);
 await project.evaluate(el=>el.removeAttribute('aria-expanded'));
 const host=p.locator('[data-codex-composer-root]');
 await host.evaluate(el=>el.style.width='326px');
 await p.waitForSelector('[data-codex-composer-root]:not([data-jn-side-rail])');
 const inset=await utility(p);
 assert.ok(inset.hits&&inset.gap>35&&inset.gap<55&&inset.fill==='none');
 await host.evaluate(el=>el.style.removeProperty('width'));
 await p.waitForSelector('[data-codex-composer-root][data-jn-side-rail]');
 await tear(p,'mmj');
 assert.deepEqual(await utility(p),mint);
 await checkAmbience(p,false);
 await tear(p,'n25');
 assert.deepEqual(await utility(p),violet);
 assert.equal(await p.inputValue('textarea'),'保留草稿');
 assert.equal(await p.evaluate(()=>__jumpNightSlide),'n25-quartet.png');
 await p.click('[data-jn-album]');
 assert.equal(await p.evaluate(()=>__jumpNightSlide),'n25-anniversary.webp');
 await p.waitForSelector('[data-jn-sticker="kanade_welcome"]');
 // Without the project rail, a plain new chat should still have the depth layer.
 await p.locator('[data-composer-rail]').evaluate(el=>el.remove());
 await p.waitForSelector('[data-codex-composer-root]:not([data-jn-has~="home-row"])');
 assert.deepEqual(await scene(p),homeSky);
 await p.evaluate(()=>{
   document.querySelector('[data-codex-composer-root]').dataset.composerPlacement='thread';
   document.querySelector('article').hidden=false;
 });
 // The client can switch the existing composer before mounting the thread footer.
 await p.waitForSelector('main[data-jn-composer-page]:not([data-jn-welcome])');
 await resizeStage(p,1362,816);
 const reading=await skySize(p);
 assert.ok(reading.width>=120&&reading.width<126&&reading.lift===0&&reading.opacity<=.56,JSON.stringify(reading));
 assert.ok(reading.edge+reading.span*1.04+2<reading.width+2,'Even the strongest reflection stays off the text');
 const surface=await p.locator('.ComposerSurface-demo').evaluate(el=>getComputedStyle(el).backgroundImage);
 assert.equal(surface,'none','No second green surface after the first turn');
 await p.evaluate(()=>{document.querySelector('footer').dataset.threadScrollFooter=''});
 await p.waitForSelector('main[data-jn-thread-page]');
 assert.deepEqual(await skySize(p),reading);
 await p.locator('[data-jn-stage]').evaluate(stage=>{
   const raw=stage.style.cssText;
   try{
     // A maximised window can leave a stale frame before the next ResizeObserver.
     stage.style.cssText='--jn-gutter-l:404px;--jn-gutter-r:403px';
     const art=getComputedStyle(stage,'::after'),echo=getComputedStyle(stage.firstElementChild,'::after');
     const bound=(stage.clientWidth-776)/2;
     if(parseFloat(art.width)>bound+1||parseFloat(echo.width)+parseFloat(echo.right)>bound+1)throw Error('Shore escaped the resized pane');
   }finally{stage.style.cssText=raw}
 });
 await resizeStage(p,1707,1019);
 await checkStageIsolation(p,'n25',true);
 assert.deepEqual(await scene(p),homeSky);
 await p.close();
 const fresh=css(true);
 assert.deepEqual(Object.keys(fresh.sheets),['n25']);
 const n25=fresh.bands.find(b=>b.id==='n25');
 assert.equal(n25.defaultPool.length,20);
 assert.deepEqual(fresh.stickers.filter(x=>x.url).map(x=>x.name),n25.defaultPool);
 assert.equal(initial.stickers.filter(x=>x.url).length,20);
 assert.ok(initial.stickers.every(x=>!!x.url!==n25.defaultPool.includes(x.name)));
 for(const id of Object.keys(n25.voiceLabels)){
   assert.equal(typeof fresh.audio[id],'string');
   assert.equal(initial.audio[id],true);
 }
 assert.equal(fresh.albums.filter(x=>x.url).length,2);
 // The button artwork and the list above the composer are different controls.
 // Test the list itself across theme changes, retaining the same queued DOM.
 const queue=await open(fresh,'#queue');
 const dock=queue.locator('[data-composer-rail]').first();
 const list=queue.locator('.vertical-scroll-fade-mask');
 await list.evaluate(e=>{
   const handle=e.firstElementChild.querySelector('span');
   handle.className='cursor-grab';
   handle.innerHTML='<svg aria-hidden="true" class="icon-2xs" width="12" height="16"><circle r="1"/></svg>';
   const send=e.querySelector('[data-markdown-copy]');
   send.setAttribute('aria-label','引导');send.textContent='引导';
 });
 // The older desktop layout places the timer after a queue. Keep coverage
 // here alongside the portal layout in test-theme-surfaces.mjs.
 async function testTimer(page,withQueue){
   await page.evaluate(()=>{
     const editor=document.querySelector('footer [class*="ComposerLayoutRoot-"]');
     const root=editor.closest('[data-codex-composer-root]');
     const target=editor.parentElement;
     target.dataset.codexComposerReferenceDropTarget='';
     const timer=document.createElement('div');
     timer.setAttribute('role','timer');
     timer.className='flex justify-center pb-2 select-none';
     timer.style.cssText='display:flex;padding-bottom:8px';
     timer.innerHTML='<span style="display:flex;height:34px;min-width:148px;gap:8px"><span class="text-persistent">∞</span>Working<span class="tabular-nums">1分 7秒</span></span>';
     if(target.parentElement!==root)throw Error('Unexpected fixture wrapper');
     target.before(timer);
   });
   for(const width of [736,412,352,736]){
     await page.locator('footer').evaluate((e,w)=>e.style.width=w+'px',width);
     await page.waitForFunction(w=>document.querySelector('footer').hasAttribute('data-jn-side-rail')===(w>=400),width);
     const result=await page.locator('footer').evaluate(f=>{
       const timer=f.querySelector('[role=timer] span').getBoundingClientRect(),mark=f.querySelector('[data-jn-mark]');
       const edge=mark.getBoundingClientRect(),logo=f.querySelector('[data-jn-logo]').getBoundingClientRect();
       const rail=f.querySelector('[data-composer-rail]')?.getBoundingClientRect();
       return {left:timer.left-edge.left,gap:edge.top+parseFloat(getComputedStyle(mark).getPropertyValue('--lift'))-timer.bottom,
         logo:timer.right<=logo.left||timer.bottom<=logo.top,clear:!rail||rail.bottom<=timer.top,queue:!!rail};
     });
     assert.ok(result.logo&&result.clear&&result.queue===withQueue,JSON.stringify(result));
     if(width>=400)assert.ok(Math.abs(result.left-16)<1&&Math.abs(result.gap-8)<1,JSON.stringify(result));
     else assert.ok(result.gap>=8);
   }
   await page.locator('footer [role=timer]').evaluate(t=>t.remove());
 }
 await testTimer(queue,true);
 async function railState(width){
   await queue.locator('footer').evaluate((f,w)=>{f.style.width=w+'px'},width);
   await queue.waitForFunction(side=>document.querySelector('footer').hasAttribute('data-jn-side-rail')===side,width>=400);
   return dock.evaluate(r=>{
     const css=getComputedStyle(r),a=r.getBoundingClientRect(),b=document.querySelector('[data-jn-logo]').getBoundingClientRect();
     const grip=r.querySelector('svg.icon-2xs');
     return {
       paint:css.backgroundImage,accent:getComputedStyle(r.querySelector('button[data-markdown-copy]')).color,
       grip:getComputedStyle(grip).backgroundImage!=='none',
       scroll:getComputedStyle(r.querySelector('.vertical-scroll-fade-mask')).scrollbarColor,
       apart:a.right<=b.left||a.bottom<=b.top,
       active:[...r.querySelectorAll('button')].every(n=>{
         const box=n.getBoundingClientRect();
         return n.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
       })
     };
   });
 }
 const before=await railState(736);
 for(const w of [736,448,370,736]){
   const s=await railState(w);
   assert.ok(s.apart&&s.active&&s.grip&&s.paint.includes('rgb(53, 52, 81)'),JSON.stringify(s));
   assert.equal(s.accent,'rgb(211, 204, 255)');
   assert.ok(!s.paint.includes('rgb(41, 65, 73)'));
 }
 await queue.getByLabel('编辑消息').first().click();
 const edit=queue.locator('[contenteditable=true]');
 await edit.fill('先按文件名排序。');
 assert.equal(await edit.evaluate(el=>getComputedStyle(el).outlineStyle),'solid');
 await edit.press('Enter');
 await tear(queue,'mmj');
 await queue.locator('[data-jn-logo]').first().click();
 await queue.waitForSelector('[data-jn-sticker="done"]');
 const mmj=await railState(736);
 assert.ok(mmj.paint.includes('rgb(41, 65, 73)')&&!mmj.grip);
 assert.equal(mmj.accent,'rgb(168, 235, 212)');
 assert.notEqual(before.scroll,mmj.scroll);
 await tear(queue,'n25');
 assert.equal(await queue.locator('[data-jn-sticker]').count(),0);
 await queue.locator('[data-jn-logo]').first().click();
 await queue.waitForSelector('[data-jn-sticker="kanade_welcome"]');
 assert.deepEqual(await railState(736),before);
 await queue.getByLabel('引导',{exact:true}).first().click();
 assert.ok((await queue.locator('article').innerText()).includes('先按文件名排序。'));
 await queue.getByLabel('移除消息').last().click();
 assert.equal(await dock.count(),0);
 await testTimer(queue,false);
 await queue.close();
 const chat=await open(fresh,'');
 await checkStageIsolation(chat,'n25',true);
 assert.equal(await chat.evaluate(()=>document.documentElement.dataset.jnBand),'n25');
 await checkAmbience(chat,true);
 assert.equal(await chat.evaluate(()=>devicePixelRatio),1.5);
 const mask=await chat.locator('[data-jn-stage]').evaluate(e=>getComputedStyle(e,'::before').maskImage);
 assert.match(mask,/linear-gradient/);
 // The two sides are measured separately. Test near-zero space and an
 // off-centre transcript as well as a wide landscape monitor.
 await chat.locator('[data-jn-stage]').evaluate(stage=>{
   const save=stage.style.cssText;
   try{
     for(const [l,r] of [[0,0],[30,55],[92,92],[265,160],[139,465],[684,645]]){
       stage.style.setProperty('--jn-gutter-l',l+'px');
       stage.style.setProperty('--jn-gutter-r',r+'px');
       for(const [pseudo,room] of [['::before',l],['::after',r]]){
         const s=getComputedStyle(stage,pseudo),w=parseFloat(s.width);
         if(w>room+.1||(room>138&&(w<100||+s.opacity===0))||(room<50&&+s.opacity>0))
           throw Error('Artwork escaped gutter '+[pseudo,room,w,s.opacity]);
         if(room===92&&+s.opacity<.42)throw Error('Compact window lost the artwork');
         if(s.pointerEvents!=='none'||s.animationName!=='none')throw Error('Interactive stage');
       }
     }
   }finally{stage.style.cssText=save}
 });
 // Codex 26.1209 derives length from a transform on ::before. Decoration must
 // neither overwrite that transform nor let the bookmark touch the current icon.
 async function checkRail(page){
   return page.evaluate(()=>{
     const host=document.createElement('div');
     host.innerHTML=`<style>
       .Marker-fixture {display:flex;width:30px;height:2px;--marker-progress:0}
       .Marker-fixture::before {content:"";width:26px;transform-origin:left;transform:scaleX(calc(.2308 + .7692 * var(--marker-progress)))}
       .Marker-fixture[data-bookmarked]::after {content:"";width:2px;left:2px;position:absolute;transform:translateX(calc(26px * (.2308 + .7692 * var(--marker-progress))))}
     </style>
     <div data-thread-user-message-navigation-rail-list>
       <button style="width:36px;padding:0" data-thread-user-message-navigation-item-id="sample" data-jn-current-turn>
         <span class="Marker-fixture" data-bookmarked></span>
       </button>
     </div>
     <div data-radix-popper-content-wrapper>
       <div data-slot="popover-content" role="dialog" data-state="open">
         <div data-thread-user-message-navigation-tooltip-preview class="bg-surface-elevated-secondary shadow-xl-spread"></div>
       </div>
     </div>`;
     document.body.append(host);
     try {
       const m=host.querySelector('.Marker-fixture'),b=m.parentElement;
       const scale=parseFloat(getComputedStyle(m).scale)||1;
       const lengths=[0,.4,.7,1].map(v=>{
         m.style.setProperty('--marker-progress',v);
         const s=getComputedStyle(m,'::before');
         return new DOMMatrix(s.transform).a*parseFloat(s.width)*scale;
       });
       const icon=parseFloat(getComputedStyle(b,'::after').width);
       const preview=host.querySelector('[data-thread-user-message-navigation-tooltip-preview]');
       return {lengths,gap:b.offsetWidth-30*scale-icon,outer:getComputedStyle(preview.parentElement).backgroundImage,
         surface:getComputedStyle(preview).backgroundImage,pad:getComputedStyle(preview).paddingLeft};
     }finally{host.remove()}
   });
 }
 const rail=await checkRail(chat);
 assert.ok(rail.lengths.every((v,i,a)=>!i||v>a[i-1])&&rail.lengths[0]<6&&rail.gap>=4,JSON.stringify(rail));
 assert.equal(rail.outer,'none');
 assert.match(rail.surface,/53, 51, 76/);
 assert.equal(rail.pad,'14px');
 await tear(chat,'mmj');
 await checkStageIsolation(chat,'mmj',true);
 await checkAmbience(chat,false);
 const original=await checkRail(chat);
 assert.notEqual(original.surface,rail.surface);
 assert.equal(original.lengths.at(-1),26);
 for(const width of [1920,1707,1280,960]){
   await chat.setViewportSize({width,height:930});
   for(const shift of [0,-153,0]){
     await chat.evaluate(x=>{
       const f=document.querySelector('footer');
     document.querySelector('[data-app-shell-frame]').style.gridTemplateColumns='52px 285px minmax(0,1fr)';
       f.style.transform='translateX('+x+'px)';
       f.style.setProperty('--thread-content-x',x+'px');
     },shift);
     await chat.waitForFunction(()=>{
       const stage=document.querySelector('[data-jn-stage]'),box=stage.getBoundingClientRect();
       const mark=document.querySelector('[data-jn-mark]').getBoundingClientRect();
       const w=parseFloat(getComputedStyle(stage,'::before').width);
       return mark.width>0&&Math.abs(w-Math.max(0,mark.left-box.left-Math.max(20,(736-mark.width)/2+20)))<3;
     });
     if(width===1707&&shift===-153)console.log('DPR 1.5, summary open:',await chat.evaluate(()=>{
       const a=document.querySelector('[data-jn-stage]'),b=document.querySelector('[data-jn-mark]');
       return {printLimit:a.getBoundingClientRect().left+parseFloat(getComputedStyle(a,'::before').width),textStart:b.getBoundingClientRect().left};
     }));
   }
 }
 await chat.close();
 assert.deepEqual(Object.keys(css(true).sheets),['mmj']);
 assert.deepEqual(errors,[]);
 console.log('PASS timer and queue placement, motion controls, stage isolation on home and threads, queue actions and resizes, real tickets, drafts, disk restore both ways, summary offsets and narrow gutters');
}finally{await browser?.close();rmSync(dir,{recursive:true,force:true})}
