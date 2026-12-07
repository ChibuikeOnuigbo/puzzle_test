"use strict";
const a=require("node:assert/strict"),sharp=require("sharp"),{chromium}=require("playwright-core");
const url=(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000").replace(/\/+$/,"")+"/src/preview/?qa=1&still=1&quality=low";
const setups=[
 ["Vault","&vault=1",null],
 ["Deleted Wing","&hunt=1",{x:0,y:1.54,z:-1.3,yaw:0,pitch:0}],
 ["Ash Return","&hunt=1&sightbreak=1",{x:5.69,y:1.54,z:.45,yaw:1.57,pitch:0}],
 ["Listening Vault","&hunt=1&listening=1",{x:2.30,y:1.54,z:0,yaw:1.57,pitch:0}]
];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  const p=await browser.newPage({viewport:{width:930,height:630},reducedMotion:"reduce"});
  const exceptions=[];p.on("pageerror",e=>exceptions.push(e.message));
  async function sample(query,eye,stream){
   await p.goto(url+query+(stream?"&streamMeshes=1":""));
   await p.waitForFunction(()=>getVaultPreviewState()?.frame>4);
   if(eye){
    const frame=await p.evaluate(eye=>{
      stageAnnexOcclusionForTest({eye,target:{x:eye.x+1.98,y:1.22,z:eye.z+.07},face:Math.PI/2});
      return getVaultPreviewState().frame;
    },eye);
    await p.waitForFunction(n=>getVaultPreviewState().frame>=n+3,frame);
   }
   const state=await p.evaluate(()=>getVaultPreviewState());
   a.equal(state.error,0);
   const frame=await sharp(await p.locator("#scene").screenshot()).raw().toBuffer();
   return {frame,stats:state.geometry};
  }
  for(const [name,query,eye] of setups){
   const streamed=await sample(query,eye,true),kept=await sample(query,eye,false);
   a.ok(streamed.frame.equals(kept.frame),name+": every rendered pixel must be identical");
   a.ok(kept.stats.bufferLayers>0&&kept.stats.retainedBytes>0);
   a.ok(kept.stats.uploadBytes<streamed.stats.uploadBytes*.45,name+" must stream less geometry after warming");
   console.log("PASS",name,"pixel-identical; streamed vertex bytes/frame",streamed.stats.uploadBytes,"→",kept.stats.uploadBytes,
    "; retained",kept.stats.retainedBytes);
  }
  a.deepEqual(exceptions,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
