import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn,execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';


const here=path.dirname(fileURLToPath(import.meta.url));
export function executable(platform,explicit,home=os.homedir()){
 const mac=platform==='darwin';
 if(!mac&&platform!=='linux')throw Error('Windows 请使用启动 Jump Night.cmd');
 const candidates=explicit?[path.resolve(explicit)]:mac?
 ['/Applications/Codex.app',path.join(home,'Applications/Codex.app')]:
 ['/opt/Codex/codex','/opt/codex/codex','/opt/codex-desktop/codex-desktop','/usr/bin/codex-desktop','/usr/local/bin/codex-desktop',path.join(home,'.local/bin/codex-desktop')];
 for(let p of candidates){
  if(!fs.existsSync(p))continue;
  if(mac&&p.endsWith('.app')){
   const name=execFileSync('/usr/bin/plutil',['-extract','CFBundleExecutable','raw','-o','-',path.join(p,'Contents/Info.plist')],{encoding:'utf8'}).trim();
   if(!name||path.basename(name)!==name)throw Error('应用包的可执行文件名无效');
   p=path.join(p,'Contents/MacOS',name);
  }
  if(!fs.statSync(p).isFile())continue;
  fs.accessSync(p,fs.constants.X_OK);return p;
 }
 throw Error('找不到 Codex 桌面版。请把 .app 或 Linux 桌面程序的完整路径作为第一个参数传入。');
}
export function endpoint(line){
 return line.match(/^DevTools listening on ws:\/\/127\.0\.0\.1:([1-9]\d{0,4})(\/devtools\/browser\/[\w-]+)$/)?.slice(1);
}
export async function launch(exe,leadingArgs=[]){
 const [major,minor]=process.versions.node.split('.').map(Number);
 if(major<22||major===22&&minor<4)throw Error('需要 Node.js 22.4 或更新版本');
 exe??=executable(process.platform,process.argv[2]||process.env.JUMP_NIGHT_APP);
 console.log('正在启动 Codex。请保留终端窗口。本机程序可能通过调试端口操作页面，完全退出 Codex 后端口关闭。');
 const app=spawn(exe,[...leadingArgs,'--jump-night-local','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0'],{stdio:['ignore','ignore','pipe']});
 let done=false,finish;
 const closed=new Promise(r=>finish=r);
 let found,fail;
 const ready=new Promise((r,j)=>{found=r;fail=j});
 app.once('error',e=>{done=true;finish();fail(e)});
 app.once('exit',()=>{done=true;finish();fail(Error('启动程序已退出。请完全退出已有 Codex，并直接指定桌面程序。'))});
 let buf='';
 app.stderr.setEncoding('utf8');
 app.stderr.on('data',chunk=>{
  const lines=(buf+chunk).split(/\r?\n/);buf=lines.pop().slice(-1024);
  for(const line of lines){const pair=endpoint(line.trim());if(pair)found(pair)}
 });
 const timer=setTimeout(()=>fail(Error('未收到本次启动的本机调试地址。请确认已完全退出，且该桌面版允许本机调试。')),35000);
 let worker;
 try{
  const [port,expected]=await ready.finally(()=>clearTimeout(timer));
  const info=await (await fetch('http://127.0.0.1:'+port+'/json/version',{redirect:'error',signal:AbortSignal.timeout(4000)})).json();
  if(done||info.webSocketDebuggerUrl!=='ws://127.0.0.1:'+port+expected)throw Error('调试地址与本次启动不匹配');
  async function run(name){
   if(done)throw Error('Codex 已退出');
   worker=spawn(process.execPath,[path.join(here,name+'.mjs'),port,'--with-watcher'],{stdio:'inherit',env:{...process.env,JN_BROWSER_PATH:expected}});
   const ended=new Promise((r,j)=>{worker.once('error',j);worker.once('exit',r)});
   const status=await Promise.race([ended,closed.then(()=>null)]);
   if(done){if(worker.exitCode===null)worker.kill();await ended;return}
   if(status!==0)throw Error('无法加载皮肤，请检查客户端版本和页面地址');
  }
  await run('attach');
  if(!done){console.log('Jump Night 已加载。完全退出 Codex 后可关闭终端。');await run('watch')}
 }finally{
  // Leave the user's desktop session running even when attachment fails.
  app.stderr.destroy();app.unref();
 }
}
if(process.argv[1]&&fs.realpathSync(process.argv[1])===fileURLToPath(import.meta.url))
 launch().catch(e=>{console.error(e.message+'。若客户端已打开，请完全退出以关闭调试端口。');process.exitCode=1});
