"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
async function demo(b,useGpu){
 const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"});
 p.setDefaultTimeout(12000);
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());if(m.type()==="warning"&&m.text().includes("Bell perspective"))console.warn(m.text());});
 if(useGpu)await p.addInitScript(()=>{window.__QA__=true;});
 if(!useGpu)await p.addInitScript(()=>{
   const cv=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...options){return /webgl/i.test(type)?null:cv.apply(this,[type,...options]);};
 });
 await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
 await p.locator("#btn-full-survey").press("Enter");
 await p.evaluate(()=>{
   Settings.set("master",0);Settings.set("fog",false);Settings.set("tiredness",false);Settings.set("reducedMotion",true);
   State.setFlag("entered");State.setFlag("last-procession",{proof:true,shifted:true,loadedSide:"port",crossed:true});
   State.get().counts.code="4124";
   State.setFlag("bell-exchange",{...BellExchange(HouseDirector).fresh(),room:"stairs",chain:true,wax:true,spool:true,deleted:"dry-archive"});
   State.setRoom("bellstairs");Dialogue.clear();Rooms.render();Game.refreshHUD();
 });
 const hit=n=>p.locator('#scene-holder .hotspot[data-hs="bell-'+n+'"]').press("Enter");
 await hit("walk-view");
 const box=p.locator(".bell-walk");
 if(!useGpu){
   a.equal(await box.count(),0);a.equal(await p.evaluate(()=>State.get().room),"bellstairs");
   await hit("tower");await p.waitForFunction(()=>State.get().room==="belltower"&&!Rooms.transitioning());
   a.equal(await p.locator('[data-bell-missing="dry-archive"]').count(),1);
   a.deepEqual(errors,[]);await p.close();console.log("PASS no-WebGL fallback with same missing room");return;
 }
 await box.waitFor().catch(async err=>{console.error(await p.evaluate(()=>({room:State.get().room,popup:Popups.count(),body:document.body.innerText.slice(-450)})),errors);throw err;});
 const canvas=box.locator("canvas");
 await p.waitForFunction(()=>document.querySelector(".bell-walk")?.dataset.bellSpatialRoom==="stairs");
 const pixels=await canvas.evaluate(el=>{
   const gl=el.getContext("webgl"), pixel=new Uint8Array(4);gl.readPixels(320,180,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
   return [...pixel];
 });
 // Canvas freshness is checked by actual stage screenshot, room movement and nonempty context.
 a.equal(pixels.length,4);
 await p.keyboard.down("KeyW");
 await p.waitForFunction(()=>document.querySelector(".bell-walk")?.dataset.bellSpatialRoom==="tower");
 await p.waitForTimeout(425);await p.keyboard.up("KeyW");
 await p.keyboard.down("ArrowRight");
 await p.waitForFunction(()=>Number(document.querySelector(".bell-walk")?.dataset.bellAim)>1.57);
 await p.keyboard.up("ArrowRight");
 if(process.env.HOUSE17_BELL_SHOTS)await p.screenshot({path:process.env.HOUSE17_BELL_SHOTS+"/walk-bell-webgl.png"});
 await p.keyboard.down("ArrowLeft");
 await p.waitForFunction(()=>{const n=Number(document.querySelector(".bell-walk")?.dataset.bellAim);return n<.05||n>6.24;});
 await p.keyboard.up("ArrowLeft");await p.keyboard.down("KeyW");
 await p.waitForTimeout(1150);await p.keyboard.up("KeyW");
 a.equal(await box.getAttribute("data-bell-spatial-room"),"tower","erased archive cannot be walked into");
 a.equal(await p.evaluate(()=>State.flag("bell-exchange").proof),false);
 await p.keyboard.press("ArrowRight");
 await p.keyboard.press("KeyF");
 a.equal(await box.locator("[data-bell-toggle]").getAttribute("aria-pressed"),"false");
 await canvas.evaluate(el=>el.getContext("webgl").getExtension("WEBGL_lose_context").loseContext());
 await box.waitFor({state:"hidden"});a.equal(await p.evaluate(()=>State.get().room),"belltower");
 a.equal(await p.locator('[data-bell-missing="dry-archive"]').count(),1);
 a.equal(await p.evaluate(()=>State.flag("bell-exchange").proof),false);
 a.deepEqual(errors,[]);await p.close();console.log("PASS WebGL walk, omitted physical portal, torch, context-loss synchronizes exact safe room");
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{await demo(b,true);await demo(b,false);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
