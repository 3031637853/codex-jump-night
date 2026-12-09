import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const magic=Buffer.from('dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX');
export function inspectFuse(file){
 const fd=fs.openSync(file,'r'),buf=Buffer.alloc(1024*1024+64);
 try{
  for(let pos=0;;pos+=1024*1024){
   const n=fs.readSync(fd,buf,0,buf.length,pos);
   const at=buf.subarray(0,n).indexOf(magic);
   if(at>=0){
    const i=at+magic.length;
    if(i+6>n||buf[i]!==1||buf[i+1]<4)return 'unknown';
    return ({48:'disabled',49:'enabled'})[buf[i+5]]??'unknown';
   }
   if(n<buf.length)return 'absent';
  }
 }finally{fs.closeSync(fd)}
}
export function detect(exe){
 for(const file of [exe,path.join(path.dirname(exe),'chrome.dll')]){
  if(!fs.existsSync(file))continue;
  const state=inspectFuse(file);
  if(state!=='absent')return state;
 }
 return 'unknown';
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(detect(process.argv[2]));
