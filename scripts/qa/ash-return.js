"use strict";
const a=require("node:assert/strict"),{join}=require("node:path"),{mkdirSync}=require("node:fs");
const {chromium}=require("playwright-core");
const url=(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000").replace(/\/+$/,"")+"/";
const out=process.env.HOUSE17_ASH_PROOF;
const {returnControls}=require("../walk/ash-return-route");
async function play(browser,mobile,side,embedded=false){
 const capture=!!out&&embedded&&!mobile;
 const viewport=mobile?{width:380,height:800}:{width:1280,height:800};
 const p=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?"reduce":"no-preference",
   ...(capture?{recordVideo:{dir:out,size:viewport}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 p.setDefaultTimeout(13000);
 let inFrame,controls;
 const tap=loc=>mobile?loc.tap():loc.click();
 const done=()=>p.evaluate(()=>CampaignWing.returnSeal());
 const shot=async tag=>{if(out&&(capture||mobile))await p.screenshot({path:join(out,(mobile?"mobile-":"")+tag+".png")});};
 try{
   if(embedded){
     await p.goto(url+"?wingQA=1");
     await tap(p.locator("#btn-full-survey"));
     await p.evaluate(()=>{
       for(const key of ["entered","act2","basementPower","annexProof","signalReturnComplete"])State.setFlag(key);
       State.setRoom("study");Settings.set("tiredness",false);Settings.set("fog",false);Rooms.render();
     });
     a.equal(await p.locator('[data-hs="wing-sightbreak"]').count(),0);
     await p.evaluate(()=>{State.setFlag("wing-pressure-foil");Rooms.render();Game.refreshHUD();});
     await tap(p.locator('#scene-holder [data-hs="wing-sightbreak"]'));
     const frame=p.locator(".campaign-wing-panel iframe");
     await frame.waitFor();
     inFrame=await (await frame.elementHandle()).contentFrame();
   }else{
     await p.goto(url+"src/preview/?hunt=1&sightbreak=1&qa=1"+(mobile?"&quality=low":""));
     inFrame=p.mainFrame();
   }
   controls=await returnControls(p,inFrame,mobile);
   const {canvas,turn,drive,read}=controls;
   await canvas.waitFor();
   await inFrame.waitForFunction(()=>getDeletedWingState().frozen&&getDeletedWingState().frame>4);
   const first=await read();
   a.match(first.webgl,/WebGL/);a.equal(first.returnMode,true);
   await shot("watcher-frozen");
   await drive("s","x",5.57);
   a.ok((await read()).x>=5.514);
   a.ok(Math.abs((await read()).enemy.x-first.enemy.x)<.08,"Backward movement while lit leaves the creature frozen");
   await shot("back-to-stone");
   if(!mobile){
     await p.keyboard.down("s");
     await p.waitForTimeout(300);
     await p.keyboard.up("s");
     a.ok((await read()).x>=5.514,"Solid partition stops straight backward movement");
   }
   const outward=side===1?0:Math.PI;
   await turn(outward);
   await drive("w","z",side*1.59,true);
   await turn(-Math.PI/2);
   await drive("w","x",4.28);
   a.equal((await read()).side,side);
   a.equal((await read()).frozen,false);
   await shot("past-the-turn");
   const eye=await read();
   await turn(Math.atan2(4.14-eye.x,side*2.27-eye.z));
   if(mobile)await tap(inFrame.locator("#use"));
   else await canvas.press("e");
   a.equal((await read()).returnSeal,true);
   await turn(-Math.PI/2);await drive("w","x",3.75);
   await turn(side===1?Math.PI:0);
   await drive("w","z",side*.15,true);
   await turn(-Math.PI/2);
   if(embedded){
     // The frame closes on the exact crossing, so wait for the parent's receipt.
     await canvas.focus();await p.keyboard.down("w");
     try{await p.waitForFunction(()=>CampaignWing.returnSeal()&&!CampaignWing.isOpen());}
     finally{await p.keyboard.up("w");}
     a.equal(await done(),true);
     a.equal(await p.evaluate(()=>State.get().room),"study");
     a.ok(await p.evaluate(()=>State.get().chapterMs["The Ash Annex"]>0));
     a.equal(await p.locator('[data-hs="wing-return"]').count(),1);
     // A revisit and an abort must not remove the established campaign shortcut.
     await tap(p.locator('#scene-holder [data-hs="wing-sightbreak"]'));
     await tap(p.getByRole("button",{name:"Back to Study",exact:true}));
     a.equal(await done(),true);
   }else{
     await drive("w","x",2.57,true);
     a.equal((await read()).won,true);
     a.equal((await read()).caught,0);
   }
   a.deepEqual(errors,[]);
   console.log("PASS",mobile?"native touch":"keyboard / right drag",side,embedded?"embedded Study receipt":"standalone","lit freeze, blocked backpedal, solid bend and rescue");
 }finally{
   if(controls)await controls.dispose()?.catch(()=>{});
   await p.close();
   if(capture)console.log("RECORD",await p.video().path());
 }
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",
   args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
   if(process.argv.includes("--cross")){
     await play(b,false,1);
     await play(b,true,-1);
   }else{
     await play(b,false,-1,true);
     await play(b,true,1);
   }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
