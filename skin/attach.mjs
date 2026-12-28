import {css,sendStyle,WindowUnavailableError} from './style.mjs';
import {setTimeout as wait} from 'node:timers/promises';
const port=Number(process.argv[2]);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('端口无效');
const base='127.0.0.1:'+port, source=css(process.argv.includes('--with-watcher'));
const until=Date.now()+45000;
let result=false;
while(Date.now()<until&&!result){
 if(process.env.JN_BROWSER_PATH){
  const info=await (await fetch("http://"+base+"/json/version",{redirect:"error",signal:AbortSignal.timeout(4000)})).json();
  if(info.webSocketDebuggerUrl!=="ws://"+base+process.env.JN_BROWSER_PATH)throw Error("Unexpected browser session");
 }
 const res=await fetch('http://'+base+'/json/list',{redirect:'error',signal:AbortSignal.timeout(4000)});
 if(!res.ok)throw Error('本机接口未就绪');
 for(const t of await res.json()){
  if(t.type!=='page'||!/^app:\/\/(?:-|codex)\//.test(t.url)||!/^[-\w]+$/.test(t.id))continue;
  const url=new URL(t.webSocketDebuggerUrl);
  if(url.protocol!=='ws:'||!['localhost','127.0.0.1'].includes(url.hostname)||Number(url.port)!==port||url.pathname!=='/devtools/page/'+t.id||url.search||url.hash||url.username||url.password)continue;
  // /json/list is a snapshot. A window can navigate or close between
  // listing and attachment. Skip only that window, even after a success.
  let status;
  try{status=await sendStyle('ws://'+base+url.pathname,source,true)}
  catch(error){
    if(error instanceof WindowUnavailableError)continue;
    throw error;
  }
  if(status===false)continue;
  if(status?.ready&&status.rules){
    result=true;console.log("匹配到的导航图标数量",status.icons);
    console.log(status.composer?'已找到输入框，装饰区高度 '+status.band:'主窗口已载入样式。打开聊天后查看输入框上方。');
  }
 }
 if(!result)await wait(900);
}
if(!result)throw Error('未找到兼容的主窗口。请核对客户端版本。');
