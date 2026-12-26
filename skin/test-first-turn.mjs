// Codex 26.1215 keeps a hidden footer after the first send. In 26.1218
// the full window also has an opaque ::before behind the active page.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {apply,css} from './style.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const out=process.argv[2],errors=[],data=css();
const browser=await chromium.launch({channel:'msedge',args:['--mute-audio','--disable-gpu']});
try{
 for(const band of ['mmj','n25']){
   const p=await browser.newPage({viewport:{width:1920,height:1032},reducedMotion:'reduce'});
   p.setDefaultTimeout(5000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(new URL('fixture.html#goal',import.meta.url).href);
   await p.addStyleTag({content:`
     body>[data-app-shell-frame]{grid-template-columns:52px 285px minmax(0,1fr)}
     [data-app-shell-surface-backing]{position:absolute;inset:36px 0 0 337px;pointer-events:none;background:#1e2936}
     [data-app-shell-surface-backing]::before,[data-app-shell-surface-backing]::after{content:"";position:absolute;inset:0}
     [data-app-shell-surface-backing]::before{z-index:-1;background:#1e2936}
     [data-app-shell-surface-backing]::after{z-index:45;outline:1px solid #ffffff24}
     main{border-width:0 0 0 1px;--app-shell-header-height:0px}
     .thread-scroll-layout{transform:translateX(var(--thread-content-x,0px))}
     #dock{position:absolute;z-index:41;inset:0 0 0 auto;width:var(--inspector,0px);overflow:clip}
     #dock [data-summary-panel-variant]{height:100%;font-size:13px;padding:14px 20px}
     #dock header{height:48px;padding:0;justify-content:space-between}
     #reading{display:flex;flex:1;min-height:0;flex-direction:column;width:calc(100% - var(--inspector,0px))}
     .shell-header-controls{margin-right:var(--inspector,0px)}
     #project-bar{display:flex;align-items:center;gap:4px;height:40px;padding:6px;color:#c9ccd5}
     #project-bar button{height:28px;width:28px;justify-content:center;padding:0}
     #project-bar svg{height:16px;width:16px;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;fill:none}
   `});
   await p.evaluate(()=>{
     document.querySelector('main').insertAdjacentHTML('beforebegin','<div aria-hidden="true" data-app-shell-surface-backing="true"></div>');
     const bar=document.querySelector('.label');
     bar.id='project-bar';
     bar.insertAdjacentHTML('beforeend',`<span class="spacer"></span>
       <button aria-label="项目侧边栏选项"><svg viewBox="0 0 16 16"><path d="M2 4h12M4 8h8M6 12h4"/></svg></button>
       <button data-app-action-sidebar-project-create aria-label="添加新项目"><svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></svg></button>`);
     bar.lastElementChild.onclick=()=>bar.dataset.clicked='true';
     const f=document.querySelector('footer'),pane=document.createElement('div');
     pane.id='reading';pane.dataset.appShellMainPane='';
     f.before(pane);pane.append(document.querySelector('article'),f);
     f.querySelector('[data-composer-rail]').remove();
     f.classList.add('thread-scroll-layout');
     window.thread=f.cloneNode(true);
     f.dataset.composerPlacement='home';
   });
   await p.evaluate(apply,{...data,prefs:{schema:1,band}});
   await p.waitForSelector('main > [data-jn-stage]');
   const settle=()=>p.evaluate(async()=>{
     for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
   });
   await settle();
   const checkStage=async name=>{
     await settle();
     const state=await p.evaluate(()=>{
       const layers=document.querySelectorAll('main > [data-jn-stage]'),stage=layers[0];
       const box=document.querySelector('main').getBoundingClientRect();
       const end=document.querySelector('#dock')?.getBoundingClientRect().left??box.right;
       const shown=[...document.querySelectorAll('footer [data-jn-mark]')].filter(m=>m.offsetWidth&&m.offsetHeight);
       const mark=shown[0].getBoundingClientRect(),margin=Math.max(20,(736-mark.width)/2+20);
       const s=getComputedStyle(stage),clamp=n=>Math.max(0,Math.floor(n-margin));
       const backing=document.querySelector('[data-app-shell-surface-backing]');
       const surface=[null,'::before'].map(part=>{
         const fill=getComputedStyle(backing,part);
         return [fill.backgroundColor,fill.backgroundImage];
       });
       const sky=getComputedStyle(backing.closest('[data-app-shell-frame]')).backgroundImage!=='none';
       const divider=getComputedStyle(backing,'::after').outlineWidth;
       return {sky,surface,divider,count:layers.length,visible:shown.length,overlap:stage.getBoundingClientRect().right-end,
         got:['l','r'].map(k=>parseFloat(s.getPropertyValue('--jn-gutter-'+k))),
         want:[clamp(mark.left-box.left),clamp(end-mark.right)]};
     });
     assert.equal(state.count,1);assert.equal(state.visible,1);
     assert.ok(state.sky,band+' '+name+' missing sky');
     assert.deepEqual(state.surface,Array(2).fill(['rgba(0, 0, 0, 0)','none']),band+' '+name+' sky occluded');
     assert.equal(state.divider,'1px');
     assert.ok(Math.abs(state.overlap)<1,band+' '+name+' stage overlaps the dock by '+state.overlap);
     assert.deepEqual(state.got,state.want,band+' '+name+' '+JSON.stringify(state));
   };
   await checkStage('home');
   // Keep the old composer mounted, change its placement and mount a shifted thread.
   await p.evaluate(()=>{
     const old=document.querySelector('footer'),live=window.thread;
     old.dataset.composerPlacement='thread';
     old.dataset.threadScrollFooter=live.dataset.threadScrollFooter='';
     old.style.display='none';
     document.querySelector('main').style.setProperty('--inspector','260px');
     old.after(live);
     document.querySelector('main').insertAdjacentHTML('beforeend',`<aside id="dock" data-app-shell-focus-area="right-panel">
       <div data-summary-panel-variant="summary"><strong>摘要</strong><header>输出内容</header>
       <span>创建输出内容</span><header>来源</header><span>待整理的原始照片.zip</span></div></aside>`);
   });
   await settle();
   const bar=p.locator('#project-bar'),create=bar.locator('[data-app-action-sidebar-project-create]');
   if(out){
     await bar.screenshot({path:join(out,band+'-project.png')});
     await p.screenshot({path:join(out,band+'-thread.png')});
   }
   const inspect=()=>bar.locator('svg').evaluateAll(icons=>icons.map(el=>({
     kind:el.dataset.jnIcon,art:getComputedStyle(el).backgroundImage.includes('data:image/svg'),
     native:getComputedStyle(el.querySelector('path')).visibility==='visible'
   })));
   console.log(band,'filter and create',await inspect());
   await checkStage('first message');
   await create.click();
   assert.equal(await bar.getAttribute('data-clicked'),'true');
   for(const [label,action] of [['添加新项目',false],['Add new project',false],['Ajouter un projet',true]]){
     await bar.locator('button').last().evaluate((el,[text,flag])=>{
       el.toggleAttribute('data-app-action-sidebar-project-create',flag);
       el.setAttribute('aria-label',text);
     },[label,action]);
     await settle();
     assert.deepEqual(await inspect(),[
       {kind:'filter',art:true,native:false},
       {kind:'project-add',art:band==='n25',native:band==='mmj'}
     ]);
   }
   const shift=async x=>{
     await p.evaluate(x=>window.thread.style.setProperty('--thread-content-x',x+'px'),x);
     await checkStage('shift '+x);
   };
   for(const w of [390,180,0,260]){
     await p.locator('main').evaluate((el,v)=>el.style.setProperty('--inspector',v+'px'),w);
     await checkStage('inspector width '+w);
   }
   await shift(-90);
   // No DOM insertions on cached page changes. Only the rendered sizes change.
   for(const cached of [true,false,true,false]){
     await p.evaluate(cached=>{
       document.querySelector('footer').style.display=cached?'':'none';
       window.thread.style.display=cached?'none':'';
     },cached);
     await checkStage('cached '+cached);
   }
   await shift(0);
   // An occluded window may not deliver a resize before its first paint.
   await p.evaluate(()=>{
     document.querySelector('#dock').remove();
     document.querySelector('main').style.removeProperty('--inspector');
     Object.defineProperty(document,'hidden',{configurable:true,value:true});
   });
   await p.evaluate(apply,{...data,prefs:{schema:1,band}});
   assert.ok(await p.locator('[data-jn-stage]').evaluate(s=>parseFloat(s.style.getPropertyValue('--jn-gutter-l'))>0));
   await p.evaluate(()=>{
     delete document.hidden;
     document.dispatchEvent(new Event('visibilitychange'));
   });
   await checkStage('resume');
   // Reparent the same editor without replacing either mark.
   await p.evaluate(()=>{
     const f=window.thread,wrapper=document.createElement('div');
     f.classList.remove('thread-scroll-layout');
     f.before(wrapper);wrapper.className='thread-scroll-layout';wrapper.append(f);
   });
   await settle();
   await p.evaluate(()=>window.thread.parentElement.style.setProperty('--thread-content-x','-105px'));
   await checkStage('moved layout');
   await p.evaluate(()=>window.thread.parentElement.style.removeProperty('--thread-content-x'));
   await p.setViewportSize({width:1298,height:816});
   await checkStage('compact');
   await p.evaluate(()=>document.querySelector('footer').remove());
   await checkStage('removed old composer');
   await p.evaluate(()=>window.thread.remove());
   await p.waitForSelector('[data-jn-stage]',{state:'detached'});
   await p.close();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS both bands: project creation, home to first message, cached footers, summary offset, resize and cleanup');
}finally{await browser.close()}
