"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const out=process.env.HOUSE17_BORROWED_NATIVE_PROOF,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
const clamp=(n,x,y)=>Math.min(y,Math.max(x,n)),angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
async function visit(b,mode){
 const touch=mode!=="desktop",fallback=mode==="fallback",p=await b.newPage({
   viewport:touch?{width:360,height:800}:{width:1280,height:800},hasTouch:touch,isMobile:touch,reducedMotion:"reduce",
   ...(out&&!touch&&process.env.HOUSE17_BORROWED_NATIVE_VIDEO?{recordVideo:{dir:out,size:{width:1280,height:800}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 await p.addInitScript(fallback=>{
   window.__QA__=true;
   if(fallback){const f=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(t,...a){return t.includes("webgl")?null:f.call(this,t,...a);};
   }
 },fallback);
 const wait=(f,arg,timeout=13000)=>p.waitForFunction(f,arg,{timeout,polling:24});
 const box=p.locator(".bell-walk"),cv=box.locator("canvas");
 const act=l=>touch?l.tap():l.click(),get=()=>p.evaluate(()=>window.__minuteNative);
 const spot=id=>p.locator('#hotspots [data-hs="bm-'+id+'"]');
 const shot=async n=>{if(out)await p.screenshot({path:out+"/"+mode+"-"+n+".png"});};
 async function aim(x,z,y=1.57){
   for(let i=0;i<10;i++){
     const v=await get(),dx=angle(Math.atan2(x-v.x,z-v.z)-v.yaw),
       dy=clamp(Math.atan2(y-1.57,Math.hypot(x-v.x,z-v.z)),-.875,.817)-v.pitch;
     if(Math.abs(dx)<.023&&Math.abs(dy)<.026)return;
     const r=await cv.boundingBox(),xx=clamp(dx/.008,-r.width*.79,r.width*.79),yy=clamp(-dy/.006,-r.height*.69,r.height*.69),
       X=r.x+(r.width-xx)*.5,Y=r.y+(r.height-yy)*.5;
     if(touch){
       const c=await p.context().newCDPSession(p);
       try{
         await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:X,y:Y,id:7}]});
         if(Math.abs(xx)+Math.abs(yy)<8){
           // Push past the real four-pixel look deadzone, then return
           // accurately. Moving a sub-deadzone amount would never aim.
           await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:X+10,y:Y,id:7}]});
           await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:X+xx,y:Y+yy,id:7}]});
         }else for(let j=1;j<=7;j++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:X+xx*j/7,y:Y+yy*j/7,id:7}]});
         await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
       }finally{await c.detach();}
     }else{await p.mouse.move(X,Y);await p.mouse.down();await p.mouse.move(X+xx,Y+yy,{steps:8});await p.mouse.up();}
   }
   a.fail("look did not settle: "+JSON.stringify(await get()));
 }
 async function forward(until){
   if(touch){
     const r=await box.locator('[data-bell-move="up"]').boundingBox(),c=await p.context().newCDPSession(p);
     try{
       await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});
       await until();
     }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
   }else{await p.keyboard.down("KeyW");try{await until();}finally{await p.keyboard.up("KeyW");}}
 }
 async function walk(x,z,r=.12){
   const v=await get();if(Math.hypot(v.x-x,v.z-z)<r)return;
   await aim(x,z);
   await forward(()=>wait(({x,z,r})=>{
     const v=window.__minuteNative;return v&&Math.hypot(v.x-x,v.z-z)<r;
   },{x,z,r},9000));
 }
 async function use(id){
   const f=(await get()).fittings.find(x=>x.name===id);await aim(f.x,f.z,f.y);
   await wait(label=>document.querySelector("[data-bell-view-cue]")?.textContent===label,f.label);
   if(touch)await box.locator("[data-bell-use]").tap();else await p.keyboard.press("KeyE");
 }
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await act(p.locator("#btn-full-survey"));
   const season=touch?4121:4120;
   await wait(()=>State.get().room==="porch"&&!Rooms.transitioning());
   await p.evaluate(({seed,touch})=>{
     State.setFlag("entered");State.setFlag("wash-receipt-filed");
     State.get().counts.code=String(seed);Settings.set("quality",touch?"low":"high");Settings.set("master",0);
     const d=ServiceCourt.design(String(seed));State.setFlag("service-court",{screen:d.trail,side:d.trail,filed:true,gate:true});
     const layout=UnderShelfGeometry.layout(seed);
     State.setFlag("under-shelf",{cart:UnderShelfGeometry.rails.findIndex((_,i)=>UnderShelf.sheltered(layout,i)),phase:"filed"});
     State.setRoom("undershelf");Rooms.render();Game.refreshHUD();
   },{seed:season,touch});
   await act(spot("enter"));await wait(()=>State.get().room==="borrowedminute"&&!Rooms.transitioning());
   await act(spot("world"));
   if(fallback){
     await wait(()=>document.querySelector("#room-feedback").textContent.includes("illustrated relay"));
     a.equal(await box.count(),0);await act(spot("walk-foil"));
     await wait(()=>document.querySelector("#scene-holder>svg").dataset.bmStop==="foil");
     await act(spot("takefoil"));a.equal(await p.evaluate(()=>State.flag("borrowed-minute").foil),true);
     a.deepEqual(errors,[]);console.log("PASS no-WebGL illustrated relay retained");return;
   }
   await wait(()=>!!window.__minuteNative);
   await aim(0,3);
   await forward(async()=>{await wait(()=>window.__minuteNative.z>-.139);await p.waitForTimeout(390);});
   const stopped=await get();a.ok(stopped.z<-.052&&stopped.z>-.139,"actual console stops the body");
   await walk(-2.25,-.48);await walk(-2.25,1.36);await use("takefoil");await wait(()=>window.__minuteNative.foil);
   await walk(-2.25,-.47);await walk(0,-.47);await use("record");await wait(()=>window.__minuteNative.phase==="recording");
   const x=touch?2.25:-2.25;
   await walk(x,-.47);await walk(x,2.50,.085);await p.waitForTimeout(2850);await use("seal");await wait(()=>window.__minuteNative.phase==="ready");
   await walk(x,-.47);await walk(0,-.47);await use("play");await wait(()=>window.__minuteNative.phase==="playing");
   await walk(-x,-.47);await walk(-x,2.50,.085);
   await wait(()=>window.__minuteNative.open);await aim(x,2.48,1.55);await shot("depth-echo");
   await walk(-x,3.72);await walk(0,3.72);await use("witness");
   await wait(()=>window.__minuteNative.filed);a.equal(await p.evaluate(()=>State.flag("borrowed-minute").filed),true);
   await act(p.locator(".bell-walk-popup").getByRole("button",{name:"Room view"}));await box.waitFor({state:"hidden"});
   await wait(()=>document.querySelector("#scene-holder>svg").dataset.bmFiled==="true");
   a.equal(await p.locator("[data-doorway-projection=emptyshift]").count(),1);
   await act(spot("exit"));await wait(()=>State.get().room==="undershelf"&&!Rooms.transitioning());
   a.deepEqual(errors,[]);console.log("PASS",mode,"physical console, real held plates, depth echo, shared proof and ordinary exit");
 }catch(e){console.error(mode,await get().catch(()=>null));throw e;}finally{const v=p.video();await p.close();if(v)console.log("VIDEO "+await v.path());}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const mode of process.argv[2]?[process.argv[2]]:["desktop","touch","fallback"])await visit(b,mode);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
