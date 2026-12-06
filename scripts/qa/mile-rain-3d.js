"use strict";
const {chromium}=require("playwright-core"),a=require("node:assert/strict"),{mkdir}=require("node:fs/promises");
const base=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_RAIN_3D_PROOF;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
async function run(b,mobile,edition,direction){
 const p=await b.newPage({viewport:{width:mobile?360:1280,height:800},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.setDefaultTimeout(20000);await p.addInitScript(()=>{window.__QA__=true;});
 const click=l=>mobile?l.tap():l.press("Enter");
 const spot=id=>p.locator('#hotspots [data-hs="rain-'+id+'"]');
 const hit=id=>click(spot(id));
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:9500,polling:24});
 const ready=r=>wait(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const read=()=>p.evaluate(()=>window.__rainWalk);
 const box=p.locator(".bell-walk"),canvas=box.locator("canvas");
 const shot=async n=>{if(out)await p.screenshot({path:out+"/"+n+"-"+(mobile?360:1280)+".png",animations:"disabled"});};
 async function forward(fn){
   if(!mobile){await p.keyboard.down("KeyW");try{return await fn();}finally{await p.keyboard.up("KeyW");}}
   const btn=await box.locator('[data-bell-move="up"]').boundingBox(),c=await p.context().newCDPSession(p);
   try{
     await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:btn.x+btn.width/2,y:btn.y+btn.height/2,id:8}]});
     return await fn();
   }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
 }
 async function face(x,z){
   const rect=await canvas.boundingBox(),mid=rect.x+rect.width/2,y=rect.y+rect.height*.44;
   for(let j=0;j<7;j++){
     const v=await read(),d=wrap(Math.atan2(x-v.x,z-v.z)-v.yaw);
     if(Math.abs(d)<.041)return;
     const dx=Math.max(-rect.width*.75,Math.min(rect.width*.75,d/.008)),x0=mid-dx/2;
     if(mobile){
       const c=await p.context().newCDPSession(p);
       try{
         await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x0,y,id:6}]});
         // A single drag must clear the canvas threshold before it can turn.
         const parts=Math.max(1,Math.min(6,Math.floor(Math.abs(dx)/7)));
         for(let i=1;i<=parts;i++)await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x0+dx*i/parts,y,id:6}]});
         await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
       }finally{await c.detach();}
     }else{
       await p.mouse.move(x0,y);await p.mouse.down();
       await p.mouse.move(x0+dx,y,{steps:Math.max(1,Math.min(6,Math.floor(Math.abs(dx)/7)))});
       await p.mouse.up();
     }
   }
   a.fail("Could not turn toward "+[x,z]);
 }
 async function approach(x,z){
   const v=await read();
   if(Math.hypot(x-v.x,z-v.z)<.15)return;
   await face(x,z);
   await forward(()=>wait(({x,z,sx,sz})=>{
      const p=window.__rainWalk,dx=x-sx,dz=z-sz,l=Math.hypot(dx,dz);
      return Math.hypot(x-p.x,z-p.z)<.135||
        ((x-p.x)*dx+(z-p.z)*dz)/l<=0&&Math.abs((p.x-sx)*dz-(p.z-sz)*dx)/l<.16;
   },{x,z,sx:v.x,sz:v.z}));
 }
 try{
   await p.goto(base);await p.locator("#loader").waitFor({state:"hidden"});await click(p.locator("#btn-full-survey"));
   await p.waitForFunction(()=>!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await p.evaluate(n=>{
     for(const [k,v] of Object.entries({quality:"medium",master:0,reducedMotion:true,fog:false,tiredness:false}))Settings.set(k,v);
     State.get().counts.code=String(n).padStart(4,"0");State.setFlag("entered");
     State.setFlag("last-procession",{proof:true,shifted:true,loadedSide:"port",crossed:true});
     State.setFlag("bell-exchange",{proof:true});
     State.setFlag("mile-of-rain",{scoop:true,float:true,fitted:true,crest:true,drop:true});
     State.setRoom("raingallery");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },edition);
   const chosen=direction===-1?"west":"east";
   await hit("look");
   const level=+(await p.locator("[data-rain-notch]").getAttribute("data-rain-notch"));
   await hit("height-"+level);await hit("pour-"+chosen);
   await click(spot("world"));await wait(()=>!!window.__rainWalk);
   await approach(-direction*3.15,0);await face(-direction*3.15,1.7);
   await forward(()=>p.waitForTimeout(630));
   a.ok((await read()).z<.57);a.equal((await read()).crossed,false);
   await approach(-direction*3.15,0);
   await approach(direction*3.14,0);await face(direction*3.15,4.5);await shot("crossing");
   await approach(direction*3.15,4.18);await approach(0,4.16);
   a.equal((await read()).room,"basin");a.equal((await read()).crossed,true);
   await face(0,6.2);
   await wait(()=>document.querySelector("[data-bell-view-cue]")?.textContent.includes("record shed"));
   if(mobile)await box.getByRole("button",{name:"Examine",exact:true}).tap();else await p.keyboard.press("KeyE");
   await ready("rainarchive");await hit("proof");
   await p.reload();await click(p.locator("#btn-continue"));await ready("rainarchive");
   a.equal(await p.evaluate(()=>RainRoom.done()&&State.flag("mile-of-rain").crossed),true);
   a.deepEqual(errors,[]);
   console.log("PASS",mobile?"360px native touch":"desktop keyboard",chosen,"unsupported side blocked, real wet walk, filed proof and Continue");
 }catch(e){console.error(await read().catch(()=>null),await p.evaluate(()=>State.get().room).catch(()=>null),errors);throw e;}
 finally{await p.close();}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{await run(b,false,4100,1);await run(b,true,4101,-1);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
