"use strict";
const a=require("node:assert/strict"),sharp=require("sharp"),{chromium}=require("playwright-core");
const url=(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000").replace(/\/+$/,"")+"/src/preview/?hunt=1&sightbreak=1&qa=1";
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:900,height:640},reducedMotion:"reduce"});
  const errors=[];p.on("pageerror",e=>errors.push(e.message));
  await p.goto(url);
  await p.waitForFunction(()=>getDeletedWingState()?.frame>4);
  await p.locator("#flash").click();
  const canvas=p.locator("#scene");
  for(const [i,yaw] of [0,Math.PI].entries()){
   // Stage only the physical eye position. Lift the view with the same
   // arrow key and pitch clamp used by a real player.
   const z=-2.47-(i?-1:1)*(.42/Math.tan(1.18));
   await p.evaluate(({yaw,z})=>stageAnnexOcclusionForTest({hide:true,
    eye:{x:5.04,y:1.54,z,yaw,pitch:0},target:{x:6.85,y:1.22,z:0},face:0}),{yaw,z});
   await canvas.focus();await p.keyboard.down("ArrowUp");
   try{await p.waitForFunction(()=>getVaultPreviewState().pitch>=1.18);}
   finally{await p.keyboard.up("ArrowUp");}
   const box=await canvas.boundingBox(), shot=await p.screenshot();
   const sample=await sharp(shot).extract({left:Math.round(box.x+box.width/2)+9,top:Math.round(box.y+box.height/2)-28,width:20,height:18}).png().toBuffer();
   const c=(await sharp(sample).stats()).channels;
   a.ok(c[0].mean-c[2].mean>32,"Looking up must see the brass base, not the grey ceiling showing through it");
   a.equal(await p.evaluate(()=>getDeletedWingState().error),0);
   console.log("PASS solid brass underside, camera at real upward limit, side",i+1);
  }
  a.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
