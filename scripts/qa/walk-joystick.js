"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_STICK_PROOF;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angle=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
async function trial(b,kind){
 const touch=kind!=="desktop", sized=kind==="landscape"?{width:740,height:360}:touch?{width:360,height:790}:{width:1280,height:760};
 const p=await b.newPage({viewport:sized,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 await p.addInitScript(()=>window.__QA__=true);
 const c=await p.context().newCDPSession(p),panel=p.locator(".bell-walk"),canvas=panel.locator("canvas"),pad=panel.locator(".bell-walk-move"),
     thumb=pad.locator("[data-bell-stick]"),lamp=panel.locator("[data-bell-toggle]");
 const use=locator=>touch?locator.tap():locator.click();
 const at=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const shot=async name=>{if(out)await p.screenshot({path:out+"/"+kind+"-"+name+".png",animations:"disabled"});};
 const spot=id=>p.locator('#scene-holder>svg>#hotspots [data-hs="rl-'+id+'"]');
 const state=()=>p.evaluate(()=>window.__rainLaneNative);
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:14000});
 const point=(r,id)=>({x:r.x+r.width/2,y:r.y+r.height/2,id});
 const input=(type,...touchPoints)=>c.send("Input.dispatchTouchEvent",{type,touchPoints});
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-full-survey"));await at("porch");
  await p.evaluate(()=>{
   Settings.set("quality","medium");Settings.set("master",0);Settings.set("fog",false);
   State.get().counts.code="4358";State.setFlag("entered");State.setRoom("paintedstreet");
   Dialogue.clear();Rooms.render();Game.refreshHUD();
  });await at("paintedstreet");
  await use(spot("entry"));await at("rainlane");await use(spot("world"));await canvas.waitFor();
  await wait(()=>window.__rainLaneNative);
  await p.locator(".popup-panel.bell-walk-popup").evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished.catch(()=>{}))));
  const p0=await pad.boundingBox(),cam=await canvas.boundingBox(),knob=await thumb.boundingBox(),rule=await lamp.boundingBox();
  const close=await p.getByRole("button",{name:"Room view",exact:true}).boundingBox();
  a.ok(Math.abs(p0.width-p0.height)<.1&&Math.abs(knob.width-knob.height)<.1);
  a.ok(rule.width>=44&&rule.height>=44);
  a.ok(p0.x>=cam.x-1&&p0.y>=cam.y&&p0.y+p0.height<=cam.y+cam.height);
  a.ok(rule.x>p0.x+p0.width&&close.y+close.height<=sized.height);
  await shot("idle");
  const center=point(p0,1),release=()=>wait(()=>!document.querySelector(".bell-walk-move")?.hasAttribute("data-stick-active"));
  const before=await state();
  if(touch){
   a.equal(await p.evaluate(({x,y})=>!!document.elementFromPoint(x,y)?.closest("[data-bell-stick]"),center),true);
   await input("touchStart",center);
   await input("touchMove",{...center,y:center.y-4});
   await p.waitForTimeout(180);
   a.ok(gap(before,await state())<.025,"dead-zone jitter is not player movement");
   const moving={...center,y:center.y-47};
   await input("touchMove",moving);
   await wait(base=>Math.hypot(window.__rainLaneNative.x-base.x,window.__rainLaneNative.z-base.z)>.045,before);
   const look={id:2,x:cam.x+cam.width*.65,y:cam.y+cam.height*.35},turning=await state();
   await input("touchStart",moving,look);
   for(let i=1;i<=9;i++){
    await input("touchMove",moving,{...look,x:look.x+i*5});
    await p.waitForTimeout(16);
   }
   const aim=await state();a.ok(angle(aim.yaw,turning.yaw)>.09);
   a.ok(gap(turning,aim)>.018,"movement stays active while a second finger looks");
   await shot("two-fingers");
   await input("touchEnd");await release();
   const light=point(rule,3);
   await input("touchStart",center);await input("touchMove",moving);await input("touchStart",moving,light);
   a.notEqual(await pad.getAttribute("data-stick-active"),null);
   await input("touchEnd");await wait(()=>document.querySelector("[data-bell-toggle]").getAttribute("aria-pressed")==="false");
   await release();await input("touchStart",center);await input("touchMove",moving);await input("touchCancel");await release();
   await p.waitForTimeout(110);a.equal(await lamp.getAttribute("aria-pressed"),"false");
   if(kind==="landscape"){
     await input("touchStart",center);await input("touchMove",moving);
     await p.setViewportSize({width:710,height:390});await release();await input("touchEnd");
   }
  }else{
   await p.mouse.move(center.x,center.y);await p.mouse.down();
   await p.mouse.move(center.x+45,center.y-38,{steps:6});
   await wait(base=>Math.hypot(window.__rainLaneNative.x-base.x,window.__rainLaneNative.z-base.z)>.035,before);
   await p.mouse.up();await release();
   const start=await state();
   await p.keyboard.down("KeyS");
   try{await wait(base=>Math.hypot(window.__rainLaneNative.x-base.x,window.__rainLaneNative.z-base.z)>.04,start);}
   finally{await p.keyboard.up("KeyS");}
   const x=cam.x+cam.width*.6,y=cam.y+cam.height*.35;
   const shortDrag=async steps=>{
     const start=await state();
     await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+8,y,{steps});await p.mouse.up();
     await p.waitForTimeout(240);
     return angle((await state()).yaw,start.yaw);
   };
   const quick=await shortDrag(1),fine=await shortDrag(8);
   a.ok(quick>.055&&Math.abs(quick-fine)<.006,`same eight screen pixels: quick ${quick}, fine ${fine}`);
   const startTurn=await state();
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+42,y,{steps:6});await p.mouse.up();
   await wait(yaw=>Math.abs(Math.atan2(Math.sin(window.__rainLaneNative.yaw-yaw),Math.cos(window.__rainLaneNative.yaw-yaw)))>.21,startTurn.yaw);
  }
  const stopped=await state();await p.waitForTimeout(300);
  a.ok(gap(await state(),stopped)<.015,"release does not leave motion stuck");
  a.deepEqual(await thumb.evaluate(e=>["--stick-x","--stick-y"].map(k=>parseFloat(e.style.getPropertyValue(k)))),[0,0]);
  await use(p.getByRole("button",{name:"Expand first-person view"}));await p.locator(".bell-walk-expanded").waitFor();
  if(kind==="landscape"){
   const cut=await pad.boundingBox(),view=await canvas.boundingBox();a.ok(cut.y+cut.height<=view.y+view.height);
  }
  const exit=p.getByRole("button",{name:"Room view",exact:true});
  if(touch){const end=point(await exit.boundingBox(),5);await input("touchStart",end);await input("touchEnd");}
  else await use(exit);
  await panel.waitFor({state:"hidden",timeout:9000});await at("rainlane");
  a.deepEqual(errors,[]);
  console.log("PASS",kind,"round analog control, same view, look and torch independent, release stops movement");
 }catch(e){console.error(kind,await state().catch(()=>null),errors);throw e;}
 finally{await c.detach();await p.close();}
}
(async()=>{
 if(out)await require("node:fs/promises").mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const k of ["portrait","landscape","desktop"])if(!process.argv[2]||process.argv[2]===k)await trial(b,k);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
