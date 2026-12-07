"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),{mkdir}=require("node:fs/promises");
const base=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_TRANSOM_BODY_PROOF;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
async function run(b,mobile){
 const p=await b.newPage({viewport:{width:mobile?360:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.setDefaultTimeout(20000);await p.addInitScript(()=>{window.__QA__=true;});
 const click=l=>mobile?l.tap():l.press("Enter");
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:9000,polling:26});
 const read=()=>p.evaluate(()=>window.__transomTrace?.at(-1));
 const box=p.locator(".bell-walk"),canvas=box.locator("canvas");
 const shot=async n=>{if(out)await p.screenshot({path:out+"/"+n+"-"+(mobile?360:1280)+".png",animations:"disabled"});};
 async function hold(name,code,fn){
   if(!mobile){await p.keyboard.down(code);try{return await fn();}finally{await p.keyboard.up(code);}}
   const btn=await box.locator('[data-bell-move="'+name+'"]').boundingBox(),c=await p.context().newCDPSession(p);
   try{
     await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:btn.x+btn.width/2,y:btn.y+btn.height/2,id:8}]});
     return await fn();
   }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
 }
 async function faceKeeper(){
   const r=await canvas.boundingBox();
   for(let i=0;i<9;i++){
     const v=await read(),angle=Math.atan2(v.wx-v.x,v.wz-v.z),d=wrap(angle-v.yaw);
     // The watcher is shorter than the player's eye. Aim at its chest,
     // keeping it within the light cone throughout the approach.
     const dp=-.60-v.pitch;
     if(Math.abs(d)<.047&&Math.abs(dp)<.034&&v.frozen)return;
     const dx=Math.max(-r.width*.74,Math.min(r.width*.74,d/.008)),dy=Math.max(-r.height*.62,Math.min(r.height*.62,-dp/.006));
     const x=r.x+r.width*.50-dx/2,y=r.y+r.height*.49-dy/2;
     const steps=Math.max(1,Math.min(7,Math.floor(Math.hypot(dx,dy)/6)));
     if(mobile){
       const c=await p.context().newCDPSession(p);
       try{
         await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:3}]});
         for(let j=1;j<=steps;j++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+j*dx/steps,y:y+j*dy/steps,id:3}]});
         await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
       }finally{await c.detach();}
     }else{
       await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps});await p.mouse.up();
     }
     await p.waitForTimeout(60);
   }
   a.fail("Could not line up a steady beam on the real watcher");
 }
 try{
   await p.goto(base);await p.locator("#loader").waitFor({state:"hidden"});await click(p.locator("#btn-full-survey"));
   await p.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await p.evaluate(()=>{
     for(const [k,v] of Object.entries({quality:"medium",master:0,reducedMotion:true,fog:false,tiredness:false}))Settings.set(k,v);
     State.get().counts.code="6005";State.setFlag("entered");
     State.setFlag("mile-of-rain",{proof:true});State.setFlag("transom-watch",{...TransomWatch.fresh(),room:"screen-room",screen:2,joined:true});
     State.setRoom("transombench");Dialogue.clear();Rooms.render();Game.refreshHUD();
   });
   await click(p.locator('#hotspots [data-hs="transom-world"]'));await wait(()=>!!window.__transomTrace?.length);
   await faceKeeper();
   await hold("up","KeyW",async()=>{
     await wait(()=>{
       const v=window.__transomTrace.at(-1),gap=Math.hypot(v.x-v.wx,v.z-v.wz);
       return v.frozen&&gap>=.439&&gap<.51;
     });
     const start=await read();
     await p.waitForTimeout(330);
     const stop=await read();
     a.ok(stop.frozen);a.ok(Math.hypot(stop.x-stop.wx,stop.z-stop.wz)>=.439);
     a.ok(Math.hypot(start.wx-stop.wx,start.wz-stop.wz)<.005);
     a.ok(Math.hypot(start.x-stop.x,start.z-stop.z)<.085);
     await shot("held-contact");
   });
   const before=await read();
   await hold("down","KeyS",()=>wait(q=>{
     const v=window.__transomTrace.at(-1);return Math.hypot(v.x-q.x,v.z-q.z)>.31;
   },before));
   const after=await read();
   a.ok(after.frozen);a.ok(Math.abs(wrap(after.yaw-before.yaw))<.002);
   await click(p.getByRole("button",{name:"Room view",exact:true}));
   await box.waitFor({state:"hidden"});
   a.equal(await p.evaluate(()=>State.get().room),"transombench");
   a.deepEqual(errors,[]);
   console.log("PASS Transom solid watcher",mobile?"360px native touch":"desktop keys","frozen contact, independent retreat and retained bench");
 }catch(e){console.error(await read().catch(()=>null),errors);throw e;}
 finally{await p.close();}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await run(b,false);await run(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
