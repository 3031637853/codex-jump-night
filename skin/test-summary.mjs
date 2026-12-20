// Codex 26.1215 renders the dock header separately from the summary list.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {apply,css} from './style.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const output=process.argv[2];
const browser=await chromium.launch({channel:'msedge',args:['--disable-gpu','--mute-audio']});
try {
 const p=await browser.newPage({viewport:{width:1707,height:1019},reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.setDefaultTimeout(6000);
 await p.goto(new URL('fixture.html#goal',import.meta.url).href);
 await p.addStyleTag({content:`
   body>[data-app-shell-frame]{grid-template-columns:52px 285px minmax(0,1fr)}
   main{--app-shell-header-height:46px;--width:260px;border:0;border-radius:0}
   .shell-header-controls{position:absolute;z-index:30;inset:0 0 auto auto;padding-right:0;width:100%;height:var(--app-shell-header-height)}
   .shell-header-controls [data-app-shell-header-toolbar] [data-control-group]{padding:0}
   .dockInset-test{display:flex;align-items:center;width:var(--width);padding:0 14px 0 20px;gap:6px}
   .dockInset-test b{flex:1}
   #row{display:flex;flex:1;min-height:0;position:relative;isolation:isolate;padding-top:var(--app-shell-header-height)}
   #column{display:flex;flex-direction:column;flex:1;min-width:0}
   #pane{position:relative;z-index:41;pointer-events:none;flex:none;width:var(--width);overflow:visible}
   #split{pointer-events:auto;position:absolute;inset:0;overflow:hidden;padding:0;border-left:1px solid #ffffff18;background:var(--app-shell-panel-background,transparent)}
   #resize{position:absolute;inset:calc(-1 * var(--app-shell-header-height)) auto 0 -5px;pointer-events:auto;z-index:40;width:10px;cursor:ew-resize}
   #contents{height:100%;contain:layout paint}
   #summary{max-height:100%;overflow:auto;padding:10px 20px;font-size:13px}
   #summary header{position:sticky;top:0;height:28px;padding:0;font-size:13px;justify-content:space-between}
   #summary button{height:28px;padding:0;max-width:100%;text-align:left}
   #summary [data-slot$="-label"]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
   #summary [data-slot$="-icon-button"]{font-size:21px;font-weight:300;justify-content:center}
   #summary [data-slot$="-item-button"]{width:100%;color:var(--color-text-secondary);border-radius:6px;gap:8px}
   #summary header:not(:first-child){margin-top:14px}
   #summary button:disabled{opacity:.5;cursor:default}
   #files{height:100%}
 `});
 await p.evaluate(()=>{
   const q=s=>document.querySelector(s),main=q('main'),toolbar=q('[data-control-group]'),toggle=q('[data-thread-summary-panel-toggle]');
   q('[data-composer-rail]').remove();
   q('footer').dataset.threadScrollFooter='';
   q('header').dataset.appShellTitlebar='';
   toolbar.insertAdjacentHTML('beforeend','<div class="dockInset-test"><b>摘要</b></div>');
   q('.dockInset-test').append(toggle,q('[data-app-shell-workspace-layout-toggle]'));
   q('[data-app-shell-header-slot]').remove();
   main.insertAdjacentHTML('beforeend',`<div id="row"><div id="column"></div>
     <aside id="pane" data-app-shell-focus-area="right-panel" data-resize-at-start="true">
      <div id="split" class="border-l"><div id="contents">
       <div data-summary-panel-variant="summary" id="summary">
        <header>输出内容<button data-slot="thread-summary-panel-icon-button">+</button></header>
        <button data-slot="thread-summary-panel-item-button" disabled>创建输出内容</button>
        <header>来源<button data-slot="thread-summary-panel-icon-button">+</button></header>
       </div>
      </div></div><div id="resize" role="separator"></div>
     </aside></div>`);
   q('#column').append(q('article'),q('footer'));
   for(const label of ['照片清单.csv','重命名规则.md','待整理的原始照片.zip']){
     const item=document.createElement('button');
     item.dataset.slot='thread-summary-panel-item-button';
     item.innerHTML='<svg viewBox="0 0 20 20"><path d="M5 2h6l5 5v10q0 1-1 1H5q-1 0-1-1V3q0-1 1-1ZM11 2v5h5"/></svg><span data-slot="thread-summary-panel-item-label"></span>';
     item.lastChild.textContent=label;
     q('#summary').append(item);
   }
   q('#summary').insertAdjacentHTML('beforeend','<button data-slot="thread-summary-panel-item-button" disabled>查看全部</button>');
 });
 await p.evaluate(apply,css());
 await p.waitForSelector('[data-jn-stage]');
 const state=()=>p.evaluate(()=>{
   const q=s=>document.querySelector(s),box=e=>e.getBoundingClientRect();
   const a=q('#pane'),panel=q('#summary'),glass=getComputedStyle(a,'::before'),style=getComputedStyle(panel);
   const t=q('[data-thread-summary-panel-toggle]'),r=box(a),top=box(q('.shell-header-controls')).top;
   const hit=el=>{const b=box(el);return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))};
   return {layer:glass.content,blur:glass.backdropFilter,fill:glass.backgroundImage,solid:glass.backgroundColor,
     top:r.top+parseFloat(glass.top)-top,span:parseFloat(glass.height)-(r.bottom-top),
     width:parseFloat(glass.width)-r.width,headerOffset:r.left-box(t.parentElement).left,
     indent:box(panel.querySelector('header')).left-box(t.parentElement.querySelector('b')).left,
     capsule:getComputedStyle(t.closest('.ms-auto'),'::before').content,
     flat:style.backgroundImage==='none'&&style.backgroundColor==='rgba(0, 0, 0, 0)'&&style.boxShadow==='none'&&style.backdropFilter==='none',
     usable:hit(t)&&hit(q('#resize'))&&hit(panel.querySelector('button:not(:disabled)'))};
 });
 async function checkDock(){
   const s=await state();
   assert.match(s.blur,/blur\(30px\)/);
   assert.ok(s.flat&&s.usable&&s.capsule==='none',JSON.stringify(s));
   for(const diff of [s.top,s.span,s.width,s.headerOffset])assert.ok(Math.abs(diff)<1,JSON.stringify(s));
   assert.ok(Math.abs(s.indent)<=1,JSON.stringify(s));
   return s.fill;
 }
 async function switchBand(id){
   await p.locator('[data-jn-logo]').first().dispatchEvent('contextmenu');
   await p.click('.jn-design');
   await p.click('button.jn-tear');
   await p.waitForSelector('html[data-jn-band="'+id+'"]',{state:'attached'});
   await p.waitForFunction(()=>!document.querySelector('.jn-pass').getAnimations({subtree:true}).length);
   await p.keyboard.press('Escape');
   await p.waitForSelector('[data-jn-design]',{state:'detached'});
 }
 const media=await p.context().newCDPSession(p);
 const transparency=value=>media.send('Emulation.setEmulatedMedia',{features:[
   {name:'prefers-reduced-transparency',value},{name:'prefers-reduced-motion',value:'reduce'}
 ]});
 const fills=[];
 for(const id of ['mmj','n25']){
   if(id==='n25')await switchBand(id);
   await p.mouse.move(20,20);
   const fill=await checkDock();
   fills.push(fill);
   if(output){
     const a=await p.locator('#pane').boundingBox(),head=await p.locator('.shell-header-controls').boundingBox();
     await p.screenshot({path:join(output,id+'.png'),clip:{x:a.x-8,y:head.y,width:a.width+8,height:a.height+head.height}});
   }
   for(const [width,height,dock] of [[1230,680,318],[1840,920,430],[1707,1019,260]]){
     await p.setViewportSize({width,height});
     await p.locator('main').evaluate((el,w)=>el.style.setProperty('--width',w+'px'),dock);
     assert.equal(await checkDock(),fill);
   }
   const pane=p.locator('#pane');
   await pane.evaluate(e=>e.setAttribute('aria-hidden','true'));
   assert.equal((await state()).layer,'none');
   await pane.evaluate(e=>{e.removeAttribute('aria-hidden');e.inert=true});
   assert.equal((await state()).layer,'none');
   await pane.evaluate(e=>e.inert=false);
   await p.locator('#summary').evaluate(e=>{
     const row=e.querySelector('[data-slot$="-item-button"]:not(:disabled)');
     for(let i=0;i<48;i++)e.append(row.cloneNode(true));
     e.scrollTop=e.scrollHeight;
   });
   assert.ok(await p.locator('#summary').evaluate(e=>e.scrollTop>0&&e.scrollWidth===e.clientWidth));
   assert.equal((await state()).fill,fill);
   await p.locator('#summary').evaluate(e=>{e.scrollTop=0;while(e.childElementCount>7)e.lastChild.remove()});
   await transparency('reduce');
   const reduced=await state();
   assert.equal(reduced.blur,'none');assert.equal(reduced.fill,'none');
   assert.match(reduced.solid,/^rgb\(/);
   await transparency('no-preference');
   await p.evaluate(()=>{
     document.querySelector('[data-thread-summary-panel-toggle]').setAttribute('aria-pressed','false');
     document.querySelector('#contents').insertAdjacentHTML('beforeend','<div id="files" data-app-shell-tab-panel-controller><div data-app-shell-pane-content-viewport></div></div>');
   });
   const other=await state();
   assert.equal(other.layer,'none');assert.notEqual(other.capsule,'none');
   await p.locator('#files').evaluate(e=>e.remove());
   await p.locator('#summary').evaluate(e=>document.body.append(e));
   const floating=await state();
   assert.equal(floating.layer,'none');assert.equal(floating.flat,false);
   await p.evaluate(()=>{
     document.querySelector('#contents').append(document.querySelector('#summary'));
     document.querySelector('[data-thread-summary-panel-toggle]').setAttribute('aria-pressed','true');
   });
   assert.equal(await checkDock(),fill);
 }
 assert.notEqual(fills[0],fills[1]);
 await switchBand('mmj');
 assert.equal(await checkDock(),fills[0]);
 await p.emulateMedia({forcedColors:'active'});
 assert.equal((await state()).blur,'none');
 assert.deepEqual(errors,[]);
 console.log('PASS docked summary, both themes, full header height, resize, hit targets, scroll, file tab, standalone card and accessibility modes');
}finally{await browser.close()}
