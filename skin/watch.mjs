import {job} from './library.mjs';
// One observer per verified desktop session. No HTTP server, polling or profile edits.
import net from 'node:net';
import {latestRelease} from './release.mjs';
import {apply,css,albumURL,themeBundle} from './style.mjs';
const port=Number(process.argv[2]);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid port');
const base='127.0.0.1:'+port;
const info=await (await fetch('http://'+base+'/json/version',{redirect:'error',signal:AbortSignal.timeout(4000)})).json();
const u=new URL(info.webSocketDebuggerUrl);
if(u.protocol!=='ws:'||u.host!==base||!/^\/devtools\/browser\/[-\w]+$/.test(u.pathname)||u.username||u.password||u.search||u.hash)throw Error('Unexpected endpoint');
if(process.env.JN_BROWSER_PATH && u.pathname!==process.env.JN_BROWSER_PATH)throw Error("Unexpected browser session");
if(process.env.JN_BROWSER_PATH || process.platform!=="win32")start();else {
const lock=net.createServer(c=>c.destroy());
lock.on('error',e=>process.exit(e.code==='EADDRINUSE'?0:1));
lock.listen('\\\\.\\pipe\\JumpNight-'+u.pathname.split('/').pop(),start);
}
// A dropped DevTools socket doesn't necessarily mean the desktop exited.
// Only reconnect to the same browser ID and keep the existing single-instance lock.
let attempts=0;
async function reconnect(){
 if(attempts>=3)process.exit(0);
 await new Promise(resolve=>setTimeout(resolve,[250,650,1500][attempts++]));
 try{
   const response=await fetch('http://'+base+'/json/version',{redirect:'error',signal:AbortSignal.timeout(1200)});
   if(!response.ok||(await response.json()).webSocketDebuggerUrl!==u.href)process.exit(0);
 }catch(e){
   if(e.cause?.code==='ECONNREFUSED')process.exit(0);
   return reconnect();
 }
 start();
}
function start(){
 const ws=new WebSocket(u), pages=new Map(),pending=new Map();
 let serial=0;
 const trusted=t=>t.type==='page'&&/^app:\/\/(?:-|codex)\//.test(t.url);
 const send=(method,params={},sessionId)=>{const id=++serial;ws.send(JSON.stringify({id,method,params,sessionId}));return id};
 // Probe first. Launch and DOMContentLoaded often refer to an already styled
 // document. Never build or transfer the full asset bundle just to find out.
 const probes=new Map();
 const eligible='/^app:\\/\\/(?:-|codex)\\//.test(location.href)&&!!document.body&&!globalThis.__jumpNightLocalSheet';
 // A pending promise costs no timer or extra port. Recheck the top-level origin
 // on both sides of every transfer, including navigation during a file read.
 const reads=new Map(),generation=new Map();
 const local='/^app:\\/\\/(?:-|codex)\\//.test(location.href)';
 function waitArt(sessionId,epoch,delivery=''){
   if(generation.get(sessionId)!==epoch||![...pages.values()].includes(sessionId))return;
   const expression=local+'&&(()=>{'+delivery+`
     globalThis.__jnWakeArt?.(null);
     return new Promise(resolve=>{
       globalThis.__jnWakeArt=resolve;
       if(globalThis.__jnJobs?.length)resolve(globalThis.__jnJobs[0]);
       else if(globalThis.__jnCheckRelease)resolve("/release");
       else if(globalThis.__jnWantedCover)resolve(globalThis.__jnWantedCover);
       else if(globalThis.__jnWantedArt)resolve(globalThis.__jnWantedArt);
     }).then(name=>{
       if(name&&globalThis.__jnJobs?.[0]===name)globalThis.__jnJobs.shift();
       if(name==="/release")globalThis.__jnCheckRelease=false;
       if(name&&globalThis.__jnWantedCover===name)globalThis.__jnWantedCover=null;
       if(name&&globalThis.__jnWantedArt===name)globalThis.__jnWantedArt=null;
       return name;
     });
   })()`;
   reads.set(send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true},sessionId),{sessionId,epoch});
 }
 function paint(sessionId){
   const epoch=(generation.get(sessionId)||0)+1;generation.set(sessionId,epoch);
   waitArt(sessionId,epoch);
   probes.set(send('Runtime.evaluate',{expression:eligible,returnByValue:true},sessionId),sessionId);
 }
 let connected=false,ended=false,stable;
 ws.onopen=()=>{
   connected=true;stable=setTimeout(()=>{attempts=0},15000);
   send('Target.setDiscoverTargets',{discover:true,filter:[{type:'page'}]});
 };
 ws.onclose=ws.onerror=()=>{
   if(ended)return;
   ended=true;clearTimeout(stable);
   if(!connected&&!attempts)process.exit(1);
   reconnect();
 };
 ws.onmessage=({data})=>{
   const {id,method,params:p,result,sessionId}=JSON.parse(data);
   if(reads.has(id)){
     const {sessionId:s,epoch}=reads.get(id);reads.delete(id);
     const name=result?.result?.value;
     if(typeof name!=='string'||generation.get(s)!==epoch)return;
     if(name.startsWith('/job/')){
       let key,value=null;
       try{
         const [id,op,arg]=JSON.parse(name.slice(5));key=id;
         value=op==='theme'?themeBundle(arg):job(op,arg);
       }catch{}
       waitArt(s,epoch,'globalThis.__jnReply?.('+JSON.stringify(key)+','+JSON.stringify(value)+');');
       return;
     }
     if(name==='/release'){
       // Re-arm before the network round trip so artwork never waits for GitHub.
       waitArt(s,epoch);
       latestRelease().then(tag=>{
         if(ws.readyState===1&&generation.get(s)===epoch)
           send('Runtime.evaluate',{expression:local+'&&globalThis.__jnReleaseResult?.('+JSON.stringify(tag)+')'},s);
       });
       return;
     }
     if(name.startsWith('/cover/')){
       const file=name.slice(7),url=albumURL(file);
       waitArt(s,epoch,'globalThis.__jnReceiveCover?.('+JSON.stringify(file)+','+JSON.stringify(url)+');');
       return;
     }
     const url=albumURL(name);
     waitArt(s,epoch,'globalThis.__jnReceiveArt?.('+JSON.stringify(name)+','+JSON.stringify(url)+');');
   }else if(probes.has(id)){
     const target=probes.get(id);probes.delete(id);
     if(result?.result?.value!==true||![...pages.values()].includes(target))return;
     // Navigation can race the probe. Check the actual origin again in-page.
     const expression='('+eligible+')&&('+apply.toString()+')('+JSON.stringify(css(true))+')';
     send('Runtime.evaluate',{expression,returnByValue:true},target);
   }else if(pending.has(id)){
     const target=pending.get(id);pending.delete(id);
     if(!result?.sessionId){pages.delete(target);return}
     const s=result.sessionId;
     if(!pages.has(target)){send('Target.detachFromTarget',{sessionId:s});return}
     pages.set(target,s);send('Page.enable',{},s);paint(s);
   }else if(method==='Target.targetCreated'||method==='Target.targetInfoChanged'){
     const t=p.targetInfo,k=t.targetId;
     if(trusted(t)&&!pages.has(k)){
       pages.set(k,null);pending.set(send('Target.attachToTarget',{targetId:k,flatten:true}),k);
     }else if(!trusted(t)&&pages.has(k)){
       if(pages.get(k))send('Target.detachFromTarget',{sessionId:pages.get(k)});
       pages.delete(k);
     }
   }else if(method==='Target.targetDestroyed')pages.delete(p.targetId);
   else if(method==='Target.detachedFromTarget'){generation.delete(p.sessionId);for(const [id,r] of reads)if(r.sessionId===p.sessionId)reads.delete(id);for(const [k,s] of pages)if(s===p.sessionId)pages.delete(k)}
   else if(method==='Page.domContentEventFired'&&[...pages.values()].includes(sessionId))paint(sessionId);
 };
}
