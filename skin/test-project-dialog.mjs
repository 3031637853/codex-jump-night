// Codex 26.1218: the project name is a labelled segmented input. The new
// project form can render before the source-folder controls arrive.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {apply,css} from './style.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'msedge',args:['--mute-audio','--disable-gpu']});
const output=process.argv[2],errors=[],data=css();
try{
 const p=await browser.newPage({viewport:{width:640,height:450},reducedMotion:'reduce'});
 p.setDefaultTimeout(4000);
 p.on('pageerror',e=>errors.push(e.message));
 await p.setContent(`<!doctype html><html data-theme="dark"><style>
   *{box-sizing:border-box}body{margin:0;background:#121b26;color:#edf2f7;font:13px/20px "Segoe UI","Microsoft YaHei UI",sans-serif}
   .codex-dialog{background:#2d3e4c;width:min(512px,92vw);margin:40px auto;position:relative;border-radius:16px}
   header,footer{padding:16px;display:flex;align-items:center}header{height:52px}footer{justify-content:flex-end}
   h2{margin:0;font:normal 18px/28px "Microsoft YaHei UI"}
   fieldset{min-width:0;border:0;margin:0;padding:8px 16px 0;display:flex;flex-direction:column;gap:8px}
   .border{border:1px solid #ffffff24;background:#2d2d2d;border-radius:10px}
   .name{display:flex;align-items:center;height:40px;gap:8px;overflow:hidden}
   .name button{border-right:1px solid #ffffff24;height:100%;width:40px}
   input,button{color:inherit;background:transparent;border:0;font:inherit}
   input{flex:1;min-width:0;height:100%;padding:0;outline:none}
   .border[aria-invalid=true]{border-color:#ff7087}
   .select-none{display:flex;flex-direction:column;gap:12px;align-items:center;padding:24px}
   button{cursor:pointer;position:relative;padding:0 12px;height:24px}
   button > span{position:relative}svg{vertical-align:middle;width:15px;height:15px;fill:none;stroke:currentColor}
   button[type=submit]{height:36px;padding-inline:12px}
   .bg-primary-solid{background:white;color:#2d3e4c}
   .add{background:#404040}
   button[data-variant]::before{content:"";position:absolute;inset:0;background:var(--button-background-color);border-radius:inherit}
   button[data-variant]:enabled:hover::before{background:var(--button-background-color-hover)}
   button[data-variant]:focus-visible::after{content:"";position:absolute;inset:0;outline:2px solid currentColor}
   .close{position:absolute;right:4px;top:15px}
 </style><body></body></html>`);
 const field='<svg viewBox="0 0 16 16"><path d="M1.5 4a1 1 0 0 1 1-1H6l2 2h5.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1ZM2 7h12"/></svg>';
 const form=`<div class="codex-dialog" role="dialog"><form>
   <header><h2 class="text-heading-sm">创建项目</h2></header>
   <fieldset><label for="chatgpt-project-name">项目名称</label>
    <div class="name border bg-primary-soft"><button type="button" aria-haspopup="menu">${field}</button>
    <input type="text" name="project-name" id="chatgpt-project-name" placeholder="哥本哈根之旅"></div>
   </fieldset>
   <footer><button class="bg-primary-solid text-primary-solid" type="submit">创建项目</button></footer>
 </form><button type="button" class="close">×</button></div>`;
 const folders=`<fieldset id="folders"><span>源文件夹</span>
   <div class="border divide-y overflow-y-auto bg-primary-soft"><div class="p-6 select-none">
     <button type="button" aria-haspopup="menu" data-state="closed">在此电脑上添加文件夹 ﹀</button>
     <button class="add" type="button">${field} 添加</button>
   </div></div></fieldset>`;
 const qs=q=>p.locator(q);
 const prop=(q,name,pseudo)=>qs(q).evaluate((el,[key,part])=>getComputedStyle(el,part)[key],[name,pseudo]);
 const wait=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
 await p.evaluate(apply,data);
 await p.evaluate(form=>document.body.insertAdjacentHTML('beforeend',form),form);
 await wait();
 const checkTitle=async()=>assert.match(await prop('h2','backgroundImage'),/data:image\/svg/);
 await checkTitle();
 await p.evaluate(f=>document.querySelector('footer').insertAdjacentHTML('beforebegin',f),folders);
 const submit='button[type=submit]',add='button.add',picker='#folders [aria-haspopup]';
 const paints=new Set();
 for(const band of ['mmj','n25','mmj']){
   await p.evaluate(apply,{...data,prefs:{schema:1,band}});
   const accent=band==='mmj'?'rgb(153, 238, 221)':'rgb(197, 189, 255)';
   await qs('input').focus();await wait();
   assert.equal(await qs('html').getAttribute('data-jn-band'),band);
   await checkTitle();
   const panel=await prop('.codex-dialog','backgroundImage');
   assert.match(panel,/linear-gradient/);paints.add(panel);
   assert.equal(await prop('.name','borderTopColor'),accent);
   assert.equal(await prop('.name','outlineStyle'),'none');
   assert.notEqual(await prop('.name','backgroundColor'),'rgb(45, 45, 45)');
   assert.equal(await prop('.divide-y','borderTopStyle'),'dashed');
   assert.match(await prop('.divide-y','backgroundImage'),/radial-gradient/);
   assert.equal(await prop(submit,'backgroundColor'),accent);
   assert.equal(await prop(add,'color'),accent);
   assert.notEqual(await prop(add,'backgroundColor'),'rgb(64, 64, 64)');
   assert.equal(await prop(picker,'backgroundColor'),'rgba(0, 0, 0, 0)');
   if(output)await p.screenshot({path:join(output,band+'-project-dialog.png')});
   await qs('input').fill('作品集');
   await qs(add).focus();await wait();await checkTitle();
   assert.notEqual(await prop('.name','borderTopColor'),accent);
   await qs(submit).hover();
   assert.notEqual(await prop(submit,'backgroundColor'),accent);
   await p.mouse.move(1,1);
   await qs(submit).evaluate(e=>e.disabled=true);
   assert.equal(await prop(submit,'opacity'),'0.58');
   await qs(submit).evaluate(e=>e.disabled=false);
   await qs('input').fill('');
 }
 assert.equal(paints.size,2);
 await qs(submit).evaluate(el=>{el.className='';el.dataset.variant='solid';el.innerHTML='<span>创建项目</span>'});
 assert.equal(await prop(submit,'backgroundColor','::before'),'rgb(153, 238, 221)');
 await qs(submit).focus();
 assert.equal(await prop(submit,'outlineStyle','::after'),'solid');
 await qs('.divide-y').evaluate(e=>e.innerHTML='<div>作品集</div>');
 await wait();await checkTitle();
 assert.equal(await prop('.divide-y','borderTopStyle'),'solid');
 await qs('.name').evaluate(el=>{el.setAttribute('aria-invalid','true');el.querySelector('input').setAttribute('aria-invalid','true')});
 await qs('input').focus();await wait();
 assert.equal(await prop('.name','borderTopColor'),'rgb(255, 112, 135)');
 await p.setViewportSize({width:360,height:480});
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 // The previous version uses a generic placeholder and .heading-dialog.
 await qs('form').evaluate(el=>{
   el.querySelector('fieldset').innerHTML='<div class="border"><input placeholder="项目名称"></div>';
   el.querySelector('h2').className='heading-dialog';
   el.querySelector('footer').innerHTML='<button type="submit">创建项目</button>';
 });
 await wait();await checkTitle();
 assert.equal(await prop(submit,'backgroundColor'),'rgb(153, 238, 221)');
 // Other forms, even with the same field, must keep their native buttons.
 await qs('#folders').evaluate(e=>e.remove());await wait();
 assert.equal(await prop('h2','backgroundImage'),'none');
 await qs('.codex-dialog').evaluate(e=>e.remove());
 await p.evaluate(form=>document.body.insertAdjacentHTML('beforeend',form),form);
 await p.emulateMedia({forcedColors:'active'});await wait();
 assert.equal(await prop('h2','backgroundImage'),'none');
 assert.deepEqual(errors,[]);
 console.log('PASS project dialog: local/cloud, theme switch, validation, native buttons, 26.1201 fallback and isolation');
}finally{await browser.close()}
