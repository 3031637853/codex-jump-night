import {bands,preferences,asset,audioCatalog,readSelected,expand,sheetFor} from './library.mjs';
export {bands};
import fs from 'node:fs';

import path from 'node:path';
import {fileURLToPath} from 'node:url';

// Small first paint derived from the bundled cover. Custom artwork uses its own source.
const fourPreview="data:image/webp;base64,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";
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
      if(lazy&&folder==='stickers')return {name};
      if(lazy&&folder==='albums')return name==='01-four.webp'&&fs.statSync(path.join(dir,name)).size===819420?{name,preview:fourPreview}:{name};
      const type=path.extname(name).slice(1).toLowerCase().replace(/^jpg$/,'jpeg');
      return {name,url:'data:image/'+type+';base64,'+fs.readFileSync(path.join(dir,name)).toString('base64')};
    });
 }
 return {settings,albums:read('albums'),stickers:read('stickers')};
}
// Only files enumerated in the skin album are eligible. Never resolve a page-supplied path.
export const albumURL=name=>asset('albums',name);
// Bump for each distributed build. Drop the prerelease suffix when tagging a release.
export const version='0.4.4';

// Keep the active band's encoded files in this window. Decoding stays on demand.
// Match configure() when a list is empty, missing, or points only at deleted files.
function defaultFiles(band,items,key){
 if(Array.isArray(band[key]))return band[key];
 const owned=new Set(bands.flatMap(b=>b[key]||[]));
 return items.filter(item=>!owned.has(item.name)).map(item=>item.name);
}
export function bandMedia(band,library=media(undefined,true)){
 const {albums,stickers,settings}=library;
 const config=band.id==='mmj'?settings:settings.themes?.[band.id]||{};
 function selection(items,ids,fallback){
   const all=new Set(items.map(x=>x.name));
   if(!Array.isArray(ids))return fallback?new Set(fallback.filter(name=>all.has(name))):all;
   const chosen=new Set(ids.filter(id=>all.has(id)));
   return chosen.size||!ids.length?chosen:selection(items,null,fallback);
 }
 const art=selection(albums,config.art,defaultFiles(band,albums,'albumFiles'));
 const pool=selection(stickers,config.pool,defaultFiles(band,stickers,'defaultPool'));
 art.add(band.cover);
 const sounds=new Set(['tap','menu','send','notice','back']);
 for(const [event,file] of Object.entries({...band.defaultEvents,...config.events})){
   if(!file)continue;
   pool.add(file);
   if(band.id==='mmj'&&settings.voices?.[file]==null&&!/^\d+-(\w+)\.png$/.test(file))sounds.add(event);
 }
 if(band.longTask&&pool.has(band.longTask.from))pool.add(band.longTask.to);
 for(const file of pool){
   const clip=settings.voices?.[file]??file?.match?.(/^\d+-(\w+)\.png$/)?.[1];
   if(clip)sounds.add(clip);
 }
 for(const name of [...sounds]){
   const mapped=config.audio?.[name]??settings.audio?.[name];
   if(mapped)sounds.add(mapped);
 }
 const assets={albums:art,stickers:pool,audio:sounds};
 for(const [kind,items] of [['albums',albums],['stickers',stickers]]){
   const urls=readSelected(kind,assets[kind]);
   for(const item of items)if(urls.has(item.name)){
     item.url=urls.get(item.name);delete item.preview;
   }
 }
 return {...library,audio:audioCatalog(true,sounds)};
}
export function themeBundle(id){
 const band=bands.find(b=>b.id===id),source=band&&sheetFor(id);
 return source?{source,media:bandMedia(band)}:null;
}
// Order determines the next ticket. Scope each band's artwork to html[data-jn-band].
export function css(lazy=false){
 const source=expand(fs.readFileSync(new URL('./style.css',import.meta.url),'utf8'));
 const {band,updates}=lazy?preferences():{};const prefs={schema:1,band,updates};
 const current=bands.find(b=>b.id===prefs.band)||bands[0];
 const sheets=Object.fromEntries((lazy?[current]:bands).map(b=>[b.id,sheetFor(b.id)]).filter(([,s])=>s));
 if(!sheets[current.id]){prefs.band=bands[0].id;sheets[prefs.band]=sheetFor(prefs.band)}
 const library=lazy?bandMedia(bands.find(b=>sheets[b.id])):{...media(),audio:audioCatalog(false)};
 const tapAtlas='data:image/webp;base64,'+fs.readFileSync(new URL('../art/tap-frames.webp',import.meta.url),'base64');
 return {source,tapAtlas,version,bands,...library,prefs,sheets,lazy};
}
// Keep artwork and audio out of the script source. V8 can retain the entire
// source of a function as long as one of its event listeners is alive.
// The receiver is valid only in the probed document. Check the URL again
// at execution time, including on a same-document navigation.
export function styleCall(objectId,data,guard='true'){
 return {objectId,functionDeclaration:'function(data){return ('+guard+')&&('+apply.toString()+')(data)}',
   arguments:[{value:data}],returnByValue:true};
}
// Local styling, navigation icons and transient click feedback.
export function apply({source,tapAtlas,version,bands,settings,albums,stickers,audio={},prefs:profile={schema:1},sheets={},lazy=false}){
 const main=document.querySelector('main[data-app-shell-main-surface]');
 if(!document.body)return {ready:false};
 if(main&&getComputedStyle(main).position==="static")main.style.position="relative";
 // Preserve the visible phase across skin reloads, including the old stepped clock.
 const previousBeam=document.getAnimations().find(a=>a.animationName==='jn-key-light');
 const previousPhase=previousBeam ? previousBeam.currentTime-previousBeam.effect.getTiming().delay : null;
 const sheet=new CSSStyleSheet();sheet.replaceSync(source);
 let themeSheet=new CSSStyleSheet();
 const old=globalThis.__jumpNightLocalSheet;
 document.adoptedStyleSheets=[...document.adoptedStyleSheets.filter(x=>x!==old&&x!==globalThis.__jnThemeSheet),sheet,themeSheet];
 globalThis.__jumpNightLocalSheet=sheet;
 globalThis.__jnThemeSheet=themeSheet;
 const profileKey='jump-night.profile.v1',allAlbums=albums,allStickers=stickers;let catalog=settings;
 const pending=new Map(),jobs=globalThis.__jnJobs??=[];
 globalThis.__jnReply=(id,value)=>pending.get(id)?.(value);
 function request(op,arg){
   if(!lazy)return Promise.resolve(null);
   return new Promise(resolve=>{
     const id=globalThis.__jnSerial=(globalThis.__jnSerial||0)+1,msg='/job/'+JSON.stringify([id,op,arg]);
     const timer=setTimeout(()=>{const i=jobs.indexOf(msg);if(i>=0)jobs.splice(i,1);pending.get(id)?.(null)},10000);
     pending.set(id,v=>{clearTimeout(timer);pending.delete(id);resolve(v)});
     jobs.push(msg);globalThis.__jnWakeArt?.(jobs[0]);
   });
 }
 const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
 if(!lazy)try{const v=JSON.parse(get(profileKey));if(v?.schema===1)profile=v}catch{}
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};

 const selected=profile.band||(!lazy&&get('jump-night.band.v1'));
 let currentBand=bands.find(b=>b.id===selected&&sheets[b.id])||bands[0];
 let overrides,bindings,stampGeneration=0;
 const pool=(items,choice,key)=>{
   const map=new Map(items.map(x=>[x.name,x]));
   const resolve=ids=>[...new Set(ids)].map(id=>map.get(id)).filter(Boolean);
   if(Array.isArray(choice)){
     const chosen=resolve(choice);
     if(chosen.length||!choice.length)return chosen;
   }
   // Deleted files must not silently activate another band's collection.
   if(Array.isArray(currentBand[key]))return resolve(currentBand[key]);
   const owned=new Set(bands.flatMap(b=>b[key]||[]));
   return items.filter(item=>!owned.has(item.name));
 };
 function configure(){
   overrides=currentBand.id==='mmj'?catalog:obj(catalog.themes?.[currentBand.id]);
   albums=pool(allAlbums,overrides.art,'albumFiles');
   stickers=pool(allStickers,overrides.pool,'defaultPool');
   const mode=k=>overrides[k]==='random'?'random':'cycle';
   settings={albums:mode('albums'),stickers:mode('stickers'),events:{...currentBand.defaultEvents,...obj(overrides.events)}};
   bindings=obj(catalog.voices);
 }
 function clipFor(file,event=''){
   return bindings[file]??file?.match(/^\d+-(\w+)\.png$/)?.[1]??(currentBand.id==='mmj'?event:'');
 }
 let changes=0,scanId=0;
 async function change(key,value,id){
   if(!lazy){globalThis.__jnPreviewMedia=catalog;return}
   changes++;scanId++;
   const ok=await request('change',{band:currentBand.id,key,id,value});
   changes--;
   const error=document.querySelector('[data-jn-design] .jn-error');
   if(error)error.textContent=ok?'':'无法保存，请检查 art/media.json 和目录写入权限';
   if(ok)put('jump-night.media.changed',String(Date.now()));
   else scan();
 }
 async function scan(){
   if(!lazy||changes)return;
   const id=++scanId,data=await request('catalog');
   if(!data?.settings||id!==scanId||signal.aborted)return;
   let changed=JSON.stringify(catalog)!==JSON.stringify(data.settings);
   for(const [kind,list] of [['albums',allAlbums],['stickers',allStickers]]){
     if(JSON.stringify(list.map(x=>x.name))===JSON.stringify(data[kind]))continue;
     const old=new Map(list.map(x=>[x.name,x]));
     list.splice(0,list.length,...data[kind].map(name=>old.get(name)||{name}));changed=true;
   }
   for(const name of Object.keys(audio))if(!data.audio.includes(name)){delete audio[name];changed=true}
   for(const name of data.audio)if(!Object.hasOwn(audio,name)){audio[name]=true;changed=true}
   if(changed){
     catalog=data.settings;refreshMedia();
     document.querySelector('.jn-library')?.dispatchEvent(new Event('jn-sync'));
   }
 }
 configure();
 function persist(){
   put(profileKey,JSON.stringify(profile));
   if(lazy)request('save',profile).then(ok=>{
     const el=document.querySelector('[data-jn-design] .jn-error');
     if(el)el.textContent=ok?'':'设置未能写入本机，请重试';
   });
 }
 function refreshMedia(){
   stampGeneration++;
   configure();logos();
   chosen=albums.find(x=>x.name===chosen?.name);
   nextArt=deck(albums,settings.albums,chosen?.name);
   nextSticker=deck(stickers,settings.stickers);
   chosen??=nextArt();
   if(card.isConnected&&chosen)showArt(chosen);
   syncAlbum();
 }
 // Scope icon matching to navigation. No positional mapping: pinned items can move.
 globalThis.__jumpNightNav?.disconnect();
 document.querySelectorAll("[data-jn-album]").forEach(el=>el.remove());
 const scope='[data-app-navigation-rail],[data-sidebar-navigation-root],aside.app-shell-left-panel,[data-app-shell-floating-left-panel]';
 const ids={home:'home',space:'pages',library:'pages',sites:'sites',customize:'plugins',gpts:'cube',maps:'map',images:'images',projects:'folder',activity:'clock',automations:'calendar','pull-requests':'branch',plugins:'plugins',skills:'plugins',agents:'agent','new-chat':'compose',search:'search',more:'more'};
 const labels={'项目侧边栏选项':'filter','添加新项目':'project-add','新建项目':'project-add','add project':'project-add','add new project':'project-add','project sidebar options':'filter','探索':'explore',explore:'explore',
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
  // The right half starts at 38vw. Drop that texture only if the pane clips
  // it completely. A negative delay restores the current phase when it returns.
  const side=host.hasAttribute('data-sidebar-navigation-root');
  const clipped=side&&r.right<=innerWidth*.38;
  if(layer.hasAttribute('data-jn-clip-right')!==clipped){
    if(!clipped)layer.style.setProperty('--jn-return-phase',(lightOrigin-(pausedAt??nowLight()))+'ms');
    layer.toggleAttribute('data-jn-clip-right',clipped);
  }
 }
 function alignLights(){for(const host of lights.keys())align(host)}
 window.addEventListener('resize',alignLights,{passive:true});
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
 globalThis.__jumpNightLight=()=>{window.removeEventListener('resize',alignLights);sizes.disconnect();for(const [host,layer] of lights){host.removeAttribute("data-jn-lit");layer.remove()}lights.clear()};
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
 let nextArt=deck(albums,settings.albums,saved?.name);
 let nextSticker=deck(stickers,settings.stickers);
 // Local calendar, checked whenever a new conversation mounts.
 function birthday(){
   const d=new Date();
   return currentBand.birthdays?.[(d.getMonth()+1)*100+d.getDate()];
 }
 const labelsArt={'n25-quartet.png':'六周年 · 大島つくも','n25-anniversary.webp':'六周年 · 秋赤音','01-four.webp':'四周年 · 上倉エク','02-five.webp':'五周年 · 八三','03-six.webp':'六周年 · Tiv'};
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
   paper.querySelector('b').textContent=currentBand.ticket?.number||anniversary||String(albums.indexOf(item)+1).padStart(2,'0');
   const birthdayToday=birthday();
   const stub=paper.querySelector('.jn-stub');
   tintTicket(item,url,stub,birthdayToday);
   paper.querySelector('small').textContent=birthdayToday?birthdayToday[0]+' ♡':currentBand.ticket?.label||(anniversary?'ANNIV.':'NO.');
   card.title=(birthdayToday?birthdayToday[0]+' 生日 · ':'')+(labelsArt[item.name]||item.name)+(albums.length>1?'　·　点击切换下一张':'');
   card.setAttribute('aria-label',card.title);
 }
 globalThis.__jnWantedArt=null;
 if(albums.length>1)card.onclick=()=>showArt(nextArt());
 else {card.disabled=true;card.style.cursor='default'}
 const welcomeAttr='data-jn-welcome';
 let albumHost,welcomePage,greetUntil=0;
 function markAlbumHost(next){
   if(next===albumHost)return;
   albumHost?.removeAttribute('data-jn-album-host');
   albumHost=next;next?.setAttribute('data-jn-album-host','');
 }
 document.querySelectorAll('[data-jn-album-host]').forEach(e=>e.removeAttribute('data-jn-album-host'));
 document.querySelectorAll('['+welcomeAttr+']').forEach(e=>e.removeAttribute(welcomeAttr));
 function syncAlbum(){
   const host=document.querySelector(homeSelector);
   // Only a confirmed welcome screen may use the space beside the ticket.
   // A conversation can temporarily lose its footer while Codex swaps tabs.
   const panel=host?.closest('main[data-app-shell-main-surface]');
   if(panel!==welcomePage){
     welcomePage?.removeAttribute(welcomeAttr);
     welcomePage=panel;panel?.setAttribute(welcomeAttr,'');
   }
   if(!albums.length||!host){bindTilt(null);globalThis.__jnWantedArt=null;markAlbumHost(null);if(card.parentNode)card.remove();return}
   if(!card.isConnected)showArt(chosen);
   // The project picker lives inside the native greeting. Leave it mounted.
   // During the project transition both titles may exist briefly.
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
     // Dot overlays its footer on the transcript. Share the measured inset
     // with both the scroll fade and the existing end spacer.
     const footer=m.closest('.messaging-root.messaging-embedded .conversation-footer');
     if(footer)footer.closest('.thread-pane')?.style.setProperty('--jn-dot-foot',footer.offsetHeight+'px');
     const style=getComputedStyle(m),lift=parseFloat(style.getPropertyValue('--lift'));
     const x=w-parseFloat(style.getPropertyValue('--jn-shoulder')),r=22;
     // A single closed outline. The upper right corner rises into the wordmark.
     const d='M22 '+lift+' H'+x+' C'+(x+29)+' '+lift+' '+(x+19)+' 0 '+(x+50)+' 0 H'+(w-r)+' Q'+w+' 0 '+w+' 22 V'+(h-r)+' Q'+w+' '+h+' '+(w-r)+' '+h+' H22 Q0 '+h+' 0 '+(h-r)+' V'+(lift+r)+' Q0 '+lift+' 22 '+lift+' Z';
     const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><g fill="none" stroke="white"><path d="'+d+'" stroke-width="7" opacity=".14"/><path d="'+d+'" stroke-width="2.5"/></g></svg>';
     m.style.clipPath='path("'+d+'")';
     m.style.setProperty('--rim','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
   }
 });
 // Keep the background in the actual gutters. The summary inspector can shift
 // the transcript without changing the width of the main surface or the editor.
 globalThis.__jnGutterCleanup?.();
 const gutters=new Map();
 function fitGutters(){
   for(const [page,{marks,layer}] of gutters){
     const p=page.getBoundingClientRect();
     if(!p.width||!p.height)continue;
     // Prefer the most recently mounted visible editor. ResizeObserver
     // also fires when Codex swaps cached branches without a DOM change.
     let m,end=p.right;
     for(let i=marks.length-1;i>=0;i--){
       const mark=marks[i],box=mark.getBoundingClientRect();
       if(!box.width||!box.height||box.right<=p.left||box.left>=p.right||
          box.bottom<=p.top||box.top>=p.bottom||getComputedStyle(mark).visibility!=='visible')continue;
       // The summary dock is inside main but outside the reading pane.
       // End the artwork at the divider, not underneath the frosted glass.
       const pane=mark.closest('[data-app-shell-main-pane]')?.getBoundingClientRect();
       if(pane?.width&&pane.right>=box.right)end=Math.min(end,pane.right);
       m=box;break;
     }
     if(!m)continue;
     const margin=Math.max(20,(736-m.width)/2+20);
     const left=Math.max(0,Math.floor(m.left-p.left-margin));
     const right=Math.max(0,Math.floor(end-m.right-margin));
     for(const [prop,value] of [['right',p.right-end],['--jn-gutter-l',left],['--jn-gutter-r',right]]){
       if(layer.style.getPropertyValue(prop)!==value+'px')layer.style.setProperty(prop,value+'px');
     }
   }
 }
 let gutterFrame=0;
 function scheduleGutters(){
   if(!gutterFrame)gutterFrame=requestAnimationFrame(()=>{gutterFrame=0;fitGutters()});
 }
 const gutterResize=new ResizeObserver(fitGutters);
 function syncGutters(){
   // Codex can retain a hidden copy of the previous footer after sending.
   // Keep one stage per main, with the size and offset sources of both branches.
   const groups=new Map();
   for(const mark of tracked){
     if(!mark.isConnected||mark.closest('[data-image-preview-composer]'))continue;
     const page=mark.closest('main[data-app-shell-main-surface]');
     if(!page)continue;
     if(!groups.has(page))groups.set(page,{marks:[],watch:new Set([page]),offsets:new Map()});
     const {marks,watch,offsets}=groups.get(page);
     marks.push(mark);watch.add(mark);
     for(const selector of ['[data-app-shell-main-pane]','[data-app-action-timeline-scroll]','[data-vscode-context]']){
       const host=mark.closest(selector);
       if(host)watch.add(host);
     }
     const layout=mark.closest('[class*="thread-scroll-layout"]');
     if(layout)offsets.set(layout,layout.style.getPropertyValue('--thread-content-x'));
   }
   for(const [page,g] of gutters){
     const group=groups.get(page);
     if(group&&g.layer.isConnected){
       // A footer can also be moved intact to another scroll layout.
       if(g.watch.size===group.watch.size&&g.offsets.size===group.offsets.size&&
          [...g.watch].every(el=>group.watch.has(el))&&[...g.offsets.keys()].every(el=>group.offsets.has(el))){
         groups.delete(page);continue;
       }
       group.layer=g.layer;
     }else g.layer.remove();
     g.shift?.disconnect();
     for(const e of g.watch)gutterResize.unobserve(e);
     gutters.delete(page);
   }
   for(const [page,g] of groups){
     if(!g.layer){
       const layer=g.layer=document.createElement('div');
       layer.dataset.jnStage='';layer.inert=true;layer.setAttribute('aria-hidden','true');
       const ambience=document.createElement('div');
       ambience.dataset.jnAmbience='';layer.append(ambience);
       page.append(layer);
     }
     if(g.offsets.size){
       g.shift=new MutationObserver(records=>{
         for(const {target} of records){
           const x=target.style.getPropertyValue('--thread-content-x');
           if(x!==g.offsets.get(target)){g.offsets.set(target,x);scheduleGutters()}
         }
       });
       for(const layout of g.offsets.keys())g.shift.observe(layout,{attributes:true,attributeFilter:['style']});
     }
     gutters.set(page,g);
     for(const e of g.watch)gutterResize.observe(e);
   }
 }
 function afterShift(e){
   if(['transform','translate','padding-right','margin-right'].includes(e.propertyName)&&e.target.matches('[data-vscode-context],[class*="shiftWithTranscript-"],[data-app-shell-main-pane]'))fitGutters();
 }
 document.addEventListener('transitionend',afterShift,true);
 globalThis.__jnGutterCleanup=()=>{
   gutterResize.disconnect();document.removeEventListener('transitionend',afterShift,true);
   cancelAnimationFrame(gutterFrame);
   for(const g of gutters.values()){g.shift?.disconnect();g.layer.remove()}gutters.clear();
 };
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
   syncGutters();
 }
 syncMarks();
 // Color only the native remaining arc. Fit the spectrum even to a short balance.
 const ns='http://www.w3.org/2000/svg';
 let sequence=0;
 document.querySelectorAll('defs[data-jn-meter]').forEach(e=>e.remove());
 const inkGeometry=new WeakMap();
 function meterInk(){
   for(const path of document.querySelectorAll(':is([data-app-navigation-rail],[data-sidebar-navigation-root]) g[class*="segment-"][class*="plan-"] path[stroke-dashoffset]')){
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
     // Reading SVG geometry can force layout while a conversation is mounting.
     const key=['d','pathLength','stroke-dashoffset'].map(k=>path.getAttribute(k)).join('|');
     const last=inkGeometry.get(path);
     if(last?.grad===grad&&last.key===key)continue;
     inkGeometry.set(path,{grad,key});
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
   // CN 6.4.0 stayed green at 280 LIFE and turned red at 120. Approximate the boundary at 20%.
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
 const usageTrigger=':is([data-app-navigation-rail],[data-sidebar-navigation-root]) button:is([aria-label="用量"],[aria-label="Usage" i],[aria-label="使用量"])';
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
 const projectRoot='[data-sidebar-project-container-id]',folderIcon='[data-sidebar-project-drop-zone="project-icon"]';
 const dirtyFolders=new Set();
 function updateFolder(item,next){
   if(!item?.isConnected)return;
   const icon=item.querySelector('svg,img,[class*="IconAsset"],[style*="mask-image"]');
   if(!icon||item.querySelector('img,[data-emoji],[style*="color:"]')||
      icon.closest('[data-sidebar-thread-actions-disabled]')||
      /chevron|caret|spinner|loading/i.test([icon.getAttribute('class'),icon.getAttribute('data-icon-name'),icon.getAttribute('data-lucide')].join(' '))){
     if(icon?.dataset.jnIcon?.startsWith('folder'))icon.removeAttribute('data-jn-icon');
     return;
   }
   const kind=item.closest('[data-app-action-sidebar-project-collapsed="false"],[data-sidebar-project-expandable][aria-expanded="true"]')?'folder-open':'folder';
   if(next)next.set(icon,kind);
   else if(icon.dataset.jnIcon!==kind)icon.dataset.jnIcon=kind;
 }
 function noteNav(t){
   if(nav||!t.closest(scope)||t.closest('[data-app-action-sidebar-thread-row],[data-sidebar-chatgpt-conversation-key]'))return;
   const project=t.closest('[data-app-action-sidebar-project-row]')||t.closest(projectRoot);
   if(!project){nav=true;return}
   // Thread rows do not own skin icons. Only the project header can change one.
   if(t===project||project.matches('[data-app-action-sidebar-project-row]')||t.closest(folderIcon))
     dirtyFolders.add(project);
 }
 function paint(){
  const next=new Map();

  for(const pane of document.querySelectorAll(scope)){
   if(pane.parentElement?.closest(scope))continue;
   for(const item of pane.querySelectorAll('[data-sidebar-destination],button,a,[role="button"],[data-sidebar-project-drop-zone]')){
    if(item.closest('main,header[data-app-shell-page-header],[data-sidebar-chatgpt-conversation-key]'))continue;
    if(item.matches(folderIcon)){updateFolder(item,next);continue}
    if(item.closest(projectRoot))continue;
    const id=(item.getAttribute('data-sidebar-destination')||'').replace(/^builtin:/,'');
    const label=(item.getAttribute('aria-label')||item.title||'').trim().toLowerCase().split(/\s*[（(]/)[0];
    let kind=Object.hasOwn(ids,id)?ids[id]:Object.hasOwn(labels,label)?labels[label]:null;
    if(item.hasAttribute('data-app-action-sidebar-project-create'))kind='project-add';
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
       if(item.getAttribute('aria-haspopup')==='menu'&&['更多','more'].includes(t)){kind='more-grid';break}
     }
    }
    if(!kind)continue;
    if(kind==='more-grid'){
      for(const source of item.querySelectorAll('svg'))next.set(source,kind);
      continue;
    }
    if(id==='codex'||label==='codex')continue;
    const icon=item.querySelector('svg,img,[class*="IconAsset"],[style*="mask-image"]');
    if(icon&&/chevron|caret|spinner|loading/i.test([icon.getAttribute('class'),icon.getAttribute('data-icon-name'),icon.getAttribute('data-lucide')].join(' ')))continue;
    if(!icon||icon.closest('[data-sidebar-thread-actions-disabled]'))continue;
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
   document.documentElement.toggleAttribute('data-jn-meter-open',!!document.querySelector(':is([data-app-navigation-rail],[data-sidebar-navigation-root]) button:is([aria-label="用量"],[aria-label="Usage" i])[aria-expanded=true]'));
   document.documentElement.toggleAttribute('data-jn-permissions-open',!!document.querySelector('[data-composer-navigation-target="permissions"]:is([aria-expanded=true],[data-state=open])'));
 }
 syncPages();syncMenus();
 mountLight();meterInk();syncUsage();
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
   marks ||= n.matches(markBits);
   if(n.closest('[data-image-preview-composer],[data-image-preview-toolbar]'))return;
   pages ||= n.matches(pageBits);
   menu ||= n.matches(menus);
   split ||= n.matches(splitSelector);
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
   if(nav){mountLight();paint();syncUsage()}
   else for(const project of dirtyFolders)updateFolder(project.matches(folderIcon)?project:project.querySelector(folderIcon));
   dirtyFolders.clear();
   if(nav||meter)meterInk();
   if(split)watchSplits();
   nav=pages=menu=split=marks=album=meter=false;
 }
 // Keep relational matches local. Putting these tests in the global sheet
 // makes Chromium invalidate unrelated navigation rows during panel changes.
 // Update only potential hosts on the changed branch, including removed children.
 const relations=[
   ["question","[data-codex-composer-root]",":is([data-codex-composer-request-navigation],[data-codex-composer-request],[data-request-input-submit])"],
   ["menu","[data-native-menu-surface]","[role=menu]"],
   ["model","[data-jn-context],[data-native-menu-surface],[data-radix-menu-content],[data-radix-context-menu-content]","[data-model-picker-view]"],
   ["escape","form.rounded-3xl","[data-codex-escape-boundary]"],
   ["editable","form","[contenteditable=true],textarea"],
   ["submit","form,.codex-dialog","button[type=submit]"],
   ["other","form","[data-composer-rail],[data-request-input-submit]"],
   ["submit-row","form div","> button[type=submit]"],
   ["symbol","button[type=submit],.codex-dialog .select-none.p-6 > button","svg"],
   ["viewer",".codex-dialog,[data-app-shell-tab-panel-controller]","[data-image-preview-toolbar],[data-image-preview-composer]"],
   ["handle","[data-image-preview-toolbar] *",">[data-viewer-toolbar-drag-handle]"],
   ["scrub","[data-thread-user-message-navigation-rail-list]","[data-scrub-target]"],
   ["invalid","[data-jn-field-ring]","[aria-invalid=true],:user-invalid"],
   ["folders",".codex-dialog","form .divide-y.overflow-y-auto"],
   ["project-name",".codex-dialog","input:is([placeholder=\"项目名称\"],[placeholder=\"Project name\" i],button[data-slot] ~ input[data-jn-field])"],
   ["heading",".codex-dialog",".heading-dialog"],
   ["field",".codex-dialog .border","> input"],
   ["empty-folder",".codex-dialog .divide-y.overflow-y-auto","> .select-none.p-6"],
   ["progress", ":is([data-app-navigation-rail],[data-sidebar-navigation-root]) svg", "[data-jn-progress]"],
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
 const byHost=new Map();
 for(const [key,sel,rel] of relations){
   if(!byHost.has(sel))byHost.set(sel,[]);
   byHost.get(sel).push([key,':has('+rel+')']);
 }
 const candidates=[...byHost.keys(),'[data-jn-has]'].join(',');
 // Copy buttons and rounded media dominate long transcripts. One negative
 // match against the remaining hosts avoids dozens of JS ↔ DOM calls per row.
 const copyHost='[data-markdown-copy=exclude]',imageHost='[class*="rounded-"]';
 const otherHosts=new Map(byHost);
 otherHosts.delete(copyHost);otherHosts.delete(imageHost);
 const otherSelector=[...otherHosts.keys()].join(',');
 const pendingHosts=new Set(),visitedAncestors=new Set();
 const railSel='[data-thread-user-message-navigation-rail-list]';
 const tickSel='button[data-thread-user-message-navigation-item-id]';
 const picks=new WeakMap(),bottomState=new WeakMap(),alignTimers=new Map();
 // A cached chat can become visible already at the bottom without a scroll event.
 const observedRails=new Set();
 const railVisibility=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries)if(isIntersecting)syncStar(target);
 });
 function revealLast(list){
   clearTimeout(alignTimers.get(list));
   alignTimers.set(list,setTimeout(()=>{
     alignTimers.delete(list);
     if(!list.isConnected||list.matches(':hover,:focus-within,[data-scrubbing]'))return;
     const view=list.closest(layoutSel)?.querySelector('.thread-scroll-container');
     const rows=list.querySelectorAll(tickSel);
     if(atEnd(view)&&rows[rows.length-1]?.hasAttribute('data-jn-current-turn'))
       list.scrollTop=list.scrollHeight;
   },400));
 }
 const layoutSel='[class~="group/thread-scroll-layout"]';
 const tickId=b=>b?.dataset.threadUserMessageNavigationItemId;
 const atEnd=v=>!!v?.clientHeight&&v.scrollHeight-v.clientHeight-v.scrollTop<=3;
 function syncStar(list){
   const pick=picks.get(list),view=list.closest(layoutSel)?.querySelector('.thread-scroll-container');
   const bottom=atEnd(view);
   if(view)bottomState.set(view,bottom);
   let current=list.querySelector('button[aria-current=true]');
   if(bottom){
     const all=list.querySelectorAll(tickSel);
     const last=all[all.length-1];
     // The bottom of an older loaded page need not contain the latest message.
     if(last&&(last.getAttribute('aria-current')==='true'||view.querySelector('[data-content-search-unit-key="'+CSS.escape(tickId(last))+'"]')))current=last;
   }
   if(pick&&list.contains(pick.button)&&tickId(pick.button)===pick.id&&
      (pick.pending||(!bottom&&pick.button.getAttribute('aria-current')==='true')))current=pick.button;
   else if(!pick?.pending)picks.delete(list);
   for(const old of list.querySelectorAll('[data-jn-current-turn]'))if(old!==current)old.removeAttribute('data-jn-current-turn');
   current?.toggleAttribute('data-jn-current-turn',true);
   if(bottom&&current)revealLast(list);
 }
 function matchHost(e){
   if(e.matches(railSel)){
     if(!observedRails.has(e)){observedRails.add(e);railVisibility.observe(e)}
     syncStar(e);
   }
   const flags=[];
   function test(conditions){
     for(const [key,condition] of conditions)if(e.matches(condition))flags.push(key);
   }
   if(e.matches(copyHost))test(byHost.get(copyHost));
   if(e.matches(imageHost))test(byHost.get(imageHost));
   if(e.matches(otherSelector))for(const [sel,conditions] of otherHosts)if(e.matches(sel))test(conditions);
   const value=flags.join(' ');
   if(value!==(e.dataset.jnHas||'')){
     if(value)e.dataset.jnHas=value;else e.removeAttribute('data-jn-has');
   }
 }
 for(const e of document.querySelectorAll(candidates))matchHost(e);
 globalThis.__jnRelations?.disconnect();
 const observer=new MutationObserver(handleMutations);
 globalThis.__jumpNightNav=observer;
 globalThis.__jumpNightClicks?.abort();
 const clicks=globalThis.__jumpNightClicks=new AbortController();
 // Local visual feedback only. Never dispatch composer actions or inspect message text.
 const signal=clicks.signal,html=document.documentElement;
 signal.addEventListener('abort',()=>{for(const finish of pending.values())finish(null)},{once:true});
 // Codex owns navigation and virtual history loading. Track the exact released
 // marker, including pointer capture during scrubbing. Never navigate by index.
 let landing=null,released=null,replaying=false;
 function cancelLanding(){
   if(!landing)return;
   const {list,timer,flash}=landing;
   clearTimeout(timer);flash?.cancel();picks.delete(list);landing=null;syncStar(list);
 }
 function followTick(button){
   const list=button.closest(railSel),layout=list?.closest(layoutSel);
   const view=layout?.querySelector('.thread-scroll-container');
   if(!view)return;
   cancelLanding();
   const id=tickId(button),split=id.indexOf(':'),prefix=id.slice(0,split+1);
   // Unloaded turns use turnKey:0:user. Loading can replace both the ID
   // and the entire group. Only resolve aliases inside the original turn.
   const provisional=split>0&&/^\d+:user$/.test(id.slice(split+1));
   const siblings=l=>Array.from(l.querySelectorAll(tickSel)).filter(b=>tickId(b).startsWith(prefix));
   const ordinal=provisional?siblings(list).indexOf(button):-1;
   const pick=landing={list,button,id,pending:true};
   picks.set(list,pick);syncStar(list);
   const started=performance.now(),retried=new Set();
   let last,stable=0,corrected=0,missingSince=started,settled=0;
   function highlight(target){
     const bubble=target.querySelector('[data-user-message-bubble],[data-composer-attachment-pill]')||target;
     if(pick.flash?.effect?.target===bubble)return;
     pick.flash?.cancel();
     for(const a of bubble.getAnimations())if(a.id==='jn-landing')a.cancel();
     // Virtual rows clip at the bubble edge. Keep the whole stroke inside it.
     pick.flash=bubble.animate([{outline:'2px solid #99eedd',outlineOffset:'-2px'},
       {outline:'2px solid transparent',outlineOffset:'-2px'}],
       {id:'jn-landing',duration:matchMedia('(prefers-reduced-motion:reduce)').matches?450:1100,easing:'ease-in'});
   }
   // Repeated clicks on an already aligned message should respond immediately.
   const shown=view.querySelectorAll('[data-content-search-unit-key="'+CSS.escape(id)+'"]');
   if(shown.length===1){
     const y=shown[0].getBoundingClientRect().top-view.getBoundingClientRect().top;
     if(y>=0&&y<view.clientHeight&&(y<48||atEnd(view)))highlight(shown[0]);
   }
   function check(){
     if(landing!==pick)return;
     const now=performance.now(),rail=layout.querySelector(railSel),pane=layout.querySelector('.thread-scroll-container');
     if(!layout.isConnected||!pane?.clientHeight||now-started>14000)return cancelLanding();
     if(rail){
       let row=rail.contains(pick.button)&&tickId(pick.button)===pick.id?pick.button:
         rail.querySelector('[data-thread-user-message-navigation-item-id="'+CSS.escape(pick.id)+'"]');
       if(!row&&provisional&&pick.id===id&&ordinal>=0)row=siblings(rail)[ordinal];
       if(row&&(row!==pick.button||rail!==pick.list||tickId(row)!==pick.id)){
         picks.delete(pick.list);pick.list=rail;pick.button=row;pick.id=tickId(row);
         picks.set(rail,pick);syncStar(rail);missingSince=now;stable=settled=0;
       }
       const matches=pane.querySelectorAll('[data-content-search-unit-key="'+CSS.escape(pick.id)+'"]');
       const target=matches.length===1?matches[0]:null;
       if(target&&target.getClientRects().length){
         missingSince=now;
         const y=target.getBoundingClientRect().top-pane.getBoundingClientRect().top;
         const inset=(parseFloat(getComputedStyle(target).scrollMarginTop)||16)+(parseFloat(getComputedStyle(pane).scrollPaddingTop)||0);
         const pos=Math.round(pane.scrollTop)+':'+Math.round(y);
         if(last!==pos){stable=settled=0;last=pos}else stable++;
         if(stable>=2){
           const top=Math.max(0,Math.min(pane.scrollHeight-pane.clientHeight,pane.scrollTop+y-inset));
           if(Math.abs(top-pane.scrollTop)>4&&corrected<4){
             pane.scrollTo({top,behavior:'instant'});corrected++;stable=settled=0;
           }else{
             highlight(target);
             if(++settled>=10){pick.pending=false;syncStar(rail);landing=null;return}
           }
         }
       }else{
         stable=settled=0;last=null;
         // Let Codex finish loading first. Replay only the matching native
         // navigation button, once per identity, if its anchor is still absent.
         if(row&&!matches.length&&!retried.has(pick.id)&&retried.size<2&&
            now-missingSince>(pick.id===id?2200:550)){
           retried.add(pick.id);replaying=true;
           try{row.click()}finally{replaying=false}
         }
       }
     }
     if(landing===pick)pick.timer=setTimeout(check,now-started<3000?100:220);
   }
   pick.timer=setTimeout(check,100);
 }
 const captureRail={capture:true,passive:true,signal};
 document.addEventListener('scroll',e=>{
   const pane=e.target;
   if(!pane.matches?.('.thread-scroll-container')||bottomState.get(pane)===atEnd(pane))return;
   const rail=pane.closest(layoutSel)?.querySelector(railSel);
   if(rail)syncStar(rail);
 },captureRail);
 document.addEventListener('pointerdown',()=>{released=null;cancelLanding()},captureRail);
 document.addEventListener('pointerup',e=>{
   if(e.button!==0)return;
   const list=e.target.closest?.(railSel),tick=list?.querySelector('button[data-scrub-target]');
   if(!tick)return;
   released=list;followTick(tick);
 },captureRail);
 document.addEventListener('click',e=>{
   if(replaying)return;
   const tick=e.target.closest?.(tickSel);
   if(tick&&(!e.detail||released!==tick.closest(railSel)))followTick(tick);
   released=null;
 },captureRail);
 document.addEventListener('wheel',cancelLanding,captureRail);
 document.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Escape'].includes(e.key))cancelLanding()},captureRail);
 signal.addEventListener('abort',()=>{
   cancelLanding();railVisibility.disconnect();observedRails.clear();
   for(const timer of alignTimers.values())clearTimeout(timer);
   alignTimers.clear();
 },{once:true});

 // Draw one focus ring around the field, including its search icon. Resolve
 // the shell only on focus, since toolbar and settings fields nest differently.
 let field=null,ring=null,renameRow=null;
 function clearField(){
   renameRow?.removeAttribute('data-jn-renaming');
   renameRow=null;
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
   // The inline sidebar title has no horizontal inset. Its rounded ancestor
   // is the selectable row, not a field shell. Keep suggestions inside the input.
   const row=el.closest('[data-app-action-sidebar-thread-row],[data-app-action-sidebar-project-row],[data-sidebar-chatgpt-conversation-key]');
   if(el.matches('input:not([type]),input[type=text]')&&
      (row||(el.matches('.no-drag.w-full.bg-transparent[dir=auto][aria-label]')&&el.closest('[data-sidebar-navigation-root]')))){
     renameRow=el.closest('.sidebar-item,[data-interactive-row-button]')||row;
     renameRow?.setAttribute('data-jn-renaming','');
     field=ring=el;
     el.setAttribute('data-jn-field-ring','rename');
     el.setAttribute('data-jn-field','single');
     return;
   }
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
   if(presented.has(el)||el.matches('[data-jn-context],[data-jn-audio],[data-state=closed],[hidden],[aria-hidden=true],[aria-modal=true]')||
      el.parentElement?.closest(popupSelector))return;
   // Keep existing client entrances, including Radix presence/exit bookkeeping.
   // Codex puts fixed hover cards inside a zero-size top-layer anchor.
   // Scaling that host makes it a containing block and breaks CSS anchoring.
   const rect=el.getClientRects()[0];
   if(!rect?.width||!rect.height)return;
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
     const mapped=(c==='fx'?overrides.audio?.[name]:null)??catalog.audio?.[name];
     if(Object.hasOwn(audio,mapped))name=mapped;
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
       if(!buffers.has(name)){
         const raw=audio[name]===true?await request('audio',name):audio[name];
         if(!raw||signal.aborted||id!==ticket[c])return;
         if(buffers.size>=10)buffers.delete(buffers.keys().next().value);
         const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),x=>x.charCodeAt(0));
         buffers.set(name,ctx.decodeAudioData(bytes.buffer));
       }else{
         const recent=buffers.get(name);buffers.delete(name);buffers.set(name,recent);
       }
       const data=await buffers.get(name);
       if(signal.aborted||id!==ticket[c]||document.hidden||performance.now()-now>1200)return;
       active[c]?.stop();
       const src=ctx.createBufferSource(),gain=ctx.createGain();
       gain.gain.value=prefs[c]/100*(c==='fx'?1.4:1);
       src.buffer=data;src.connect(gain).connect(ctx.destination);active[c]=src;
       src.onended=()=>{src.disconnect();gain.disconnect();if(active[c]===src)delete active[c];if(!signal.aborted)rest()};
       src.start();rest();
     }catch{buffers.delete(name)}
     finally{
       // Loading, decoding or navigation may cancel a voice before onended
       // is installed. A resumed context still needs its normal idle timeout.
       if(!signal.aborted&&ctx?.state==='running'&&!active.voice&&!active.fx)rest();
     }
   }
   const voice=(name,manual=false)=>play(name,'voice',manual);
   const releases='https://github.com/3031637853/codex-jump-night/releases';
   const stable=/^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
   let latest=null,busy=false,failed=false,timeout,dialog;
   function compareRelease(tag){
     const remote=stable.exec(tag).slice(1).map(Number);
     const here=version.split('-')[0].split('.').map(Number);
     for(let i=0;i<3;i++)if(remote[i]!==here[i])return Math.sign(remote[i]-here[i]);
     return version.includes('-')?1:0;
   }
   function refreshVersion(){
     const cmp=latest?compareRelease(latest.tag):0;
     const update=cmp>0&&!failed,tag=latest?'v'+latest.tag.replace(/^v/,''):'';
     if(lazy&&dialog?.querySelector('.jn-status')&&update&&get(seenKey)!==latest.tag)put(seenKey,latest.tag);
     html.toggleAttribute('data-jn-update',lazy&&profile.updates!==false&&cmp>0&&latest.tag!==get(seenKey));
     if(!dialog)return;
     const find=s=>dialog.querySelector(s);
     const summary=find('.jn-summary');
     if(summary){
       summary.hidden=!!find('.jn-status');
       summary.textContent='Jump Night   v'+version+'     ·     版本更新  ›';
     }
     if(!find('.jn-status'))return;
     find('.jn-status').textContent=busy?'正在检查更新…':failed?'暂时连不上 GitHub':!latest?'尚未检查':update?'有新版本':cmp<0?'暂无更新':'已是最新正式版';
     find('.jn-release').textContent=latest?(failed?'上次查到的正式版 ':'最新正式版 ')+tag:'';
     find('.jn-date').textContent=latest?'上次检查 '+new Date(latest.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
     const action=find('.jn-check');
     action.disabled=busy;action.textContent=busy?'检查中…':failed?'重新检查':'检查更新';
     const link=find('a');link.textContent=update?'下载新版 ↗':'查看发布记录 ↗';
     link.href=update?releases+'/latest':releases;
     dialog.dataset.update=update?'yes':'no';
   }
   function receive(tag){
     if(signal.aborted||!busy)return;
     clearTimeout(timeout);busy=false;failed=!stable.test(tag);
     if(!failed){latest={tag,time:Date.now()};if(lazy)put(releaseKey,JSON.stringify(latest))}
     refreshVersion();
   }
   globalThis.__jnReleaseResult=receive;
   function checkVersion(){
     if(busy)return;
     busy=true;refreshVersion();timeout=setTimeout(()=>receive(null),10500);
     if(location.protocol==='app:'){
       globalThis.__jnCheckRelease=true;globalThis.__jnWakeArt?.('/release');
     }else{
       fetch('https://api.github.com/repos/3031637853/codex-jump-night/releases/latest',
         {credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)})
         .then(r=>r.ok?r.json():null).then(x=>receive(x?.tag_name)).catch(()=>receive(null));
     }
   }
   signal.addEventListener('abort',()=>{
     clearTimeout(timeout);dialog?.close();
     if(globalThis.__jnReleaseResult===receive)delete globalThis.__jnReleaseResult;
   },{once:true});
   // The selected ID also scopes each band's stylesheet on the document root.
   // Keep only the last two finished bitmaps, never a dialog or its handlers.
   const ticketPrints=new Map();
   const bandKey='jump-night.band.v1';
   let band=bands.indexOf(currentBand);
   let selection=0;
   // Only the active sheet participates in style matching. Keep one previous
   // parsed sheet and coalesce overlapping requests during a tear or tab sync.
   let previous=null;
   const loading=new Map();
   const packs=new WeakMap();
   function compileTheme(id,bundle){
     const source=typeof bundle==='string'?bundle:bundle?.source;
     if(!source||signal.aborted)return null;
     const next=new CSSStyleSheet();
     next.replaceSync(source);
     const root=Array.from(next.cssRules).find(r=>r.selectorText==='html[data-jn-band="'+id+'"]'&&r.style.getPropertyValue('--jn-sky'));
     if(root&&bundle?.media)packs.set(next,bundle.media);
     return root?next:null;
   }
   function prepareTheme(index){
     const id=bands[index].id;
     if(index===band&&themeSheet.cssRules.length)return themeSheet;
     if(previous?.id===id)return previous.sheet;
     if(sheets[id]){
       const sheet=compileTheme(id,sheets[id]);
       if(lazy&&sheet)delete sheets[id];
       return sheet;
     }
     if(!lazy)return null;
     if(!loading.has(id))loading.set(id,request('theme',id)
       .then(source=>compileTheme(id,source)).finally(()=>loading.delete(id)));
     return loading.get(id);
   }
   async function selectBand(index,save,prepared=prepareTheme(index),seq=++selection,valid=()=>true){
     const item=bands[index],next=prepared instanceof Promise?await prepared:prepared;
     if(signal.aborted||seq!==selection||!valid()||!next)return false;
     if(next!==themeSheet){
       if(themeSheet.cssRules.length){
         previous={id:currentBand.id,sheet:themeSheet};
         if(lazy)packs.set(themeSheet,{albums:allAlbums.slice(),stickers:allStickers.slice(),audio:{...audio}});
       }
       document.adoptedStyleSheets=document.adoptedStyleSheets.map(s=>s===themeSheet?next:s);
       globalThis.__jnThemeSheet=themeSheet=next;
       html.dataset.jnBand=item.id;
       html.style.setProperty('--jn-band-accent',item.accent);
       band=index;
       if(currentBand!==item){
         stop('voice');clearStamp();greetUntil=0;
         lastVoice=-Infinity;
         const pack=packs.get(next);
         if(pack){
           packs.delete(next);
           allAlbums.splice(0,allAlbums.length,...pack.albums);
           allStickers.splice(0,allStickers.length,...pack.stickers);
           for(const key of Object.keys(audio))delete audio[key];
           for(const [key,value] of Object.entries(pack.audio))Object.defineProperty(audio,key,{value,enumerable:true,configurable:true,writable:true});
           scanId++;
         }
         currentBand=item;refreshMedia();
       }
     }
     if(save&&(profile.band!==item.id||get(bandKey)!==item.id)){profile.band=item.id;put(bandKey,item.id);persist()}
     return true;
   }
   selectBand(band,false);
   window.addEventListener('storage',e=>{
     if(e.key==='jump-night.media.changed'){scan();return}
     if(e.key!==profileKey||!e.newValue)return;
     try{
       const v=JSON.parse(e.newValue);if(v.schema!==1)return;
       const index=Math.max(0,bands.findIndex(b=>b.id===v.band));
       const seq=++selection,changed=index!==band;
       selectBand(index,false,prepareTheme(index),seq).then(ok=>{
         if(!ok||seq!==selection)return;
         profile=v;
         refreshVersion();
         if(!changed)return;
         dialog?.querySelector('.jn-pass')?.dispatchEvent(new Event('jn-band'));
         dialog?.querySelector('.jn-library')?.dispatchEvent(new Event('jn-sync'));
       });
     }catch{}
   },{signal});
   const releaseKey='jump-night.release.v1',seenKey=releaseKey+'.seen';
   function cached(){
     try{const x=JSON.parse(get(releaseKey));if(stable.test(x?.tag))latest=x}catch{}
   }
   function daily(){
     if(!lazy||location.protocol!=='app:'||document.hidden||profile.updates===false)return;
     cached();refreshVersion();
     if(Date.now()-Number(get(releaseKey+'.attempt'))<86400000)return;
     put(releaseKey+'.attempt',String(Date.now()));checkVersion();
   }
   if(lazy){
     cached();refreshVersion();
     document.addEventListener('visibilitychange',daily,{signal});
     window.addEventListener('focus',daily,{signal});
     window.addEventListener('storage',e=>{if(e.key?.startsWith(releaseKey)){cached();refreshVersion()}},{signal});
     const id=setTimeout(daily,3500);
     signal.addEventListener('abort',()=>clearTimeout(id),{once:true});
   }
   function design(anchor,add,icon){
     if(dialog?.open)return;
     const d=dialog=document.createElement('dialog');d.dataset.jnDesign='';d.setAttribute('aria-label','设置');
     const head=add(d,'header');add(head,'strong','设置');
     const close=add(head,'button');close.type='button';close.setAttribute('aria-label','关闭');
     icon(close,'M6 6l12 12M18 6 6 18');close.onclick=()=>d.close();
     const nav=add(d,'div');nav.className='jn-sections';nav.setAttribute('role','group');nav.setAttribute('aria-label','设置分类');
     const content=add(d,'div');content.className='jn-content';
     const tabs=[];
     let dispose=()=>{};
     function section(label,build){
       const b=add(nav,'button',label);b.type='button';tabs.push(b);
       b.onclick=()=>{
         if(b.getAttribute('aria-pressed')==='true')return;
         dispose();content.replaceChildren();
         for(const t of tabs)t.setAttribute('aria-pressed',String(t===b));
         dispose=build(content)||(()=>{});
         refreshVersion();
       };
     }
     function themePage(page){
       const pass=add(page,'div');pass.className='jn-pass';
       const back=add(pass,'div');back.className='jn-under';back.inert=true;back.setAttribute('aria-hidden','true');
       const backArt=add(back,'div');backArt.className='jn-pass-art';
       const backStub=add(back,'div');backStub.className='jn-tear';
       add(backStub,'i');add(backStub,'span');add(backStub,'em');
       const body=add(pass,'div');body.className='jn-pass-art';
       const stub=add(pass,'button');stub.className='jn-tear';stub.type='button';
       add(stub,'i');add(stub,'span');add(stub,'em');
       const deep=back.cloneNode(true);deep.classList.add('jn-deep');
       pass.append(back,deep);
       const caption=add(page,'div');caption.className='jn-caption';
       const current=add(caption,'div');current.className='jn-current';current.setAttribute('aria-live','polite');
       const name=add(current,'b'),count=add(current,'span');
       const hint=add(caption,'button');hint.className='jn-tear-hint';hint.type='button';hint.hidden=bands.length<2;
       icon(hint,'M2 21C13 21 20 16 20 3M13.5 9 20 2l6 7');
       hint.firstChild.setAttribute('viewBox','0 0 28 24');
       hint.prepend('撕下切换主题');
       const reduced=()=>html.dataset.reducedMotion==='true'||matchMedia('(prefers-reduced-motion:reduce)').matches||!effects.motion;
       let active=true,locked=false,start=null,drag=0,ignoreClick=false;
       const endExchange=()=>{delete d.dataset.jnExchange;d.style.removeProperty('--jn-previous-panel')};
       // Rasterize once at the display's pixel density. Transforms during a tear
       // only move the finished print; they never resample the original each frame.
       const prints=new Map();
       function paint(host){
         const entry=prints.get(host);
         if(!active||!entry)return;
         const {canvas,fit,url}=entry;
         const w=Math.round(host.clientWidth*devicePixelRatio),h=Math.round(host.clientHeight*devicePixelRatio);
         if(!w||!h||(canvas.width===w&&canvas.height===h&&canvas.isConnected))return;
         if(!entry.image){
           const shared=printSource?.image;
           if(shared?.naturalWidth&&shared.src===url)entry.image=shared;
           else{
             if(entry.decoding)return;
             entry.decoding=true;
             const img=new Image();img.src=url;
             img.decode().then(()=>{
               if(!active||prints.get(host)!==entry)return;
               entry.image=img;paint(host);
             }).catch(()=>{entry.decoding=false});
             return;
           }
         }
         const image=entry.image;
         canvas.width=w;canvas.height=h;
         const g=canvas.getContext('2d');
         g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
         const scale=(fit==='cover'?Math.max:Math.min)(w/image.naturalWidth,h/image.naturalHeight);
         const dw=image.naturalWidth*scale,dh=image.naturalHeight*scale;
         g.drawImage(image,(w-dw)/2,(h-dh)/2,dw,dh);
         host.replaceChildren(canvas);host.toggleAttribute('data-printed',true);
         if(host===body){
           if(!reduced())canvas.animate([{opacity:0},{opacity:1}],{duration:130});
           prepareNext();
         }
       }
       const sizes=new ResizeObserver(entries=>{for(const e of entries)paint(e.target)});
       function print(host,url,fit){
         if(prints.get(host)?.url===url)return;
         host.replaceChildren();host.removeAttribute('data-printed');prints.delete(host);
         if(!url)return;
         const cached=ticketPrints.get(fit);
         const reuse=cached?.url===url;
         const canvas=reuse?cached.canvas:document.createElement('canvas');
         ticketPrints.delete(fit);
         canvas.setAttribute('aria-hidden','true');
         prints.set(host,{canvas,url,fit});
         if(reuse){host.append(canvas);host.toggleAttribute('data-printed',true)}
         sizes.observe(host,{box:'device-pixel-content-box'});
         paint(host);
       }
       function cover(file,url){
         if(!active||!url)return;
         loaded.set(file,url);if(loaded.size>6)loaded.delete(loaded.keys().next().value);
         if(file===bands[band].cover)print(body,url,'cover');
         prepareNext();
       }
       function surface(host,url){
         host.style.background=url?'center/cover no-repeat url("'+url+'") #314558':'';
       }
       // The advancing ticket still lives under the current theme. Its logo,
       // accent, art and number must already belong to the destination.
       let reserve=null;
       function dress(node,index,logo){
         const item=bands[index];
         node.dataset.ticketBand=item.id;
         node.style.setProperty('--jn-band-accent',item.accent);
         node.querySelector('span').textContent=String(index+1).padStart(2,'0');
         node.querySelector('i').style.setProperty('--jn-pass-logo',logo||'none');
       }
       function prepareNext(){
         const index=(band+1)%bands.length,next=bands[index];
         if(reserve?.index===index)return reserve.ready;
         const task=reserve={index};
         dress(backStub,index);
         const rear=(band+2)%bands.length;
         dress(deep.querySelector('.jn-tear'),rear,rear===band?getComputedStyle(pass).getPropertyValue('--jn-unit'):'none');
         surface(deep.firstElementChild,allAlbums.find(x=>x.name===bands[rear].cover)?.url||loaded.get(bands[rear].cover));
         surface(backArt,allAlbums.find(x=>x.name===next.cover)?.url||loaded.get(next.cover));
         task.ready=Promise.resolve(prepareTheme(index)).then(async sheet=>{
           if(!active||reserve!==task||!sheet)return null;
           const rules=Array.from(sheet.cssRules);
           const logo=rules.map(r=>r.style?.getPropertyValue('--jn-unit')).find(Boolean);
           const pack=packs.get(sheet);
           const art=(pack?.albums||allAlbums).find(x=>x.name===next.cover);
           const url=art?.url||loaded.get(next.cover);
           if(url){surface(backArt,url);loaded.set(next.cover,url)}
           dress(backStub,index,logo);
           const raw=logo?.trim().replace(/^url\(["']?|["']?\)$/g,'');
           task.images=[url,raw].filter(Boolean).map(src=>{const img=new Image();img.src=src;return img});
           await Promise.allSettled(task.images.map(img=>img.decode()));
           return sheet;
         });
         return task.ready;
       }
       function render(){
         const item=bands[band],next=bands[(band+1)%bands.length];
         name.textContent=item.name;count.textContent=(band+1)+' / '+bands.length;
         stub.querySelector('span').textContent=String(band+1).padStart(2,'0');
         stub.title=bands.length===1?'目前只有这一组，撕下后会换回同一张票':'点击或向下拖动，切换到'+next.name;
         stub.setAttribute('aria-label',bands.length===1?stub.title:'撕下票根，切换到'+next.name);
         hint.title='切换到'+next.name;
         const logo=stub.querySelector('i');
         const src=getComputedStyle(logo).getPropertyValue('--jn-unit')||getComputedStyle(pass).getPropertyValue('--jn-default-unit');
         dress(stub,band,src);
         print(logo,src.trim().replace(/^url\(["']?|["']?\)$/g,''),'contain');
         const art=allAlbums.find(x=>x.name===item.cover);
         const url=art?.url||loaded.get(item.cover);
         surface(body,url||art?.preview);
         prepareNext();
         if(url)cover(item.cover,url);
         else {
           print(body,null,'cover');
           if(!art)return;
           globalThis.__jnWantedCover='/cover/'+item.cover;
           globalThis.__jnWakeArt?.(globalThis.__jnWantedCover);
         }
       }
       globalThis.__jnReceiveCover=cover;pass.addEventListener('jn-band',render);render();
       const animate=(el,frames,duration)=>el.animate(frames,{duration,easing:'cubic-bezier(.22,.72,.24,1)',fill:'forwards'});
       const reset=()=>{stub.style.removeProperty('transform');body.style.removeProperty('clip-path');body.style.removeProperty('transform')};
       // Expose the torn edge from the top as the stub peels away.
       function seam(amount){
         const points=Array.from({length:41},(_,i)=>
           (100-(i%2)*.85*Math.min(1,Math.max(0,amount*41-i)))+'% '+(i*2.5)+'%');
         return 'polygon(0 0,'+points.join(',')+',0 100%)';
       }
       async function tear(){
         if(locked||!active||start!==null)return;
         const seq=++selection,nextIndex=(band+1)%bands.length;
         const valid=()=>active&&d.open&&!signal.aborted&&selection===seq;
         const moves=[];
         const finish=()=>{for(const a of moves.splice(0))a.cancel();reset()};
         locked=true;pass.removeAttribute('data-glint');pass.setAttribute('aria-busy','true');
         try{
           // Wait for the actual destination before playing the cue or tearing the front.
           const sheet=await prepareNext();
           if(!valid())return;
           if(!sheet){reserve=null;return}
           const change=nextIndex!==band;
           if(change)play('switch_'+bands[nextIndex].id,'fx',true);
           if(!reduced()){
             if(change&&!document.hidden){
               d.style.setProperty('--jn-previous-panel',getComputedStyle(d).backgroundImage);
               d.dataset.jnExchange='out';
             }
             const split=animate(stub,[{transform:getComputedStyle(stub).transform,opacity:1},
               {offset:.55,transform:'translate(4px,12px) rotate(7deg) scale(.94)',opacity:.8},
               {transform:'translate(24px,42px) rotate(15deg) scale(.9)',opacity:0}],250);
             moves.push(split,animate(body,Array.from({length:17},(_,i)=>({clipPath:seam(drag+(1-drag)*i/16)})),185));
             await split.finished;
             if(!valid())return;
             const out=animate(body,[{opacity:1,transform:getComputedStyle(body).transform},{transform:'translateX(-15%) rotate(-3deg)',opacity:0}],145);
             const lift=animate(deep,[{transform:'var(--jn-third)',filter:'brightness(.62)'},{transform:'var(--jn-second)',filter:'brightness(.8)'}],250);
             const rise=animate(back,[
               {transform:'var(--jn-second)',filter:'brightness(.8)'},
               {offset:.56,transform:'translate(-.35%,-1.1%) rotate(-1.5deg) scale(1.006)',filter:'brightness(1)'},
               {transform:'none',filter:'brightness(1)'}
             ],250);
             moves.push(out,lift,rise);
             await rise.finished;
             if(!valid())return;
           }
           finish();
           if(!await selectBand(nextIndex,true,sheet,seq,valid)||!valid())return;
           render();
           if(!reduced()){
             if(d.dataset.jnExchange)d.dataset.jnExchange='in';
             const incoming=animate(deep,[{transform:'var(--jn-second)'},{transform:'var(--jn-third)'}],210);
             moves.push(incoming);
             await incoming.finished;
           }
         }catch(e){if(e.name!=='AbortError')throw e}
         finally{
           finish();drag=0;locked=false;pass.removeAttribute('aria-busy');
           if(active)endExchange();
         }
       }
       hint.onclick=tear;
       stub.onpointerenter=hint.onpointerenter=()=>{if(!locked&&!reduced())pass.setAttribute('data-glint','')};
       stub.onpointerleave=hint.onpointerleave=()=>pass.removeAttribute('data-glint');
       stub.onpointerdown=e=>{
         pass.removeAttribute('data-glint');
         if(locked||!e.isPrimary||e.button!==0)return;
         ignoreClick=false;start={x:e.clientX,y:e.clientY};drag=0;stub.setPointerCapture(e.pointerId);
       };
       stub.onpointermove=e=>{
         if(start===null||!stub.hasPointerCapture(e.pointerId))return;
         // A pull returned to its starting point must not turn into a click.
         const dy=e.clientY-start.y;
         if(Math.abs(dy)>4||Math.abs(e.clientX-start.x)>4)ignoreClick=true;
         drag=Math.max(0,Math.min(1,dy/72));
         if(!reduced()){body.style.clipPath=seam(drag);body.style.transform='translateX('+(-drag*3)+'%)';stub.style.transform='translate('+(-drag*4)+'%,'+drag*4+'px) rotate('+(drag*4)+'deg) scale('+(1-drag*.06)+')'}
       };
       stub.onpointerup=()=>{
         if(start===null)return;
         start=null;
         if(ignoreClick){if(drag>.42)tear();else{reset();drag=0}}
       };
       stub.onlostpointercapture=()=>{if(start!==null){start=null;drag=0;reset()}};
       stub.onclick=e=>{if(!ignoreClick||!e.detail)tear();ignoreClick=false};
       return ()=>{
         active=false;reserve=null;endExchange();sizes.disconnect();
         for(const {canvas,url,fit} of prints.values()){
           if(!canvas.parentNode)continue;
           canvas.remove();ticketPrints.set(fit,{url,canvas});
         }
         prints.clear();for(const a of pass.getAnimations({subtree:true}))a.cancel();
         if(globalThis.__jnReceiveCover===cover)delete globalThis.__jnReceiveCover;
         globalThis.__jnWantedCover=null;
       };
     }
     function libraryPage(page,isStamp){
       const mode=isStamp?'stickers':'albums',key=isStamp?'pool':'art';
       const box=add(page,'div');box.className='jn-library';
       const events={start:'开始任务',wait:'加入队列',steer:'引导对话',done:'完成任务',retry:'重试',thanks:'点赞',empty:'搜索没有结果',cheer:'新建聊天',save:'添加书签'};
       if(currentBand.id==='mmj')Object.assign(events,{stage:'遥的生日',save:'添加书签或爱莉生日',smile:'雫的生日'});
       const sounds=Object.assign({},...bands.map(b=>b.voiceLabels));
       const label=x=>{
         const key=x.name.match(/^\d+-(\w+)\.png$/)?.[1];
         return labelsArt[x.name]||sounds[key]?.split(' · ')[1]||x.name.replace(/^user\//,'').replace(/\.[^.]+$/,'');
       };
       let observer,revision=0,tab='list';
       function button(parent,text,action){
         const b=add(parent,'button',text);b.type='button';b.onclick=action;return b;
       }
       function update(patch){
         const target=currentBand.id==='mmj'?catalog:((catalog.themes??={})[currentBand.id]??={});
         for(const [k,v] of Object.entries(patch)){
           if(v===undefined)delete target[k];else target[k]=v;
           change(k,v);
         }
         if(!isStamp)refreshMedia();else {configure();nextSticker=deck(stickers,settings.stickers)}
         render();
       }
       function bind(k,id,value){
         const target=k==='voices'||currentBand.id==='mmj'?catalog:((catalog.themes??={})[currentBand.id]??={});
         const map=target[k]??={};
         if(value==='default')delete map[id];else map[id]=value;
         configure();change(k,value==='default'?null:value,id);
       }
       const glyph={
         folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
         reset:'M4 11a8 8 0 1 1 1 6M4 5v6h6',check:'M5 12l5 5 9-10',back:'M14 5l-7 7 7 7',next:'M10 5l7 7-7 7',
         cycle:'M4 7h15l-3-3m3 3-3 3M20 17H5l3 3m-3-3 3-3',random:'M3 6h3c4 0 8 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-4m4-5c1-2 2-3 4-3h3m-3-3 3 3-3 3',
         sort:'M4 6h10M4 12h7M4 18h4M18 4v16m-4-4 4 4 4-4',play:'M8 5v14l11-7Z',
         wave:'M3 10v4m4-8v12m5-16v20m5-15v10m4-7v4',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
         plus:'M5 12h14M12 5v14',mute:'M4 9h4l5-4v14l-5-4H4ZM17 10l5 5m0-5-5 5'
       };
       function tool(parent,key,title,action,text=false){
         const b=button(parent,'',action);icon(b,glyph[key]);b.title=title;b.setAttribute('aria-label',title);
         if(text)add(b,'span',title);return b;
       }
       const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on));
       let detail=null,sorting=false,offset=0,returnTo='';
       const autoVoice=item=>item.name.match(/^\d+-(\w+)\.png$/)?.[1]??'';
       const voiceName=n=>sounds[n]||n?.replace(/^user\//,'')||'无语音';
       function render(){
         // Keep this band's choices first, while still listing the full shared directory.
         const own=new Set(currentBand.defaultPool);
         const groups=new Map();
         if(isStamp)for(const item of allStickers){
           const key=autoVoice(item);
           const origin=own.has(item.name)?currentBand:bands.find(b=>Object.hasOwn(b.voiceLabels||{},key));
           if(origin&&origin!==currentBand)groups.set(item,origin);
         }
         const all=isStamp?allStickers.slice().sort((a,b)=>bands.indexOf(groups.get(a))-bands.indexOf(groups.get(b))):allAlbums;
         const rev=++revision,focus=box.contains(document.activeElement)?document.activeElement.getAttribute('aria-label'):null;
         observer?.disconnect();box.replaceChildren();
         const top=add(box,'div');top.className='jn-tools';
         const list=add(box,'div');list.className='jn-items';
         let chain=Promise.resolve();
         observer=new IntersectionObserver(entries=>{
           for(const e of entries)if(e.isIntersecting){
             const img=e.target;observer.unobserve(img);
             chain=chain.then(async()=>{
               if(rev!==revision||!img.isConnected)return;
               const url=await request(mode,img.dataset.file);
               if(url&&rev===revision&&img.isConnected)img.src=url;
             });
           }
         },{root:list});
         function image(parent,item){
           const img=add(parent,'img');img.alt='';img.loading='lazy';
           const src=item.url||(isStamp?stampCache:loaded).get(item.name)||item.preview;
           if(src)img.src=src;else{img.dataset.file=item.name;observer.observe(img)}
         }
         const enter=(value,trigger)=>{offset=list.scrollTop;returnTo=trigger.getAttribute('aria-label');detail=value;render()};
         const back=()=>{detail=null;render();listFor().scrollTop=offset;restore(returnTo)};
         const listFor=()=>box.querySelector('.jn-items');
         function restore(name){if(name)[...box.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===name)?.focus({preventScroll:true})}
         box.onkeydown=e=>{if(e.key==='Escape'&&detail){e.preventDefault();e.stopPropagation();back()}};
         function option(value,title,selected,action,item){
           const b=button(list,'',action);b.dataset.choice=value;b.className='jn-option';pressed(b,selected);
           if(item)image(b,item);
           add(b,'span',title);
           if(selected)icon(add(b,'i'),glyph.check);
           return b;
         }
         if(detail){
           const go=tool(top,'back','返回',back);
           if(detail.item)image(top,detail.item);
           add(top,'strong',detail.item?label(detail.item)+' · 语音':events[detail.event]+' · 表情');
           if(detail.item){
             const item=detail.item,id=item.name,v=obj(catalog.voices)[id]??'default';
             const ownClip=n=>Number(Object.hasOwn(currentBand.voiceLabels||{},n));
             const clips=Object.keys(audio).filter(n=>!['tap','menu','send','notice','back'].includes(n)&&!bands.some(b=>n==='switch_'+b.id)).sort((a,b)=>ownClip(b)-ownClip(a));
             const choices=[['default','跟随默认'],['','无语音'],...clips.map(n=>[n,voiceName(n)])];
             for(const [n,title] of choices){
               const row=add(list,'div');row.className='jn-track';
               const b=option(n,title,v===n,()=>{bind('voices',id,n);back()});row.append(b);
               const clip=n==='default'?autoVoice(item):n;
               if(clip&&audio[clip])tool(row,'play','试听 '+title,()=>voice(clip,true));
             }
             add(box,'small','这张表情在各乐队中使用同一段语音。');
           }else{
             const id=detail.event,v=settings.events[id]??'',base=currentBand.defaultEvents?.[id];
             const pick=n=>{bind('events',id,n);back()};
             option('','关闭',v==='',()=>pick(''));
             if(base&&Object.hasOwn(obj(overrides.events),id))option('default','恢复默认',false,()=>pick('default'));
             for(const item of all)option(item.name,label(item),v===item.name,()=>pick(item.name),item);
           }
           go.focus({preventScroll:true});list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
           return;
         }
         if(isStamp){
           const group=add(top,'div');group.className='jn-segment';
           for(const [id,t] of [['list','队徽轮播'],['events','触发场景']]){
             const b=button(group,t,()=>{tab=id;sorting=false;render()});b.dataset.view=id;b.setAttribute('aria-label',t);pressed(b,tab===id);
           }
         }else add(top,'strong','新对话插画');
         if(lazy)tool(top,'folder','素材文件夹',()=>request('folder'));
         if(tab==='list'){
           const reset=tool(top,'reset','恢复本组默认选择',()=>update({[key]:undefined}));
           reset.dataset.reset='';
         }
         if(tab==='events'){
           for(const [id,title] of Object.entries(events)){
             const item=all.find(x=>x.name===settings.events[id]);
             const b=button(list,'',()=>enter({event:id},b));b.className='jn-event';b.setAttribute('aria-label',title);
             add(b,'span',title);if(item)image(b,item);add(b,'small',item?label(item):'关闭');icon(add(b,'i'),glyph.next);
           }
           restore(focus);return;
         }
         const chosenList=isStamp?stickers:albums,ids=chosenList.map(x=>x.name),index=new Map(ids.map((id,i)=>[id,i]));
         const bar=add(box,'div');box.insertBefore(bar,list);bar.className='jn-order';
         const group=add(bar,'div');group.className='jn-segment';
         for(const [id,t] of [['cycle','顺序'],['random','随机']]){
           const b=tool(group,id,t,()=>update({[mode]:id}),true);pressed(b,settings[mode]===id);
         }
         add(bar,'small','已选 '+ids.length+' / '+all.length);
         const sort=tool(bar,sorting?'check':'sort',sorting?'完成':'排序',()=>{sorting=!sorting;render()},true);pressed(sort,sorting);
         sort.disabled=!sorting&&ids.length<2;
         if(sorting){
           for(const [i,item] of chosenList.entries()){
             const row=add(list,'div');row.className='jn-track';add(row,'small',String(i+1).padStart(2,'0'));image(row,item);add(row,'span',label(item));
             for(const step of [-1,1]){
               const b=tool(row,step<0?'up':'down',(step<0?'上移 ':'下移 ')+label(item),()=>{
                 const order=ids.slice();[order[i],order[i+step]]=[order[i+step],order[i]];update({[key]:order});
                 listFor().children[i+step]?.scrollIntoView({block:'nearest'});
               });b.disabled=i+step<0||i+step>=ids.length;
             }
           }
           restore(focus);return;
         }
         list.classList.add(isStamp?'jn-stamps':'jn-prints');
         let lastBand;
         for(const item of all){
           const origin=groups.get(item);
           if(origin&&origin!==lastBand){
             lastBand=origin;
             add(list,'strong',origin.name).className='jn-stamp-band';
           }
           const on=index.has(item.name),title=label(item),tile=add(list,'div');tile.className='jn-tile';
           const pick=button(tile,'',()=>{const y=list.scrollTop;update({[key]:on?ids.filter(n=>n!==item.name):[...ids,item.name]});listFor().scrollTop=y});
           pick.className='jn-pick';pressed(pick,on);pick.setAttribute('aria-label',title);pick.title=item.name;
           image(pick,item);icon(add(pick,'i'),on?glyph.check:glyph.plus);add(pick,'b',title);
           if(isStamp){
             const clip=bindings[item.name]??autoVoice(item);
             const b=tool(tile,clip?'wave':'mute','选择语音 · '+title,()=>enter({item},b));
             b.className='jn-voice';add(b,'span',clip?voiceName(clip):'无语音');icon(add(b,'i'),glyph.next);
           }
         }
         if(!all.length)add(list,'small',isStamp?'还没有表情':'还没有插画');
         restore(focus);
       }
       box.addEventListener('jn-sync',()=>{detail=null;render()});render();
       window.addEventListener('focus',scan);scan();
       return ()=>{window.removeEventListener('focus',scan);revision++;observer?.disconnect()};
     }
     function versionPage(page){
       const title=add(page,'div');title.className='jn-build';
       add(title,'b','Jump Night');add(title,'span','当前版本  v'+version+(version.includes('-')?'  ·  开发版':''));
       const row=add(page,'div');row.className='jn-release-row';
       const status=add(row,'div');status.setAttribute('role','status');
       add(status,'b').className='jn-status';add(status,'span').className='jn-release';
       const check=add(row,'button');check.className='jn-check';check.type='button';check.onclick=checkVersion;
       if(lazy){
         const label=add(page,'label');label.className='jn-auto';
         const toggle=add(label,'input');toggle.type='checkbox';toggle.checked=profile.updates!==false;
         add(label,'span','每天检查一次正式版更新');
         toggle.onchange=()=>{profile.updates=toggle.checked;persist();refreshVersion();if(toggle.checked)daily()};
       }
       const foot=add(page,'footer');add(foot,'small').className='jn-date';
       const link=add(foot,'a');link.target='_blank';link.rel='noopener noreferrer';
     }
     section('乐队主题',themePage);
     section('纪念票',page=>libraryPage(page,false));
     section('表情与语音',page=>libraryPage(page,true));
     section('版本更新',versionPage);
     add(d,'small').className='jn-error';
     const summary=add(d,'button');summary.className='jn-summary';summary.type='button';
     summary.onclick=()=>tabs.at(-1).click();
     d.onclick=e=>{
       if(e.target!==d)return;
       const r=d.getBoundingClientRect();
       if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
     };
     d.onkeydown=e=>e.stopPropagation();
     d.onclose=()=>{dispose();d.remove();if(dialog===d)dialog=null;if(!dialog&&anchor.isConnected)anchor.focus({preventScroll:true})};
     if(!lazy)latest=null;
     failed=false;
     document.body.append(d);d.showModal();tabs[0].click();
   }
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
       listen.onclick=slider.onchange=()=>{
         if(c==='fx')return play('send',c,true);
         const preferred=clipFor(settings.events.thanks,'thanks');
         const sample=audio[preferred]?preferred:stickers.map(x=>clipFor(x.name)).find(n=>n&&audio[n]);
         if(sample)voice(sample,true);
       };
     }
     const open=add(box,'button');open.type='button';open.className='jn-design';open.setAttribute('aria-haspopup','dialog');
     icon(open,'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z');
     add(open,'span','设置');add(open,'small','v'+version);add(open,'i','›');
     open.onclick=()=>{box.hidePopover();design(anchor,add,icon)};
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
     if(b.matches('[data-thread-user-message-navigation-item-id]')){if(!replaying)play('tap');return}
     if(b.querySelector('[data-jn-icon="compose"]')||/^(新建?聊天|新建?对话|new chat)(?:\s|$)/i.test(label)){
       play('menu');
       const event=birthday()?.[1]||'cheer',file=settings.events[event];
       const clip=clipFor(file,event);
       if(file&&clip)voice(clip);
       greetUntil=performance.now()+3000;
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
 document.addEventListener('visibilitychange',()=>{
   syncLight();
   if(!document.hidden)scheduleGutters();
 },{signal});

 delete html.dataset.jnPalette;
 let timer,stamp,placement,shiftWatch,armed=0,started=false,seenFinal=null,wasQueued=false;
 const visible=e=>!!e?.getClientRects().length&&e.offsetWidth>0;
 const find=s=>Array.from(document.querySelectorAll(s)).find(visible);
 function clearStamp(){
   clearTimeout(timer);
   placement?.disconnect();shiftWatch?.disconnect();
   // Their callbacks close over the last composer and its conversation.
   placement=shiftWatch=null;
   stamp?.remove();stamp=null;
 }
 signal.addEventListener('abort',clearStamp,{once:true});
 let began=0;
 function greet(){
   if(signal.aborted||performance.now()>greetUntil||!visible(card)||!find('[data-jn-logo]'))return;
   greetUntil=0;show(birthday()?.[1]||'cheer',undefined,false,true);
 }
 const stampCache=new Map();
 async function show(kind,item=allStickers.find(x=>x.name===settings.events?.[kind]),manual=false,silent=false){
   const seq=++stampGeneration;
   if(!manual&&!item)return;
   const long=currentBand.longTask;
   if(kind==='done'&&long&&performance.now()-began>=90000&&item?.name===long.from&&!Object.hasOwn(bindings,item.name)){
     item=allStickers.find(x=>x.name===long.to)||item;
   }
   const clip=clipFor(item?.name,manual?'':kind);
   if(clip&&!silent)sound.voice(clip,manual);
   const viewer=document.querySelector('.codex-dialog:has([data-image-preview-composer])');
   const logo=[...(viewer||document).querySelectorAll('[data-jn-logo]')].find(e=>e.getBoundingClientRect().width);
   if(!item||!logo||document.hidden||(!manual&&!effects.stickers))return;
   let url=item.url||stampCache.get(item.name);
   if(!url){
     url=await request('stickers',item.name);
     if(!url||seq!==stampGeneration||signal.aborted||document.hidden||!logo.isConnected)return;
     if(stampCache.size>=6)stampCache.delete(stampCache.keys().next().value);
     stampCache.set(item.name,url);
   }
   clearStamp();
   stamp=document.createElement('i');stamp.dataset.jnSticker=kind;stamp.setAttribute('aria-hidden','true');
   stamp.style.backgroundImage='url("'+url+'")';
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
     const label=stickers.length?'点击切换表情，右键打开菜单':'右键打开菜单';
     let b=m.nextElementSibling;
     if(!b?.hasAttribute('data-jn-logo')){
       b=document.createElement('button');b.type='button';b.dataset.jnLogo='';
       const art=document.createElement('span');art.className='jn-emblem';art.setAttribute('aria-hidden','true');
       art.append(document.createElement('i'));b.append(art);
       b.addEventListener('animationend',e=>{if(e.animationName==='jn-hop')b.classList.remove('jn-jump')});
       m.after(b);
     }
     if(b.title!==label){b.title=label;b.setAttribute('aria-label',label)}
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
   const value=parseFloat(el.getAttribute('aria-valuenow')??el.value);
   if(!Number.isFinite(value))return;
   const step=Math.round(value);
   if(steps.get(track)===step)return;
   steps.set(track,step);
   beat(track.querySelector('[class*="Thumb-"]')||el,true);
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
     if(queue&&!wasQueued){steerPane=null;beat(queuedRow.closest('[data-composer-rail-item]'));show('wait')}
     else if(busy&&!started){beat(busyButton);started=true;began=performance.now();armed=performance.now()+3600000;show('start')}
     if(started&&!busy&&last&&last!==seenFinal?.deref()){show('done');armed=0;started=false}
   }
   // Remember identity without keeping a removed message tree alive.
   if(!started)seenFinal=last?new WeakRef(last):null;
   wasQueued=queue;
 }
 let steerPane=null,steerUntil=0;
 const userAnchor='[data-local-conversation-user-anchor],[data-message-author-role=user],[data-user-message-bubble]';
 function arm(source,explicitSteer=false){
   const pane=source.closest('main');
   if(pane&&(explicitSteer||started||pane.querySelector('button:is([aria-label="停止生成"],[aria-label="停止响应"],[aria-label="停止"],[aria-label="Stop"],[aria-label="Stop generating" i])'))){
     steerPane=pane;steerUntil=performance.now()+15000;
   }
   if(performance.now()>armed)started=false;
   if(!started){state();armed=performance.now()+15000}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.closest?.('[class*="ComposerLayoutRoot-"] [contenteditable=true],[class*="ComposerLayoutRoot-"] textarea')&&!e.repeat){arm(e.target);sound.play('send')}},{capture:true,signal});
 document.addEventListener('click',e=>{
   if(replaying)return;
   const b=e.target.closest?.('button,[role="button"]');
   if(e.target.closest?.('[data-sidebar-navigation-root],[data-app-navigation-rail]')){armed=0;started=false;steerPane=null;clearStamp()}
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
     // Restart a quick repeat without forcing a layout read on the whole page.
     if(b.classList.contains('jn-jump')){
       for(const a of b.getAnimations({subtree:true}))if(a.animationName==='jn-hop'||a.animationName==='jn-flash')a.currentTime=0;
     }else if(!reduced.matches&&html.dataset.reducedMotion!=='true')b.classList.add('jn-jump');
     return;
   }
   const label=b.getAttribute('aria-label')||'';
   if(b.closest('[class*="ComposerLayoutRoot-"]')&&/^(停止生成|停止响应|停止|Stop(?: generating| response)?)$/i.test(label)){armed=0;started=false;steerPane=null;clearStamp();return}
   const steer=/引导|steer/i.test(label||b.textContent);
   if((b.closest('[class*="ComposerLayoutRoot-"]')&&(/发送|排队|队列|引导|send|queue|steer/i.test(label)||b.type==='submit'))||
      (steer&&b.closest('[data-composer-rail-item]')))arm(b,steer);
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
 const searchScope='[cmdk-input],[cmdk-list],[cmdk-empty],input[type=search],[data-sidebar-navigation-root]';
 const stateScope='[data-composer-rail-item],[data-local-conversation-final-assistant],[class*="ComposerLayoutRoot-"]';
 const relationKeys=new Set([
   'class','role','aria-current','data-scrub-target','aria-invalid','data-jn-field-ring','data-jn-field','type','contenteditable','placeholder','data-composer-rail-item','data-jn-progress','data-model-picker-view',
   'data-composer-dropdown-foreground','data-model-picker-power-slider'
 ]);
 const navKeys=new Set(['data-state','stroke-dashoffset','data-thread-scroll-footer','data-composer-placement','data-home-feed-composer','aria-label','data-sidebar-destination','title','aria-expanded','aria-controls','aria-labelledby','id','role','data-app-action-sidebar-project-collapsed']);
 const eventKeys=new Set(['data-bookmarked','aria-label','data-local-conversation-final-assistant','data-composer-rail-item']);
 // One native walk for a mounted or detached branch. The attribute index
 // only rejects impossible matches; the original selectors decide the rest.
 const HOST=1,SHELL=2,EVENT=4;
 const interests=new Map(),classes=[];
 function indexAttrs(selector,flag){
   for(const [,name] of selector.matchAll(/\[([\w-]+)/g))if(name!=='class')
     interests.set(name,(interests.get(name)||0)|flag);
   const fragments=Array.from(selector.matchAll(/\.([\w-]+)|\[class\*="([\w-]+)"\]/g),m=>m[1]||m[2]);
   if(fragments.length)classes.push([new RegExp([...new Set(fragments)].join('|')),flag]);
 }
 const logoBits='[data-jn-mark],[data-jn-logo]';
 indexAttrs(candidates,HOST);indexAttrs(structural,SHELL);
 indexAttrs([logoBits,promptSelector,searchScope,stateScope].join(','),EVENT);
 const complexScope='form,[data-image-preview-toolbar],[data-model-picker-view],.codex-dialog';
 function inspect(root,withEvents){
   const live=root.isConnected;
   // Only these scopes have unlabelled descendants as relational hosts.
   const complex=live&&(root.closest(complexScope)||root.querySelector(complexScope));
   const tree=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT);
   for(let e=root;e;e=tree.nextNode()){
     let bits=0;
     if(e.hasAttributes()){
       for(const attr of e.getAttributeNames())bits|=interests.get(attr)||0;
       if(e.hasAttribute('class')){
         const c=e.getAttribute('class');
         for(const [pattern,flag] of classes)if(pattern.test(c))bits|=flag;
       }
     }
     if(live&&(complex||(bits&HOST)||e.localName==='svg')&&e.matches(candidates))pendingHosts.add(e);
     if((bits&SHELL)&&e.matches(structural))note(e);
     if(withEvents&&(bits&EVENT)){
       if(!dirtyPrompt&&e.matches(promptSelector))dirtyPrompt=true;
       if(!dirtyLogo&&e.matches(logoBits))dirtyLogo=true;
       if(!dirtySearch&&e.matches(searchScope))dirtySearch=true;
       if(armed&&!dirtyState&&e.matches(stateScope))dirtyState=true;
     }
   }
 }
 function handleMutations(records){
   for(const r of records){
     const t=r.target,k=r.attributeName;
     if(t.nodeType!==1||t.closest('[data-jn-burst],[data-jn-audio],[data-model-picker-power-slider]'))continue;
     const withEvents=(!k||eventKeys.has(k))&&!t.closest('[data-model-picker-view],[data-selected-reasoning-effort]');
     if(withEvents){
       if(k==='data-bookmarked'){
         if(t.hasAttribute(k)&&t.closest('[data-thread-user-message-navigation-item-id]'))show('save');
         continue;
       }
       if(!dirtySearch&&t.closest(searchScope))dirtySearch=true;
       if(armed&&!dirtyState&&(k==='data-local-conversation-final-assistant'||t.closest(stateScope)))dirtyState=true;
       if(!k&&steerPane){
         if(performance.now()>steerUntil||!steerPane.isConnected)steerPane=null;
         else if(steerPane.contains(t)&&Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches(userAnchor)||n.querySelector(userAnchor)))){
           steerPane=null;
           if(!started){started=true;began=performance.now();armed=began+3600000}
           show('steer');
         }
       }
     }
     if(!k){
       let elements=false;
       for(const list of [r.addedNodes,r.removedNodes])for(const n of list){
         if(n.nodeType!==1||n.hasAttribute('data-jn-burst'))continue;
         if(!elements){noteNav(t);elements=true}
         nav ||= n.matches(projectRoot)&&!n.matches(folderIcon);
         inspect(n,withEvents);
       }
       if(!elements)continue;
       if(t.hasAttribute('data-jn-input-host'))
         for(const e of t.children)if(e.matches(candidates))pendingHosts.add(e);
     }
     if(!k||relationKeys.has(k)){
       for(let e=t;e&&!visitedAncestors.has(e);e=e.parentElement){
         visitedAncestors.add(e);
         if(e.matches(candidates))pendingHosts.add(e);
       }
     }
     if(k&&navKeys.has(k)){
       // The first reply can reuse the existing footer without mounting a new node.
       if(k==='data-thread-scroll-footer'){pages=true;continue}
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
       noteNav(t);
     }
   }
   for(const rail of observedRails)if(!rail.isConnected){
     railVisibility.unobserve(rail);observedRails.delete(rail);
     clearTimeout(alignTimers.get(rail));alignTimers.delete(rail);
   }
   for(const e of pendingHosts)if(e.isConnected)matchHost(e);
   pendingHosts.clear();visitedAncestors.clear();
   if(!paintFrame&&(nav||dirtyFolders.size||pages||menu||split||marks||album||meter))paintFrame=requestAnimationFrame(flush);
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
 }
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:[...new Set([...relationKeys,...navKeys,...eventKeys])]});
 signal.addEventListener('abort',()=>{observer.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(paintFrame)},{once:true});

 // Move one pre-rendered sheet behind a fixed clip. Compositor playback
 // can continue while Codex mounts the next conversation on the main thread.
 // Cell 33 is blank, so a late finish callback cannot leave a visible frame.
 const tapFrames=Array.from({length:34},(_,i)=>({
   offset:i/33,easing:'steps(1,end)',
   transform:'translate3d('+(-144*(i%6))+'px,'+(-144*Math.floor(i/6))+'px,0)'
 }));
 // Keep the body child list stable. Appending an image directly to body
 // invalidates document-wide structural selectors on every press and finish.
 const tapHost=document.createElement('span');
 tapHost.dataset.jnBurstHost='';tapHost.setAttribute('aria-hidden','true');
 tapHost.style.cssText='position:fixed;inset:0 auto auto 0;width:0;height:0;pointer-events:none;z-index:2147483646';
 const tapRoot=tapHost.attachShadow({mode:'open'});
 document.body.append(tapHost);
 clicks.signal.addEventListener('abort',()=>tapHost.remove(),{once:true});
 let playing=null,atlas,nextTap=0;
 const chatTapScope='main[data-jn-thread-page],main[data-jn-composer-page],[data-codex-composer-root],[data-image-preview-composer]';
 function prepareTap(){
   if(!atlas&&tapAtlas){
     atlas=new Image();
     atlas.alt='';atlas.draggable=false;
     atlas.style.cssText='display:block;position:absolute;inset:0 auto auto 0;width:864px;height:864px;max-width:none;max-height:none;pointer-events:none;will-change:transform';
     atlas.src=tapAtlas;
     atlas.decode().catch(()=>{});
   }
   return atlas;
 }
 // Decode once when the pointer first enters a control, outside the click path.
 function warmTap(e){
   if(!effects.tap||document.hidden||!e.target.closest?.('button,[role="button"],'+chatTapScope)||
      reduced.matches)return;
   document.removeEventListener('pointerover',warmTap,true);
   prepareTap();
 }
 document.addEventListener('pointerover',warmTap,{capture:true,passive:true,signal:clicks.signal});
 const clear=()=>{
   if(!playing)return;
   const {box,animation}=playing;
   playing=null;
   animation.cancel();box.remove();atlas.remove();
 };
 clicks.signal.addEventListener('abort',clear,{once:true});
 document.addEventListener('visibilitychange',clear,{signal:clicks.signal});
 function tap(event){
  if(!effects.tap)return;
  if(event.type==='pointerdown'&&(!event.isPrimary||event.button!==0))return;
  if(document.hidden||document.documentElement.dataset.reducedMotion==='true'||reduced.matches)return;
  const target=event.target;
  if(!target.closest||target.closest('[data-composer-model-picker],[data-model-picker-view],[data-selected-reasoning-effort],[role=slider],input[type=range],[data-composer-attachments-row]'))return;
  const b=target.closest('button,[role="button"]');
  // The send control gets one acknowledgement when Codex actually changes state.
  if(b?.closest('[class*="ComposerLayoutRoot-"]')&&/^(发送消息|发送|Send|Send message)$/i.test(b.getAttribute('aria-label')||''))return;
  if(b){
    if(event.type==='click'&&event.detail!==0)return;
    if(b.matches(':disabled,[aria-disabled="true"],[aria-busy="true"]'))return;
    if(!b.closest(chatTapScope+',[data-image-preview-toolbar],[data-viewer-header-item],[data-app-navigation-rail],[data-sidebar-navigation-root]')&&!b.querySelector('[data-jn-icon]'))return;
  }else{
    // Wait for a completed click in text so dragging a selection never starts a burst.
    if(event.type!=='click'||event.detail!==1||!target.closest(chatTapScope)||!document.getSelection()?.isCollapsed)return;
    if(target.matches('input,textarea')&&target.selectionStart!==target.selectionEnd)return;
  }
  // Limit visual feedback only. Never queue delayed clicks behind navigation.
  const now=performance.now();
  if(now<nextTap||!prepareTap())return;
  nextTap=now+320;
  const r=event.type==='click'&&event.detail===0?b.getBoundingClientRect():null;
  const x=r?r.left+r.width/2:event.clientX,y=r?r.top+r.height/2:event.clientY;
  clear();
  const box=document.createElement('span');
  box.dataset.jnBurst='';box.setAttribute('aria-hidden','true');
  box.style.cssText='position:fixed;pointer-events:none;z-index:2147483646;width:144px;height:144px;overflow:clip;contain:strict;left:'+
    (x-72)+'px;top:'+(y-72)+'px;transform:rotate('+Math.random()*360+'deg) scaleY('+(Math.random()<.5?-1:1)+')';
  box.append(atlas);tapRoot.append(box);
  const animation=atlas.animate(tapFrames,{duration:550,fill:'forwards'});
  playing={box,animation};
  animation.onfinish=()=>{if(playing?.animation===animation)clear()};
 }
 for(const type of ['pointerdown','click'])document.addEventListener(type,tap,{capture:true,passive:true,signal});
 // Chromium defers ResizeObserver in an occluded window. Seed the first
 // background once during a hot reload, just before the existing size read.
 if(document.hidden)fitGutters();
 const root=main?.querySelector('[class*="ComposerLayoutRoot-"]');
 return {ready:true,icons:count,rules:sheet.cssRules.length,composer:!!root,band:root?.nextElementSibling?getComputedStyle(root.nextElementSibling).height:null};
}
// Only a lost window is retryable. A rejected script or invalid session
// must still stop the launcher.
export class WindowUnavailableError extends Error {}
export async function sendStyle(wsURL,source,localOnly=false){
 const sock=new WebSocket(wsURL);
 const guard=localOnly?'["app://-","app://codex"].includes(location.protocol+"//"+location.host)':'true';
 const send=(id,method,params)=>sock.send(JSON.stringify({id,method,params}));
 let timer;
 try{return await new Promise((resolve,reject)=>{
   timer=setTimeout(()=>reject(Error('样式应用超时')),12000);
   timer.unref();
   sock.onopen=()=>send(1,'Runtime.evaluate',{expression:guard+'&&({})'});
   sock.onerror=()=>reject(new WindowUnavailableError('无法连接本机窗口'));
   sock.onmessage=e=>{
     const m=JSON.parse(e.data);
     if(m.id!==1&&m.id!==2)return;
     if(m.error||m.result?.exceptionDetails)return reject(Error('客户端拒绝样式或脚本执行'));
     const result=m.result?.result;
     if(m.id===1&&result?.objectId){
       send(2,'Runtime.callFunctionOn',styleCall(result.objectId,source,guard));
       return;
     }
     resolve(result?.value);
   };
   sock.onclose=()=>reject(new WindowUnavailableError('窗口已断开'));
 // Closing this one-shot connection also releases its document handle.
 })}finally{clearTimeout(timer);sock.close()}
}
