import fs from 'node:fs';

import path from 'node:path';
import {fileURLToPath} from 'node:url';

export function media(root=fileURLToPath(new URL('../art/',import.meta.url)),lazy=false){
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
      if(lazy&&folder==='albums')return {name};
      const type=path.extname(name).slice(1).toLowerCase().replace(/^jpg$/,'jpeg');
      return {name,url:'data:image/'+type+';base64,'+fs.readFileSync(path.join(dir,name)).toString('base64')};
    });
 }
 return {settings,albums:read('albums'),stickers:read('stickers')};
}
// Only files enumerated in the skin album are eligible. Never resolve a page-supplied path.
export function albumURL(name){
 const dir=fileURLToPath(new URL('../art/albums/',import.meta.url));
 try{
   const entry=fs.readdirSync(dir,{withFileTypes:true}).find(f=>f.isFile()&&f.name===name&&/\.(png|webp|jpe?g|gif|avif)$/i.test(f.name));
   if(!entry)return null;
   const type=path.extname(entry.name).slice(1).toLowerCase().replace(/^jpg$/,'jpeg');
   return 'data:image/'+type+';base64,'+fs.readFileSync(path.join(dir,entry.name)).toString('base64');
 }catch{return null}
}
export function css(lazy=false){
 const source= fs.readFileSync(new URL('./style.css',import.meta.url),'utf8').replace(/@([a-z-]+\.(svg|png|webp))/g,(_,name)=>{
   const bytes=fs.readFileSync(new URL('../art/'+name,import.meta.url));
   return '"data:image/'+(name.endsWith('svg')?'svg+xml':name.split('.').pop())+';base64,'+bytes.toString('base64')+'"';
 });
 const audio={};
 for(const name of 'done welcome thanks empty start wait retry pass long album new cheer stage save smile tap menu send notice back'.split(' ')){
   const file=new URL('../art/audio/'+name+'.mp3',import.meta.url);
   if(fs.existsSync(file))audio[name]=fs.readFileSync(file).toString('base64');
 }
 return {source,audio,...media(undefined,lazy)};
}
// Local styling, navigation icons and transient click feedback.
export function apply({source,settings,albums,stickers,audio={}}){
 const main=document.querySelector('main[data-app-shell-main-surface]');
 if(!document.body)return {ready:false};
 if(main&&getComputedStyle(main).position==="static")main.style.position="relative";
 // Preserve the visible phase across skin reloads, including the old stepped clock.
 const previousBeam=document.getAnimations().find(a=>a.animationName==='jn-key-light');
 const previousPhase=previousBeam ? previousBeam.currentTime-previousBeam.effect.getTiming().delay : null;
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
 // CSS drives every frame. This clock is sampled only on mount and pause changes
 // so a newly mounted sidebar joins the running reflection at the same phase.
 const nowLight=()=>document.timeline.currentTime??performance.now();
 let lightOrigin=previousPhase===null?0:nowLight()-previousPhase,pausedAt=null;
 function setLightPaused(paused){
   if(paused&&pausedAt===null)pausedAt=nowLight();
   if(!paused&&pausedAt!==null){lightOrigin+=nowLight()-pausedAt;pausedAt=null}
   document.documentElement.toggleAttribute('data-jn-light-paused',paused);
 }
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
   layer.style.setProperty('--jn-phase',(lightOrigin-(pausedAt??nowLight()))+'ms');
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
 // Local calendar, checked whenever a new conversation mounts.
 function birthday(){
   const d=new Date();
   return ({414:['MINORI','cheer','#ffd2ac'],1005:['HARUKA','stage','#b7d8ff'],
     319:['AIRI','save','#ffc1da'],1206:['SHIZUKU','smile','#a2f3df']})[(d.getMonth()+1)*100+d.getDate()];
 }
 const labelsArt={'01-four.webp':'四周年 · 上倉エク','02-five.webp':'五周年 · 八三','03-six.webp':'六周年 · Tiv'};
 const card=document.createElement('button');
 card.type='button';card.dataset.jnAlbum='';
 const frames=[document.createElement('span'),document.createElement('span')];
 // Keep the hit target still while the print, foil and ticket stock move independently.
 const paper=document.createElement('span');
 paper.className='jn-ticket';paper.setAttribute('aria-hidden','true');
 paper.innerHTML='<span class="jn-print"></span><span class="jn-stub"><i></i><b></b><small></small><i></i></span>';
 paper.firstChild.append(...frames);
 const foil=document.createElement('span');foil.className='jn-foil';
 paper.append(foil);
 for(const angle of [-.63,.12,.72]){
   const glint=document.createElement('span');glint.className='jn-glint';
   glint.style.setProperty('--angle',angle);paper.append(glint);
 }
 card.append(paper);
 const quietTicket=matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)');
 // Track only the mounted home pane. The ticket remains the sole click target.
 let tiltFrame=0,px=0,py=0,tiltPane=null,tiltLife;
 function restTicket(){
   cancelAnimationFrame(tiltFrame);tiltFrame=0;
   if(paper.hasAttribute('style'))paper.removeAttribute('style');
 }
 function moveTicket(e){
   if(e.pointerType==='touch'||quietTicket.matches||document.documentElement.dataset.reducedMotion==='true'||
      e.target.closest?.('[data-app-shell-tab-panel-controller],[data-app-shell-trailing-sidebar],[data-sidebar-navigation-root],[data-app-navigation-rail]'))return restTicket();
   px=e.clientX;py=e.clientY;
   if(tiltFrame)return;
   tiltFrame=requestAnimationFrame(()=>{
     tiltFrame=0;
     const r=card.getBoundingClientRect(),p=tiltPane.getBoundingClientRect();
     if(!r.width||!r.height||px<p.left||px>p.right||py<p.top||py>p.bottom)return restTicket();
     // Blend precise near-field tilt with a slower sweep out to each pane edge.
     function axis(pos,center,half,lo,hi){
       const d=pos-center,reach=Math.max(half,d<0?center-lo:hi-center);
       const curve=Math.tanh(d/half)/Math.tanh(reach/half);
       return Math.max(-1,Math.min(1,.68*curve+.32*d/reach)).toFixed(3);
     }
     const x=axis(px,r.left+r.width/2,r.width/2,p.left,p.right);
     const y=axis(py,r.top+r.height/2,r.height/2,p.top,p.bottom);
     const distance=Math.hypot(Math.max(0,r.left-px,px-r.right)/r.width,Math.max(0,r.top-py,py-r.bottom)/r.height);
     const shine=(.55+.45/(1+distance*2)).toFixed(3);
     const style='--tx:'+x+';--ty:'+y+';--shine:'+shine;
     if(paper.getAttribute('style')!==style)paper.setAttribute('style',style);
   });
 }
 function bindTilt(pane){
   if(pane===tiltPane)return;
   tiltLife?.abort();restTicket();tiltPane=pane;
   if(!pane)return;
   tiltLife=new AbortController();
   const opts={signal:tiltLife.signal,passive:true};
   pane.addEventListener('pointermove',moveTicket,{...opts,capture:true});
   pane.addEventListener('pointerleave',restTicket,opts);
   pane.addEventListener('pointercancel',restTicket,opts);
   window.addEventListener('blur',restTicket,opts);
   document.addEventListener('visibilitychange',restTicket,opts);
   quietTicket.addEventListener('change',restTicket,opts);
 }
 let active=1,chosen=saved||nextArt();
 // The watcher waits for a single filename. A standalone preview already has all URLs.
 const loaded=new Map();
 globalThis.__jnReceiveArt=(name,url)=>{
   if(url){loaded.set(name,url);if(loaded.size>6)loaded.delete(loaded.keys().next().value)}
   if(chosen?.name!==name)return;
   if(url)showArt(chosen);
   else {card.title='插画读取失败，点击重试';card.disabled=false;card.onclick=()=>showArt(chosen)}
 };
 // Sample the same center crop as the print. Smooth circular hue bins so
 // near-red pixels on either side of zero vote together. Ignore paper and ink.
 const palettes=new WeakMap();
 async function ticketPalette(url){
   const image=new Image();image.src=url;await image.decode();
   const canvas=document.createElement('canvas');canvas.width=64;canvas.height=36;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   const w=image.naturalWidth,h=image.naturalHeight,k=Math.min(w/64,h/36);
   ctx.drawImage(image,(w-64*k)/2,(h-36*k)/2,64*k,36*k,0,0,64,36);
   const pixels=ctx.getImageData(0,0,64,36).data,bins=new Float32Array(36);
   for(let i=0;i<pixels.length;i+=4){
     const r=pixels[i],g=pixels[i+1],b=pixels[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b),c=hi-lo;
     if(c<15||hi<45||pixels[i+3]<100)continue;
     const hue=((hi===r?(g-b)/c:hi===g?2+(b-r)/c:4+(r-g)/c)+6)%6*6;
     const weight=Math.min(105,c)*(1+.45*((i/4)%64)/63);
     for(let j=Math.floor(hue)-2;j<=Math.ceil(hue)+2;j++)
       bins[(j+36)%36]+=weight*Math.max(0,1-Math.abs(j-hue)/3);
   }
   const peak=Math.max(...bins);
   if(!peak)return ['#d2dce1','#293843'];
   const i=bins.indexOf(peak),a=bins[(i+35)%36],b=bins[(i+1)%36];
   const hue=10*(i+(b-a)/(2*(2*peak-a-b)||1));
   return ['hsl('+hue+' 66% 82%)','hsl('+hue+' 44% 21%)'];
 }
 let tintRevision=0;
 function tintTicket(item,url,stub,special){
   const revision=++tintRevision;
   function paint([base,ink]){
     if(revision!==tintRevision)return;
     stub.style.backgroundColor=base;stub.style.color=ink;
   }
   if(special){paint([special[2],'#243847']);return}
   if(!palettes.has(item))palettes.set(item,ticketPalette(url).catch(()=>['#a7e8db','#184a50']));
   palettes.get(item).then(paint);
 }
 // Downsample the still print before Chromium rotates it. Otherwise the idle
 // compositor can sample the full-resolution artwork without proper filtering.
 // Keep animated custom files on their native playback path.
 let printSource,printWidth=0,printTimer;
 function renderPrint(){
   const src=printSource,frame=frames[active];
   if(!src||!src.image.naturalWidth||!frame.clientWidth)return;
   const width=Math.min(1600,Math.ceil(frame.clientWidth*devicePixelRatio*1.25));
   if(width===printWidth)return;
   const height=Math.round(width*frame.clientHeight/frame.clientWidth);
   if(!height)return;
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
   const g=canvas.getContext('2d'),image=src.image,w=image.naturalWidth,h=image.naturalHeight;
   const k=Math.min(w/width,h/height);
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(image,(w-width*k)/2,(h-height*k)/2,width*k,height*k,0,0,width,height);
   frame.style.backgroundImage='url("'+canvas.toDataURL('image/png')+'")';
   printWidth=width;
 }
 function setPrint(item,url){
   frames[active].style.backgroundImage='url("'+url+'")';
   printSource=null;printWidth=0;
   // WebP animation is flagged in VP8X. APNG declares acTL before IDAT.
   const header=atob(url.slice(url.indexOf(',')+1).slice(0,4096));
   const webp=/[.]webp$/i.test(item.name);
   if(webp&&header.slice(12,16)==='VP8X'&&(header.charCodeAt(20)&2))return;
   if(/[.]png$/i.test(item.name)&&(!header.includes('IDAT')||header.includes('acTL')))return;
   if(!/[.](webp|png|jpe?g)$/i.test(item.name))return;
   const image=new Image(),src=printSource={image};
   image.src=url;
   image.decode().then(()=>{if(src===printSource)renderPrint()}).catch(()=>{});
 }
 function resizePrint(){
   clearTimeout(printTimer);
   if(!printWidth)renderPrint();else printTimer=setTimeout(renderPrint,120);
 }
 const printSize=new ResizeObserver(resizePrint);
 printSize.observe(paper.firstChild,{box:'device-pixel-content-box'});
 function showArt(item){
   if(!item)return;
   chosen=item;
   const url=item.url||loaded.get(item.name);
   if(!url){
     globalThis.__jnWantedArt=item.name;
     globalThis.__jnWakeArt?.(item.name);
     return;
   }
   globalThis.__jnWantedArt=null;
   card.disabled=albums.length<2;
   card.onclick=albums.length>1?()=>showArt(nextArt()):null;
   globalThis.__jumpNightSlide=item.name;
   frames[active].classList.remove('jn-current');
   active=1-active;
   setPrint(item,url);
   frames[active].classList.add('jn-current');
   const anniversary={'01-four.webp':'04','02-five.webp':'05','03-six.webp':'06'}[item.name];
   paper.querySelector('b').textContent=anniversary||String(albums.indexOf(item)+1).padStart(2,'0');
   const birthdayToday=birthday();
   const stub=paper.querySelector('.jn-stub');
   tintTicket(item,url,stub,birthdayToday);
   paper.querySelector('small').textContent=birthdayToday?birthdayToday[0]+' ♡':anniversary?'ANNIV.':'NO.';
   card.title=(birthdayToday?birthdayToday[0]+' 生日 · ':'')+(labelsArt[item.name]||item.name)+(albums.length>1?'　·　点击切换下一张':'');
   card.setAttribute('aria-label',card.title);
 }
 globalThis.__jnWantedArt=null;
 if(albums.length>1)card.onclick=()=>showArt(nextArt());
 else {card.disabled=true;card.style.cursor='default'}
 let albumHost,greetUntil=0;
 function markAlbumHost(next){
   if(next===albumHost)return;
   albumHost?.removeAttribute('data-jn-album-host');
   albumHost=next;next?.setAttribute('data-jn-album-host','');
 }
 document.querySelectorAll('[data-jn-album-host]').forEach(e=>e.removeAttribute('data-jn-album-host'));
 function syncAlbum(){
   const host=document.querySelector(homeSelector);
   if(!albums.length||!host){bindTilt(null);globalThis.__jnWantedArt=null;markAlbumHost(null);if(card.parentNode)card.remove();return}
   if(!card.isConnected)showArt(chosen);
   // The project picker lives inside the native greeting. Leave it mounted.
   // During the project transition both titles may exist briefly.
   const panel=host.closest('main[data-app-shell-main-surface]');
   const titles=panel.querySelectorAll('.heading-xl[data-feature="game-source"]');
   const anchor=titles[titles.length-1]||host.closest('[data-home-feed-composer]')||host;
   if(card.nextSibling!==anchor)anchor.before(card);
   bindTilt(card.closest('[data-request-input-activity-root],[data-includes-composer]')||
     card.closest('[data-app-shell-main-content-layout]')||panel);
   markAlbumHost(titles.length?anchor.parentElement:null);
   if(greetUntil)requestAnimationFrame(greet);
 }
 syncAlbum();
 // A sibling escapes the native scroll clip without changing attachment scrolling.
 const surface=':is(main[data-app-shell-main-surface],[data-image-preview-composer]) [class*="ComposerLayoutRoot-"]:not(.ComposerLayoutRoot-samples)';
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
 // Some usage labels arrive in English even in the Simplified Chinese UI.
 // Keep React's text nodes and live values, and observe only the open card.
 globalThis.__jnReleaseUsage?.();
 let usageRoot=null;
 const translated=new Map();
 function usageLabel(s){
   return s.replace(/^额度来源[：:]\s*你的\s*(.+?)\s*套餐$/,'当前套餐 · $1')
     .replace(/^每周限额$/,'每周额度')
     .replace(/^每日限额$/,'每日额度')
     .replace(/^(\d+)\s*小时限额$/,'$1 小时额度')
     .replace(/^额度$/,'额外点数')
     .replace(/^额度[：:]\s*([\d.,]+)$/,'$1 点')
     .replace(/^Usage source: Your (.+) plan$/i,'当前套餐 · $1')
     .replace(/^Usage source:\s*/i,'用量来源 · ')
     .replace(/^Weekly limit$/i,'每周额度')
     .replace(/^Daily limit$/i,'每日额度')
     .replace(/^(\d+)[ -]hour limit$/i,'$1 小时额度')
     .replace(/^([\d.,]+%) left$/i,'剩余 $1')
     .replace(/^Credits$/i,'额外点数')
     .replace(/^([\d.,]+) credits?$/i,'$1 点')
     .replace(/^Manage usage$/i,'管理用量');
 }
 function lifeBar(row,pct){
   if(!Number.isFinite(pct))return;
   row.dataset.jnLife=pct<=20?'low':'normal';
   row.style.setProperty('--jn-life',Math.max(0,Math.min(100,pct))+'%');
 }
 function localizeUsage(){
   if(!usageRoot)return;
   clearUsageArt();
   for(const n of translated.keys())if(!usageRoot.contains(n))translated.delete(n);
   const walk=document.createTreeWalker(usageRoot,NodeFilter.SHOW_TEXT);
   for(let n;n=walk.nextNode();){
     const raw=n.data,clean=raw.trim(),zh=usageLabel(clean);
     if(!zh)continue;
     if(clean!==zh){translated.set(n,[raw,zh]);n.data=zh}
     const label=n.parentElement;
     if(label.closest('[data-menu-row-content]'))continue;
     if(zh==='额外点数')label.dataset.jnResource='crystal';
     if(!/^(每周额度|每日额度|\d+ 小时额度)$/.test(zh))continue;
     label.dataset.jnResource='energy';
     for(let row=label.parentElement;row&&row!==usageRoot;row=row.parentElement){
       const match=row.textContent.match(/(?:剩余\s*)?([\d.]+)%/g);
       if(!match)continue;
       if(match.length!==1)break;
       const pct=parseFloat(match[0].replace(/^剩余\s*/,''));
       lifeBar(row,pct);
       break;
     }
   }
   // The first response may already be localized by Codex. Read the value
   // column directly so the artwork survives a change of language or wording.
   for(const row of usageRoot.querySelectorAll('[data-menu-row-content]')){
     const label=row.firstElementChild,value=row.lastElementChild;
     if(!label||label===value)continue;
     const text=value.textContent.trim(),pct=text.match(/(\d+(?:\.\d+)?)\s*[%％]/);
     if(pct){
       label.dataset.jnResource='energy';
       lifeBar(row,Number(pct[1]));
     }else if(/^(额外点数|额度|点数|积分|Credits)$/i.test(label.textContent.trim())||/^[\d.,]+\s*(点|credits?)$/i.test(text)){
       label.dataset.jnResource='crystal';
     }
   }
 }
 function clearUsageArt(){
   for(const el of usageRoot?.querySelectorAll('[data-jn-resource],[data-jn-life]')||[]){
     delete el.dataset.jnResource;delete el.dataset.jnLife;el.style.removeProperty('--jn-life');
   }
 }
 const usageObserver=new MutationObserver(localizeUsage);
 function watchUsage(root){
   if(root===usageRoot)return;
   usageObserver.disconnect();
   clearUsageArt();
   for(const [n,[raw,zh]] of translated)if(n.data===zh)n.data=raw;
   translated.clear();usageRoot=root;
   if(root){
     localizeUsage();
     usageObserver.observe(root,{subtree:true,childList:true,characterData:true});
   }
 }
 // Radix mounts the hover text outside the usage menu.
 function translateHint(tip){
   if(!usageRoot||!tip?.isConnected)return;
   const walk=document.createTreeWalker(tip,NodeFilter.SHOW_TEXT);
   for(let n;n=walk.nextNode();){
     const text=n.data.trim();
     if(/^Credits let you keep working after you reach a plan limit\.?$/i.test(text))
       n.data='套餐额度用完后，可以用额外点数继续使用。';
     const m=text.match(/^Resets in ((?:\d+\s*[dhms]\s*)+)\.?$/i);
     if(m)n.data=m[1].toLowerCase().replace(/\s/g,'').replace(/[dhms]/g,u=>({d:' 天 ',h:' 小时 ',m:' 分钟 ',s:' 秒 '})[u]).trimEnd()+'后重置';
   }
 }
 const hintObserver=new MutationObserver(()=>translateHint(activeHint));
 let activeHint=null;
 function watchHint(tip){
   hintObserver.disconnect();activeHint=tip;
   if(!tip)return;
   translateHint(tip);
   hintObserver.observe(tip,{childList:true,subtree:true,characterData:true});
 }
 globalThis.__jnReleaseUsage=()=>{watchHint(null);watchUsage(null)};
 const usageTrigger='[data-app-navigation-rail] button:is([aria-label="用量"],[aria-label="Usage" i],[aria-label="使用量"])';
 function syncUsage(){
  const meter=document.querySelector(usageTrigger+'[aria-expanded="true"]');
  const popup=meter&&(document.getElementById(meter.getAttribute('aria-controls')||'')||
    (meter.id&&document.querySelector('[role="menu"][aria-labelledby="'+CSS.escape(meter.id)+'"]')));
  for(const el of document.querySelectorAll('[data-jn-usage]'))if(el!==popup)el.removeAttribute('data-jn-usage');
  if(popup&&!popup.hasAttribute('data-jn-usage'))popup.setAttribute('data-jn-usage','');
  const previous=usageRoot;
  watchUsage(popup&&/^(zh|zh-CN|zh-SG|zh-Hans(?:-.*)?)$/i.test(document.documentElement.lang||navigator.language)?popup:null);
  if(!usageRoot&&activeHint)watchHint(null);
  if(usageRoot&&previous!==usageRoot){
    const tip=document.querySelector('[data-radix-popper-content-wrapper] [role=tooltip]');
    if(tip)watchHint(tip);
  }
 }
 function paint(){
  meterInk();
  mountLight();
  const next=new Map();
  syncUsage();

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
 const markBits='[data-image-preview-composer],[data-jn-mark],[class*="ComposerLayoutRoot-"]';
 const navBits=scope+',main[data-app-shell-main-surface],[data-app-shell-frame]';
 // Inspect each changed subtree once. A mounted inspector can contain thousands
 // of elements, but only these structural nodes need a skin update.
 // Only animate the visible panel. The positioning wrapper belongs to Codex.
 const popupSelector=[
   '[role=menu]','[role=listbox]','[role=tooltip]','[data-radix-menu-content]',
   '[data-radix-context-menu-content]','[data-radix-menubar-content]',
   '[data-radix-popper-content-wrapper]>[role=dialog]','[data-menu-overlay-surface]',
   '[data-model-picker-view]','[data-reaction-picker-surface]','[data-symbol-picker]',
   '[data-selection-action-popover]','[data-command-menu-variant=standalone]',
   '[data-summary-panel-variant=summary]','[data-jn-usage]','[popover]:popover-open'
 ].join(',');
 const structural=[pageBits,menus,splitSelector,markBits,homeBits,navBits,popupSelector].join(',');
 let nav=false,pages=false,menu=false,split=false,marks=false,album=false,meter=false,paintFrame=0;
 function note(n){
   // Bind before entrance effects and before the next paint, even when
   // aria-controls is the only link to a newly portalled menu.
   if(n===usageRoot||n.matches('[role=menu],[data-radix-menu-content]'))syncUsage();
   if(usageRoot&&n.matches('[role=tooltip]')&&(n.isConnected||activeHint===n))watchHint(n.isConnected?n:null);
   if(!n.isConnected){if(presented.has(n))forgetPopup(n)}
   else if(n.matches(popupSelector))nativePopup(n);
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
     if(r.target.closest('[data-jn-burst],[data-jn-audio]'))continue;
     if(r.attributeName==='aria-valuenow'){
       if(r.target.closest('[data-model-picker-power-slider]'))stepBeat(r.target);
       continue;
     }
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
   'data-composer-dropdown-foreground','data-model-picker-power-slider','data-highlighted','aria-valuenow'
 ]});
 const observer=new MutationObserver(records=>{
   for(const r of records){
     const t=r.target;
     if(t.closest('[data-jn-burst],[data-jn-audio]'))continue;
     if(r.type==='attributes'){
       const k=r.attributeName;
       // React can link a portal after either side has mounted, or reuse it.
       if(t===usageRoot||t.matches(usageTrigger)||
          (['id','role','aria-labelledby','data-state'].includes(k)&&t.matches('[role=menu],[data-radix-menu-content]')))syncUsage();
       if(k==='id'||k==='aria-labelledby'||k==='role')continue;
       menu ||= t.matches(menus);
       if(k==='data-state'){
         if(t.matches(popupSelector)){
           if(t.dataset.state==='closed')forgetPopup(t);else nativePopup(t);
         }
         continue;
       }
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
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-state','stroke-dashoffset','data-composer-placement','data-home-feed-composer','aria-label','data-sidebar-destination','title','aria-expanded','aria-controls','aria-labelledby','id','role','data-app-action-sidebar-project-collapsed']});
 globalThis.__jumpNightNav=observer;
 globalThis.__jumpNightClicks?.abort();
 const clicks=globalThis.__jumpNightClicks=new AbortController();
 // Local visual feedback only. Never dispatch composer actions or inspect message text.
 const signal=clicks.signal,html=document.documentElement;
 // Draw one focus ring around the field, including its search icon. Resolve
 // the shell only on focus, since toolbar and settings fields nest differently.
 let field=null,ring=null;
 function clearField(){
   field?.removeAttribute('data-jn-field');
   ring?.removeAttribute('data-jn-field-ring');
   field=ring=null;
 }
 function focusField(el){
   clearField();
   if(!el?.matches?.('input:not([type]),input:is([type=text],[type=search],[type=url],[type=email],[type=password]),textarea')||
      el.closest('.monaco-editor,.cm-editor,.xterm,[data-codex-terminal],[data-codex-composer-root],[aria-invalid=true]')||
      el.matches(':user-invalid'))return;
   const address=el.matches('[data-browser-sidebar-address-input]')&&el.closest('[class*="--viewer-control-height:3rem"]');
   ring=address||null;
   for(let n=el.parentElement,i=0;!ring&&n&&i<4;i++,n=n.parentElement){
     if(n.matches('body,main,[role=dialog],[role=listbox]')||n.clientHeight>el.offsetHeight+28)break;
     if(n.clientWidth>=el.offsetWidth&&parseFloat(getComputedStyle(n).borderTopLeftRadius)>=5)ring=n;
   }
   if(!ring)ring=el;
   const square=parseFloat(getComputedStyle(ring).borderTopLeftRadius)<5;
   field=el;
   ring.setAttribute('data-jn-field-ring',address?'address':square?'plain':'rounded');
   field.setAttribute('data-jn-field',field===ring?'single':'inner');
 }
 document.addEventListener('focusin',e=>focusField(e.target),{capture:true,signal});
 document.addEventListener('focusout',clearField,{capture:true,signal});
 signal.addEventListener('abort',clearField,{once:true});
 focusField(document.activeElement);
 signal.addEventListener('abort',()=>{bindTilt(null);printSize.disconnect();clearTimeout(printTimer);printSource=null},{once:true});
 window.addEventListener('resize',resizePrint,{signal,passive:true});
 // One lazy playback context per window. Nothing polls the chat or sends audio requests.
 // Short, interruptible entrances. No timers, click interception or exit delay.
 const reduced=matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)');
 const entrances=new Map(),presented=new WeakSet();
 function forgetPopup(el){
   presented.delete(el);entrances.get(el)?.cancel();entrances.delete(el);
 }
 function enter(el,kind,origin){
   forgetPopup(el);
   if(reduced.matches||html.dataset.reducedMotion==='true'||document.hidden)return;
   const hint=kind==='hint',sub=kind==='next'||kind==='back',own=!!origin;
   const start={opacity:hint ? .45 : .38},end={opacity:1};
   if(sub){
     start.translate=kind==='next'?'4px 0':'-4px 0';end.translate='0px 0px';
   }else if(!hint&&(own||!el.hasAttribute('popover'))){
     start.scale=own?'0.955':'0.982';end.scale='1';
     if(origin)start.transformOrigin=end.transformOrigin=origin;
   }
   const anim=el.animate([start,end],{id:'jn-popup',duration:hint?95:sub?105:own?155:130,
     easing:'cubic-bezier(.18,.78,.24,1)'});
   entrances.set(el,anim);
   const done=()=>{if(entrances.get(el)===anim)entrances.delete(el)};
   anim.finished.then(done,done);
 }
 function nativePopup(el){
   if(presented.has(el)||el.matches('[data-jn-context],[data-jn-audio],[data-state=closed],[hidden],[aria-hidden=true]')||
      el.parentElement?.closest(popupSelector))return;
   // Keep existing client entrances, including Radix presence/exit bookkeeping.
   // Codex puts fixed hover cards inside a zero-size top-layer anchor.
   // Scaling that host makes it a containing block and breaks CSS anchoring.
   const rect=el.getClientRects()[0];
   if(!rect?.width||!rect.height||el.getAttribute('aria-modal')==='true')return;
   const style=getComputedStyle(el);
   if(style.visibility!=='visible'||style.opacity==='0'||!['none','1'].includes(style.scale))return;
   if(el.getAnimations().some(a=>a.playState==='running'&&
     a.effect?.getKeyframes().some(f=>'opacity' in f||'transform' in f||'scale' in f)))return;
   enter(el,el.matches('[role=tooltip]')?'hint':'panel');
   presented.add(el);
 }
 document.addEventListener('beforetoggle',e=>{
   if(e.newState==='closed')forgetPopup(e.target);
 },{capture:true,signal});
 document.addEventListener('toggle',e=>{
   const el=e.target;
   if(!el.matches?.('[popover]')||el.matches('[data-jn-context],[data-jn-audio]'))return;
   if(e.newState==='open')nativePopup(el);else forgetPopup(el);
 },{capture:true,signal});
 function stopEntrances(){for(const a of entrances.values())a.cancel();entrances.clear()}
 reduced.addEventListener('change',stopEntrances,{signal});
 signal.addEventListener('abort',stopEntrances,{once:true});
 const effectKey='jump-night.effects.v1';
 function readEffects(){
   let saved;try{saved=JSON.parse(localStorage.getItem(effectKey))}catch{}
   return Object.fromEntries(['motion','tap','stickers'].map(k=>[k,saved?.[k]!==false]));
 }
 let effects=readEffects();
 function applyEffects(){
   setLightPaused(!effects.motion||document.hidden);
   if(!effects.tap)clear();
   if(!effects.stickers)clearStamp();
 }
 window.addEventListener('storage',e=>{
   if(e.key===effectKey||e.key===null){effects=readEffects();applyEffects()}
 },{signal});
 const sound=(()=>{
   const key='jump-night.audio.v1',defaults={fx:23,voice:32,muted:false};
   let prefs,ctx,panel,idle,lastVoice=-Infinity,lastFx=-Infinity;
   const buffers=new Map(),active={},ticket={voice:0,fx:0};
   function stop(channel){
     ticket[channel]++;
     active[channel]?.stop();delete active[channel];
   }
   function read(){
     let p;try{p=JSON.parse(localStorage.getItem(key))}catch{}
     prefs={...defaults,...p};
     for(const c of ['fx','voice'])if(!Number.isFinite(prefs[c])||prefs[c]<0||prefs[c]>100)prefs[c]=defaults[c];
     stop('voice');stop('fx');
   }
   read();
   window.addEventListener('storage',e=>{if(e.key===key||e.key===null){read();if(panel?.matches(':popover-open'))panel.hidePopover()}},{signal});
   function rest(){
     clearTimeout(idle);
     idle=setTimeout(()=>{
       if(!active.voice&&!active.fx&&ctx?.state==='running')ctx.suspend().catch(()=>{});
     },2500);
   }
   async function play(name,c='fx',manual=false){
     if(!audio[name]||prefs.muted||signal.aborted||document.hidden)return;
     if(!prefs[c]){
       // Unlock on the send gesture even when only automatic voices are enabled.
       if(c==='fx'&&prefs.voice&&!ctx&&navigator.userActivation?.isActive){
         try{ctx=new AudioContext();ctx.resume().catch(()=>{});rest()}catch{}
       }
       return;
     }
     const now=performance.now();
     if(c==='voice'){
       if(!manual&&(now-lastVoice<4800||active.voice))return;
       lastVoice=now;
     }else{
       if(!manual&&now-lastFx<85)return;
       lastFx=now;
     }
     const id=++ticket[c];
     try{
       ctx??=new AudioContext({latencyHint:'playback'});
       if(ctx.state!=='running')await ctx.resume();
       if(!buffers.has(name))buffers.set(name,ctx.decodeAudioData(Uint8Array.from(atob(audio[name]),x=>x.charCodeAt(0)).buffer));
       const data=await buffers.get(name);
       if(signal.aborted||id!==ticket[c]||document.hidden||performance.now()-now>1200)return;
       active[c]?.stop();
       const src=ctx.createBufferSource(),gain=ctx.createGain();
       gain.gain.value=prefs[c]/100*(c==='fx'?1.4:1);
       src.buffer=data;src.connect(gain).connect(ctx.destination);active[c]=src;
       src.onended=()=>{src.disconnect();gain.disconnect();if(active[c]===src)delete active[c];if(!signal.aborted)rest()};
       src.start();rest();
     }catch{buffers.delete(name)}
   }
   const voice=(name,manual=false)=>play(name,'voice',manual);
   function settingsMenu(anchor){
     if(panel?.matches(':popover-open')){panel.hidePopover();return}
     panel?.remove();
     const box=panel=document.createElement('div');
     box.popover='auto';box.dataset.jnAudio='';box.setAttribute('role','dialog');box.setAttribute('aria-label','Jump Night');
     function add(parent,tag,text){
       const el=document.createElement(tag);if(text)el.textContent=text;parent.append(el);return el;
     }
     function save(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
     const head=add(box,'div');add(head,'strong','Jump Night');
     const tools=add(head,'div');tools.className='jn-quick';
     function icon(button,d){
       const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
       svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',d);
       svg.append(path);button.replaceChildren(svg);
     }
     function control(label,tint,run){
       const b=add(tools,'button');b.type='button';b.setAttribute('aria-label',label);
       b.style.setProperty('--tint',tint);b.onclick=run;return b;
     }
     function paintTools(){
       for(const b of tools.querySelectorAll('[data-effect]')){
         const on=effects[b.dataset.effect];
         b.setAttribute('aria-pressed',String(on));b.title=(on?'关闭':'开启')+b.getAttribute('aria-label');
       }
       mute.title=prefs.muted?'取消静音':'全部静音';
       mute.setAttribute('aria-pressed',String(prefs.muted));
       icon(mute,'M3 9h4l5-4v14l-5-4H3Z '+(prefs.muted?'M16 10l5 5m0-5-5 5':'M16 9a5 5 0 0 1 0 6M19 6a9 9 0 0 1 0 12'));
       box.dataset.muted=String(prefs.muted);
       for(const el of box.querySelectorAll('[data-channel] button,input[type=range]'))el.disabled=prefs.muted;
     }
     for(const [k,label,tint,d] of [
       ['motion','背景动画','#ffbf98','M10 3Q11 11 18 12Q11 13 10 21Q9 13 2 12Q9 11 10 3ZM19 2v6m-3-3h6M19 17v4m-2-2h4'],
       ['tap','点击特效','#a8ceff','M7 7l12 5-5 2 4 5-2 2-4-5-3 4ZM4 4 2 2M9 3V1M3 9H1M13 5l2-2M5 13l-2 2'],
       ['stickers','自动表情','#ffaccd','M20 13V8a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v8a5 5 0 0 0 5 5h5l7-8ZM13 21v-4a4 4 0 0 1 4-4h3M8 9v1m6-1v1M8 13q2 2 4 1']
     ]){
       const b=control(label,tint,()=>{
         effects[k]=!effects[k];try{localStorage.setItem(effectKey,JSON.stringify(effects))}catch{}
         applyEffects();paintTools();
       });
       b.dataset.effect=k;icon(b,d);
     }
     const mute=control('全部静音','#98ead4',()=>{
       prefs.muted=!prefs.muted;stop('voice');stop('fx');save();paintTools();
     });
     const paths={
       fx:'M9 17V5l11-2v12M9 9l11-2M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
       voice:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6'
     };
     for(const [c,label] of [['fx','操作音效'],['voice','角色语音']]){
       const row=add(box,'div');row.dataset.channel=c;
       const listen=add(row,'button');listen.type='button';listen.title='试听'+label;listen.setAttribute('aria-label',listen.title);
       icon(listen,paths[c]);add(row,'span',c==='fx'?'音效':'语音');
       const slider=add(row,'input'),out=add(row,'output');
       slider.type='range';slider.value=prefs[c];slider.setAttribute('aria-label',label);
       function paint(){
         const pct=slider.value+'%';out.value=pct;slider.setAttribute('aria-valuetext',pct);
         slider.style.setProperty('--level',pct);
       }
       paint();
       slider.oninput=()=>{stop(c);prefs[c]=+slider.value;paint();save()};
       listen.onclick=slider.onchange=()=>play(c==='fx'?'send':'thanks',c,true);
     }
     paintTools();
     const life=new AbortController(),opts={signal:life.signal};
     function place(){
       if(!box.matches(':popover-open'))return;
       const r=anchor.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight;
       if(!anchor.isConnected||!r.width||r.bottom<0||r.top>innerHeight){box.hidePopover();return}
       const above=r.top-h-22,below=r.bottom+16;
       box.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';
       box.style.top=Math.max(8,Math.min(innerHeight-h-8,above>=8||r.top>innerHeight-r.bottom?above:below))+'px';
     }
     const size=new ResizeObserver(place);
     const composer=anchor.previousElementSibling;
     if(composer)size.observe(composer);
     window.addEventListener('storage',e=>{if(e.key===effectKey)paintTools()},opts);
     size.observe(anchor);size.observe(box);
     window.addEventListener('resize',place,opts);
     document.addEventListener('scroll',place,{...opts,capture:true,passive:true});
     function dispose(){life.abort();size.disconnect();box.remove();if(panel===box)panel=null}
     signal.addEventListener('abort',dispose,opts);
     box.addEventListener('toggle',()=>{if(!box.matches(':popover-open'))dispose()},opts);
     box.addEventListener('keydown',e=>{
       if(e.key==='Escape'){e.preventDefault();e.stopPropagation();box.hidePopover();anchor.focus({preventScroll:true})}
       else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','Enter',' '].includes(e.key))e.stopPropagation();
     },opts);
     box.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation()},opts);
     (anchor.closest('.codex-dialog')||document.body).append(box);box.showPopover({source:anchor});place();
     mute.focus({preventScroll:true});
     enter(box,'audio',parseFloat(box.style.top)<anchor.getBoundingClientRect().top?'right bottom':'right top');
   }
   window.addEventListener('contextmenu',e=>{
     if(e.target.closest?.('[data-jn-audio]')){e.preventDefault();e.stopImmediatePropagation();return}
     const logo=e.target.closest?.('[data-jn-logo]');if(!logo)return;
     e.preventDefault();e.stopImmediatePropagation();settingsMenu(logo);
   },{capture:true,signal});
   document.addEventListener('visibilitychange',()=>{if(document.hidden){stop('voice');stop('fx')}},{signal});
   signal.addEventListener('abort',()=>{clearTimeout(idle);panel?.remove();stop('voice');stop('fx');ctx?.close().catch(()=>{});buffers.clear()},{once:true});
   document.addEventListener('click',e=>{
     const b=e.target.closest?.('button,[role=button],[role=menuitem],[role=option],a[data-app-action]');
     if(!b||b.matches(':disabled,[aria-disabled=true]')||b.closest('[data-jn-audio]'))return;
     const label=b.getAttribute('aria-label')||b.title||'';
     if(b.matches('[data-jn-album],[data-jn-logo]')){play('tap');return}
     if(b.matches('[data-thread-user-message-navigation-item-id]')){play('tap');return}
     if(b.querySelector('[data-jn-icon="compose"]')||/^(新建?聊天|新建?对话|new chat)(?:\s|$)/i.test(label)){
       play('menu');voice(birthday()?.[1]||'cheer');greetUntil=performance.now()+3000;
       requestAnimationFrame(greet);return;
     }
     if(b.closest('[class*="ComposerLayoutRoot-"]')&&(/发送|排队|队列|引导|send|queue|steer/i.test(label)||b.type==='submit')){play('send');return}
     if(/^(关闭|取消|返回|Close|Cancel|Back)$/i.test(label)){play('back');return}
     if(b.matches('[aria-haspopup]'))play('menu');
     else if(b.closest('[role=menu],[role=listbox],[data-jn-context],[data-sidebar-navigation-root],[data-app-navigation-rail],[class*="ComposerLayoutRoot-"]'))play('tap');
   },{capture:true,signal});
   return {play,voice};
 })();
 // Read the existing sidebar action model only when a row is right-clicked.
 // Never patch React, Electron, clipboard permissions or the native bridge.
 {
  const replay=new WeakSet();
  let close=null;
  const dismiss=()=>close?.();
  signal.addEventListener('abort',dismiss,{once:true});
  function model(row){
   let f=row[Object.keys(row).find(k=>k.startsWith('__reactFiber$'))];
   if(!f)return;
   let root=f;
   while(root.return)root=root.return;
   if(root.stateNode?.current!==root)f=f.alternate;
   let menu,intl;
   for(;f;f=f.return){
    const p=f.memoizedProps;
    if(!menu&&typeof p?.getItems==='function'&&'preserveBrowserContextMenu' in p)menu=p;
    if(p?.value?.formatMessage)intl=p.value;
    if(menu&&intl)return {menu,intl};
   }
  }
  // Keep editing local. Read the clipboard only after an explicit paste click.
  function textModel(target,generic=false){
   if(!generic&&target.closest('input,textarea,button,[role=button],[role=menu],img,video,canvas,.monaco-editor,.cm-editor,[data-composer-attachments-row]'))return;
   const editor=generic?null:target.closest('[contenteditable=true]')||
    target.closest('[data-composer-input],[data-composer-body]')?.querySelector('[data-codex-composer][contenteditable=true]');
   const body=generic?null:target.closest('[data-history-message-id],[data-message-author-role]')||target.closest('[data-markdown-text-style]');
   const page=!editor&&!body;
   if(page&&!generic)return;
   if(generic&&target.closest('a[href],input,textarea,select,iframe,audio,video,img,canvas,object,embed,[contenteditable],[role=textbox],[role=link],[draggable=true],.monaco-editor,.cm-editor,.xterm,[data-codex-terminal],[data-mcp-app-card],[data-jn-context]'))return;
   const area=editor||body||document.body,sel=getSelection(),zh=html.lang.startsWith('zh');
   const mac=/Mac/.test(navigator.platform),mod=mac?'⌘':'Ctrl+';
   const tr=(a,b)=>zh?a:b;
   const saved=sel?.rangeCount&&(!editor||editor.contains(sel.anchorNode))?
    [sel.anchorNode,sel.anchorOffset,sel.focusNode,sel.focusOffset]:null;
   const selected=!!saved&&!sel.isCollapsed&&(!!editor||sel.containsNode(area,true));
   function restore(){
    if(!area.isConnected)return false;
    if(editor)editor.focus({preventScroll:true});
    if(saved){
     if(!saved[0].isConnected||!saved[2].isConnected)return false;
     try{getSelection().setBaseAndExtent(...saved)}catch{return false}
    }
    return true;
   }
   function hint(key){
    const tip=document.createElement('div');tip.dataset.jnEditHint='';tip.setAttribute('role','status');
    tip.textContent=tr('请使用 ','Use ')+key+tr('，或按住 Shift 点右键打开原生菜单。',' or Shift + right-click for the native menu.');
    document.body.append(tip);setTimeout(()=>tip.remove(),3600);
   }
   function command(name,key){
    if(!document.execCommand(name))hint(mod+key);
   }
   function history(redo){
    const handled=!editor.dispatchEvent(new KeyboardEvent('keydown',{key:redo?'Z':'z',code:'KeyZ',keyCode:90,which:90,
     ctrlKey:!mac,metaKey:mac,shiftKey:redo,bubbles:true,cancelable:true}));
    if(!handled)document.execCommand(redo?'redo':'undo');
   }
   async function paste(plain){
    const shortcut=mod+(plain?'Shift+':'')+'V';
    const before=getSelection(),pos=[before.anchorNode,before.anchorOffset,before.focusNode,before.focusOffset];
    try{
     const dt=new DataTransfer();
     if(plain)dt.setData('text/plain',await navigator.clipboard.readText());
     else for(const item of await navigator.clipboard.read()){
      for(const type of item.types){
       if(!['text/plain','text/html','image/png','image/jpeg','image/webp'].includes(type))continue;
       const blob=await item.getType(type);
       if(type.startsWith('image/'))dt.items.add(new File([blob],'clipboard.'+type.split('/')[1],{type}));
       else dt.setData(type,await blob.text());
      }
     }
     const now=getSelection();
     if(signal.aborted||!editor.isConnected||document.activeElement!==editor||!document.hasFocus()||
        [now.anchorNode,now.anchorOffset,now.focusNode,now.focusOffset].some((x,i)=>x!==pos[i]))return;
     if(!dt.types.length)throw Error('format');
     const ev=new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true,composed:true});
     if(editor.dispatchEvent(ev)){
      const text=dt.getData('text/plain');
      if(dt.files.length||!text||!document.execCommand('insertText',false,text))hint(shortcut);
     }
    }catch{hint(shortcut)}
   }
   function select(){
    const range=document.createRange();range.selectNodeContents(area);
    const s=getSelection();s.removeAllRanges();s.addRange(range);
   }
   const list=[],sep=()=>list.push({type:'separator'});
   const add=(label,shortcut,action,enabled=true)=>list.push({label,shortcut,enabled,onSelect:()=>{if(restore())action()}});
   if(page){
    if(selected)add(tr('复制','Copy'),mod+'C',()=>command('copy','C'));
    // Select the page even when the composer had focus before the menu opened.
    list.push({label:tr('全选','Select All'),shortcut:mod+'A',selectAfterClose:true,onSelect:select});
    return {area,restore,page,menu:{getItems:()=>list}};
   }
   if(editor){
    add(tr('撤销','Undo'),mod+'Z',()=>history(false));
    add(tr('重做','Redo'),mod+'Shift+Z',()=>history(true));sep();
    add(tr('剪切','Cut'),mod+'X',()=>command('cut','X'),!!selected);
   }
   if(editor||selected)add(tr('复制','Copy'),mod+'C',()=>command('copy','C'),!!selected);
   else add(tr('复制本条消息','Copy message'),'',()=>{select();command('copy','C')});
   const link=target.closest('a[href]');
   if(link)add(tr('复制链接地址','Copy link address'),'',()=>navigator.clipboard.writeText(link.href).catch(()=>hint('Shift')));
   if(editor){
    add(tr('粘贴','Paste'),mod+'V',()=>paste(false));
    add(tr('粘贴为纯文本','Paste as plain text'),mod+'Shift+V',()=>paste(true));
   }
   sep();add(editor?tr('全选','Select all'):tr('选中本条消息','Select message'),editor?mod+'A':'',select);
   return {area,restore,menu:{getItems:()=>list}};
  }

  async function openContext(e,generic){
   dismiss();
   const target=e.target;
   if(replay.has(e)||e.shiftKey||e.defaultPrevented||!target.closest||
      !html.matches('.dark,[data-theme=dark]')||matchMedia('(forced-colors:active)').matches||!HTMLElement.prototype.showPopover)return;
   const side=target.closest('[data-app-action-sidebar-thread-row],[data-app-action-sidebar-project-row]');
   if(side&&target.closest('input,textarea,[contenteditable=true],[role=menu],a[href]'))return;
   if(!side&&!e.isTrusted)return;
   if(generic&&side)return;
   const trigger=target.closest('button,[role=button],[tabindex]')||target;
   const other=!generic&&!side&&model(trigger);
   const special=other&&(!other.menu.trigger||other.menu.trigger==='contextmenu');
   const data=generic?textModel(target,true):side?model(side):special?other:textModel(target);
   if(!data)return;
   const row=side||data.area||trigger,{menu,intl}=data,origin=document.activeElement;
   const id=()=>side?(row.dataset.appActionSidebarThreadId||row.dataset.appActionSidebarProjectId):row;
   const key=id();
   if(!key)return;
   e.preventDefault();e.stopImmediatePropagation();
   const life=new AbortController(),opts={capture:true,signal:life.signal};
   const box=document.createElement('div');
   box.dataset.jnContext='';box.popover='manual';box.setAttribute('role','menu');
   const zh=document.documentElement.lang.startsWith('zh');
   box.setAttribute('aria-label',zh?'操作':'Actions');
   let opened=false;
   const finish=(restore=false)=>{
    if(life.signal.aborted)return;
    life.abort();close=null;box.remove();
    if(opened)menu.onOpenChange?.(false);
    if(restore&&data.restore)data.restore();else if(restore&&origin?.isConnected)origin.focus({preventScroll:true});
   };
   close=finish;
   const native=()=>{
    finish();
    if(!target.isConnected||key!==id())return;
    const original=new MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2,clientX:e.clientX,clientY:e.clientY,ctrlKey:e.ctrlKey,metaKey:e.metaKey,altKey:e.altKey});
    replay.add(original);target.dispatchEvent(original);
   };
   document.addEventListener('pointerdown',v=>{if(!box.contains(v.target))finish()},opts);
   document.addEventListener('scroll',v=>{if(!box.contains(v.target))finish()},opts);
   window.addEventListener('blur',()=>finish(),{signal:life.signal});
   window.addEventListener('resize',()=>finish(),opts);
   const stack=[];
   function items(list){
    if(!Array.isArray(list)||!list.length)throw Error('native');
    return list.map(x=>{
     if(x.type==='separator')return null;
     const label=x.message?intl.formatMessage(x.message,x.messageValues):x.label;
     if(typeof label!=='string'||x.nativeRole||(!x.submenu&&typeof x.onSelect!=='function')||
        (x.type&&!['normal','checkbox','radio'].includes(x.type)))throw Error('native');
     return {label,x,children:x.submenu?items(x.submenu):null};
    });
   }
   function back(){if(stack.length>1){stack.pop();draw('back')}else finish(true)}
   function draw(direction='context'){
    box.replaceChildren();
    const group=stack.at(-1);
    function add(label,fn,mark='',disabled=false){
     const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.tabIndex=-1;
     b.disabled=disabled;b.textContent=label;b.title=label;
     if(mark){const arrow=document.createElement('span');arrow.textContent=mark;b.append(arrow)}
     b.onclick=ev=>{ev.stopPropagation();if(data.area&&!ev.isTrusted)return;if(row.isConnected&&id()===key)fn();else finish()};
     box.append(b);return b;
    }
    if(stack.length>1)add(zh?'返回':'Back',back,'‹');
    for(const item of group.list){
     if(!item){box.append(document.createElement('hr'));continue}
     const {label,x,children}=item;
     const b=add(label,()=>{
      if(children){group.last=b.title;stack.push({list:children});draw('next');return}
      finish(!x.selectAfterClose);x.onSelect();
     },children?'›':x.checked?'✓':x.shortcut||'',x.enabled===false||x.disabled===true);
     if(children)b.setAttribute('aria-haspopup','menu');
     if(x.tone==='danger'||/^(delete|remove)-/.test(x.id))b.dataset.danger='';
    }
    if(data.page){
     box.dataset.jnEdit='';box.dataset.jnPageMenu='';
    }else if(data.area){
     box.dataset.jnEdit='';
     const note=document.createElement('small');
     note.textContent=zh?'Shift + 右键打开原生菜单':'Shift + right-click for native menu';
     box.append(note);
    }else if(stack.length===1){box.append(document.createElement('hr'));add(zh?'原生菜单':'Native menu',native,'…')}
    if(!box.isConnected){document.body.append(box);box.showPopover()}
    const r=row.getBoundingClientRect(),x=e.clientX||r.left,y=e.clientY||r.bottom;
    box.style.left=Math.max(8,Math.min(x,innerWidth-box.offsetWidth-8))+'px';
    box.style.top=Math.max(8,Math.min(y,innerHeight-box.offsetHeight-8))+'px';
    box.scrollTop=0;
    const buttons=[...box.querySelectorAll('button:enabled')];
    (buttons.find(b=>b.title===group.last)||buttons[0])?.focus({preventScroll:true});
    const clamp=(n,max)=>Math.max(0,Math.min(n,max));
    enter(box,direction,clamp(x-parseFloat(box.style.left),box.offsetWidth)+'px '+clamp(y-parseFloat(box.style.top),box.offsetHeight)+'px');
   }
   window.addEventListener('keydown',v=>{
    if(v.key==='Tab'){finish(true);return}
    if(!['Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(v.key))return;
    v.preventDefault();v.stopImmediatePropagation();
    if(v.key==='Escape')return finish(true);
    if(v.key==='ArrowLeft')return back();
    if(v.key==='ArrowRight'){if(document.activeElement?.hasAttribute('aria-haspopup'))document.activeElement.click();return}
    const bs=[...box.querySelectorAll('button:enabled')],i=bs.indexOf(document.activeElement);
    bs[v.key==='Home'?0:v.key==='End'?bs.length-1:(i+(v.key==='ArrowUp'?-1:1)+bs.length)%bs.length]?.focus();
   },opts);
   try{
    await menu.onBeforeOpen?.();
    if(life.signal.aborted)return;
    const list=items(await menu.getItems());
    if(life.signal.aborted)return;
    if(!row.isConnected||id()!==key)return finish();
    stack.push({list});opened=true;menu.onOpenChange?.(true);draw();
   }catch{if(!life.signal.aborted)native()}
  }
  document.addEventListener('contextmenu',e=>openContext(e,false),{capture:true,signal});
  // Only supply the page menu if the client left the event unhandled.
  window.addEventListener('contextmenu',e=>{if(!e.defaultPrevented)openContext(e,true)},{signal});
 }

 const syncLight=()=>setLightPaused(!effects.motion||document.hidden);
 syncLight();
 document.addEventListener('visibilitychange',syncLight,{signal});

 delete html.dataset.jnPalette;
 let timer,stamp,placement,shiftWatch,armed=0,started=false,seenFinal=null,wasQueued=false;
 const visible=e=>!!e?.getClientRects().length&&e.offsetWidth>0;
 const find=s=>Array.from(document.querySelectorAll(s)).find(visible);
 function clearStamp(){clearTimeout(timer);placement?.disconnect();shiftWatch?.disconnect();stamp?.remove();stamp=null}
 signal.addEventListener('abort',clearStamp,{once:true});
 let began=0;
 function greet(){
   if(signal.aborted||performance.now()>greetUntil||!visible(card)||!find('[data-jn-logo]'))return;
   greetUntil=0;show(birthday()?.[1]||'cheer',undefined,false,true);
 }
 function show(kind,item=stickers.find(x=>x.name===settings.events?.[kind]),manual=false,silent=false){
   const match=item?.name.match(/^0[1-8]-(done|welcome|thanks|empty|start|wait|retry|pass)\.png$/);
   const clip=manual?match?.[1]:kind==='done'&&performance.now()-began>=90000?'long':match?.[1]||kind;
   if(clip==='long'&&item?.name==='01-done.png')item=stickers.find(x=>x.name==='08-pass.png')||item;
   if(clip&&!silent)sound.voice(clip,manual);
   const viewer=document.querySelector('.codex-dialog:has([data-image-preview-composer])');
   const logo=[...(viewer||document).querySelectorAll('[data-jn-logo]')].find(e=>e.getBoundingClientRect().width);
   if(!item||!logo||document.hidden||(!manual&&!effects.stickers))return;
   clearStamp();
   stamp=document.createElement('i');stamp.dataset.jnSticker=kind;stamp.setAttribute('aria-hidden','true');
   stamp.style.backgroundImage='url("'+item.url+'")';
   // The logo moves when clicked. Anchor to the whole silhouette instead.
   const mark=logo.previousElementSibling;
   if(!mark?.matches('[data-jn-mark]'))return clearStamp();
   const pane=viewer||logo.closest('[data-request-input-activity-root],[data-app-shell-main-content-layout],main')||document.documentElement;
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
   (viewer||document.body).append(stamp);timer=setTimeout(clearStamp,2110);
 }
 function logos(){
   for(const b of document.querySelectorAll('[data-jn-logo]'))if(!b.previousElementSibling?.hasAttribute('data-jn-mark'))b.remove();
   for(const m of document.querySelectorAll('[data-jn-mark]')){
     if(m.nextElementSibling?.hasAttribute('data-jn-logo'))continue;
     const b=document.createElement('button');b.type='button';b.dataset.jnLogo='';
     b.title='点击切换表情，右键调整声音和动效';b.setAttribute('aria-label',b.title);
     m.after(b);
   }
 }
 // Only acknowledge a real value change or a visible composer state transition.
 // No gesture interception, extra hotkeys, timers or continuous animation.
 const beats=new WeakMap(),steps=new WeakMap();
 function beat(el,slider=false){
   if(!el||!effects.tap||document.hidden||reduced.matches||html.dataset.reducedMotion==='true')return;
   beats.get(el)?.cancel();
   const tint=slider?'#abfff2':'#9fffd6';
   // The send icon suppresses its own shadow. Draw outside it without changing its hit area.
   let target=el;
   if(!slider){
     const r=el.getBoundingClientRect();
     if(!r.width||!r.height)return;
     target=document.createElement('i');target.dataset.jnBurst='';target.setAttribute('aria-hidden','true');
     target.style.cssText='position:fixed;pointer-events:none;z-index:2147483646;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;border-radius:12px';
     (el.closest('dialog[open],:popover-open')||document.body).append(target);
   }
   const a=target.animate([
     {boxShadow:'0 0 0 1px '+tint+',0 0 0 2px '+tint+'99'},
     {boxShadow:'0 0 0 2px '+tint+'33,0 0 0 4px '+tint+'77',offset:.3},
     {boxShadow:'0 0 0 6px #99eedd00,0 0 0 9px #99eedd00'}
   ],{id:'jn-hit',duration:slider?180:255,easing:'ease-out',composite:'add'});
   beats.set(el,a);
   if(target!==el){const clean=()=>target.remove();a.finished.then(clean,clean)}
 }
 function stepBeat(el){
   const track=el.closest('[data-model-picker-power-slider]');
   if(!track)return;
   const value=el.getAttribute('aria-valuenow')??el.value;
   if(value==null||steps.get(track)===String(value))return;
   steps.set(track,String(value));
   beat(track.querySelector('[class*="Thumb-"],[role=slider]')||track,true);
 }
 document.addEventListener('input',e=>{if(e.target.matches?.('input[type=range]'))stepBeat(e.target)},{capture:true,passive:true,signal});
 const promptSelector='[data-codex-approval-surface],[data-request-input-submit]';
 let prompting=false;
 function checkPrompt(){
   const present=[...document.querySelectorAll(promptSelector)].some(visible);
   if(present&&!prompting)sound.play('notice');
   prompting=present;
 }
 function state(){
   const busyButton=find('main [class*="ComposerLayoutRoot-"] button:is([aria-label*="停止生成"],[aria-label*="停止响应"],[aria-label="停止"],[aria-label^="Stop" i]:not([aria-label*="dict" i]))');
   const busy=!!busyButton;
   const queuedRow=find('[data-composer-rail-item="present"] :is(.vertical-scroll-fade-mask,[class*="max-h-[30dvh]"],[aria-label*="立即发送"],[aria-label*="排队"],[aria-label*="Send now" i])');
   const queue=!!queuedRow;
   const finals=document.querySelectorAll('main [data-local-conversation-final-assistant="true"]'),last=finals[finals.length-1];
   if(armed&&performance.now()<armed){
     if(queue&&!wasQueued){beat(queuedRow.closest('[data-composer-rail-item]'));show('wait')}
     else if(busy&&!started){beat(busyButton);started=true;began=performance.now();armed=performance.now()+3600000;show('start')}
     if(started&&!busy&&last&&last!==seenFinal){show('done');armed=0;started=false}
   }
   if(!started)seenFinal=last;
   wasQueued=queue;
 }
 function arm(){
   if(performance.now()>armed)started=false;
   if(!started){state();armed=performance.now()+15000}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.closest?.('[class*="ComposerLayoutRoot-"] [contenteditable=true],[class*="ComposerLayoutRoot-"] textarea')&&!e.repeat){arm();sound.play('send')}},{capture:true,signal});
 document.addEventListener('click',e=>{
   const b=e.target.closest?.('button,[role="button"]');
   if(e.target.closest?.('[data-sidebar-navigation-root],[data-app-navigation-rail]')){armed=0;started=false;clearStamp()}
   if(!b)return;
   if(b.matches('[data-thread-user-message-navigation-item-id]')){
     const mark=b.firstElementChild;
     if(mark&&effects.tap&&!reduced.matches&&html.dataset.reducedMotion!=='true')
       mark.animate([{filter:'brightness(1.6)'},{filter:'none'}],{duration:200,id:'jn-note'});
     return;
   }
   if(b.matches('[data-jn-logo],[data-jn-album]')){
     const item=nextSticker();if(item)show(item.name.replace(/^\d+-|\.[^.]+$/g,''),item,true);
     if(b.hasAttribute('data-jn-album'))return;
     b.classList.remove('jn-jump');void b.offsetWidth;b.classList.add('jn-jump');return;
   }
   const label=b.getAttribute('aria-label')||'';
   if(b.closest('[class*="ComposerLayoutRoot-"]')&&/^(停止生成|停止响应|停止|Stop(?: generating| response)?)$/i.test(label)){armed=0;started=false;clearStamp();return}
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
 let frame=0,dirtyPrompt=false,dirtyLogo=false,dirtySearch=false,dirtyState=false;
 const searchScope='[role=dialog],[cmdk-list],[data-sidebar-navigation-root]';
 const stateScope='[data-composer-rail-item],[data-local-conversation-final-assistant],[class*="ComposerLayoutRoot-"]';
 const events=new MutationObserver(records=>{
   for(const r of records){
     const t=r.target;
     if(t.nodeType!==1)continue;
     if(t.closest('[data-jn-burst],[data-jn-audio]'))continue;
     if(r.attributeName==='data-bookmarked'){
       if(t.hasAttribute('data-bookmarked')&&t.closest('[data-thread-user-message-navigation-item-id]'))show('save');
       continue;
     }
     if(!dirtySearch&&t.closest(searchScope))dirtySearch=true;
     if(armed&&!dirtyState&&(r.attributeName==='data-local-conversation-final-assistant'||t.closest(stateScope)))dirtyState=true;
     if(r.type!=='childList')continue;
     for(const n of [...r.addedNodes,...r.removedNodes]){
       if(n.nodeType!==1)continue;
       const contains=q=>n.matches(q)||!!n.querySelector(q);
       if(!dirtyPrompt&&contains(promptSelector))dirtyPrompt=true;
       if(!dirtyLogo&&contains('[data-jn-mark],[data-jn-logo]'))dirtyLogo=true;
       if(!dirtySearch&&contains(searchScope))dirtySearch=true;
       if(armed&&!dirtyState&&contains(stateScope))dirtyState=true;
     }
   }
   if(frame||!(dirtyPrompt||dirtyLogo||dirtySearch||dirtyState))return;
   frame=requestAnimationFrame(()=>{
     frame=0;
     if(dirtyPrompt){checkPrompt();dirtyPrompt=false}
     if(dirtyLogo)logos();
     if(greetUntil)greet();
     if(dirtySearch)emptySearch();
     if(dirtyState&&performance.now()<armed)state();
     dirtyLogo=dirtySearch=dirtyState=false;
   });
 });
 events.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-bookmarked','aria-label','data-local-conversation-final-assistant','data-composer-rail-item']});
 signal.addEventListener('abort',()=>{events.disconnect();cancelAnimationFrame(frame)},{once:true});

 const bursts=new Set();
 const clear=()=>{for(const el of bursts)el.remove();bursts.clear()};
 clicks.signal.addEventListener('abort',clear,{once:true});
 document.addEventListener('visibilitychange',clear,{signal:clicks.signal});
 function tap(event){
  if(!effects.tap)return;
  if(event.type==='pointerdown'&&(!event.isPrimary||event.button!==0))return;
  if(event.type==='click'&&event.detail!==0)return;
  if(document.hidden||document.documentElement.dataset.reducedMotion==='true'||matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)').matches)return;
  const b=event.target.closest?.('button,[role="button"]');
  // The send control gets one acknowledgement when Codex actually changes state.
  if(b?.closest('[class*="ComposerLayoutRoot-"]')&&/^(发送消息|发送|Send|Send message)$/i.test(b.getAttribute('aria-label')||''))return;
  if(b?.closest('[data-composer-model-picker],[data-model-picker-view],[data-selected-reasoning-effort]'))return;
  if(!b||b.matches(':disabled,[aria-disabled="true"],[aria-busy="true"]'))return;
  if(!b.closest('[data-image-preview-toolbar],[data-viewer-header-item],[class*="ComposerLayoutRoot-"],[data-app-navigation-rail],[data-sidebar-navigation-root]')&&!b.querySelector('[data-jn-icon]'))return;
  const r=b.getBoundingClientRect(),x=event.type==='pointerdown'?event.clientX:r.left+r.width/2,y=event.type==='pointerdown'?event.clientY:r.top+r.height/2;
  const box=document.createElement('span');
  box.dataset.jnBurst='';box.setAttribute('aria-hidden','true');
  box.style.cssText='position:fixed;pointer-events:none;z-index:2147483646;width:0;height:0;left:'+x+'px;top:'+y+'px';
  if(bursts.size>=4){const first=bursts.values().next().value;first.remove();bursts.delete(first)}
  document.body.append(box);bursts.add(box);
  const animations=[];
  function layer(size,css,frames,duration){
   const el=document.createElement('i');
   el.style.cssText='position:absolute;box-sizing:border-box;pointer-events:none;opacity:0;width:'+size+'px;height:'+size+'px;top:'+(-size/2)+'px;left:'+(-size/2)+'px;'+css;
   box.append(el);
   animations.push(el.animate(frames,{duration,fill:'both'}).finished);
  }
  const ring=(scale,opacity,offset)=>({transform:'scale('+scale+')',opacity,offset});
  layer(76,'border-radius:50%;border:1.3px solid #bcfff8;box-shadow:inset 0 0 9px #6affec80,0 0 6px #63eed75c',
    [ring(.22,.95,0),ring(.68,.77,.29),ring(.93,.32,.63),ring(1,0,1)],345);
  layer(52,'border-radius:50%;background:radial-gradient(circle,#f5ffffb0,transparent 55%,#92fff64a 66%,#eff 69%,transparent 71%)',
    [ring(.36,.95,0),ring(1.12,.78,.29),ring(1.64,0,1)],225);
  const colors=['#64f6e2','#fff','#ff91bf','#9fcaff','#fff7ad'];
  const shapes=['50% 0,100% 95%,0 76%','50% 0,63% 37%,100% 50%,63% 63%,50% 100%,37% 63%,0 50%,37% 37%','50% 0,85% 50%,50% 100%,15% 50%'];
  const turn=Math.random()*Math.PI*2;
  for(const [angle,d,size,color,shape] of [[0,47,9,0,0],[24,34,5,1,2],[63,53,8,1,1],[108,42,7,2,0],[137,46,4,0,2],[176,36,8,1,1],[205,52,9,3,0],[239,40,4,4,2],[286,48,10,0,1],[316,37,6,1,0]]){
   const a=turn+angle*Math.PI/180;
   const frame=(f,k,opacity,offset)=>({transform:'translate('+Math.cos(a)*d*f+'px,'+Math.sin(a)*d*f+'px) rotate('+(shape===1?0:angle+f*76)+'deg) scale('+k+')',opacity,offset});
   layer(size,'background:'+colors[color]+';clip-path:polygon('+shapes[shape]+')',
     [frame(.19,.25,0,0),frame(.58,1,1,.21),frame(.87,.74,.89,.51),frame(1,.08,0,1)],310+d*2+angle%67);
  }
  Promise.allSettled(animations).then(()=>{box.remove();bursts.delete(box)});
 }
 for(const type of ['pointerdown','click'])document.addEventListener(type,tap,{capture:true,passive:true,signal});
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
