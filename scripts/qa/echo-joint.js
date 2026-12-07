"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict");
const {visitEcho}=require("../walk/echo-joint");
async function test(b,w,code,gpu=false,mode="full"){
 const phone=w<=600,c=await b.newContext({viewport:{width:w,height:794},hasTouch:phone,isMobile:phone,reducedMotion:"reduce"});
 const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.setDefaultTimeout(14000);
 if(!gpu)await p.addInitScript(()=>{
   const g=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(t,...x){return /webgl/i.test(t)?null:g.call(this,t,...x);};
 });
 const select=el=>phone?el.tap():el.press("Enter");
 const h=i=>p.locator('#scene-holder .hotspot[data-hs="ej-'+i+'"]');
 const hit=i=>select(h(i));
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(r,i)=>{await hit("to-"+r);await wait(i);};
 const st=()=>p.evaluate(()=>State.flag("echo-joint"));
 const hold=async step=>{
   if(!phone){
     await p.keyboard.down("KeyW");try{await step();}finally{await p.keyboard.up("KeyW");}
   }else{
     const d=await c.newCDPSession(p),b=await p.locator('.bell-walk [data-bell-move="up"]').boundingBox();
     a.ok(b.width>=43&&b.height>=43);
     const touch={x:b.x+b.width/2,y:b.y+b.height/2};
     await d.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[touch]});
     try{await step();}finally{await d.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await d.detach();}
   }
 };
 const shot=async label=>{if(process.env.HOUSE17_ECHO_SHOTS){
  await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.02);
  await p.screenshot({path:process.env.HOUSE17_ECHO_SHOTS+"/"+label+"-"+w+".png"});
 }};
 try{
   await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
   await select(p.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
   await p.evaluate(({code,mode})=>{
     Object.entries({master:0,fog:false,tiredness:false,reducedMotion:true}).forEach(([k,v])=>Settings.set(k,v));
     State.setFlag("entered");State.setFlag("witness-quarters",{record:true,opened:true});
     State.get().counts.code=String(code);
     if(mode==="legacy")delete State.get().flags.echoJointRequired;
     State.setRoom("wqrecord");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{code,mode});
   if(mode==="standard"){a.equal(await h("enter").count(),0);return;}
   a.equal(await p.evaluate(()=>EchoJointRoom.pending()),mode==="full");
   await hit("enter");await wait("ejland");
   if(mode==="legacy"){await go("home","wqrecord");return;}
   await go("rubbing","ejrub");
   a.equal((await st()).rubbed,true,"visible on arrival without a second click");
   await hit("coupler");
   const raw=Number(await p.locator("[data-ej-negative]").getAttribute("data-ej-negative")),
         flip=Number(await p.locator("[data-ej-turn]").getAttribute("data-ej-turn")),pivot=flip?2-raw:raw;
   await go("bench","ejbench");await go("service","ejduct");
   a.equal((await st()).lip,true,"worn duct is visible as soon as entered");
   await hit("spacer");
   const wear=Number(await p.locator("[data-ej-wear]").getAttribute("data-ej-wear")),rise=(wear-1-pivot+3)%3;
   await go("bench","ejbench");await hit("join");await go("adjuster","ejadjust");await hit("world");
   const world=p.locator(".bell-walk");
   if(gpu){
     const cv=world.locator("canvas");await cv.waitFor();
     await p.waitForFunction(()=>document.querySelector(".bell-walk")?.dataset.bellSpatialRoom==="landing");
     await hold(()=>p.waitForTimeout(1050));
     a.equal(await world.getAttribute("data-bell-spatial-room"),"landing");
     await cv.evaluate(el=>el.getContext("webgl").getExtension("WEBGL_lose_context").loseContext());
     await world.waitFor({state:"hidden"});await wait("ejadjust");
   }else a.equal(await world.count(),0);
   await hit("pivot-"+(pivot+1)%3);await hit("rise-"+rise);
   for(let i=0;i<3;i++)await hit("settle");a.equal((await st()).strikes,3);
   await p.reload();await select(p.locator("#btn-continue"));await wait("ejadjust");
   await hit("pivot-"+pivot);await hit("settle");a.equal((await st()).secured,false);a.equal((await st()).joined,true);
   await go("service","ejduct");await go("return","ejreturn");await hit("cover");
   await go("service","ejduct");await go("adjuster","ejadjust");await hit("settle");a.equal((await st()).secured,true);
   await shot("echo-bearing");
   if(gpu){
     a.equal(pivot,1,"the straight physical test walks X continuously");
     await hit("world");const cv=world.locator("canvas");await cv.waitFor();
     await p.waitForFunction(()=>document.querySelector(".bell-walk")?.dataset.bellSpatialRoom==="landing");
     await hold(()=>p.waitForFunction(()=>document.querySelector(".bell-walk")?.dataset.bellSpatialRoom==="joint"));
     await shot("echo-first-person");
     await hold(()=>p.waitForFunction(()=>document.querySelector(".bell-walk")?.dataset.bellSpatialRoom==="archive"));
     await cv.evaluate(el=>el.getContext("webgl").getExtension("WEBGL_lose_context").loseContext());
     await world.waitFor({state:"hidden"});await wait("ejarchive");
   }else {await go("joint","ejwalk");await go("archive","ejarchive");}
   a.equal(await h("hear").count(),0);
   await hit("file");a.equal(await p.evaluate(()=>EchoJointRoom.done()),true);
   const beforeEcho=await st(), times=await p.locator("#scene-holder [data-ej-echo-time]").evaluateAll(els=>els.map(el=>Number(el.dataset.ejEchoTime)));
   a.equal(times.length,6);
   for(let i=0;i<3;i++)a.ok(Math.abs(times[i+3]-times[i]-.6)<.00001);
   await p.evaluate(()=>{window.__echoCalls=[];const previous=AudioM.echoJointReply;AudioM.echoJointReply=t=>{window.__echoCalls.push(t);previous(t);};});
   await hit("hear");await hit("hear");
   a.equal((await p.evaluate(()=>window.__echoCalls)).length,1,"the sound cannot be spammed");
   a.match(await p.locator("#room-feedback").textContent(),/Same knock/);
   a.deepEqual(await st(),beforeEcho);await shot("echo-pipe-proof");
   await go("lookout","ejlook");await hit("lookout");a.equal((await st()).looked,true);
   await go("return","ejreturn");await go("landing","ejland");await go("home","wqrecord");
   console.log("PASS Echo Joint",w,code,{gpu,pivot,rise},"actual floor support, jammed reload and protected return");
 }catch(e){console.error(await p.evaluate(()=>({room:State.get().room,echo:State.flag("echo-joint"),
   ids:[...document.querySelectorAll("#scene-holder .hotspot")].map(x=>x.dataset.hs)})),errors);throw e;}
 finally{await c.close();a.deepEqual(errors,[]);}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await test(b,1280,6403,true);await test(b,360,6421);await test(b,320,6422);await test(b,360,6406,true);
 await test(b,1280,6403,false,"standard");await test(b,1280,6403,false,"legacy");
 console.log("PASS native mobile, Standard and older Full Survey");}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
