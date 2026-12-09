// Installed only inside a verified main-process inspector. Keep the native
// manager in charge of filtering, de-duplication, sound and chat navigation.
export function adapt(manager,spawn,shell,script){
 const map=manager?.notifications;
 if(!(map instanceof Map)||map.set!==Map.prototype.set||typeof manager.getSuppressionReason!=='function')return false;
 let active=false;
 map.set=function(id,entry){
  Map.prototype.set.call(this,id,entry);
  try{
   const n=entry.notification;
   // Codex sets completedThread only for turn-complete with a navigation path.
   if(!entry.completedThread?.path||!entry.conversationId||n.actions?.length||typeof n.show!=='function'||typeof n.emit!=='function')return this;
   const native=n.show.bind(n),close=n.close.bind(n);
   n.show=function(){
    if(map.get(id)!==entry)return; if(active)return native();
    active=true;
    let child,timer,phase='waiting',buffer='';
    const release=()=>{clearTimeout(timer);active=false;n.close=close;n.show=native};
    function finish(failed){
     if(phase==='done')return;
     const fallback=failed&&(phase==='waiting'||phase==='authorized')&&map.get(id)===entry;
     const shown=phase==='shown';phase='done';release();
     if(fallback){try{native()}catch(err){n.emit('failed',{},String(err))}}
     else if(shown)n.emit('close',{});
    }
    try{
     child=spawn(shell,['-NoProfile','-STA','-File',script,'-Bridge'],{windowsHide:true,stdio:['pipe','pipe','ignore']});
     n.close=()=>{finish(false);child.kill()};
     child.once('error',()=>finish(true));
     child.once('close',()=>finish(true));
     child.stdin.on('error',()=>finish(true));
     timer=setTimeout(()=>{finish(true);child.kill()},4000);
     child.stdout.setEncoding('utf8');
     child.stdout.on('data',chunk=>{
      buffer+=chunk;
      while(buffer.includes('\n')){
       const line=buffer.slice(0,buffer.indexOf('\n')).trim();buffer=buffer.slice(buffer.indexOf('\n')+1);
       if(line==='READY'&&phase==='waiting'){
        if(map.get(id)!==entry){finish(false);child.kill();return}
        // Only one side can win. Until this acknowledgement the child cannot display.
        clearTimeout(timer);phase='authorized';child.stdin.end('SHOW\n');
       }else if(line==='VISIBLE'&&phase==='authorized'){clearTimeout(timer);phase='shown';n.emit('show',{})}
       else if(line==='OPEN'&&phase==='shown'){n.emit('click',{});finish(false)}
      }
     });
     child.stdin.write(JSON.stringify({title:String(n.title||'Codex').slice(0,180),body:String(n.body||'').slice(0,600)})+'\n');
    }catch{finish(true);child?.kill()}
   };
  }catch{/* Unknown client layout: leave the native notification alone. */}
  return this;
 };
 return true;
}

// A temporary, non-pausing breakpoint obtains the private manager on its
// first call. No script is rewritten on disk or in the installed package.
export async function install(adapt,shell,script,fixture=false){
 const get=name=>process.getBuiltinModule(name);
 if(!fixture&&(process.type!=='browser'||process.platform!=='win32'))return 'native';
 if(globalThis.__jnNotifyState)return globalThis.__jnNotifyState;
 const session=new (get('inspector').Session)(),scripts=[];
 session.connect();
 const post=(method,params={})=>new Promise((ok,no)=>session.post(method,params,(e,r)=>e?no(e):ok(r)));
 const done=()=>{delete globalThis.__jnBindNotify;session.disconnect()};
 try{
  session.on('Debugger.scriptParsed',({params:p})=>{if(/\/early-bootstrap-[^/]+\.js$/.test(p.url))scripts.push(p)});
  await post('Debugger.enable');
  const hits=[];
  for(const p of scripts){
   const {scriptSource:s}=await post('Debugger.getScriptSource',{scriptId:p.scriptId});
   const i=s.indexOf('showNotification(e,t,r,n,i,s){let ');
   if(i<0||!s.includes('completedThread:"turn-complete"===e.kind')||!s.includes('this.notifications.set(e.id,'))continue;
   const pre=s.slice(0,i+s.slice(i).indexOf('{')+1);
   hits.push({scriptId:p.scriptId,lineNumber:pre.split('\n').length-1,columnNumber:pre.length-pre.lastIndexOf('\n')-1});
  }
  if(hits.length!==1){done();return 'native'}
  globalThis.__jnBindNotify=m=>{
   if(!globalThis.__jnBindNotify)return;
   delete globalThis.__jnBindNotify;
   try{globalThis.__jnNotifyState=adapt(m,get('child_process').spawn,shell,script)?'installed':'native'}
   finally{setImmediate(done)}
  };
  globalThis.__jnNotifyState='armed';
  await post('Debugger.setBreakpoint',{location:hits[0],condition:'(globalThis.__jnBindNotify?.(this),false)'});
  return globalThis.__jnNotifyState;
 }catch{delete globalThis.__jnNotifyState;done();return 'native'}
}
