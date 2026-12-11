import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'jn-upgrade-'));
const env={...process.env,APPDATA:tmp,HOME:tmp,XDG_CONFIG_HOME:tmp};
const home=path.join(tmp,process.platform==='win32'?'JumpNight':process.platform==='darwin'?'Library/Application Support/JumpNight':'jump-night');
const write=(f,s)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)};
const read=f=>fs.readFileSync(f,'utf8');
try{
 for(const v of ['0.1','0.2','0.3.0-dev.1','0.3.0-dev.2']){
   const d=path.join(tmp,'old'+v),dest=path.join(tmp,'new'+v),cfg=path.join(dest,'art/media.json');
   const run=()=>execFileSync(process.execPath,[path.join(dest,'skin/upgrade.mjs'),d],{env,stdio:'pipe'});
   for(const f of ['skin/upgrade.mjs','skin/library.mjs','skin/legacy.json','themes/mmj/theme.json','art/media.json'])write(path.join(dest,f),read(path.join(root,f)));
   write(path.join(d,'skin/style.mjs'),v==='0.1'?'// media.json stickers albums':"export const version='"+(v==='0.2'?'0.2.0':v)+"'");
   write(path.join(d,'art/media.json'),JSON.stringify({albums:'random',events:{start:'新图.png',done:'01-done.png',wait:''},other:5}));
   write(path.join(d,'art/albums/01-four.webp'),'replacement');
   write(path.join(d,'art/stickers/新图.png'),'new');
   write(path.join(d,'art/stickers/01-done.png'),'mine');
   write(path.join(dest,'art/stickers/新图.png'),'existing');
   if(v==='0.3.0-dev.1'){
     write(path.join(home,'stickers/个人.png'),'personal');
     write(path.join(home,'audio/成功.mp3'),'sound');
     write(path.join(home,'preferences.json'),JSON.stringify({schema:1,updates:false,themes:{mmj:{pool:['user/个人.png']}},voices:{'user/个人.png':'user/成功'}}));
   }
   run();
   const x=JSON.parse(read(cfg));
   assert.equal(x.albums,'random');assert.equal(x.events.wait,'');assert.equal(x.other,5);
   assert.equal(read(path.join(dest,'art/stickers',x.events.start)),'new');
   assert.equal(read(path.join(dest,'art/stickers/新图.png')),'existing');
   if(v==='0.3.0-dev.1'){
     assert.deepEqual(x.pool,['个人.png']);assert.equal(x.voices['个人.png'],'成功');
     assert.deepEqual(JSON.parse(read(path.join(home,'preferences.json'))),{schema:1,updates:false});
   }
   x.pool=[];write(cfg,JSON.stringify(x));run();assert.deepEqual(JSON.parse(read(cfg)),x);
   execFileSync(process.execPath,['--input-type=module','-e',`import {job} from './skin/library.mjs';
     if(!job('change',{band:'mmj',key:'events',id:'start',value:'01-done.png'}))throw Error();
     if(job('catalog').settings.other!==5)throw Error();`],{cwd:dest,env});
   assert.equal(JSON.parse(read(cfg)).events.start,'01-done.png');
 }
 console.log('Single media file, directory collisions, split-profile import, repeat upgrade and field merge passed.');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
