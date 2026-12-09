import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {PassThrough} from 'node:stream';
import vm from 'node:vm';
import {adapt,install} from './adapter.mjs';
let calls=[],child;
const spawn=()=>child=Object.assign(new EventEmitter(),{stdin:new PassThrough(),stdout:new PassThrough(),kill(){}});
const manager={notifications:new Map(),getSuppressionReason(){}};
assert(adapt(manager,spawn,'',''));
function send(kind='turn-complete',actions=[]){
 const n=Object.assign(new EventEmitter(),{actions,show(){calls.push('native')},close(){}});
 for(const e of ['show','click','close'])n.on(e,()=>calls.push(e));
 manager.notifications.set(Math.random(),{conversationId:'test',notification:n,completedThread:kind==='turn-complete'?{path:'/test'}:null});
 n.show();return n
}
send('permission');send('question');send('turn-complete',[{}]);assert.deepEqual(calls.splice(0),Array(3).fill('native'));
send();child.emit('error',Error());child.emit('close');assert.deepEqual(calls.splice(0),['native']);
send();child.stdout.write('READY\n');child.emit('close');assert.deepEqual(calls.splice(0),['native']);
send();child.stdout.write('READY\nVISIBLE\nOPEN\n');child.emit('close');assert.deepEqual(calls.splice(0),['show','click','close']);
send().close();child.stdout.write('READY\n');assert.deepEqual(calls,[]);
const obj=vm.runInThisContext('new class {notifications=new Map();getSuppressionReason(){} showNotification(e,t,r,n,i,s){let a=e.id;this.notifications.set(e.id,{completedThread:"turn-complete"===e.kind?{}:null});return a}}',{filename:'/fixture/early-bootstrap-test.js'});
assert.equal(await install(adapt,'','',true),'armed');
obj.showNotification({id:1});
assert.equal(globalThis.__jnNotifyState,'installed');
console.log('notification routing, fallback and inspector fixture passed');
import fs from 'node:fs';
import os from 'node:os';
import {detect} from './fuse.mjs';
const dir=fs.mkdtempSync(os.tmpdir()+'/jn-fuse-');
const exe=dir+'/ChatGPT.exe',dll=dir+'/chrome.dll';
try{
 fs.writeFileSync(exe,'no fuse');
 assert.equal(detect(exe),'unknown');
 for(const [flags,expected] of [['010011001','disabled'],['010111001','enabled'],['010r11001','unknown']]){
  fs.writeFileSync(dll,Buffer.concat([Buffer.alloc(1048570),Buffer.from('dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX'),Buffer.from([1,9]),Buffer.from(flags)]));
  assert.equal(detect(exe),expected);
 }
 console.log('fuse checks passed');
}finally{fs.unlinkSync(exe);fs.unlinkSync(dll);fs.rmdirSync(dir)}
