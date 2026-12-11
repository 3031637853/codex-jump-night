// Source for build-tap.py. Runtime rotation and reflection are applied to the whole burst.
  const animations=[];
  function layer(size,css,frames,duration){
   const el=document.createElement('i');
   el.style.cssText='position:absolute;box-sizing:border-box;pointer-events:none;opacity:0;width:'+size+'px;height:'+size+'px;top:'+(-size/2)+'px;left:'+(-size/2)+'px;'+css;
   box.append(el);
   animations.push(el.animate(frames,{duration,fill:'both'}).finished);
  }
  // CN 6.4.0, solo show menu. Two hollow ripples thin as the outer rim turns white.
  // Keep the centre clear and let the largest translucent shards outlive the rings.
  const rim=(offset,scale,width,borderColor,opacity)=>({
    offset,transform:'scale('+scale+')',borderWidth:width+'px',borderColor,opacity
  });
  const circle='border:solid transparent;border-radius:50%;background:none';
  layer(78,circle,[
    rim(0,.24,12,'#68e8db',.24),rim(.17,.86,6.4,'#68e8db',.42),
    rim(.34,.95,4.3,'#8ff8e9',.62),rim(.55,.985,1.9,'#f9ffff',.98),
    rim(.75,1,1,'#f6ffff',.57),rim(1,1.015,1,'#fff',0)
  ],406);
  layer(54,circle,[
    rim(0,.12,10,'#66e9df',.24),rim(.2,.69,4.7,'#74e6de',.48),
    rim(.46,.9,1.7,'#81fff1',.87),rim(.72,1,1,'#6af8e7',.56),
    rim(1,1.03,1,'#70fff0',0)
  ],381);
  layer(10,'border-radius:50%;background:#90ffed',[
    {opacity:.32,transform:'scale(.6)'},{opacity:.18,transform:'scale(1.18)',offset:.38},{opacity:0,transform:'scale(1.35)'}
  ],210);
  // CN 6.4.0, sampled every 20 ms. The small edge-on flakes open first.
  // Flight settles early. Foil highlights pass across the faces independently.
  const turn=0,flip=1;
  const radians=turn*Math.PI/180,cos=Math.cos(radians),sin=Math.sin(radians);
  const translate=(x,y,k)=>'translate('+((x*cos-y*sin*flip)*k)+'px,'+((x*sin+y*cos*flip)*k)+'px)';
  const foil=[
    ['#937afa','#53cffc','#82fff1','#ceff74','#40beca'],
    ['#9d68cd','#fc84bb','#ffbbdc','#ffb8d6','#ea85c7'],
    ['#8774dc','#94baff','#bcffff','#a4ffe2','#847ced'],
    ['#ee91b9','#ffc46e','#fffcb2','#eeffbc','#f39dc9']
  ];
  // x, y relative to the ripple, edge length, palette, tip rotation,
  // time of the edge-on pose, final fold, lifetime. Negative times start face-on.
  for(const [x,y,size,c,tilt,edge,end,life] of [
    [32,33,23,0,-14,-8,174,544],[41,37,9,1,164,72,132,335],
    [13,48,18,3,169,19,166,405],[4,42,7,3,34,54,155,328],
    [-43,7,20,2,23,5,148,362],[25,-33,24,2,162,-30,114,370],
    [54,-14,23,1,-16,33,165,509],[55,1,7,1,-12,63,152,382],
    [43,-40,15,1,9,-8,97,392]
  ]){
    const [a,b,c1,d,e]=foil[c],glint=[.38,.10,.32,.16][c];
    // Two oblique colour fields and a narrow moving reflection. The folding
    // axis passes through the centroid, so the chip stays put as its face turns.
    const css='clip-path:polygon(1% 22%,99% 22%,50% 99%);transform-origin:50% 50%;'+
      'background:linear-gradient(118deg,transparent 30%,#ffffff16 42%,#ffffffce 49%,#ffffff3b 54%,transparent 65%) 0 0/300% 100%,'+
      'linear-gradient(27deg,'+a+' 3%,transparent 53%,'+d+' 83%),'+
      'linear-gradient(115deg,'+e+' 8%,'+b+' 34%,'+c1+' 52%,'+d+' 68%,'+a+' 92%) 0 0/140% 100%';
    const frames=[];
    const clamp=n=>Math.min(1,Math.max(0,n));
    const times=new Set([0,16,32,55,90,125,180,245,life-90,life]);
    if(edge>0)for(const t of [edge-13,edge,edge+14,edge+52])if(t>0)times.add(t);
    for(const t of [...times].sort((a,b)=>a-b)){
      const k=t/life,travel=.43+.54*(1-Math.exp(-t/26))+.045*k;
      const fold=t<edge?90-38*(1-t/edge):90+(end-90)*(1-Math.exp(-(t-edge)/43));
      // The cyan face catches light after the rim peaks. The upper sliver
      // flashes immediately, while the pink face stays softly tinted.
      const sweep=clamp(c===0?(t-55)/330:(c===2&&y<0) ? .4+t/185:(t-edge+14)/145);
      const shine=Math.sin(Math.PI*sweep);
      const opacity=clamp(t/29)*(.45+shine*glint)*clamp((1-k)/.31);
      frames.push({offset:k,opacity,backgroundPosition:(100-100*sweep)+'% 0,0 0,'+(18+55*sweep)+'% 0',
        transform:translate(x,y,travel)+' rotate('+(turn+flip*(tilt-16*(1-travel)))+'deg) rotateY('+
          (flip*fold)+'deg) scale('+(.46+.54*clamp(t/60))+')'});
    }
    layer(size,css,frames,life);
  }
  for(const [x,y,n,angle] of [[-49,7,23,19],[-23,-31,12,29],[23,-21,18,28],[42,-37,12,99],[40,36,10,95]]){
    const streak=(offset,k,scale,opacity)=>({offset,opacity,transform:translate(x,y,k)+' rotate('+(turn+flip*angle)+'deg) scale('+scale+')'});
    layer(n,'background:linear-gradient(90deg,#75fff000,#d7ffff 64%,#ffc2eb);clip-path:polygon(0 50%,82% 44%,100% 50%,82% 56%)',
      [streak(0,.42,.2,0),streak(.26,.77,1,.95),streak(.6,.98,.62,.63),streak(1,1.09,.1,0)],168);
  }
