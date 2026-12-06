import fs from 'node:fs';

import path from 'node:path';
import {fileURLToPath} from 'node:url';

export function media(root=fileURLToPath(new URL('../art/',import.meta.url))){
 let settings={};
 try{settings=JSON.parse(fs.readFileSync(path.join(root,'media.json'),'utf8').replace(/^\uFEFF/,''))||{}}
 catch(e){console.warn('media.json unavailable, using filename order:',e.message)}
 function read(folder){
   const dir=path.join(root,folder);
   if(!fs.existsSync(dir))return [];
   return fs.readdirSync(dir,{withFileTypes:true})
    .filter(f=>f.isFile() && /\.(png|webp|jpe?g|gif|avif)$/i.test(f.name))
    .sort((a,b)=>a.name.localeCompare(b.name,'zh-CN',{numeric:true}))
    .map(({name})=>{
      const type=path.extname(name).slice(1).toLowerCase().replace(/^jpg$/,'jpeg');
      return {name,url:'data:image/'+type+';base64,'+fs.readFileSync(path.join(dir,name)).toString('base64')};
    });
 }
 return {settings,albums:read('albums'),stickers:read('stickers')};
}
export function css(){
 const source= fs.readFileSync(new URL('./style.css',import.meta.url),'utf8').replace(/@([a-z-]+\.(svg|png|webp))/g,(_,name)=>{
   const bytes=fs.readFileSync(new URL('../art/'+name,import.meta.url));
   return '"data:image/'+(name.endsWith('svg')?'svg+xml':name.split('.').pop())+';base64,'+bytes.toString('base64')+'"';
 });
 return {source,...media()};
}
// Local styling, navigation icons and transient click feedback.
export function apply({source,settings,albums,stickers}){
 const main=document.querySelector('main[data-app-shell-main-surface]');
 if(!document.body)return {ready:false};
 if(main&&getComputedStyle(main).position==="static")main.style.position="relative";
 const sheet=new CSSStyleSheet();sheet.replaceSync(source);
 const old=globalThis.__jumpNightLocalSheet;
 document.adoptedStyleSheets=[...document.adoptedStyleSheets.filter(x=>x!==old),sheet];
 globalThis.__jumpNightLocalSheet=sheet;
 // Scope icon matching to navigation. No positional mapping: pinned items can move.
 globalThis.__jumpNightNav?.disconnect();
 document.querySelectorAll("[data-jn-album]").forEach(el=>el.remove());
 const scope='[data-app-navigation-rail],[data-sidebar-navigation-root],aside.app-shell-left-panel,[data-app-shell-floating-left-panel]';
 const ids={home:'home',space:'pages',library:'pages',sites:'sites',customize:'plugins',gpts:'cube',maps:'map',images:'images',projects:'folder',activity:'clock',automations:'calendar','pull-requests':'branch',plugins:'plugins',skills:'plugins',agents:'agent','new-chat':'compose',search:'search',more:'more'};
 const labels={'探索':'explore',explore:'explore',
  home:'home',chats:'home','主页':'home','首页':'home','聊天':'home',
  pages:'pages',spaces:'pages','页面':'pages','空间':'pages','资料库':'pages',
  tasks:'calendar',calendar:'calendar','任务':'calendar','日历':'calendar','计划':'calendar','自动化':'calendar',automations:'calendar',
  activity:'clock','动态':'clock','活动':'clock','历史记录':'clock',history:'clock',
  more:'more','更多':'more','更多选项':'more','more options':'more','更多应用':'more',
  '代码审查':'branch','代码评审':'branch','code review':'branch','pull requests':'branch','拉取请求':'branch',github:'branch',
  plugins:'plugins','插件':'plugins',apps:'plugins','应用':'plugins',skills:'plugins','技能':'plugins',
  projects:'folder','项目':'folder',files:'folder','文件':'folder',
  search:'search','搜索':'search','搜索聊天':'search','search chats':'search',
  'new chat':'compose','新聊天':'compose','新建聊天':'compose','新对话':'compose','新建对话':'compose',
  filter:'filter','筛选':'filter','筛选聊天':'filter','筛选项目':'filter','排序和筛选':'filter',
  agents:'agent','智能体':'agent'
 };
 // Keep the two reflections aligned across the sidebar seam. Only resize events
 // need layout measurements. CSS animates the small transparent strips.
 globalThis.__jumpNightLight?.();
 const lights=new Map();
 function align(host){
  const layer=lights.get(host);
  if(!layer)return;
  const r=host.getBoundingClientRect();
  const x=-(r.left+host.clientLeft)+'px',y=-(r.top+host.clientTop)+'px';
  if(layer.style.getPropertyValue('--jn-x')!==x)layer.style.setProperty('--jn-x',x);
  if(layer.style.getPropertyValue('--jn-y')!==y)layer.style.setProperty('--jn-y',y);
 }
 const sizes=new ResizeObserver(entries=>{for(const {target} of entries)align(target)});
 function mountLight(){
  const targets=new Set(document.querySelectorAll('main[data-app-shell-main-surface]:not([data-app-shell-frame] *),[data-sidebar-navigation-root],[data-app-shell-frame]'));
  for(const [host,layer] of lights)if(!targets.has(host)||layer.parentNode!==host){
   sizes.unobserve(host);host.removeAttribute("data-jn-lit");layer.remove();lights.delete(host);
  }
  for(const host of targets)if(!lights.has(host)){
   const layer=document.createElement('div');
   layer.dataset.jnLight='';layer.setAttribute('aria-hidden','true');layer.inert=true;
   layer.style.setProperty('--jn-phase',-(document.timeline.currentTime||0)+'ms');
   for(const side of ['left','right']){
    const strip=document.createElement('i');strip.dataset.jnBeam=side;layer.append(strip);
   }
   host.setAttribute("data-jn-lit","");lights.set(host,layer);host.append(layer);align(host);sizes.observe(host);
  }
 }
 globalThis.__jumpNightLight=()=>{sizes.disconnect();for(const [host,layer] of lights){host.removeAttribute("data-jn-lit");layer.remove()}lights.clear()};
 // The host owns the composer and greeting. Add one sibling only on Home.
 const homeSelector='main[data-app-shell-main-surface] :is([data-codex-composer-root][data-composer-placement="home"],[data-home-feed-composer]:not(:has([data-composer-placement="thread"])))';
 // Shuffle one full set at a time, avoiding a repeat across rounds.
 function deck(items,mode,previous){
   let bag=[],last=previous;
   return ()=>{
     if(!bag.length){
       bag=items.slice();
       if(mode==='random'){
         for(let i=bag.length-1;i>0;i--){
           const j=Math.floor(Math.random()*(i+1));
           [bag[i],bag[j]]=[bag[j],bag[i]];
         }
         if(bag.length>1&&bag[0].name===last)bag.push(bag.shift());
       }else if(last){
         const n=bag.findIndex(x=>x.name===last)+1;
         bag.push(...bag.splice(0,n));
       }
     }
     const item=bag.shift();last=item?.name;return item;
   };
 }
 const saved=albums.find(x=>x.name===globalThis.__jumpNightSlide);
 const nextArt=deck(albums,settings.albums,saved?.name);
 const nextSticker=deck(stickers,settings.stickers);
 const labelsArt={'01-four.webp':'四周年 · 上倉エク','02-five.webp':'五周年 · 八三','03-six.webp':'六周年 · Tiv'};
 const card=document.createElement('button');
 card.type='button';card.dataset.jnAlbum='';
 const frames=[document.createElement('span'),document.createElement('span')];
 frames.forEach(f=>{f.setAttribute('aria-hidden','true');card.append(f)});
 let active=1;
 function showArt(item){
   if(!item)return;
   globalThis.__jumpNightSlide=item.name;
   frames[active].classList.remove('jn-current');
   active=1-active;
   frames[active].style.backgroundImage='url("'+item.url+'")';
   frames[active].classList.add('jn-current');
   card.title=(labelsArt[item.name]||item.name)+(albums.length>1?'　·　点击切换下一张':'');
   card.setAttribute('aria-label',card.title);
 }
 showArt(saved||nextArt());
 if(albums.length>1)card.onclick=()=>showArt(nextArt());
 else {card.disabled=true;card.style.cursor='default'}
 let albumHost;
 function markAlbumHost(next){
   if(next===albumHost)return;
   albumHost?.removeAttribute('data-jn-album-host');
   albumHost=next;next?.setAttribute('data-jn-album-host','');
 }
 document.querySelectorAll('[data-jn-album-host]').forEach(e=>e.removeAttribute('data-jn-album-host'));
 function syncAlbum(){
   const host=document.querySelector(homeSelector);
   if(!albums.length||!host){markAlbumHost(null);if(card.parentNode)card.remove();return}
   // The project picker lives inside the native greeting. Leave it mounted.
   // During the project transition both titles may exist briefly.
   const panel=host.closest('main[data-app-shell-main-surface]');
   const titles=panel.querySelectorAll('.heading-xl[data-feature="game-source"]');
   const anchor=titles[titles.length-1]||host.closest('[data-home-feed-composer]')||host;
   if(card.nextSibling!==anchor)anchor.before(card);
   markAlbumHost(titles.length?anchor.parentElement:null);
 }
 syncAlbum();
 // A sibling escapes the native scroll clip without changing attachment scrolling.
 const surface='main[data-app-shell-main-surface] [class*="ComposerLayoutRoot-"]:not(.ComposerLayoutRoot-samples)';
 globalThis.__jnRim?.disconnect();
 const rim=globalThis.__jnRim=new ResizeObserver(entries=>{
   for(const {target:m,contentRect:{width:w,height:h}} of entries){
     const host=m.closest('[data-codex-composer-root]');
     // Allow 214px for a short queue row even beside an open inspector.
     host?.toggleAttribute('data-jn-side-rail',w>=400&&h>0);
     if(!w||!h)continue;
     const style=getComputedStyle(m),lift=parseFloat(style.getPropertyValue('--lift'));
     const x=w-parseFloat(style.getPropertyValue('--jn-shoulder')),r=22;
     // A single closed outline. The upper right corner rises into the wordmark.
     const d='M22 '+lift+' H'+x+' C'+(x+29)+' '+lift+' '+(x+19)+' 0 '+(x+50)+' 0 H'+(w-r)+' Q'+w+' 0 '+w+' 22 V'+(h-r)+' Q'+w+' '+h+' '+(w-r)+' '+h+' H22 Q0 '+h+' 0 '+(h-r)+' V'+(lift+r)+' Q0 '+lift+' 22 '+lift+' Z';
     const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><g fill="none" stroke="white"><path d="'+d+'" stroke-width="7" opacity=".14"/><path d="'+d+'" stroke-width="2.5"/></g></svg>';
     m.style.clipPath='path("'+d+'")';
     m.style.setProperty('--rim','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
   }
 });
 const tracked=new Set();
 function syncMarks(){
   for(const m of tracked)if(!m.isConnected){rim.unobserve(m);tracked.delete(m)}
   for(const m of document.querySelectorAll('[data-jn-mark]'))
     if(!m.previousElementSibling?.matches(surface)){
       m.closest('[data-codex-composer-root]')?.removeAttribute('data-jn-side-rail');m.remove();
     }
   for(const e of document.querySelectorAll('[data-jn-input-host]'))
     if(!e.querySelector(':scope > [data-jn-mark]'))e.removeAttribute('data-jn-input-host');
   for(const el of document.querySelectorAll(surface)){
     el.parentElement?.toggleAttribute('data-jn-input-host',true);
     if(el.nextElementSibling?.hasAttribute('data-jn-mark')){
       const m=el.nextElementSibling;if(!tracked.has(m)){tracked.add(m);rim.observe(m)}continue;
     }
     const mark=document.createElement('i');
     mark.dataset.jnMark='';mark.setAttribute('aria-hidden','true');mark.inert=true;
     el.after(mark);tracked.add(mark);rim.observe(mark);
   }
 }
 syncMarks();
 // Color only the native remaining arc. Fit the spectrum even to a short balance.
 const ns='http://www.w3.org/2000/svg';
 let sequence=0;
 document.querySelectorAll('defs[data-jn-meter]').forEach(e=>e.remove());
 function meterInk(){
   for(const path of document.querySelectorAll('[data-app-navigation-rail] g[class*="segment-"][class*="plan-"] path[stroke-dashoffset]')){
     const svg=path.ownerSVGElement;
     let defs=svg.querySelector('defs[data-jn-meter]');
     if(!defs){defs=document.createElementNS(ns,'defs');defs.dataset.jnMeter='';svg.append(defs)}
     let grad=defs.querySelector('#'+(path.dataset.jnProgress||'missing'));
     if(!grad){
       grad=document.createElementNS(ns,'linearGradient');
       grad.id='jn-meter-'+(++sequence);grad.setAttribute('gradientUnits','userSpaceOnUse');
       ['#ffcc91','#ffaacc','#94c4ff','#99eedd'].forEach((color,i)=>{
         const stop=document.createElementNS(ns,'stop');stop.setAttribute('offset',i/3);stop.setAttribute('stop-color',color);grad.append(stop)
       });
       defs.append(grad);path.dataset.jnProgress=grad.id;
       path.style.setProperty('--jn-progress','url(#'+grad.id+')');
     }
     const length=path.getTotalLength(),remaining=1-Number(path.getAttribute('stroke-dashoffset'))/(Number(path.getAttribute('pathLength'))||length);
     const a=path.getPointAtLength(0),b=path.getPointAtLength(Math.min(remaining*length,39.27));
     for(const [key,value] of Object.entries({x1:a.x,y1:a.y,x2:b.x,y2:b.y}))grad.setAttribute(key,value);
   }
 }
 function paint(){
  meterInk();
  mountLight();
  const next=new Map();
  const meter=document.querySelector('[data-app-navigation-rail] button:is([aria-label="用量"],[aria-label="Usage" i],[aria-label="使用量"])[aria-expanded="true"]');
  const popup=meter&&(document.getElementById(meter.getAttribute('aria-controls')||'')||
    (meter.id&&document.querySelector('[role="menu"][aria-labelledby="'+CSS.escape(meter.id)+'"]')));
  for(const el of document.querySelectorAll('[data-jn-usage]'))if(el!==popup)el.removeAttribute('data-jn-usage');
  if(popup)popup.setAttribute('data-jn-usage','');

  for(const pane of document.querySelectorAll(scope)){
   for(const item of pane.querySelectorAll('[data-sidebar-destination],button,a,[role="button"],[data-sidebar-project-drop-zone]')){
    if(item.closest('main,header[data-app-shell-page-header],[data-sidebar-chatgpt-conversation-key]'))continue;
    const project=item.matches('[data-sidebar-project-drop-zone="project-icon"]');
    if(!project&&item.closest('[data-sidebar-project-container-id]'))continue;
    const id=(item.getAttribute('data-sidebar-destination')||'').replace(/^builtin:/,'');
    const label=(item.getAttribute('aria-label')||item.title||'').trim().toLowerCase().split(/\s*[（(]/)[0];
    let kind=project?'folder':Object.hasOwn(ids,id)?ids[id]:Object.hasOwn(labels,label)?labels[label]:null;
    if(project && item.closest('[data-app-action-sidebar-project-collapsed="false"],[data-sidebar-project-expandable][aria-expanded="true"]'))kind='folder-open';
    if(id.startsWith('orbit:'))kind='agent';
    if(label==='活动视图'||label==='activity view')kind='filter';
    if(id.startsWith('mcp:')&&id.includes('"ai-playlet"'))kind='film';
    if(!kind&&item.closest('[data-app-navigation-rail]')&&item.dataset.slot==='popover-trigger'){
     const name=item.querySelector('.sr-only')?.textContent.trim().toLowerCase();
     if(name==='探索'||name==='explore')kind='explore';
    }
    if(!kind&&item.matches('button')&&!item.closest('[data-sidebar-project-container-id],[data-sidebar-chatgpt-conversation-key]')){
     for(const span of item.querySelectorAll('span')){
      if(span.childElementCount)continue;
      const t=span.firstChild?.nodeValue?.trim().toLowerCase();
      if(['新聊天','新建聊天','new chat'].includes(t)){kind='compose';break}
     }
    }
    if(!kind)continue;
    if(id==='codex'||label==='codex')continue;
    const icon=item.querySelector('svg,img,[class*="IconAsset"],[style*="mask-image"]');
    if(project&&item.querySelector('img,[data-emoji],[style*="color:"]'))continue;
    if(icon&&/chevron|caret|spinner|loading/i.test([icon.getAttribute('class'),icon.getAttribute('data-icon-name'),icon.getAttribute('data-lucide')].join(' ')))continue;
    if(!icon||icon.closest('[data-sidebar-thread-actions-disabled]')||project&&icon.matches('img'))continue;
    next.set(icon,kind);
   }
  }
  for(const el of document.querySelectorAll('[data-jn-icon]'))if(!next.has(el))el.removeAttribute('data-jn-icon');
  for(const [el,k] of next)if(el.dataset.jnIcon!==k)el.dataset.jnIcon=k;
  return next.size;
 }
 // Match the actual split, including fractional display scaling. Move only the hairline.
 globalThis.__jnSplitCleanup?.();
 const splitSelector='[data-app-shell-titlebar-divider],[data-app-shell-tab-panel-controller]';
 let splitPairs=[],splitFrame=0;
 function alignSplits(){
   splitFrame=0;
   const writes=[];
   for(const [line,panes] of splitPairs){
     const previous=parseFloat(line.style.getPropertyValue('--jn-split'))||0;
     const origin=line.getBoundingClientRect().left-previous;
     let shift=0,best=24;
     for(const pane of panes){
       const r=pane.getBoundingClientRect();
       if(!r.width)continue;
       const delta=r.left-origin;
       if(Math.abs(delta)<best){best=Math.abs(delta);shift=delta}
     }
     if(Math.abs(previous-shift)>.01)writes.push([line,shift]);
   }
   for(const [line,shift] of writes)line.style.setProperty('--jn-split',shift+'px');
 }
 const splitResize=new ResizeObserver(()=>{if(!splitFrame)splitFrame=requestAnimationFrame(alignSplits)});
 function watchSplits(){
   splitResize.disconnect();
   splitPairs=Array.from(document.querySelectorAll('[data-app-shell-titlebar-divider]'),line=>{
     const root=line.closest('[data-app-shell-workspace]')||document;
     const panes=Array.from(root.querySelectorAll('[data-app-shell-tab-panel-controller]'),p=>p.closest('.border-l')||p);
     splitResize.observe(line.parentElement);
     for(const pane of panes)splitResize.observe(pane);
     return [line,panes];
   });
   alignSplits();
 }
 globalThis.__jnSplitCleanup=()=>{splitResize.disconnect();cancelAnimationFrame(splitFrame);for(const [line] of splitPairs)line.style.removeProperty('--jn-split')};
 watchSplits();
 // Keep document-wide relational selectors out of the hot transcript path.
 const pageRoots='main[data-app-shell-main-surface],[data-app-shell-active-page],[data-app-shell-workspace]';
 const pageBits=pageRoots+',[data-expand-search][data-sticky],[data-thread-scroll-footer],[class*="ComposerLayoutRoot-"],[data-app-shell-frame]';
 const menus='[data-composer-navigation-target="permissions"],[data-app-navigation-rail] button[aria-expanded]';
 function syncPages(){
   document.body.toggleAttribute('data-jn-shell',!!document.querySelector('[data-app-shell-frame]'));
   for(const e of document.querySelectorAll(pageRoots)){
     if(e.hasAttribute('data-app-shell-active-page'))e.toggleAttribute('data-jn-floating-header',!!e.querySelector('[data-expand-search][data-sticky=true]'));
     e.toggleAttribute('data-jn-thread-page',!!e.querySelector('[data-thread-scroll-footer]'));
     e.toggleAttribute('data-jn-composer-page',!!e.querySelector('[class*="ComposerLayoutRoot-"]:not(.ComposerLayoutRoot-samples)'));
   }
 }
 function syncMenus(){
   document.documentElement.toggleAttribute('data-jn-meter-open',!!document.querySelector('[data-app-navigation-rail] button:is([aria-label="用量"],[aria-label="Usage" i])[aria-expanded=true]'));
   document.documentElement.toggleAttribute('data-jn-permissions-open',!!document.querySelector('[data-composer-navigation-target="permissions"]:is([aria-expanded=true],[data-state=open])'));
 }
 syncPages();syncMenus();
 const count=paint();
 const homeBits='.heading-xl[data-feature="game-source"],[data-home-feed-composer],[data-composer-placement],main[data-app-shell-main-surface],[data-jn-album]';
 const markBits='[data-jn-mark],[class*="ComposerLayoutRoot-"]';
 const navBits=scope+',main[data-app-shell-main-surface],[data-app-shell-frame]';
 // Inspect each changed subtree once. A mounted inspector can contain thousands
 // of elements, but only these structural nodes need a skin update.
 const structural=[pageBits,menus,splitSelector,markBits,homeBits,navBits].join(',');
 let nav=false,pages=false,menu=false,split=false,marks=false,album=false,meter=false,paintFrame=0;
 function note(n){
   pages ||= n.matches(pageBits);
   menu ||= n.matches(menus);
   split ||= n.matches(splitSelector);
   marks ||= n.matches(markBits);
   album ||= n.matches(homeBits);
   nav ||= n.matches(navBits);
 }
 function flush(){
   paintFrame=0;
   if(globalThis.__jumpNightNav!==observer)return;
   if(pages)syncPages();
   if(menu)syncMenus();
   if(marks)syncMarks();
   if(album)syncAlbum();
   if(nav)paint();else if(meter)meterInk();
   if(split)watchSplits();
   nav=pages=menu=split=marks=album=meter=false;
 }
 // Keep relational matches local. Putting these tests in the global sheet
 // makes Chromium invalidate unrelated navigation rows during panel changes.
 // Update only potential hosts on the changed branch, including removed children.
 const relations=[
   ["progress", "[data-app-navigation-rail] svg", "[data-jn-progress]"],
   ["slider", "[role^=menuitem],[role=option],[data-highlighted],[data-model-picker-view] div,[data-model-picker-view] button", "[data-model-picker-power-slider]"],
   ["slider-parent", "[data-model-picker-view] div,[data-model-picker-view] button,[role^=menuitem],[role=option]", "> [data-model-picker-power-slider]"],
   ["footer", "[class*=\"shiftWithTranscript-\"],[class*=\"footer-\"]", "> [data-thread-scroll-footer]"],
   ["four", "[data-composer-attachments-row]", ">:nth-child(4)"],
   ["seven", "[data-composer-attachments-row]", ">:nth-child(7)"],
   ["photo", ".composer-attachment-surface", ">span>img.object-cover"],
   ["photos", "[data-thread-navigation-content]", "> .min-w-max > button img"],
   ["hover-card", "[popover=manual]", "[data-native-hover-card-action]"],
   ["warning", "[data-composer-navigation-target=permissions],[role^=menuitem],[role=option]", "[data-composer-dropdown-foreground=\"warning\"],.text-warning"],
   ["request", "form,.bg-surface,.bg-surface-elevated,.bg-surface-elevated-secondary", "[data-request-input-submit]"],
   ["image", "[class*=\"rounded-\"]", ">img"],
   ["actions", "[data-markdown-copy=exclude]", "button"],
   ["items", "[data-composer-rail]", "[data-composer-rail-item]"],
   ["input", "[class*=\"ComposerLayoutRoot-\"]", "+[data-jn-mark]"],
   ["panel", ".border-l,[class*=\"--app-shell-panel-background\"]", "[data-app-shell-tab-panel-controller]"],
   ["settings", "[role=dialog]", "[data-settings-nav-scroll-container]"],
   ["picker", "[role=dialog],[role=menu],[role=listbox]", "[data-model-picker-view]"],
   ["present", "[data-composer-rail]", "[data-composer-rail-item=present]"],
   ["search", ".rounded-full.border", ">input"],
   ["discover", ".rounded-2xl", ">a[data-discover]"],
   ["dismiss", ".bg-surface,.bg-surface-elevated,.bg-surface-elevated-secondary", "[data-request-input-dismiss]"],
   ["toolbar", ".shell-header-controls", "[data-app-shell-header-toolbar] [data-thread-summary-panel-toggle]"],
   ["marked", "[data-codex-composer-root]", "[data-jn-mark]"],
   ["utility", "[data-composer-rail]", "> [data-composer-utility-rail][data-composer-rail-item=present]"],
   ["home-row", "[data-codex-composer-root]", "> [data-composer-rail] > [data-composer-utility-rail][data-composer-rail-item=present]"]
 ];
 const candidates=relations.map(([,sel])=>sel).join(',')+',[data-jn-has]';
 const pendingHosts=new Set();
 function matchHost(e){
   const flags=[];
   for(const [key,sel,rel] of relations)
     if(e.matches(sel)&&e.matches(':has('+rel+')'))flags.push(key);
   const value=flags.join(' ');
   if(value!==(e.dataset.jnHas||'')){
     if(value)e.dataset.jnHas=value;else e.removeAttribute('data-jn-has');
   }
 }
 for(const e of document.querySelectorAll(candidates))matchHost(e);
 const local=new MutationObserver(records=>{
   for(const r of records){
     if(r.type==='childList'){
       let elements=false;
       for(const list of [r.addedNodes,r.removedNodes])for(const n of list){
         if(n.nodeType!==1)continue;
         elements=true;
         if(!n.isConnected)continue;
         if(n.matches(candidates))pendingHosts.add(n);
         for(const e of n.querySelectorAll(candidates))pendingHosts.add(e);
       }
       if(!elements)continue;
       // The composer immediately precedes its decoration.
       if(r.target.hasAttribute('data-jn-input-host'))
         for(const e of r.target.children)if(e.matches(candidates))pendingHosts.add(e);
     }
     for(let e=r.target;e;e=e.parentElement)if(e.matches(candidates))pendingHosts.add(e);
   }
   for(const e of pendingHosts)if(e.isConnected)matchHost(e);
   pendingHosts.clear();
 });
 globalThis.__jnRelations?.disconnect();globalThis.__jnRelations=local;
 local.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:[
   'class','role','data-composer-rail-item','data-jn-progress','data-model-picker-view',
   'data-composer-dropdown-foreground','data-model-picker-power-slider','data-highlighted'
 ]});
 const observer=new MutationObserver(records=>{
   for(const r of records){
     const t=r.target;
     if(r.type==='attributes'){
       const k=r.attributeName;
       menu ||= t.matches(menus);
       if(k==='data-state')continue;
       meter ||= k==='stroke-dashoffset';
       album ||= k==='data-composer-placement'||k==='data-home-feed-composer';
       nav ||= !!t.closest(scope);
       continue;
     }
     for(const list of [r.addedNodes,r.removedNodes])for(const n of list){
       if(n.nodeType!==1)continue;
       nav ||= !!t.closest(scope);
       note(n);
       for(const child of n.querySelectorAll(structural))note(child);
     }
   }
   if(!paintFrame&&(nav||pages||menu||split||marks||album||meter))paintFrame=requestAnimationFrame(flush);
 });
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-state','stroke-dashoffset','data-composer-placement','data-home-feed-composer','aria-label','data-sidebar-destination','title','aria-expanded','aria-controls','data-app-action-sidebar-project-collapsed']});
 globalThis.__jumpNightNav=observer;
 globalThis.__jumpNightClicks?.abort();
 const clicks=globalThis.__jumpNightClicks=new AbortController();
 // Local visual feedback only. Never dispatch composer actions or inspect message text.
 const signal=clicks.signal,html=document.documentElement;
 // The 16–32 second scenery needs very few frames. Keep input and native UI
 // on the normal clock. Hold the last frame during interaction and while hidden.
 const scenery=new Map();
 let tick=0,last=0,hold=0;
 function schedule(){
   if(tick||signal.aborted||document.hidden||!scenery.size)return;
   tick=setTimeout(step,Math.max(100,hold-performance.now()));
 }
 function step(){
   tick=0;
   const now=performance.now();
   if(document.hidden)return;
   if(now>=hold){
     const dt=last?Math.min(140,now-last):100;
     last=now;
     for(const [a,t] of scenery){
       if(a.playState==='idle'||!a.effect?.target?.isConnected){scenery.delete(a);continue}
       scenery.set(a,t+dt);a.currentTime=t+dt;
     }
   }
   schedule();
 }
 function collect(list){
   for(const a of list){
     if(!/^jn-(breathe|reflection|key-light)$/.test(a.animationName)||scenery.has(a))continue;
     scenery.set(a,Number(a.currentTime)||0);a.pause();
   }
   schedule();
 }
 collect(document.getAnimations());
 document.addEventListener('animationstart',e=>{
   if(/^jn-(breathe|reflection|key-light)$/.test(e.animationName))collect(e.target.getAnimations({subtree:true}));
 },{capture:true,signal});
 for(const name of ['wheel','scroll','keydown','input','pointerdown']){
   document.addEventListener(name,()=>{hold=performance.now()+850},{capture:true,passive:true,signal});
 }
 document.addEventListener('visibilitychange',()=>{
   clearTimeout(tick);tick=0;last=0;schedule();
 },{signal});
 signal.addEventListener('abort',()=>{clearTimeout(tick);scenery.clear()},{once:true});

 delete html.dataset.jnPalette;
 let timer,stamp,placement,shiftWatch,armed=0,started=false,seenFinal=null,wasQueued=false;
 const visible=e=>!!e?.getClientRects().length&&e.offsetWidth>0;
 const find=s=>Array.from(document.querySelectorAll(s)).find(visible);
 function clearStamp(){clearTimeout(timer);placement?.disconnect();shiftWatch?.disconnect();stamp?.remove();stamp=null}
 signal.addEventListener('abort',clearStamp,{once:true});
 function show(kind,item=stickers.find(x=>x.name===settings.events?.[kind])){
   const logo=[...document.querySelectorAll('[data-jn-logo]')].find(e=>e.getBoundingClientRect().width);
   if(!item||!logo||document.hidden)return;
   clearStamp();
   stamp=document.createElement('i');stamp.dataset.jnSticker=kind;stamp.setAttribute('aria-hidden','true');
   stamp.style.backgroundImage='url("'+item.url+'")';
   // The logo moves when clicked. Anchor to the whole silhouette instead.
   const mark=logo.previousElementSibling;
   if(!mark?.matches('[data-jn-mark]'))return clearStamp();
   const pane=logo.closest('[data-request-input-activity-root],[data-app-shell-main-content-layout],main')||document.documentElement;
   const footer=mark.closest('[data-thread-scroll-footer]');
   const current=stamp;
   const place=()=>{
     if(stamp!==current)return;
     if(!mark.isConnected)return clearStamp();
     const r=mark.getBoundingClientRect(),p=pane.getBoundingClientRect();
     const left=Math.max(0,p.left)+8,right=Math.min(innerWidth,p.right)-8;
     const top=Math.max(0,p.top)+8,bottom=Math.min(innerHeight,p.bottom)-8;
     const panel=pane.querySelector('[data-summary-panel-variant]')?.getBoundingClientRect();
     const shoulder=parseFloat(getComputedStyle(mark).getPropertyValue('--jn-shoulder'))||173;
     const cx=r.right-(shoulder-25)/2;
     const spots=[[r.right+16,r.top+6,100],[cx-39,r.top-94,78],[r.left-116,r.top+6,100]];
     const spot=spots.find(([x,y,n])=>x>=left&&x+n<=right&&y>=top&&y+n<=bottom&&
       (!panel||!panel.width||x+n+8<=panel.left||x>=panel.right+8||y>=panel.bottom+8||y+n+8<=panel.top));
     current.style.visibility=spot?'visible':'hidden';
     if(!spot)return;
     const [x,y,size]=spot;
     Object.assign(current.style,{width:size+'px',height:size+'px',left:x+'px',top:y+'px'});
   };
   place();placement=new ResizeObserver(place);placement.observe(pane);placement.observe(mark);
   if(footer)placement.observe(footer);
   // A summary toggle translates the column without resizing it. Retire the
   // transient sticker before the moving composer can cross it.
   const layout=mark.closest('[class*="thread-scroll-layout"]');
   if(layout){
     const offset=layout.style.getPropertyValue('--thread-content-x');
     shiftWatch=new MutationObserver(()=>{
       if(current===stamp&&layout.style.getPropertyValue('--thread-content-x')!==offset)clearStamp();
     });
     shiftWatch.observe(layout,{attributes:true,attributeFilter:['style']});
   }
   document.body.append(stamp);timer=setTimeout(clearStamp,2110);
 }
 function logos(){
   for(const b of document.querySelectorAll('[data-jn-logo]'))if(!b.previousElementSibling?.hasAttribute('data-jn-mark'))b.remove();
   for(const m of document.querySelectorAll('[data-jn-mark]')){
     if(m.nextElementSibling?.hasAttribute('data-jn-logo'))continue;
     const b=document.createElement('button');b.type='button';b.dataset.jnLogo='';
     b.title='点击查看下一张 MORE MORE JUMP！表情';b.setAttribute('aria-label',b.title);
     m.after(b);
   }
 }
 function state(){
   const busy=!!find('main [class*="ComposerLayoutRoot-"] button:is([aria-label*="停止生成"],[aria-label*="停止响应"],[aria-label="停止"],[aria-label^="Stop" i]:not([aria-label*="dict" i]))');
   const queue=!!find('[data-composer-rail-item="present"] :is(.vertical-scroll-fade-mask,[class*="max-h-[30dvh]"],[aria-label*="立即发送"],[aria-label*="排队"],[aria-label*="Send now" i])');
   const finals=document.querySelectorAll('main [data-local-conversation-final-assistant="true"]'),last=finals[finals.length-1];
   if(armed&&performance.now()<armed){
     if(queue&&!wasQueued)show('wait');
     else if(busy&&!started){started=true;armed=performance.now()+3600000;show('start')}
     if(started&&!busy&&last&&last!==seenFinal){show('done');armed=0;started=false}
   }
   if(!started)seenFinal=last;
   wasQueued=queue;
 }
 function arm(){
   if(performance.now()>armed)started=false;
   if(!started){state();armed=performance.now()+15000}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.closest?.('[class*="ComposerLayoutRoot-"]'))arm()},{capture:true,signal});
 document.addEventListener('click',e=>{
   const b=e.target.closest?.('button,[role="button"]');
   if(e.target.closest?.('[data-sidebar-navigation-root],[data-app-navigation-rail]')){armed=0;started=false;clearStamp()}
   if(!b)return;
   if(b.hasAttribute('data-jn-logo')){
     const item=nextSticker();if(item)show(item.name.replace(/^\d+-|\.[^.]+$/g,''),item);
     b.classList.remove('jn-jump');void b.offsetWidth;b.classList.add('jn-jump');return;
   }
   const label=b.getAttribute('aria-label')||'';
   if(b.closest('[class*="ComposerLayoutRoot-"]')&&(/发送|排队|队列|引导|send|queue|steer/i.test(label)||b.type==='submit'))arm();
   if(/^(重试|重新尝试|Retry|Try again)$/i.test(label)&&b.closest('[data-turn-key],[data-composer-rail-item]'))show('retry');
   if(/^(赞|点赞|Good response|Like)$/i.test(label)&&b.closest('[data-turn-key]')&&b.getAttribute('aria-pressed')!=='true')show('thanks');
 },{capture:true,signal});
 function emptySearch(){
   const panel=document.querySelector('[data-sidebar-navigation-root]:has(input),[role="dialog"]:has([cmdk-input]),[role="dialog"]:has(input[type="search"])');
   if(!panel||!visible(panel)||!panel.querySelector('input')?.value)return;
   for(const el of panel.querySelectorAll('[role="status"],[cmdk-empty],p,span')){
     if(!el.childElementCount&&/^(没有找到匹配的聊天|未找到相关聊天|未找到结果|没有搜索结果|No results found|No matching chats)[。.]?$/i.test(el.textContent.trim())&&!el.closest('[role="alert"]')&&visible(el)){
       if(!el.hasAttribute('data-jn-empty')){el.dataset.jnEmpty='';show('empty')}
       break;
     }
   }
 }
 document.querySelectorAll('[data-jn-logo]').forEach(b=>b.remove());
 logos();state();
 let frame=0,dirtyLogo=false,dirtySearch=false,dirtyState=false;
 const searchScope='[role=dialog],[cmdk-list],[data-sidebar-navigation-root]';
 const stateScope='[data-composer-rail-item],[data-local-conversation-final-assistant],[class*="ComposerLayoutRoot-"]';
 const events=new MutationObserver(records=>{
   for(const r of records){
     const t=r.target;
     if(t.nodeType!==1)continue;
     if(!dirtySearch&&t.closest(searchScope))dirtySearch=true;
     if(armed&&!dirtyState&&(r.attributeName==='data-local-conversation-final-assistant'||t.closest(stateScope)))dirtyState=true;
     if(r.type!=='childList')continue;
     for(const n of [...r.addedNodes,...r.removedNodes]){
       if(n.nodeType!==1)continue;
       const contains=q=>n.matches(q)||!!n.querySelector(q);
       if(!dirtyLogo&&contains('[data-jn-mark],[data-jn-logo]'))dirtyLogo=true;
       if(!dirtySearch&&contains(searchScope))dirtySearch=true;
       if(armed&&!dirtyState&&contains(stateScope))dirtyState=true;
     }
   }
   if(frame||!(dirtyLogo||dirtySearch||dirtyState))return;
   frame=requestAnimationFrame(()=>{
     frame=0;
     if(dirtyLogo)logos();
     if(dirtySearch)emptySearch();
     if(dirtyState&&performance.now()<armed)state();
     dirtyLogo=dirtySearch=dirtyState=false;
   });
 });
 events.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-label','data-local-conversation-final-assistant','data-composer-rail-item']});
 signal.addEventListener('abort',()=>{events.disconnect();cancelAnimationFrame(frame)},{once:true});

 const bursts=new Set();
 const clear=()=>{for(const el of bursts)el.remove();bursts.clear()};
 clicks.signal.addEventListener('abort',clear,{once:true});
 document.addEventListener('visibilitychange',clear,{signal:clicks.signal});
 document.addEventListener('click',event=>{
  if(document.hidden||document.documentElement.dataset.reducedMotion==='true'||matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)').matches)return;
  const b=event.target.closest?.('button,[role="button"]');
  if(b?.closest('[data-composer-model-picker],[data-model-picker-view],[data-selected-reasoning-effort]'))return;
  if(!b||b.matches(':disabled,[aria-disabled="true"],[aria-busy="true"]'))return;
  if(!b.closest('[class*="ComposerLayoutRoot-"],[data-app-navigation-rail],[data-sidebar-navigation-root]')&&!b.querySelector('[data-jn-icon]'))return;
  const r=b.getBoundingClientRect(),x=event.detail?event.clientX:r.left+r.width/2,y=event.detail?event.clientY:r.top+r.height/2;
  const box=document.createElement('span');
  box.dataset.jnBurst='';box.setAttribute('aria-hidden','true');
  box.style.cssText='position:fixed;pointer-events:none;z-index:2147483646;width:0;height:0;left:'+x+'px;top:'+y+'px';
  if(bursts.size>=4){const first=bursts.values().next().value;first.remove();bursts.delete(first)}
  document.body.append(box);bursts.add(box);
  const animations=[];
  for(let i=0;i<8;i++){
   const petal=i%2===0,a=i*Math.PI/4-.38,d=petal?36:47;
   const dot=document.createElement('i'),color=['#ffccaa','#99ccff','#99eedd','#ffaacc'][i>>1];
   dot.style.cssText='position:absolute;opacity:0;pointer-events:none;left:-4px;top:-4px;width:8px;height:8px;background:'+color+';'+
    (petal?'border-radius:60% 60% 12% 60%':'clip-path:polygon(50% 0,62% 36%,100% 50%,62% 64%,50% 100%,38% 64%,0 50%,38% 36%)');
   box.append(dot);
   const frame=(f,k,opacity)=>({transform:'translate('+Math.cos(a)*d*f+'px,'+(Math.sin(a)*d*f-5*f*f)+'px) rotate('+(i*45+114+45*f)+'deg) scale('+k+')',opacity});
   animations.push(dot.animate([frame(.2,.25,0),{...frame(.66,1,1),offset:.32},frame(1,.15,0)],{duration:petal?490:620,fill:'both',easing:'cubic-bezier(.18,.5,.35,1)'}).finished);
  }
  Promise.allSettled(animations).then(()=>{box.remove();bursts.delete(box)});
 },{capture:true,passive:true,signal:clicks.signal});
 const root=main?.querySelector('[class*="ComposerLayoutRoot-"]');
 return {ready:true,icons:count,rules:sheet.cssRules.length,composer:!!root,band:root?.nextElementSibling?getComputedStyle(root.nextElementSibling).height:null};
}
export async function sendStyle(wsURL,source,localOnly=false){
 const sock=new WebSocket(wsURL);
 try{return await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('样式应用超时')),12000);
   timer.unref();
   sock.onopen=()=>sock.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:(localOnly?'["app://-","app://codex"].includes(location.protocol+"//"+location.host)&&':'')+'('+apply.toString()+')('+JSON.stringify(source)+')',returnByValue:true}}));
   sock.onerror=()=>reject(Error('无法连接本机窗口'));
   sock.onmessage=e=>{const m=JSON.parse(e.data);if(m.id!==1)return;clearTimeout(timer);
    if(m.error||m.result.exceptionDetails)return reject(Error('客户端拒绝样式或脚本执行'));
    resolve(m.result.result.value)};
   sock.onclose=()=>reject(Error('窗口已断开'));
 })}finally{sock.close()}
}
