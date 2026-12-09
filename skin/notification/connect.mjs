import {adapt,install} from './adapter.mjs';
import {fileURLToPath} from 'node:url';
const [port,pid,shell]=process.argv.slice(2);
const base='127.0.0.1:'+Number(port);
let ws;
const timeout=setTimeout(()=>{console.error('通知接口超时');ws?.terminate?.();process.exit(1)},10000);
try{
 const targets=await (await fetch('http://'+base+'/json/list',{redirect:'error'})).json();
 const target=targets.find(t=>t.type==='node');
 const u=new URL(target.webSocketDebuggerUrl);
 if(u.protocol!=='ws:'||u.host!==base||!/^\/[0-9a-f-]+$/i.test(u.pathname))throw Error();
 ws=new WebSocket(u);
 await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no});
 const script=fileURLToPath(new URL('./card.ps1',import.meta.url));
 const expression='process.pid==='+Number(pid)+'&&('+install+')('+adapt+','+JSON.stringify(shell)+','+JSON.stringify(script)+')';
 const result=await new Promise((ok,no)=>{
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===1)ok(m.result?.result?.value)};
  ws.onclose=no;
  ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression,awaitPromise:true,returnByValue:true}}));
 });
 console.log(({armed:'已等待兼容的通知接口。',installed:'通知适配已加载。'})[result]??'未匹配通知接口，保留原生通知。');
}catch{console.warn('未连接到兼容的主进程，保留原生通知。')}
finally{clearTimeout(timeout);ws?.close()}
