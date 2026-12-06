"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_WIND_NATIVE;
const math=(d)=>((d+3*Math.PI)%(2*Math.PI))-Math.PI;
async function fixture(b,mode){
 const phone=mode==="phone",none=mode==="fallback";
 const p=await b.newPage({viewport:phone?{width:360,height:790}:{width:1280,height:800},isMobile:phone,hasTouch:phone,
     reducedMotion:mode==="desktop"?"no-preference":"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.addInitScript(fallback=>{
   window.__QA__=true;
   if(fallback){
     const original=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(type,...args){
       return /webgl/i.test(type)?null:original.call(this,type,...args);
     };
   }
 },none);
 const act=l=>phone?l.tap():l.click();
 const stageId=room=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
 const spot=id=>p.locator('#scene-holder [data-hs="'+id+'"]');
 const enter=async()=>{await act(spot("sw-native"));if(!none)await p.waitForFunction(()=>!!window.__windNative);};
 const panel=p.locator(".bell-walk-stage"),canvas=panel.locator("canvas");
 const data=()=>p.evaluate(()=>window.__windNative);
 const waiting=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:12000});
 const screenshot=async file=>{if(out)await p.screenshot({path:out+"/"+file+".png"});};
 const go=async(id,r)=>{await act(spot(id));await stageId(r);};
 await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
 await act(p.locator("#btn-full-survey"));await stageId("porch");
 await p.evaluate(phone=>{
   Settings.set("quality",phone?"low":"high");Settings.set("reducedMotion",phone);
   Settings.set("master",0);Settings.set("fog",false);Settings.set("tiredness",false);
   State.setFlag("entered");State.setFlag("act2");State.setFlag("portraitSorted");
   State.get().counts.code="4325";State.get().investigation.encounter="restored";
   State.setFlag("shut-wind",{pose:0,lip:true,sawWet:true,sawDry:true});
   State.setRoom("windapron");State.save();Dialogue.clear();Rooms.render();Game.refreshHUD();
 },phone);
 await stageId("windapron");
 return {p,phone,none,act,spot,enter,data,panel,canvas,stageId,waiting,screenshot,errors,go};
}

async function desktop(b){
 const {p,enter,data,canvas,waiting,screenshot,panel,act,errors,stageId}=await fixture(b,"desktop");
 const use=()=>p.keyboard.press("KeyE");
 async function aim({x,y,z}){
   // Real canvas look input. Read the position only, never set the camera.
   const v=await data(),r=await canvas.boundingBox();
   const desired=Math.atan2(x-v.x,z-v.z),pitch=Math.atan2(y-1.56,Math.hypot(x-v.x,z-v.z));
   let dx=math(desired-v.yaw)/.008,dy=(v.pitch-pitch)/.006;
   const n=Math.ceil(Math.max(Math.abs(dx)/(r.width*.36),Math.abs(dy)/(r.height*.36),1));
   dx/=n;dy/=n;
   for(let i=0;i<n;i++)if(Math.abs(dx)+Math.abs(dy)>5){
     const sx=r.x+r.width/2,sy=r.y+r.height/2;
     await p.mouse.move(sx,sy);await p.mouse.down();
     await p.mouse.move(sx+dx,sy+dy,{steps:4});await p.mouse.up();
   }
 }
 const hold=async(key,condition,arg)=>{
   await p.keyboard.down(key);
   try{await waiting(condition,arg);}finally{await p.keyboard.up(key);}
 };
 try{
   await enter();
   a.ok(await canvas.isVisible());
   await screenshot("01-initial-3d");
   const controls=await p.evaluate(()=>ShutWindSpatial.inputs);
   await aim(controls[1]);await use();
   await waiting(()=>window.__windNative?.pose===1&&window.__windNative.sweeping);
   await waiting(()=>window.__windNative?.pose===1&&!window.__windNative.sweeping);
   await screenshot("02-turned-3d");
   // The plinth really blocks forward motion across its contact plane.
   await canvas.focus();
   await p.keyboard.down("KeyW");
   await p.waitForTimeout(720);
   await p.keyboard.up("KeyW");
   a.ok((await data()).z>=3.339,"camera did not walk through the controls");
   await hold("KeyD",()=>window.__windNative.x>=2.91);
   await hold("KeyW",()=>window.__windNative.room==="pocket");
   await waiting(()=>window.__windNative.bent===true);
   const settled=await data();
   a.ok(settled.x>2.28&&settled.z< -2.04);
   await act(p.getByRole("button",{name:"Room view",exact:true}));
   await panel.waitFor({state:"hidden"});
   await p.reload();await p.locator("#loader").waitFor({state:"hidden"});
   await p.locator("#btn-continue").click();await stageId("windapron");
   await enter();
   const again=await data();
   a.ok(Math.hypot(again.x-settled.x,again.z-settled.z)<.16);
   a.equal(again.pose,1);a.equal(again.bent,true);
   const target=await p.evaluate(()=>ShutWindSpatial.proof);
   await aim(target);
   await screenshot("03-pocket-3d");
   await use();await waiting(()=>window.__windNative?.filed===true);
   await act(p.getByRole("button",{name:"Room view",exact:true}));
   await panel.waitFor({state:"hidden"});
   a.match(await p.evaluate(()=>ShutWindRoom.journal()),/Only the copy/);
   a.deepEqual(errors,[]);
   console.log("PASS real desktop WebGL: visible rotation, plinth collision, side aisle, Continue and wax.");
 }finally{await p.close();}
}
async function phone(b){
 const {p,enter,data,panel,act,waiting,screenshot,errors}=await fixture(b,"phone");
 try{
   await enter();
   a.equal(await p.locator(".bell-walk").getAttribute("data-walk-portrait"),"true");
   const button=p.locator('[data-bell-move="up"]'),r=await button.boundingBox();
   const cdp=await p.context().newCDPSession(p);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});
   await waiting(()=>window.__windNative.z<3.66);
   await p.waitForTimeout(550);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   a.ok((await data()).z>=3.34,"a held touch respects the same solid stand");
   await screenshot("04-native-touch");
   await act(p.getByRole("button",{name:"Room view",exact:true}));
   await panel.waitFor({state:"hidden"});
   a.deepEqual(errors,[]);
   console.log("PASS true 360px WebGL touch held movement, same collision and safe return.");
 }finally{await p.close();}
}
async function fallback(b){
 const {p,enter,panel,go,act,spot,errors}=await fixture(b,"fallback");
 try{
   await enter();
   a.equal(await panel.count(),0);
   a.match(await p.locator("#room-feedback").innerText(),/illustrated turning room/);
   await act(spot("sw-turn-right"));
   await p.waitForTimeout(430);
   await go("sw-pocket","windpocket");
   await act(spot("sw-file"));
   a.equal(await p.evaluate(()=>State.flag("shut-wind").filed),true);
   a.deepEqual(errors,[]);
   console.log("PASS no WebGL: observed settings and wax usable in the illustrated route.");
 }finally{await p.close();}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--enable-unsafe-swiftshader"]});
 try{await desktop(b);await phone(b);await fallback(b);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
