// One observer per verified desktop session. No HTTP server, polling or profile edits.
import net from 'node:net';
import {apply,css} from './style.mjs';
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
function start(){
 const ws=new WebSocket(u), pages=new Map(),pending=new Map();
 let serial=0;
 const trusted=t=>t.type==='page'&&/^app:\/\/(?:-|codex)\//.test(t.url);
 const send=(method,params={},sessionId)=>{const id=++serial;ws.send(JSON.stringify({id,method,params,sessionId}));return id};
 // Probe first. Launch and DOMContentLoaded often refer to an already styled
 // document. Never build or transfer the full asset bundle just to find out.
 const probes=new Map();
 const eligible='/^app:\\/\\/(?:-|codex)\\//.test(location.href)&&!!document.body&&!globalThis.__jumpNightLocalSheet';
 function paint(sessionId){
   probes.set(send('Runtime.evaluate',{expression:eligible,returnByValue:true},sessionId),sessionId);
 }
 let connected=false;ws.onopen=()=>{connected=true;send('Target.setDiscoverTargets',{discover:true,filter:[{type:'page'}]})}
 ws.onclose=()=>process.exit(0);
 ws.onerror=()=>process.exit(connected?0:1);
 ws.onmessage=({data})=>{
   const {id,method,params:p,result,sessionId}=JSON.parse(data);
   if(probes.has(id)){
     const target=probes.get(id);probes.delete(id);
     if(result?.result?.value!==true||![...pages.values()].includes(target))return;
     // Navigation can race the probe. Check the actual origin again in-page.
     const expression='('+eligible+')&&('+apply.toString()+')('+JSON.stringify(css())+')';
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
   else if(method==='Target.detachedFromTarget'){for(const [k,s] of pages)if(s===p.sessionId)pages.delete(k)}
   else if(method==='Page.domContentEventFired'&&[...pages.values()].includes(sessionId))paint(sessionId);
 };
}
