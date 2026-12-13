// Rebuild after stage.svg. The two margins share one glass material and one scale.
// The cut facets frame an existing N25 scene, without stretching the door
// or drawing a second sheet underneath the transcript.
const fs=require('node:fs'),path=require('node:path');
const file=name=>path.join(__dirname,'..','art','n25',name);
const f=x=>Number(x.toFixed(2));
const save=(key,str)=>fs.writeFileSync(file(key),str+'\n');
function random(seed){return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)}
const defs=String.raw`<defs>
<linearGradient id="foil" x1=".1" y1="0" x2=".75" y2="1"><stop stop-color="#ebeaff"/><stop offset=".47" stop-color="#9893ed"/><stop offset="1" stop-color="#ba8dff" stop-opacity=".06"/></linearGradient>
<linearGradient id="ink" x1="0" y1="0" x2="1" y2=".2"><stop stop-color="#90bbfe"/><stop offset=".65" stop-color="#d4ccff"/><stop offset="1" stop-color="#efb2e7"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#b6caff" stop-opacity=".9"/><stop offset=".2" stop-color="#beacff" stop-opacity=".38"/><stop offset="1" stop-color="#ad94ff" stop-opacity="0"/></radialGradient>
<g id="chip"><path d="M-14 -12L18 -7L-5 17Z" fill="url(#foil)"/><path d="M-14 -12L-4 -2L-5 17Z" fill="#efe6ff" opacity=".64"/><path d="M-4 -2L18 -7L-5 17Z" fill="#7472d6" opacity=".68"/><path d="M-14 -12L18 -7" fill="none" stroke="#c9e8ff" stroke-width=".7"/></g>
<linearGradient id="frost" x1=".18" y1="0" x2=".66" y2="1"><stop stop-color="#dbf4ff"/><stop offset=".42" stop-color="#a0b8fa" stop-opacity=".43"/><stop offset="1" stop-color="#8b75c7" stop-opacity=".11"/></linearGradient>
<g id="sliver"><path d="M-21 -6L19 -13L3 14Z" fill="url(#frost)"/><path d="M-21 -6L8 -3L3 14Z" fill="#9887d3" opacity=".48"/><path d="M8 -3L19 -13L3 14Z" fill="#e3edff" opacity=".7"/><path d="M-21 -6L19 -13L8 -3" stroke="#d2eaff" stroke-width=".68" fill="none"/></g>
<g id="prism"><path d="M-18 -7L7 -16L14 17Z" fill="url(#ink)" opacity=".2"/><path d="M-18 -7L7 -16L14 17Z M-18 -7L3 -3L7 -16M3 -3L14 17" stroke="url(#ink)" stroke-width=".88" fill="none"/></g>
<g id="star"><circle r="28" fill="url(#glow)"/><circle r="1.5" fill="white"/><path d="M0 -11Q.55 -.7 6 0Q.56 1 0 11Q-.4 .55 -6 0Q-.48 -.5 0 -11" fill="#edeaff"/></g>
<pattern id="dot" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(-26)"><circle r="1.18" cx="3" cy="3" fill="#e5dcff"/></pattern>
<linearGradient id="mesh" x2=".77" y2=".54"><stop stop-color="white"/><stop offset=".36" stop-color="#fff" stop-opacity=".48"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="halftone"><path d="M0 0H480V350H0Z" fill="url(#mesh)"/></mask>
</defs>`;
const svg=(s,h=960)=>'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="'+h+'" viewBox="0 0 480 '+h+'">'+defs+s+'</svg>';
const icon=(id,x,y,n=1,angle=0,o=1)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') rotate('+angle+') scale('+n+')" opacity="'+o+'"/>';
const dot=(x,y,n,o)=>'<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(n)+'" fill="#d4d8ff" opacity="'+f(o)+'"/>';
function grains(n,seed,h=960){
 const r=random(seed);
 return Array.from({length:n},()=>dot(r()*480,r()*h,.34+.95*r()**4,.09+.27*r())).join('')
}
function seq(arr,id='chip'){return arr.map(v=>icon(id,...v)).join('')}
function beam(pts,o,col='url(#foil)'){return '<path d="'+pts+'" opacity="'+o+'" fill="'+col+'"/>'}
function line(pts,o,w=1,col='url(#ink)'){return '<path d="'+pts+'" opacity="'+o+'" fill="none" stroke="'+col+'" stroke-width="'+w+'"/>'}
const mesh='<path d="M0 0H480V350H0Z" fill="url(#dot)" mask="url(#halftone)" opacity=".24"/>';
const corner='<g transform="translate(480 960) rotate(180)">'+mesh+'</g>';
// A reflected cut and a quieter echo. Keep the navigation rail legible.
const sky=grains(99,25,580)+mesh+
 beam('M-45 106L314 -62L123 97L0 277Z',.073)+
 beam('M-6 262L289 -34L203 -15Z',.15)+line('M0 209L241 0',.19)+
 beam('M-8 289L172 103L117 154Z',.075)+
 seq([[99,198,1.08,-40,.43],[139,156,.31,9,.4],[261,68,.24,20,.42],[57,410,.23,77,.24],[228,310,.31,7,.22]])+
 seq([[68,271,.36,46,.36],[250,197,.26,-9,.43],[378,91,.91,41,.39],[176,442,.59,28,.34],[111,479,.18,18,.4]],'sliver')+
 seq([[216,79,1.09,26,.44],[303,337,.46,6,.38]],'prism')+
 seq([[167,128,.81,0,.55],[100,329,.41,0,.34],[271,48,.32,0,.39],[229,381,.37,0,.48]],'star');
save('thread-sky.svg',svg(sky,580));

const bank=grains(74,851,380)+
 beam('M-26 189L127 248L-45 407Z',.16)+beam('M-26 189L127 248L49 269Z',.22)+
 beam('M127 248L75 387H45Z',.13)+
 line('M0 199L127 248L33 332',.15)+line('M0 381L312 76',.11)+
 seq([[130,216,.3,8,.4],[215,148,.76,-20,.36],[243,124,.18,87,.44],[331,36,.31,41,.28]])+
 seq([[146,170,.43,7,.32],[315,60,.54,-20,.41],[74,98,.86,-43,.52],[207,315,.23,38,.49]],'sliver')+
 seq([[184,268,.73,-63,.46],[96,56,.3,-10,.35]],'prism')+
 seq([[85,142,.6,0,.44],[218,295,.51,0,.56]],'star');
save('thread-bank.svg',svg(bank,380));

// Reuse the home artwork, including the door's painted panel and its reflection.
const stage=fs.readFileSync(file('stage.svg'),'utf8');
const pathA=stage.indexOf('<path d="M1080 552h45'),pathB=stage.indexOf('<defs><path id="shore"');
if(pathA<0||pathB<0)throw Error('Check the lake source paths before rebuilding the thread');
const door=stage.slice(pathA,pathB).replace(/<path d="M0 533H1200V900H0Z"[^>]*\/>/g,'');
const paint=stage.substring(stage.lastIndexOf('<defs>',stage.indexOf('<linearGradient id="chalk"')),stage.indexOf('</defs>',stage.indexOf('<linearGradient id="chalk"'))+7);
if(!paint.startsWith('<defs>'))throw Error('Missing chalk');
const placid='<defs><radialGradient id="wh"><stop stop-color="#c6b6ef" stop-opacity=".5"/><stop offset="1" stop-color="#aa9bec" stop-opacity="0"/></radialGradient></defs>';
const shore=grains(164,463)+paint+placid+'<ellipse cx="307" cy="716" rx="305" ry="156" fill="url(#wh)" opacity=".44"/>'+
 '<ellipse cx="318" cy="712" rx="210" ry="13" fill="url(#wh)" opacity=".45"/>'+
 beam('M140 712L268 650L354 712Z',.15)+beam('M293 712L413 595L528 710Z',.18)+beam('M413 595L398 709L525 710Z',.18,'#13132a')+
 '<g transform="translate(-846 87) scale(1.06 1.13)" opacity=".68">'+door+'</g>'+
 // Let the stepping stones emerge from the dark foreground.
 beam('M103 957L480 826V960H79Z',.54,'#15182a')+
 beam('M490 764L264 912L488 819Z',.14)+beam('M264 912L431 840L480 780Z',.105)+
 beam('M430 840L480 815V918Z',.13)+line('M162 945L480 815',.17)+
 '<g opacity=".66">'+corner+'</g>'+
 seq([[258,565,.39,-40,.45],[291,536,.75,4,.53],[421,458,.23,12,.5],[391,662,.31,-30,.52],[337,510,.19,8,.56],[179,757,.38,-32,.32],[401,796,.47,-22,.34]])+
 // A much dimmer reflection above the door, behind the optional inspector.
 seq([[456,104,2.04,37,.1],[338,184,.41,-25,.34],[321,216,.18,78,.38],[182,300,.51,-9,.24]],'sliver')+
 seq([[421,151,.61,-33,.19],[278,283,.24,-17,.35]],'prism')+
 seq([[367,161,.36,0,.44],[264,300,.25,0,.4]],'star')+
 seq([[417,340,1.14,-55,.39],[366,374,.46,9,.48],[380,299,.24,14,.33],[222,443,.83,22,.34],[320,621,.16,-29,.53],[285,831,.53,-8,.29],[414,883,.24,41,.52]],'sliver')+
 seq([[276,410,.66,9,.4],[378,533,1.05,65,.37],[221,552,.28,28,.49]],'prism')+
 seq([[280,588,.47,0,.65],[349,467,.73,0,.6],[183,765,.44,0,.37],[376,685,.28,0,.52],[390,820,.51,0,.61],[379,321,.4,0,.46]],'star');
save('thread-shore.svg',svg(shore));

// Distances beyond the shoreline. Keep the tile at CSS pixel scale, even on
// portrait and ultra-wide monitors. Light comes in pockets, not uniform noise.
function depth(){
 const rnd=random(2511),w=1024,h=784;
 const dust=Array.from({length:7},(_,i)=>{
   let path='';
   for(let k=0;k<(i<4?86:32);k++){
     const x=f(4+rnd()*(w-8)),y=f(4+rnd()*(h-8));
     path+='M'+x+' '+y+'h.01';
   }
   return '<path d="'+path+'" stroke="'+(i%3?'#242747':'#242943')+'" stroke-linecap="round" stroke-width="'+f(1+i*.23)+'" opacity="'+f(.24+i*.061)+'"/>';
 }).join('');
 const islands=[[244,241,260,79,-33,.83],[721,564,300,87,-33,.94],[802,84,165,41,-33,.78],[128,637,193,61,-33,.54],[508,409,276,91,-33,.6],[555,179,175,43,-33,.46],[309,636,214,64,-33,.47],[806,301,215,48,-33,.48]];
 const mask=islands.map(([x,y,a,b,t,o])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" transform="rotate('+t+' '+x+' '+y+')" fill="url(#soft)" opacity="'+o+'"/>').join('');
 // A diagonal veil and distant facets share the fixed grain tile. Each spot
 // fades out inside the tile. The brightest face stays close to the night sky.
 const veil=[
   [366,455,346,86,-29,.32],[526,412,386,121,-18,.31],
   [712,325,281,63,-31,.29],[324,194,259,54,-21,.41],
   [671,600,303,78,-26,.28]
 ].map(([x,y,rx,ry,t,o])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" transform="rotate('+t+' '+x+' '+y+')" fill="url(#mist)" opacity="'+o+'"/>').join('');
 const shards=[
   [170,255,.87,11],[310,151,.58,-29],[362,103,.29,9],[648,83,.87,-18],
   [195,485,.43,-38],[251,467,.87,20],[388,425,.39,-20],[453,400,.24,11],
   [570,455,.71,-42],[608,437,.26,26],[750,376,1.03,18],[802,276,.55,18],
   [318,654,1.13,-32],[403,611,.5,7],[734,607,.44,-18],[870,582,.77,27]
 ].map(([x,y,n,a])=>icon('far',x,y,n,a,.48)).join('');
 const distance='<defs><g id="far"><path d="M-15 -6L14 -9L3 13Z" fill="#2a2c4b"/><path d="M-15 -6L4 -2L3 13Z" fill="#242943"/><path d="M4 -2L14 -9L3 13Z" fill="#333153" opacity=".65"/></g><radialGradient id="mist"><stop stop-color="#333158"/><stop offset=".58" stop-color="#333158" stop-opacity=".37"/><stop offset="1" stop-color="#333158" stop-opacity="0"/></radialGradient></defs>';
 const flecks=[[86,138],[194,481],[340,295],[207,267],[464,82],[553,599],[734,364],[703,524],[796,681],[918,185],[940,490],[407,729]];
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+
  '<defs><pattern id="stars" width="15" height="15" patternTransform="rotate(-33)" patternUnits="userSpaceOnUse"><path d="M7.5 5.9L9 7.5L7.5 9.1L6 7.5Z" fill="#272c4f"/></pattern>'+
  '<radialGradient id="soft"><stop stop-color="white"/><stop offset=".5" stop-color="white" stop-opacity=".54"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>'+
  '<mask id="drift">'+mask+'</mask></defs><rect width="100%" height="100%" mask="url(#drift)" fill="url(#stars)" opacity=".86"/>'+
  distance+veil+shards+dust+flecks.map(([x,y],i)=>'<g transform="translate('+x+' '+y+') scale('+f(.52+.54*rnd())+')" opacity=".63"><circle r="8" fill="url(#mist)" opacity=".23"/><path d="M0 -4L.67 -.65L3 0L.67 .65L0 4L-.67 .65L-3 0L-.67 -.65Z" fill="#2a2d4e"/></g>').join('')+'</svg>';
}
save('thread-depth.svg',depth());
// Only the suspended facets and light on the water move. The door, the steps,
// and the grain remain fixed. These two cropped layers fit inside the margins.
const glints=(s,w,h)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'">'+defs+s+'</svg>';
const float=seq([[94,82,1.08,54,.65],[169,108,.43,-32,.54],[43,41,.24,-5,.61]],'sliver')+
 seq([[118,46,.47,6,.45],[215,114,.22,-4,.43]])+
 seq([[57,115,.41,13,.55],[130,77,.66,0,.7]],'star')+
 '<circle cx="90" cy="82" r="46" fill="url(#glow)" opacity=".36"/>';
save('thread-float.svg',glints(float,240,160));
const lake='<ellipse cx="176" cy="66" rx="153" ry="47" fill="url(#glow)" opacity=".5"/>'+
 '<ellipse cx="174" cy="66" rx="134" ry="5" fill="url(#glow)" opacity=".87"/>'+
 '<ellipse cx="175" cy="73" rx="19" ry="35" fill="url(#glow)" opacity=".32"/>'+
 seq([[109,76,.48,0,.61],[199,65,.8,0,.86],[224,53,.31,0,.7],[66,62,.28,0,.56]],'star');
save('thread-echo.svg',glints(lake,320,112));
