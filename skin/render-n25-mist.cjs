// Bake the low-frequency reading layer once; no live filter while scrolling.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const root=path.join(__dirname,'../art/n25');
 const svg=fs.readFileSync(path.join(root,'stage.svg'),'utf8');
 const browser=await chromium.launch({channel:'msedge',args:['--mute-audio']});
 try{
   const page=await browser.newPage({viewport:{width:480,height:360}});
   await page.setContent('<style>body{margin:0;overflow:hidden;background:#24263a}svg{width:100%;height:100vh;filter:blur(10px)}</style>'+svg);
   await page.screenshot({path:path.join(root,'mist.png')});
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
