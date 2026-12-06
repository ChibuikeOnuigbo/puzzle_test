"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const F=require("../../src/engine/FalseRookery"),S=require("../../src/engine/FalseRookeryWalk");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_ROOKERY_NATIVE_PROOF;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const room=(p,r)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&Number(getComputedStyle(document.getElementById("fader")).opacity)<.025,r);
async function run(b,mode){
 const touch=mode==="phone",desktop=mode==="desktop",fallback=mode==="fallback";
 const p=await b.newPage({viewport:{width:touch?360:1280,height:touch?758:800},isMobile:touch,hasTouch:touch,reducedMotion:desktop?"no-preference":"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 p.setDefaultTimeout(15000);
 await p.addInitScript(disable=>{
   window.__QA__=true;
   if(disable){
     const original=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(mode,...a){return mode.startsWith("webgl")?null:original.call(this,mode,...a);};
   }
 },fallback);
 const cv=p.locator(".bell-walk canvas"),walk=p.locator(".bell-walk"),snap=()=>p.evaluate(()=>window.__rookeryWalk);
 const h=id=>p.locator(`#scene-holder>svg > #hotspots [data-hs="rk-${id}"]`);
 const use=l=>touch?l.tap():l.click();
 const shot=async id=>{if(out&&desktop){await p.mouse.move(13,793);await p.screenshot({path:out+"/"+id+".png"});}};
 const flag=(k,v)=>p.waitForFunction(([k,v])=>window.__rookeryWalk?.[k]===v,[k,v]);
 const aim=async(yaw,pitch)=>{
   const r=await cv.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
   for(let n=0;n<12;n++){
     const v=await snap(),a=wrap(yaw-v.yaw),d=pitch-v.pitch;
     if(Math.abs(a)<.031&&Math.abs(d)<.029)return;
     const dx=Math.max(-r.width*.41,Math.min(r.width*.41,a/.008)),dy=Math.max(-r.height*.36,Math.min(r.height*.36,-d/.006));
     await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:7});await p.mouse.up();
   }
   throw Error("aim: "+JSON.stringify(await snap()));
 };
 const move=async(which,to,sprint=false)=>{
   await aim(0,0);await cv.focus();
   const n=await snap(),up=n[which]<to;
   if(Math.abs(n[which]-to)<.049)return;
   const key=which==="x"?up?"d":"a":up?"w":"s";
   if(sprint)await p.keyboard.down("Shift");
   await p.keyboard.down(key);
   try{await p.waitForFunction(([axis,val,up])=>{const v=window.__rookeryWalk;return v&&(up?v[axis]>=val-.029:v[axis]<=val+.029);},[which,to,up],{timeout:12000});}
   catch(e){console.error("walk target",which,to,await snap());if(out)await p.screenshot({path:out+"/debug-walk.png"});throw e;}
   finally{await p.keyboard.up(key);if(sprint)await p.keyboard.up("Shift");}
 };
 const click=async id=>{
   const f=S.usable.find(o=>o.id===id),v=await snap(),dx=f.x-v.x,dz=f.z-v.z;
   await aim(Math.atan2(dx,dz),Math.atan2(f.y-S.eye,Math.hypot(dx,dz)));
   try{await p.waitForFunction(id=>window.__rookeryWalk?.pick===id,id,{timeout:4700});}
   catch(e){console.error("physical use",id,await snap());if(out)await p.screenshot({path:out+"/debug-use.png"});throw e;}
   await cv.focus();await p.keyboard.press("e");
 };
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator("#btn-full-survey"));await room(p,"porch");
   const seed=5215,ed=F.edition(seed);
   await p.evaluate(({seed,desktop})=>{
     State.get().counts.code=String(seed);State.setFlags({entered:true,"report-impression":true});
     Settings.set("quality",desktop?"high":"low");Settings.set("master",0);Settings.set("reducedMotion",!desktop);Settings.set("fog",false);
     State.setRoom("rookeryglass");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,desktop});
   await use(h("world"));
   if(fallback){
     a.equal(await cv.count(),0);
     a.match(await p.locator("#room-feedback").textContent(),/All calls and clues still work/);
     await use(h("strip"));
     a.equal(await p.locator("#scene-holder>svg").getAttribute("data-rk-call"),"true");
     console.log("PASS room view after no-WebGL still reads the same call");return;
   }
   await cv.waitFor();await p.waitForFunction(()=>!!window.__rookeryWalk);
   if(touch){
     a.equal(await walk.getAttribute("data-walk-portrait"),"true");
     const c=await p.context().newCDPSession(p),button=await p.getByRole("button",{name:"Walk forward",exact:true}).boundingBox();
     await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:button.x+button.width/2,y:button.y+button.height/2}]});
     try{await p.waitForFunction(()=>window.__rookeryWalk?.z>-1.67);}
     finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
     await use(p.getByRole("button",{name:"Room view",exact:true}));await room(p,F.indoor);
     console.log("PASS portrait touch and safe room-view fallback");return;
   }
   await move("z",-.81);await move("x",-2.10);await click("strip");await flag("call",true);
   await move("x",1.67);await shot("01-glasshouse-to-moonlit-garden");
   await move("z",3.62, true);await move("x",2.76);await click("vane");await flag("orientation",true);
   await move("x",1.68);await move("z",-.72);await move("x",-.64);
   if(ed.flip){await click("turn");await flag("notch",true);}
   await move("x",-1.39);await click("align");await flag("viewed",true);
   await move("x",1.72);await move("z",7.61,true);
   await cv.focus();await p.keyboard.down("w");await p.waitForTimeout(650);await p.keyboard.up("w");
   a.equal((await snap()).room,"garden");a.ok((await snap()).z<=7.86-S.radius+.003);
   await move("z",4.68);await move("x",S.usable.find(f=>f.id==="branch"+ed.branch).x);
   await click("branch"+ed.branch);await flag("opened",true);
   await p.waitForFunction(()=>window.__rookeryWalk?.flight?.feet>1.94);
   const motion=await snap();
   if(motion.flight){
     const p0=motion.flight.position,dx=p0.x-motion.x,dz=p0.z-motion.z;
     await aim(Math.atan2(dx,dz),Math.atan2(motion.flight.feet+.13-S.eye,Math.hypot(dx,dz)));
   }
   await shot("02-rook-lifts-off-its-branch");
   await move("x",1.75);await move("z",9.54,true);
   a.equal((await snap()).room,"roost");await move("x",-.72);await click("file");await flag("receipt",true);
   await shot("03-seam-ruling-in-first-person");
   await use(p.getByRole("button",{name:"Room view",exact:true}));await room(p,F.nest);
   await p.reload();await use(p.locator("#btn-continue"));await room(p,F.nest);
   a.equal(await p.locator("#scene-holder>svg").getAttribute("data-rk-filed"),"true");
   console.log("PASS real controls, solid roost, wing movement, walk across and shared survey save");
 }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const m of process.argv.includes("--quick")?["desktop"]:["desktop","phone","fallback"])await run(b,m);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
