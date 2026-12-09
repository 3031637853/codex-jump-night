/* Only this fixed public endpoint is queried. The renderer cannot supply a URL. */
const latestURL='https://api.github.com/repos/3031637853/codex-jump-night/releases/latest';
let checking,lastCheck=0,lastResult=null;
export function latestRelease(){
  if(checking)return checking;
  if(Date.now()-lastCheck<3000)return Promise.resolve(lastResult);
  lastCheck=Date.now();
  checking=fetch(latestURL,{redirect:'error',signal:AbortSignal.timeout(8000),
    headers:{Accept:'application/vnd.github+json','User-Agent':'Jump-Night'}})
    .then(async r=>{
      if(!r.ok)throw Error('Release unavailable');
      const x=await r.json();
      return !x.draft&&!x.prerelease&&/^v?\d+\.\d+\.\d+$/.test(x.tag_name)?x.tag_name:null;
    }).catch(()=>null).then(v=>lastResult=v).finally(()=>{checking=null});
  return checking;
}
