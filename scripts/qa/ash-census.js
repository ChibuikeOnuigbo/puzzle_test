"use strict";
const a=require("node:assert/strict"),{join}=require("node:path"),{mkdirSync}=require("node:fs");
const {chromium}=require("playwright-core");
const {returnControls}=require("../walk/ash-return-route");
const url=(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000").replace(/\/+$/,"")+"/";
const out=process.env.HOUSE17_CENSUS_PROOF;
async function play(browser,mobile){
 const viewport=mobile?{width:390,height:790}:{width:1000,height:680};
 const p=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?"reduce":"no-preference",
  ...(out&&!mobile?{recordVideo:{dir:out,size:viewport}}:{})});
 const errors=[],logs=[];
 p.on("pageerror",e=>errors.push(e.message));
 p.setDefaultTimeout(13000);
 const tap=loc=>mobile?loc.tap():loc.click();
 const shot=async tag=>{if(out)await p.screenshot({path:join(out,(mobile?"touch-":"keyboard-")+tag+".png")});};
 let controls;
 try{
   await p.goto(url+"?wingQA=1");
   await tap(p.locator("#btn-full-survey"));
   await p.evaluate(mobile=>{
     for(const key of ["entered","act2","basementPower","annexProof","signalReturnComplete","wing-pressure-foil"])State.setFlag(key);
     State.setRoom("study");Settings.set("tiredness",false);Settings.set("fog",false);
     if(mobile){Settings.set("quality","low");Settings.set("reducedMotion",true);}
     Rooms.render();
   },mobile);
   a.equal(await p.evaluate(()=>CampaignWing.census()),false);
   await tap(p.locator('#scene-holder [data-hs="wing-sightbreak"]'));
   const frame=p.locator(".campaign-wing-panel iframe");await frame.waitFor();
   const inner=await (await frame.elementHandle()).contentFrame();
   controls=await returnControls(p,inner,mobile);
   const {canvas,turn,drive,read}=controls;
   const use=()=>mobile?tap(inner.locator("#use")):canvas.press("e");
   const lookAt=async (x,z)=>{const eye=await read();await turn(Math.atan2(x-eye.x,z-eye.z));};
   async function alignX(lo,hi){
     await turn(Math.PI/2);
     for(let attempt=0;attempt<3;attempt++){
       const {x}=await read();
       if(x>=lo&&x<=hi)return;
       await drive(x<lo?"w":"s","x",(lo+hi)/2);
     }
     const {x}=await read();
     a.ok(x>=lo&&x<=hi,"Native controls reached the doorway centre: "+x);
   }
   await inner.waitForFunction(()=>getDeletedWingState()?.frozen&&getDeletedWingState().frame>4);
   await drive("s","x",5.53);
   a.equal((await read()).frozen,true);
   await turn(Math.PI);await drive("w","z",-1.62,true);
   await turn(-Math.PI/2);await drive("w","x",4.30);
   await lookAt(4.14,-2.27);await use();
   a.equal((await read()).returnSeal,true);
   await shot("north-bend");
   await alignX(4.69,5.44);
   await turn(Math.PI);await drive("w","z",-3.24,true);
   a.equal((await read()).censusOpen,false);logs.push("portal");
   await shot("census-entry");
   await alignX(4.90,5.59);
   await turn(Math.PI);await drive("w","z",-4.56);
   await turn(Math.PI/2);
   if(!mobile){
     await canvas.focus();await p.keyboard.down("w");
     await p.waitForTimeout(520);await p.keyboard.up("w");
     a.ok((await read()).x<5.66,"Closed shutter must stop the camera and body");
   }else if((await read()).x<5.42)await drive("w","x",5.45);
   a.ok((await read()).x<5.66,"The closed shutter remains on the far side of the body");
   a.equal((await read()).censusRead,false);
   await shot("closed-shutter");
   await lookAt(4.75,-4.55);await use();
   a.equal((await read()).censusOpen,true);logs.push("bell");
   await turn(Math.PI/2);await shot("opened-shutter");await drive("w","x",7.04,true);
   await lookAt(7.81,-4.72);await use();await p.waitForFunction(()=>CampaignWing.census());
   a.equal((await read()).censusRead,true);logs.push("plate");
   a.match(await p.evaluate(()=>CampaignWing.journal()),/pictured seven figures/);
   await shot("census-proof");
   await alignX(4.91,5.44);
   await turn(0);await drive("w","z",-1.80,true);
   await turn(-Math.PI/2);await drive("w","x",3.71);
   await turn(0);await drive("w","z",-.15,true);
   await turn(-Math.PI/2);
   // As with the existing escape test, wait for the parent before touching the detached iframe.
   if(mobile){
     const cdp=await p.context().newCDPSession(p),b=await inner.locator('[data-key="w"]').boundingBox();
     await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:41}]});
     try{await p.waitForFunction(()=>CampaignWing.returnSeal()&&!CampaignWing.isOpen());}
     finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
   }else{
     await canvas.focus();await p.keyboard.down("w");
     try{await p.waitForFunction(()=>CampaignWing.returnSeal()&&!CampaignWing.isOpen());}
     finally{await p.keyboard.up("w");}
   }
   a.equal(await p.evaluate(()=>State.get().room),"study");
   a.equal(await p.evaluate(()=>CampaignWing.census()),true);
   await p.reload();
   await tap(p.locator("#btn-continue"));
   a.equal(await p.evaluate(()=>CampaignWing.census()&&CampaignWing.returnSeal()),true);
   a.deepEqual(errors,[]);
   console.log("PASS",mobile?"native touch / low / reduced":"keyboard / high / SwiftShader",logs.join(" → "),"→ Study with seal and journal proof");
 }catch(error){console.error("STATE",logs,await controls?.read().catch(()=>null));throw error;}
 finally{if(controls)await controls.dispose()?.catch(()=>{});await p.close();if(out&&!mobile)console.log("RECORD",await p.video().path());}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",
   args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{if(!process.argv.includes("--touch-only"))await play(b,false);if(!process.argv.includes("--keyboard-only"))await play(b,true);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
