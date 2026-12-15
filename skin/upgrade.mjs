// Installation only. Never import this module from the launcher or watcher.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createInterface} from 'node:readline/promises';
import {fileURLToPath} from 'node:url';
import {home,preferences,job,art,mediaFile,writeJSON} from './library.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const baseline=JSON.parse(read(path.join(root,'skin/legacy.json')));
const hash=data=>createHash('sha1').update(data).digest('hex');
function blob(f){
 const bytes=fs.readFileSync(f);
 return hash(Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes]));
}
function detect(code){
 const found=code.match(/export\s+const\s+version\s*=\s*['"]([^'"]+)/);
 if(found)return found[1];
 if(code.includes('media.json')&&code.includes('stickers')&&code.includes('albums'))return '0.1.0';
 throw Error('未识别旧版本，请选择旧版 Jump Night 文件夹。');
}
function identify(dir){
 const version=detect(read(path.join(dir,'skin/style.mjs')));
 if(fs.realpathSync(dir)!==fs.realpathSync(root))return version;
 // After an in-place pull, read the preceding revision without touching Git state.
 if(fs.existsSync(path.join(dir,'.git'))){
   for(const ref of ['ORIG_HEAD','HEAD@{1}']){
     try{return detect(execFileSync('git',['show',ref+':skin/style.mjs'],{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','ignore']}))}catch{}
   }
 }
 throw Error('原目录已更新，无法读取旧版本号。请指定旧目录，或在路径后传入原版本号。');
}
function preserve(folder,name,src,id){
 const dest=path.join(art,folder);fs.mkdirSync(dest,{recursive:true});
 const ext=path.extname(name),stem=path.basename(name,ext);
 for(let i=0;;i++){
   const n=i?stem+'-'+id.slice(0,8)+(i>1?'-'+i:'')+ext:name,f=path.join(dest,n);
   if(path.resolve(src)===path.resolve(f))return n;
   try{fs.copyFileSync(src,f,fs.constants.COPYFILE_EXCL)}
   catch(e){if(e.code!=='EEXIST')throw e;if(blob(f)!==id)continue}
   return n;
 }
}
function importLibrary(dir,base,version){
 const source=path.join(dir,'art'),old=preferences();
 const mark=path.join(home,'imports',hash([fs.realpathSync(dir),fs.realpathSync(root),version].join('|'))+'.json');
 if(fs.existsSync(mark)){console.log('已经导入过，保留当前配置。');return}
 const config=fs.existsSync(path.join(source,'media.json'))?JSON.parse(read(path.join(source,'media.json'))):base?.media;
 if(!config||typeof config!=='object'||Array.isArray(config))throw Error('旧版 media.json 无效');
 const split=version==='0.3.0-dev.1';
 const maps={albums:new Map(),stickers:new Map(),audio:new Map()};
 const ext={albums:/\.(png|webp|jpe?g|gif|avif)$/i,stickers:/\.(png|webp|jpe?g|gif|avif)$/i,audio:/\.mp3$/i};
 for(const folder of Object.keys(maps)){
   for(const [from,prefix] of [[source,''],...(split?[[home,'user/']]:[])]){
     const d=path.join(from,folder);if(!fs.existsSync(d))continue;
     for(const f of fs.readdirSync(d,{withFileTypes:true})){
       if(!f.isFile()||!ext[folder].test(f.name))continue;
       const src=path.join(d,f.name),id=blob(src);
       const standard=base?.files[folder+'/'+f.name]===id&&!prefix;
       const name=standard&&fs.existsSync(path.join(art,folder,f.name))?f.name:preserve(folder,f.name,src,id);
       const key=x=>folder==='audio'?x.slice(0,-4):x;
       maps[folder].set(prefix+key(f.name),key(name));
     }
   }
 }
 const remap=(k,n)=>maps[k].get(n)??n;
 const pairs=(obj,fn)=>Object.fromEntries(Object.entries(obj??{}).map(fn));
 const personal=split?old.themes?.mmj??{}:{};
 const merged={...config,...personal};
 merged.events=pairs({...config.events,...personal.events},([k,n])=>[k,remap('stickers',n)]);
 merged.voices=pairs({...config.voices,...(split?old.voices:{}),...personal.voices},([k,n])=>[remap('stickers',k),remap('audio',n)]);
 merged.audio=pairs({...config.audio,...(split?old.audio:{})},([k,n])=>[k,remap('audio',n)]);
 for(const [from,to] of maps.audio)if(from!==to&&!from.startsWith('user/'))merged.audio[from]??=to;
 // An implicit MMJ list excludes files owned by the other bands. When a
 // replacement gets a new name, preserve membership using the old names.
 const themes=base.themes??{};
 function lists(data,defaults){
   for(const [k,folder,key] of [['art','albums','albumFiles'],['pool','stickers','defaultPool']]){
     const map=maps[folder];
     if(Array.isArray(data[k])){data[k]=data[k].map(n=>remap(folder,n));continue}
     if(defaults?.[key]){
       const ids=defaults[key];
       if(ids.some(n=>remap(folder,n)!==n))data[k]=ids.map(n=>remap(folder,n));
     }else if(!defaults&&[...map].some(([a,b])=>a!==b&&!a.startsWith('user/'))){
       const owned=new Set(Object.values(themes).flatMap(t=>t[key]??[]));
       data[k]=[...map.keys()].filter(n=>!n.startsWith('user/')&&!owned.has(n))
         .sort((a,b)=>a.localeCompare(b,'zh-CN',{numeric:true})).map(n=>map.get(n));
     }
   }
 }
 lists(merged);
 for(const id of new Set([...Object.keys(themes),...Object.keys(merged.themes??{})])){
   const defaults=themes[id],data=merged.themes?.[id]??{};
   lists(data,defaults??{});
   if(data.events)data.events=pairs(data.events,([k,n])=>[k,remap('stickers',n)]);
   if(data.audio)data.audio=pairs(data.audio,([k,n])=>[k,remap('audio',n)]);
   for(const [event,file] of Object.entries(defaults?.defaultEvents??{})){
     const dest=remap('stickers',file);
     if(dest!==file&&!Object.hasOwn(data.events??{},event))(data.events??={})[event]=dest;
   }
   if(Object.keys(data).length)(merged.themes??={})[id]=data;
 }
 for(const [from,to] of maps.stickers){
   const clip=from.match(/^\d+-(\w+)\.png$/)?.[1];
   if(from!==to&&clip)merged.voices[to]??=remap('audio',clip);
 }
 fs.mkdirSync(path.dirname(mark),{recursive:true});
 const previous=read(mediaFile);
 if(!fs.existsSync(mark+'.before'))fs.writeFileSync(mark+'.before',previous,{flag:'wx'});
 if(split&&!fs.existsSync(mark+'.profile'))writeJSON(mark+'.profile',old);
 writeJSON(mediaFile,merged);
 if(split&&!job('save',{schema:1,band:old.band,updates:old.updates}))throw Error('核心偏好保存失败');
 writeJSON(mark,{version,imported:true});
 console.log('素材已合并到 '+art+'，配置为 '+mediaFile);
}
const adapters={'0.1':importLibrary,'0.2':importLibrary,'0.3':importLibrary,'0.4':importLibrary};
try{
 let input=process.argv[2];
 if(!input){
   const rl=createInterface({input:process.stdin,output:process.stdout});
   try{input=await rl.question('请输入旧版 Jump Night 文件夹路径（原目录 git pull 后直接回车）\n> ')}finally{rl.close()}
 }
 const dir=path.resolve(input.trim().replace(/^["']|["']$/g,'')||root);
 const version=process.argv[3]||identify(dir),key=version.match(/^(\d+\.\d+)\.\d+(?:[-+].*)?$/)?.[1];
 if(!Object.hasOwn(adapters,key))throw Error('暂不支持从 '+version+' 迁移，未修改旧目录。');
 console.log('检测到 Jump Night '+version);
 const record=baseline[version]??baseline[key];
 const defaults=record?.sameAs?baseline[record.sameAs]:record;
 if(!defaults?.files||!defaults.media)throw Error('缺少 '+version+' 的原始素材记录，请检查 skin/legacy.json。');
 adapters[key](dir,defaults,version);
}catch(e){console.error(e.message);process.exitCode=1}
