// Keep the same DOM while changing bands. The native titlebar, viewer,
// inline editor and standalone timer all mount outside the main composer.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {apply,css} from './style.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const out=process.argv[2];
const browser=await chromium.launch({channel:'msedge',args:['--mute-audio','--disable-gpu']});
try {
 const p=await browser.newPage({viewport:{width:1584,height:820},reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.setDefaultTimeout(5000);
 await p.goto(new URL('fixture.html#goal',import.meta.url).href);
 await p.evaluate(apply,css());
 await p.waitForSelector('[data-jn-logo]');
 await p.addStyleTag({content:`
   [data-app-shell-frame]{grid-template-columns:0 0 minmax(0,1fr) var(--pane,460px)!important}
   body>[data-app-shell-frame]>:is(nav,aside){display:none}
   main{grid-column:3}
   #workspace{grid-column:4;min-width:0;display:flex;flex-direction:column}
   [data-app-shell-tab-row]{height:59px;padding:15px 10px}
   [data-app-shell-tab-controller] [data-tab-id]{display:inline-flex;align-items:center;position:relative}
   #active{position:absolute;inset:0;border-radius:8px;background:var(--color-background-secondary-ghost-hover,#ffffff1a)}
   [data-tab-id] button{position:relative}
   #pane{min-width:0;flex:1;border-left:1px solid var(--color-border)}
   [data-app-shell-tab-panel-controller]{height:100%}
   .files{height:100%;background-color:var(--color-surface);font-size:13px}
   [data-viewer-header-item]{display:flex;align-items:center;gap:8px;padding:8px;border-bottom:1px solid var(--color-border)}
   [data-viewer-header-item] button{border-radius:18px;border:1px solid var(--color-border);height:32px;padding:0 12px}
   .files input{outline:none;min-width:0;flex:1;color:inherit;background:transparent;border:0;font:inherit}
   .files input::placeholder{color:var(--color-text-tertiary)}
   #filter{margin:8px;display:flex;align-items:center;gap:7px;padding:4px 12px;border:1px solid var(--color-border);border-radius:14px}
   #edit{margin:24px 0}
   #edit .ProseMirror{min-height:42px;outline:none}
   [data-above-composer-portal]{display:grid;position:relative}
   [data-composer-timer-only]{padding-bottom:8px;min-width:0}
   [data-composer-timer-only] .justify-center{display:flex;justify-content:center;width:100%}
   #pill{background:var(--color-surface-elevated-secondary,#293944);border:1px solid var(--color-border,#ffffff32);padding:6px 12px;border-radius:24px}
   #pill [role=timer]{white-space:nowrap;font:600 13px/20px 'Segoe UI';display:flex;gap:8px}
   #pill .text-persistent{color:#be9bfe;font-size:18px} #pill .tabular-nums{color:#c4c3d6;font-variant-numeric:tabular-nums}
 `});
 await p.evaluate(()=>{
   const f=document.querySelector('footer'),m=f.closest('main');
   // Both current renderers and the pre-26.1218 layout must follow a
   // live theme switch without recolouring the shared Ultra background.
   document.body.insertAdjacentHTML('beforeend',`<div hidden data-model-picker-power-slider id="orbit-test">
     <div id="swatch" style="background-image:var(--jn-orbit-fill)"></div>
     <div data-joined="true"><div data-persistent="true" style="background-size:50% 100%"></div></div>
     <div data-model-picker-power-slider-orbit-field><div class="Track-demo"><div class="Range-demo">
       <div class="Field-demo"><div class="Fill-demo"><div class="Mask-demo TintedMask-demo"></div></div></div>
     </div></div></div>
     <div data-orbit="true"><div class="Orbit-demo"><div class="Fill-demo"><div class="TintedMask-demo"></div></div></div></div>
   </div>`);
   document.head.insertAdjacentHTML('beforeend',`<style>
     #orbit-test {--native-test-fill:linear-gradient(blue,purple)}
     [data-persistent]::after {content:"";background-image:var(--native-test-fill);background-size:inherit}
     .Mask-demo {background-image:var(--native-test-fill)}
     .TintedMask-demo::before {content:"";background-image:var(--native-test-fill);opacity:var(--power-slider-fill-tint,1)}
   </style>`);
   f.dataset.threadScrollFooter='';
   f.lastElementChild.dataset.codexComposerReferenceDropTarget='';
   document.querySelector('[data-composer-rail]').remove();
   f.insertAdjacentHTML('afterbegin',`<div data-above-composer-portal><div data-in-progress-fixed-content data-composer-timer-only>
     <div class="flex w-full justify-center"><div class="w-fit overflow-hidden"><div id="pill" class="rounded-3xl bg-surface-elevated-secondary">
     <div role="timer"><span class="text-persistent">∞</span>Working<span class="tabular-nums">3分 38秒</span></div>
     </div></div></div></div></div><div class="empty:hidden"></div><div class="pb-2 empty:hidden"></div>`);
   const item=m.querySelectorAll('article .mine')[1];
   item.outerHTML=`<div data-turn-key="example" id="edit"><form class="relative flex w-full flex-col rounded-3xl">
     <div class="relative flex flex-col"><div data-codex-escape-boundary class="overflow-y-auto">
     <div class="ProseMirror" contenteditable="true" role="textbox">把重名的照片单独列出来，文件先别改。</div></div>
     <div class="flex justify-end"><button type="button">取消</button><button type="submit">发送</button></div></div>
     </form></div>`;
   document.querySelector('#edit form').onsubmit=e=>e.preventDefault();
   m.insertAdjacentHTML('afterend',`<div id="workspace" data-app-shell-workspace>
     <div data-app-shell-tab-row><div data-app-shell-tab-controller><div data-tab-id>
      <span id="active" class="bg-secondary-ghost-hover"></span><button role="tab" aria-selected="true">照片</button><button data-app-shell-tab-close-button>×</button>
     </div></div></div>
     <div class="border-l" id="pane"><div data-app-shell-tab-panel-controller role="tabpanel"><div data-app-shell-pane-content-viewport class="files">
      <div data-viewer-header-item><button id="path" class="bg-surface-elevated">相册　/　照片</button><span class="spacer"></span>
      <button id="open" class="bg-surface-elevated-secondary">打开　⌄</button></div>
      <div id="filter" class="border rounded-full"><svg viewBox="0 0 20 20"><circle cx="8" cy="8" r="5.5"/><path d="m12 12 5 5"/></svg><input id="file-tree-search" type="text" placeholder="筛选文件…"></div>
      <div id="tree"></div></div></div></div></div>`);
   // The file tree is a shadow component and receives only CSS variables.
   document.querySelector('#tree').attachShadow({mode:'open'}).innerHTML=`<style>
     div{display:flex;gap:8px;align-items:center;margin:2px 6px;border-radius:6px;padding:5px 10px}
     [aria-selected=true]{background:var(--trees-selected-bg-override,#ffffff20);color:var(--trees-selected-fg-override)}
     div:hover{background:var(--trees-bg-muted-override,#ffffff10)}
     svg{height:14px;width:14px;fill:none;stroke:#ee85ae;stroke-width:1.7}
     </style>`+['IMG_0041.jpg','IMG_0042.jpg','IMG_0175.jpg','IMG_0371.jpg'].map((n,i)=>`<div role="treeitem" aria-selected="${i===1}"><svg viewBox="0 0 16 16"><rect x="1" y="2" width="14" height="12" rx="2"/><path d="m1 11 4-4 3 3 2-2 5 5"/></svg>${n}</div>`).join('');
 });
 await p.waitForSelector('#edit form[data-jn-has~="submit"]');
 await p.waitForSelector('footer[data-jn-side-rail]');
 const edit=p.locator('#edit .ProseMirror');
 async function switchTo(id) {
   await p.locator('[data-jn-logo]').first().dispatchEvent('contextmenu');
   await p.click('.jn-design');
   await p.click('button.jn-tear');
   await p.waitForSelector('html[data-jn-band="'+id+'"]',{state:'attached'});
   await p.waitForFunction(()=>!document.querySelector('.jn-pass').getAnimations({subtree:true}).length);
   await p.keyboard.press('Escape');
   // The dialog restores focus in its close event, after it becomes hidden.
   await p.waitForSelector('[data-jn-design]',{state:'detached'});
 }
 async function inspect(id) {
   await edit.focus();
   const slider=await p.locator('#orbit-test').evaluate(root=>{
     const find=s=>root.querySelector(s);
     const fill=(s,pseudo)=>getComputedStyle(find(s),pseudo).backgroundImage;
     const layer=find('[data-persistent]'),mask=find('.Mask-demo');
     const joined=getComputedStyle(layer,'::after');
     const result={expected:fill('#swatch'),css:joined.backgroundImage,size:joined.backgroundSize,
       canvas:fill('.Mask-demo','::before'),legacy:fill('.Orbit-demo .Fill-demo'),
       oldTint:fill('.Orbit-demo .TintedMask-demo','::before')};
     layer.dataset.persistent='false';
     mask.style.setProperty('--power-slider-fill-tint',0);
     result.ultra=fill('[data-persistent]','::after');
     result.underlay=fill('.Mask-demo');
     result.tint=getComputedStyle(mask,'::before').opacity;
     layer.dataset.persistent='true';
     mask.style.removeProperty('--power-slider-fill-tint');
     return result;
   });
   assert.match(slider.expected,/linear-gradient/);
   for(const key of ['css','canvas','legacy','oldTint'])assert.equal(slider[key],slider.expected,key);
   const stops=slider.expected.match(/rgb\([^)]+\)/g);
   assert.ok(new Set(stops).size>=3);
   assert.equal(stops[0],stops.at(-1),'the two animated copies meet at the same colour');
   assert.equal(slider.size,'50% 100%');
   assert.equal(slider.tint,'0');
   assert.equal(slider.ultra,slider.underlay);
   assert.notEqual(slider.ultra,slider.expected);
   const data=await p.evaluate(()=>{
     const q=s=>document.querySelector(s),style=s=>getComputedStyle(q(s));
     return {
       edit:style('#edit form').backgroundImage,caret:style('#edit .ProseMirror').caretColor,
       cancel:style('#edit [type=button]').backgroundColor,send:style('#edit [type=submit]').backgroundColor,
       glyph:getComputedStyle(q('#edit [type=submit]'),'::before').maskImage.includes('svg'),
       panel:style('.files').backgroundColor,tab:style('#active').backgroundColor,
       header:style('#path').backgroundColor,tree:getComputedStyle(q('#tree').shadowRoot.querySelector('[aria-selected=true]')).backgroundColor,
       artwork:style('footer .send').getPropertyValue('--jn-action').trim(),
       value:q('#edit .ProseMirror').textContent
     };
   });
   assert.match(data.edit,/linear-gradient/);
   assert.ok(data.glyph);
   assert.equal(data.panel,id==='n25'?'rgb(35, 36, 56)':'rgb(32, 45, 57)');
   assert.equal(data.send,id==='n25'?'rgb(197, 189, 255)':'rgb(156, 229, 207)');
   if(id==='n25') {
     assert.equal(data.tree,'rgb(71, 67, 100)');
     assert.equal(data.tab,'rgb(65, 62, 93)');
     assert.equal(data.header,'rgb(57, 56, 82)');
   }
   assert.ok(data.artwork.startsWith('url('));
   if(id==='n25') {
     const send=await p.locator('footer .send').evaluate(async button=>{
       // Inspect the rendered artwork. The old extra diamond interrupted the rim.
       const style=getComputedStyle(button);
       const img=new Image();
       img.src=style.backgroundImage.slice(5,-2);
       await img.decode();
       const ctx=document.createElement('canvas').getContext('2d');
       ctx.drawImage(img,0,0,128,128);
       const pixels=ctx.getImageData(0,0,128,128).data;
       let breaks=0,weight=0,x=0,y=0;
       for(let i=0;i<128;i++)for(let j=0;j<128;j++){
         const r=Math.hypot(i-63.5,j-63.5),level=pixels[4*(j*128+i)+2];
         if(Math.abs(r-58.6)<1&&level<200)breaks++;
         if(r<54&&level>170){weight++;x+=i-63.5;y+=j-63.5}
       }
       return {breaks,offset:Math.hypot(x,y)/weight/4,radius:style.borderRadius};
     });
     assert.equal(send.breaks,0);
     assert.ok(send.offset<1,JSON.stringify(send));
     assert.equal(send.radius,'50%');
   }
   // A chat continued from the web groups the actions on a painted strip.
   // While handing off, Codex marks Stop busy and may disable it.
   const web=await p.locator('footer [class*="ComposerLayoutRoot-"]').evaluate(root=>{
     const row=document.createElement('div');
     row.dataset.composerRows='responsive';
     row.dataset.composerFooterResponsive='';
     row.innerHTML='<div data-composer-trailing-controls style="background-color:rgb(54,54,54)"><button class="size-token-button-composer bg-composer-primary" aria-label="Stop" aria-busy="true" disabled></button></div>';
     root.append(row);
     try {
       const button=row.querySelector('button'),s=getComputedStyle(button);
       const busy={strip:getComputedStyle(button.parentElement).backgroundColor,
         shadow:s.boxShadow,icon:s.backgroundImage,disabled:button.disabled};
       button.disabled=false;
       button.removeAttribute('aria-busy');
       return {...busy,icon:busy.icon.includes('svg')&&busy.icon===s.backgroundImage,
         normal:s.boxShadow};
     } finally {row.remove()}
   });
   assert.equal(web.strip,'rgba(0, 0, 0, 0)');
   assert.ok(web.icon&&web.disabled);
   assert.equal(web.shadow,'none');
   assert.equal(web.normal,'none');
   await p.locator('#file-tree-search').focus();
   await p.waitForSelector('#filter[data-jn-field-ring], #file-tree-search[data-jn-field-ring]');
   data.ring=await p.locator('#workspace [data-jn-field-ring]').first().evaluate(e=>getComputedStyle(e).outlineColor);
   await p.locator('#open').hover();
   data.hover=await p.locator('#open').evaluate(e=>getComputedStyle(e).backgroundColor);
   await p.mouse.move(0,0);
   await edit.focus();
   return {...data,gradient:slider.expected};
 }
 async function checkTimer(width,occupied=false) {
   await p.locator('footer').evaluate((f,w)=>{f.style.width=w+'px'},width);
   await p.waitForFunction(w=>document.querySelector('footer').hasAttribute('data-jn-side-rail')===(w>=400),width);
   const v=await p.locator('footer').evaluate(f=>{
     const rect=s=>f.querySelector(s).getBoundingClientRect();
     const t=rect('#pill'),logo=rect('[data-jn-logo]'),mark=rect('[data-jn-mark]');
     const lift=parseFloat(getComputedStyle(f.querySelector('[data-jn-mark]')).getPropertyValue('--lift'));
     const rail=f.querySelector('[data-composer-rail]')?.getBoundingClientRect();
     return {offset:t.left-mark.left,gap:mark.top+lift-t.bottom,
       clear:t.right<=logo.left||t.bottom<=logo.top,stack:!rail||rail.top>=t.bottom,
       readable:t.left>=mark.left&&t.right<=mark.right};
   });
   const diagnostic=JSON.stringify({width,...v});
   assert.ok(v.stack&&v.clear&&v.readable,diagnostic);
   if(width>=400&&!occupied)assert.ok(Math.abs(v.offset-16)<1&&Math.abs(v.gap-8)<1,diagnostic);
   else assert.ok(v.gap>=8,diagnostic);
 }
 async function states(band) {
   for(const w of [736,514,400,352,736])await checkTimer(w);
   if(out) {
     const main=await p.locator('main').boundingBox(),box=await p.locator('footer').boundingBox();
     await p.screenshot({path:join(out,band+'.png'),clip:{x:0,y:main.y,width:1584,height:main.height}});
     await p.screenshot({path:join(out,band+'-composer.png'),clip:{x:box.x-14,y:box.y-16,width:box.width+28,height:box.height+16}});
   }
   // Resize the split itself, including the user's 514 px chat / 1036 px pane.
   for(const pane of [1036,344,0,460]){
     await p.locator('#workspace').evaluate((e,w)=>{
       e.style.display=w?'flex':'none';
       e.parentElement.style.setProperty('--pane',w+'px');
     },pane);
     await checkTimer(pane===1036?514:736);
     const sizes=await p.evaluate(()=>{
       const box=s=>document.querySelector(s).getBoundingClientRect();
       return {panel:box('#workspace').width,left:box('main').right,
         composer:box('footer').right,tools:box('#open').right,input:box('#filter').right};
     });
     assert.equal(sizes.panel,pane);
     assert.ok(sizes.composer<=sizes.left&&sizes.tools<=1584&&sizes.input<=1584);
   }
   await p.evaluate(()=>{
     const t=document.querySelector('[data-composer-timer-only]');
     t.querySelector('.tabular-nums').textContent='12分 38秒';
     t.parentElement.nextElementSibling.insertAdjacentHTML('afterend','<div data-composer-rail data-composer-rail-placement="above"><div data-composer-rail-item="present" style="height:40px">进行中的目标</div></div>');
   });
   await p.waitForSelector('[data-composer-rail][data-jn-has~="present"]');
   for(const w of [736,412,352])await checkTimer(w,true);
   await p.locator('[data-composer-rail]').evaluate(e=>e.remove());
   // A question can occupy the space below the portal without a queue.
   await p.locator('[data-above-composer-portal]').evaluate(e=>{
     e.nextElementSibling.innerHTML='<div data-codex-composer-request style="height:45px">问题</div>';
   });
   await p.waitForSelector('footer[data-jn-has~="question"]');
   await checkTimer(514,true);
   await p.locator('[data-codex-composer-request]').evaluate(e=>e.remove());
   await p.waitForSelector('footer:not([data-jn-has~="question"])');
   await p.locator('[data-composer-timer-only]').evaluate(e=>e.removeAttribute('data-composer-timer-only'));
   await checkTimer(736,true);
   await p.locator('[data-in-progress-fixed-content]').evaluate(e=>{
     e.setAttribute('data-composer-timer-only','');
     e.querySelector('.tabular-nums').textContent='3分 38秒';
   });
   await checkTimer(736);
   // Portal reuse after completion must not leave an empty raised slot.
   const portal=p.locator('[data-above-composer-portal]');
   const timer=await portal.evaluateHandle(el=>el.removeChild(el.firstElementChild));
   assert.equal(await portal.evaluate(el=>getComputedStyle(el).marginBottom),'0px');
   await portal.evaluate((el,t)=>el.append(t),timer);
   await timer.dispose();
   await checkTimer(736);
 }
 const mmj=await inspect('mmj');
 await states('mmj');
 await switchTo('n25');
 const n25=await inspect('n25');
 for(const k of ['edit','send','cancel','caret','ring','panel','tab','tree','header','hover','artwork','gradient'])assert.notEqual(n25[k],mmj[k],k);
 assert.equal(n25.value,mmj.value);
 await states('n25');
 await switchTo('mmj');
 assert.deepEqual(await inspect('mmj'),mmj);
 assert.deepEqual(errors,[]);
 console.log('PASS split file pane, edit controls, portal timer, persistent gradients and live MMJ → N25 → MMJ switch');
} finally { await browser.close() }
