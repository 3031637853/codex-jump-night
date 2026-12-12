// Usage: node skin/test-watch-recovery.mjs. No desktop or network required.
import assert from 'node:assert/strict';
let attempts=0,checks=0;
const base='ws://127.0.0.1:32111/devtools/browser/';
process.env.JN_BROWSER_PATH='/devtools/browser/original';
process.argv[2]='32111';
globalThis.fetch=async url=>{
 assert.equal(url,'http://127.0.0.1:32111/json/version');
 const webSocketDebuggerUrl=base+(++checks<=2?'original':'replacement');
 return {ok:true,json:async()=>({webSocketDebuggerUrl})};
};
globalThis.WebSocket=class {
 constructor(url){
   this.id=++attempts;
   assert.equal(url.href,base+'original');
   queueMicrotask(()=>this.onopen());
 }
 send(message){
   assert.equal(JSON.parse(message).method,'Target.setDiscoverTargets');
   setImmediate(()=>{this.onerror();this.onclose()});
 }
};
process.on('exit',code=>{
 assert.equal(code,0);
 assert.equal(attempts,2);
 assert.equal(checks,3);
 console.log('Recovered once after error + close. Rejected replacement session.');
});
await import('./watch.mjs');
