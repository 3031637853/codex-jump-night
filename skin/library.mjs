import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url));
export const home=process.platform==='win32'?path.join(process.env.APPDATA||os.homedir(),'JumpNight'):
 process.platform==='darwin'?path.join(os.homedir(),'Library/Application Support/JumpNight'):
 path.join(process.env.XDG_CONFIG_HOME||path.join(os.homedir(),'.config'),'jump-night');
const file=path.join(home,'preferences.json');
const valid=x=>x&&typeof x==='object'&&!Array.isArray(x);
function parse(f){
 try{const x=JSON.parse(fs.readFileSync(f,'utf8'));if(valid(x)&&Number.isInteger(x.schema))return x}catch{}
}
export function preferences(){
 const x=parse(file)??parse(file+'.bak');
 return x?.schema===1?x:{schema:1};
}
export const art=path.join(root,'art'),mediaFile=path.join(art,'media.json');
export function writeJSON(target,value){
 const temp=target+'.'+randomUUID();
 try{
   fs.writeFileSync(temp,JSON.stringify(value,null,2)+'\n',{flag:'wx',mode:0o600});
   fs.renameSync(temp,target);
 }finally{fs.rmSync(temp,{force:true})}
}
function save(value){
 if(!valid(value)||value.schema!==1||preferences().schema>1||parse(file)?.schema>1)return false;
 fs.mkdirSync(home,{recursive:true});
 writeJSON(file,{schema:1,band:value.band,updates:value.updates});
 return true;
}
function readMedia(){
 const data=JSON.parse(fs.readFileSync(mediaFile,'utf8').replace(/^\uFEFF/,''));
 if(!valid(data))throw Error('Invalid media.json');
 return data;
}
// Merge only the edited field so a separate editor's unrelated changes survive.
function change({band,key,id,value}){
 if(!bands.some(b=>b.id===band)||!['art','pool','albums','stickers','voices','events'].includes(key))return false;
 const data=readMedia();
 const target=band==='mmj'||key==='voices'?data:((data.themes??={})[band]??={});
 if(['voices','events'].includes(key)){
   if(typeof id!=='string'||['__proto__','constructor','prototype'].includes(id))return false;
   const map=target[key]??={};
   if(value==null)delete map[id];else if(typeof value==='string')map[id]=value;else return false;
 }else if(value==null)delete target[key];
 else if(['art','pool'].includes(key)?Array.isArray(value)&&value.every(x=>typeof x==='string'):['cycle','random'].includes(value))target[key]=value;
 else return false;
 writeJSON(mediaFile,data);return true;
}
const dirs={albums:/\.(png|webp|jpe?g|gif|avif)$/i,stickers:/\.(png|webp|jpe?g|gif|avif)$/i,audio:/\.mp3$/i};
function files(kind){
 const dir=path.join(art,kind);
 try{return fs.readdirSync(dir,{withFileTypes:true}).filter(x=>x.isFile()&&dirs[kind].test(x.name)).map(x=>({
   name:(kind==='audio'?x.name.slice(0,-4):x.name),file:path.join(dir,x.name)
 })).sort((a,b)=>a.name.localeCompare(b.name,'zh-CN',{numeric:true}))}catch{return []}
}
export const names=kind=>files(kind).map(x=>x.name);
function readAsset(kind,f){
 const data=fs.readFileSync(f.file).toString('base64');
 return kind==='audio'?data:'data:image/'+path.extname(f.file).slice(1).toLowerCase().replace(/^jpg$/,'jpeg')+';base64,'+data;
}
// Iterate only files from our own directory. A missing/unreadable file should not
// prevent the rest of the theme from opening.
export function readSelected(kind,selected){
 const data=new Map();
 for(const f of files(kind)){
   if(selected&&!selected.has(f.name))continue;
   try{data.set(f.name,readAsset(kind,f))}catch{console.warn('Skipped unavailable file',kind,f.name)}
 }
 return data;
}
export function audioCatalog(lazy,selected=new Set(['tap','menu','send','notice','back'])){
 const audio=readSelected('audio',lazy?selected:null);
 return Object.fromEntries(files('audio').map(f=>[f.name,audio.get(f.name)??true]));
}
export function asset(kind,name){
 const f=files(kind).find(x=>x.name===name);
 return f?readAsset(kind,f):null;
}
export function job(op,arg){
 try{
   if(op==='catalog')return {albums:names('albums'),stickers:names('stickers'),audio:names('audio'),settings:readMedia()};
   if(op==='change')return change(arg);
   if(op==='save')return save(arg);
   if(op==='folder'){

     const p=spawn(({win32:'explorer.exe',darwin:'open'})[process.platform]||'xdg-open',[art],{stdio:'ignore',windowsHide:true});
     p.on('error',()=>{});p.unref();return true;
   }
   if(Object.hasOwn(dirs,op))return asset(op,arg);
 }catch{}
 return null;
}
export function expand(css){
 const urls=new Map();
 return css.replace(/@([\w/-]+\.(svg|png|webp))/g,(_,name)=>{
   if(urls.has(name))return urls.get(name);
   const data=fs.readFileSync(path.join(root,'art',name)).toString('base64');
   const url='"data:image/'+(name.endsWith('svg')?'svg+xml':name.split('.').pop())+';base64,'+data+'"';
   urls.set(name,url);return url;
 });
}
const dir=path.join(root,'themes');
export const bands=fs.readdirSync(dir,{withFileTypes:true}).filter(d=>d.isDirectory()&&/^[a-z][a-z0-9-]*$/.test(d.name)).flatMap(d=>{
 try{
   const data=JSON.parse(fs.readFileSync(path.join(dir,d.name,'theme.json'),'utf8').replace(/^\uFEFF/,''));
   if(!valid(data)||typeof data.name!=='string'||!data.name.trim()||
      !/^[\w/-]+\.(svg|png|webp)$/.test(data.logo)||!/^#[\da-f]{6}$/i.test(data.accent)||
      typeof data.cover!=='string'||!dirs.albums.test(data.cover))throw Error('Invalid theme metadata');
   return [{...data,id:d.name}];
 }catch(err){
   if(d.name==='mmj')throw err;
   console.warn('Skipping optional theme',d.name,err.message);return [];
 }
}).sort((a,b)=>a.id==='mmj'?-1:b.id==='mmj'?1:(a.order??99)-(b.order??99)||a.id.localeCompare(b.id));
if(bands[0]?.id!=='mmj')throw Error('Missing MMJ theme');
export function sheetFor(id){
 const b=bands.find(x=>x.id===id);
 if(!b)return null;
 try{
   const source=fs.readFileSync(path.join(dir,b.id,'theme.css'),'utf8');
   if(!source.includes('--jn-sky:')||!source.includes('html[data-jn-band="'+id+'"]'))throw Error('Missing theme root or background');
   return expand(source+'\nhtml[data-jn-band="'+id+'"]{--jn-unit:url(@'+b.logo+')}');
 }catch(err){
   if(id==='mmj')throw err;
   console.warn('Cannot load optional theme',id,err.message);return null;
 }
}
