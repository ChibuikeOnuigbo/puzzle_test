"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir,writeFile}=require("node:fs/promises");
const F=require("../../src/engine/FixedLanding"),S=require("../../src/engine/FixedLandingWalk");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",root=process.env.HOUSE17_LANDING_WALK_PROOF;
const room=(p,id)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
const wrap=x=>(x+3*Math.PI)%(2*Math.PI)-Math.PI;
async function run(b,mode){
 const phone=mode==="touch",fallback=mode==="fallback",standard=mode==="standard";
 const p=await b.newPage({viewport:{width:phone?360:1280,height:800},hasTouch:phone,isMobile:phone,reducedMotion:mode==="mouse"?"no-preference":"reduce"});
 p.setDefaultTimeout(12000);const errors=[];p.on("pageerror",e=>errors.push(e.message));
 if(fallback)await p.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(mode,...args){return /webgl/i.test(mode)?null:old.call(this,mode,...args);};});
 await p.addInitScript(()=>{window.__QA__=true;});
 const use=l=>phone?l.tap():l.press("Enter");
 const hs=id=>p.locator('#scene-holder>svg > #hotspots [data-hs="'+id+'"]');
 const canvas=p.locator(".bell-walk-stage canvas"),popup=p.locator(".bell-walk-popup:not(.closing)");
 const current=()=>p.evaluate(()=>window.__fixedLandingWalk);
 const cdp=phone?await p.context().newCDPSession(p):null;
 const touch=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
 const shot=async name=>{if(root&&!phone){await p.mouse.move(3,790);await canvas.screenshot({path:root+"/"+name+".png"});}};
 const remote=F.session(5215);
 const answer=F.taps.flatMap(l=>F.taps.flatMap(r=>[false,true].map(x=>({left:l,right:r,bridge:x})))).find(s=>F.matching(s,remote.e));
 const gestures={
   up:{key:"w",selector:"up"},down:{key:"s",selector:"down"},
   right:{key:"d",selector:"right"},left:{key:"a",selector:"left"}};
 async function hold(id,cond){
   const {key,selector}=gestures[id];
   await canvas.focus();
   if(phone){
     const box=await popup.locator('[data-bell-move="'+selector+'"]').boundingBox();
     await touch("touchStart",[{x:box.x+box.width/2,y:box.y+box.height/2,id:22}]);
   }else await p.keyboard.down(key);
   try{await cond();}finally{if(phone)await touch("touchEnd",[]);else await p.keyboard.up(key);}
 }
 async function aim(yaw,pitch){
   const b=await canvas.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   for(let i=0;i<12;i++){
     const v=await current(),a=wrap(yaw-v.yaw),delta=pitch-v.pitch;
     if(Math.abs(a)<.033&&Math.abs(delta)<.027)return;
     const d=Math.max(-b.width*.41,Math.min(b.width*.41,a/.008)),dy=Math.max(-b.height*.37,Math.min(b.height*.37,-delta/.006));
     const point=(xx,yy)=>({x:xx,y:yy,id:9});
     if(phone){await touch("touchStart",[point(x,y)]);for(let k=1;k<=6;k++)await touch("touchMove",[point(x+d*k/6,y+dy*k/6)]);await touch("touchEnd",[]);}
     else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+d,y+dy,{steps:7});await p.mouse.up();}
   }
   throw Error("Failed to aim "+yaw+","+pitch+" from "+JSON.stringify(await current()));
 }
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:16000});
 async function axis(axis,target){
   const v=await current(),d=target-v[axis];
   if(Math.abs(d)<.075)return;
   await aim(0,0);
   const dir=axis==="x"?(d>0?"right":"left"):(d>0?"up":"down");
   try{await hold(dir,()=>wait(({axis,target,d})=>{const v=window.__fixedLandingWalk;return !!v&&(d>0?v[axis]>target-.037:v[axis]<target+.037)},{axis,target,d}));}
   catch(err){throw Error("Walking "+axis+" to "+target+": "+JSON.stringify(await current()),{cause:err});}
 }
 async function useFixture(id){
   const f=S.usable.find(x=>x.id===id),v=await current(),dz=f.z-v.z,dx=f.x-v.x;
   await aim(Math.atan2(dx,dz),Math.atan2(f.y-S.eye,Math.hypot(dx,dz)));
   await wait(i=>window.__fixedLandingWalk?.pick===i,id);
   if(phone)await popup.locator("[data-bell-use]").tap();else await p.keyboard.press("e");
 }
 const close=()=>use(popup.getByRole("button",{name:"Room view"}));
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await room(p,"porch");
   await p.evaluate(({mode})=>{
     const quality=mode==="touch"||mode==="fallback"?"low":"high";
     for(const [k,v]of Object.entries({quality,master:0,reducedMotion:mode!=="mouse",tiredness:false,fog:false}))Settings.set(k,v);
     State.setFlag("entered");State.get().counts.code="5215";
     State.setFlag("printmaker-survey",{sealed:true,opened:true,records:["dry","wet"],room:"archive"});
     State.setRoom("pmarchive");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{mode});
   if(standard){a.equal(await hs("fl-entry").count(),0);return;}
   await use(hs("fl-entry"));await room(p,F.room);
   await use(hs("fl-world"));
   if(fallback){
     a.equal(await canvas.count(),0);a.match(await p.locator("#room-feedback").textContent(),/3D is unavailable/);
     a.equal(await hs("fl-release").count(),1);await use(hs("fl-left"));
     await p.waitForFunction(()=>document.querySelector("#scene-holder>svg").dataset.flBusy==="false");
     return;
   }
   await p.waitForFunction(()=>window.__fixedLandingWalk?.room==="glass");
   const opened=()=>wait(()=>window.__fixedLandingWalk?.open===true);
   if(!phone){
     // Verify the closed shutter cannot be walked through or approached off a jamb.
     await axis("z",2.21);
     await hold("up",()=>p.waitForTimeout(450));a.equal((await current()).room,"glass");
     a.ok((await current()).z<2.39);
     await axis("z",-.58);
   }else await axis("z",-.58);
   for(const id of F.settings){
     const f=S.usable.find(o=>o.id===id);
     await axis("x",f.x);
     for(let i=0;i<+answer[id];i++){
       await useFixture(id);
       await wait(({id,i})=>{const v=window.__fixedLandingWalk;return !v.moving&&Number(v[id])===i+1;},{id,i});
     }
     if(id==="left"&&!phone){
       const state=await current();
       await close();await room(p,F.room);
       const illustrated=(await p.locator("#scene-holder>svg").getAttribute("data-fl-readings")).split(",").map(Number);
       a.ok(illustrated.every((n,i)=>Math.abs(n-state.readings[i])<.00001));
       await use(hs("fl-world"));
       await wait(v=>Math.abs(window.__fixedLandingWalk?.x-v.x)<.015&&Math.abs(window.__fixedLandingWalk?.z-v.z)<.015,state);
     }
   }
   await axis("x",-1.53);await axis("z",-1.51);
   await shot("native-water-marks");
   const latch=S.usable.find(o=>o.id==="release");
   await axis("x",latch.x);await axis("z",.42);
   const recording=root&&!phone&&process.env.HOUSE17_LANDING_RECORD==="1";
   if(recording)await canvas.evaluate(n=>{
     const stream=n.captureStream(24),chunks=[],r=new MediaRecorder(stream,{mimeType:"video/webm;codecs=vp8",videoBitsPerSecond:1400000});
     r.addEventListener("dataavailable",e=>{if(e.data.size)chunks.push(e.data);});
     window._landingVideo={recorder:r,done:new Promise(resolve=>r.addEventListener("stop",async()=>{
       for(const t of stream.getTracks())t.stop();
       resolve(Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer())));
     },{once:true}))};
     r.start();
   });
   await useFixture("release");await opened();
   await axis("x",1.47);await aim(0,0);await axis("z",3.81);
   a.equal((await current()).room,"tally");
   if(recording){const bytes=await p.evaluate(async()=>{
     const r=window._landingVideo;r.recorder.stop();const data=await r.done;delete window._landingVideo;return data;
   });await writeFile(root+"/real-threshold.webm",Buffer.from(bytes));}
   const record=S.usable.find(o=>o.id==="record");
   await axis("x",record.x);
   await shot("native-tally");
   await useFixture("record");
   await wait(()=>window.__fixedLandingWalk?.filed===true);
   const v=await current();
   await close();await room(p,F.proof);
   a.equal(await p.locator("#scene-holder>svg").getAttribute("data-fl-filed"),"true");
   await p.reload();await use(p.locator("#btn-continue"));await room(p,F.proof);
   await use(hs("fl-world"));await wait(()=>window.__fixedLandingWalk?.room==="tally");
   const restored=await current();
   a.ok(Math.abs(restored.x-v.x)<.015&&Math.abs(restored.z-v.z)<.015);
   await axis("x",1.47);await axis("z",1.05);a.equal((await current()).room,"glass");
   await close();await room(p,F.room);
   await use(hs("fl-out"));await room(p,F.home);
   console.log("PASS",mode,"physical movement, shared pressure, two-way threshold, Continue and ordinary return");
 }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{if(root)await mkdir(root,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,
 args:["--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const mode of ["mouse","touch","fallback","standard"])await run(b,mode);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
