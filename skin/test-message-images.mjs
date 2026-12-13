// Codex 26.1209, long conversation → single Markdown image. Native wide media
// can extend past the 736px column even with max-width:100% on the image itself.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {expand} from './library.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const css=name=>expand(readFileSync(new URL(name,import.meta.url),'utf8'));
const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']});
try{
 const native=String.raw`
   *{box-sizing:border-box}body,p{margin:0}
   main{container-type:inline-size}article{width:min(736px,100% - 48px);margin:auto}
   [data-wide-markdown-block]{width:max(100%,min(56rem,50cqi + 50% - 16px,100cqi - 48rem + 72px));max-width:none}
   [data-message-image]{display:inline-block;max-width:100%;padding:0;border:0;vertical-align:top}
   [data-message-image] img{display:block;width:auto;height:auto;max-width:100%;max-height:10rem;object-fit:contain}
   [data-markdown-image-grid]{display:flex;flex-wrap:wrap;gap:12px}
   blockquote{margin:0 24px}
   dialog img{display:block;width:900px}
 `;
 const image=(w,h)=>'<button data-message-image><img src="data:image/svg+xml,'+
   encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="teal"/></svg>')+'"></button>';
 const wide=(kind,body)=>'<p data-wide-markdown-block="true" data-wide-markdown-block-kind="'+kind+'">'+body+'</p>';
 const strip=wide('image',image(1732,258));
 const page=await browser.newPage({viewport:{width:1562,height:980},deviceScaleFactor:1.5});
 await page.setContent('<!doctype html><html class="dark"><style>'+native+'</style>'+
   '<main data-app-shell-main-surface><article data-markdown-text-style="assistant-message" class="markdown">'+
   '<p>正文</p>'+strip+wide('image',image(48,32))+wide('image',image(200,1200))+
   '<blockquote>'+strip+'</blockquote><p data-markdown-image-grid>'+image(170,120)+image(150,140)+'</p>'+
   wide('table','table')+wide('mermaid','diagram')+'</article>'+
   '<footer><img width="72" height="72" alt=""></footer></main><dialog><img alt=""></dialog></html>');
 await page.evaluate(async()=>{
   await Promise.all([...document.querySelectorAll('[data-message-image] img')].map(i=>i.decode()));
   document.querySelector('button').onclick=()=>document.querySelector('dialog').showModal();
 });
 const measure=()=>page.evaluate(()=>{
   const width=s=>document.querySelector(s).getBoundingClientRect().width;
   const images=[...document.querySelectorAll('[data-message-image] img')].map(i=>{
     const wrap=i.closest('p'),w=wrap.parentElement,area=w.getBoundingClientRect(),s=getComputedStyle(w);
     const l=area.left+parseFloat(s.paddingLeft),r=area.right-parseFloat(s.paddingRight),b=i.getBoundingClientRect();
     const edge=[i,i.parentElement,wrap].map(x=>x.getBoundingClientRect());
     return {w:b.width,h:b.height,available:r-l,excess:Math.max(...edge.flatMap(x=>[l-x.left,x.right-r]))}
   });
   return {images,ref:width('article > p'),table:width('[data-wide-markdown-block-kind=table]'),
     diagram:width('[data-wide-markdown-block-kind=mermaid]'),attachment:width('footer img')};
 });
 const before=await measure();
 assert.equal(before.ref,736);assert.equal(before.images[0].w,866,'Native overflow case must reproduce');
 const common=css('style.css');
 for(const band of ['mmj','n25']){
   await page.evaluate(({band,common,theme})=>{
     document.documentElement.dataset.jnBand=band;
     document.adoptedStyleSheets=[common,theme].map(c=>{const s=new CSSStyleSheet();s.replaceSync(c);return s});
   },{band,common,theme:css('../themes/'+band+'/theme.css')});
   for(const width of [1562,1080,766,508,350]){
     await page.setViewportSize({width,height:980});
     const {images,ref,table,diagram,attachment}=await measure();
     for(const im of images)assert.ok(im.excess<.6,JSON.stringify({band,width,im}));
     // Intrinsic image scaling can round down to a fractional CSS pixel.
     assert.ok(Math.abs(images[0].w-ref)<.25);
     assert.equal(images[1].w,before.images[1].w);assert.equal(images[2].h,before.images[2].h);
     assert.ok(Math.abs(images[0].h-ref*258/1732)<.1);
     assert.equal(attachment,72);
     if(width===1562){
       assert.equal(table,before.table);assert.equal(diagram,before.diagram);
       assert.equal(ref,736);
       await page.locator('button').first().click();
       assert.equal(await page.locator('dialog[open] img').evaluate(i=>i.offsetWidth),900);
       await page.keyboard.press('Escape');
     }
   }
 }
 console.log('PASS 866 → 736, both bands, 5 widths at DPR 1.5, narrow quote, grid, original proportions and viewer');
}finally{await browser.close()}
