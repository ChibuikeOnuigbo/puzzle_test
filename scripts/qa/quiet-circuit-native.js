"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir,writeFile}=require("node:fs/promises");
const Q=require("../../src/engine/QuietCircuit"),S=require("../../src/engine/QuietCircuitWalk");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_QUIET_NATIVE_PROOF;
const room=(p,r)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&Number(getComputedStyle(document.getElementById("fader")).opacity)<.025,r);
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
async function record(p){
 const c=await p.context().newCDPSession(p),frames=[];
 c.on("Page.screencastFrame",({data,metadata,sessionId})=>{
   frames.push({data,time:metadata.timestamp});void c.send("Page.screencastFrameAck",{sessionId}).catch(()=>{});
 });
 await c.send("Page.startScreencast",{format:"jpeg",quality:84,maxWidth:1280,maxHeight:800,everyNthFrame:1});
 return async()=>{
   await c.send("Page.stopScreencast");await c.detach();a.ok(frames.length>=12);
   const folder=out+"/frames",manifest=[];
   await mkdir(folder,{recursive:true});
   for(const [i,{data,time}]of frames.entries()){
     const name=`frame-${String(i).padStart(5,"0")}.jpg`;await writeFile(folder+"/"+name,Buffer.from(data,"base64"));
     manifest.push(`file '${name}'`,`duration ${Math.max(.022,Math.min(.25,(frames[i+1]?.time??time+.05)-time)).toFixed(4)}`);
   }
   manifest.push(`file 'frame-${String(frames.length-1).padStart(5,"0")}.jpg'`);
   await writeFile(folder+"/frames.txt",manifest.join("\n")+"\n");
 };
}
async function run(b,mode){
 const touch=mode==="touch",desktop=mode==="desktop",fallback=mode==="fallback";
 const p=await b.newPage({viewport:{width:touch?360:1280,height:touch?760:800},isMobile:touch,hasTouch:touch,
   reducedMotion:desktop?"no-preference":"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 p.setDefaultTimeout(15000);
 await p.addInitScript(disable=>{
   window.__QA__=true;
   if(disable){
     const original=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(mode,...a){return mode.startsWith("webgl")?null:original.call(this,mode,...a);};
   }
 },fallback);
 const h=id=>p.locator(`#scene-holder>svg > #hotspots [data-hs="qc-${id}"]`);
 const cv=p.locator(".bell-walk canvas"),walk=p.locator(".bell-walk"),snap=()=>p.evaluate(()=>window.__quietCircuitWalk);
 const use=l=>touch?l.tap():l.click();
 const shot=async id=>{if(out&&desktop){await p.mouse.move(13,792);await p.screenshot({path:out+"/"+id+".png"});}};
 const aim=async(yaw,pitch)=>{
   const r=await cv.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
   for(let n=0;n<12;n++){
     const v=await snap(),a=wrap(yaw-v.yaw),d=pitch-v.pitch;
     if(Math.abs(a)<.035&&Math.abs(d)<.030)return;
     const dx=Math.max(-r.width*.41,Math.min(r.width*.41,a/.008)),dy=Math.max(-r.height*.37,Math.min(r.height*.37,-d/.006));
     await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:7});await p.mouse.up();
   }
   throw Error("unable to aim: "+JSON.stringify(await snap()));
 };
 const move=async(axis,value,yaw=0,sprint=false)=>{
   await aim(yaw,0);await cv.focus();
   const v=await snap(),up=v[axis]<value;
   if(Math.abs(v[axis]-value)<.047)return;
   const key=axis==="x"?up?"d":"a":Math.cos(yaw)>=0?(up?"w":"s"):(up?"s":"w");
   if(sprint)await p.keyboard.down("Shift");
   await p.keyboard.down(key);
   try{await p.waitForFunction(([axis,value,up])=>{
     const a=window.__quietCircuitWalk;return a&&(up?a[axis]>=value-.027:a[axis]<=value+.027);
   },[axis,value,up],{timeout:11500});}
   catch(e){console.error("move",axis,value,await snap());if(out)await p.screenshot({path:out+"/debug-move.png"});throw e;}
   finally{await p.keyboard.up(key);if(sprint)await p.keyboard.up("Shift");}
 };
 const activate=async id=>{
   const f=S.usable.find(x=>x.id===id),v=await snap(),dx=f.x-v.x,dz=f.z-v.z;
   await aim(Math.atan2(dx,dz),Math.atan2(f.y-S.eye,Math.hypot(dx,dz)));
   try{await p.waitForFunction(id=>window.__quietCircuitWalk?.pick===id,id,{timeout:4500});}
   catch(e){console.error("use",id,await snap());if(out)await p.screenshot({path:out+"/debug-use.png"});throw e;}
   await cv.focus();await p.keyboard.press("e");
 };
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await use(p.locator("#btn-full-survey"));await room(p,"porch");
   const seed=5214,pin=Q.edition(seed).side;
   await p.evaluate(({seed,pin,desktop})=>{
     State.get().counts.code=String(seed);
     State.get().investigation.encounter="restored";
     State.setFlags({entered:true,basementPower:true,annexProof:true,signalReturnComplete:true,"report-witness":true,"report-line":true,
       "quiet-circuit":{saw:true,heard:true,pin,balanced:true}});
     Settings.set("quality",desktop?"high":"low");Settings.set("master",0);Settings.set("reducedMotion",!desktop);Settings.set("fog",false);
     State.setRoom("quietbend");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },{seed,pin,desktop});
   await use(h("world"));
   if(fallback){
     a.equal(await cv.count(),0);
     a.match(await p.locator("#room-feedback").textContent(),/same tag can be reached/);
     await use(h("relay"));await p.waitForFunction(()=>document.querySelector("#scene-holder>svg")?.dataset.qcAt==="relay");
     console.log("PASS no-WebGL illustrated room stays playable");return;
   }
   await cv.waitFor();await p.waitForFunction(()=>!!window.__quietCircuitWalk);
   if(touch){
     a.equal(await walk.getAttribute("data-walk-portrait"),"true");
     const c=await p.context().newCDPSession(p),f=await p.getByRole("button",{name:"Walk forward",exact:true}).boundingBox();
     await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:f.x+f.width/2,y:f.y+f.height/2}]});
     try{await p.waitForFunction(()=>window.__quietCircuitWalk?.z>2.12);}
     finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
     await use(p.getByRole("button",{name:"Room view",exact:true}));await room(p,Q.bend);
     console.log("PASS portrait touch movement and safe switch to room view");return;
   }
   await cv.focus();await p.keyboard.press("f");
   await move("z",3.54);
   await p.waitForFunction(()=>window.__quietCircuitWalk?.held);
   const before=await snap();
   if(before.actor.z-before.z>3.72)await move("z",Math.min(5.65,before.actor.z-3.63));
   const start=await snap();
   a.ok(start.held&&Math.hypot(start.x-start.actor.x,start.z-start.actor.z)<4.04);await shot("01-keeper-held-by-ray");
   const endCapture=out&&process.env.HOUSE17_QUIET_NATIVE_CLIP?await record(p):null;
   await move("z",start.z-.44);
   const backwards=await snap();
   a.ok(backwards.z<start.z-.28);a.equal(backwards.actor.phase,start.actor.phase);
   await aim(Math.PI,0);
   await move("z",.67,Math.PI,true);
   await p.waitForFunction(previous=>{const v=window.__quietCircuitWalk;return v&&!v.held&&v.actor.phase>previous+.06;},start.actor.phase);
   if(endCapture)await endCapture();
   // Return towards the rail. Let real pursuit force a retreat once.
   await aim(0,0);await cv.focus();await p.keyboard.press("f");
   await move("z",2.45);
   await p.waitForFunction(()=>window.__quietCircuitWalk?.retreats===1);
   a.equal((await snap()).at,"cover");await shot("02-occluding-curtain");
   // Step around the physical stack rather than through it.
   await move("z",2.52);await move("x",1.76);await move("z",1.77);
   await activate("distract");
   await p.waitForFunction(()=>window.__quietCircuitWalk?.lure>11);
   await move("z",6.24,0,true);
   await move("x",-.70);await move("z",6.48);
   await activate("tag");await p.waitForFunction(()=>window.__quietCircuitWalk?.tag);
   await shot("03-original-tag-in-native-view");
   await move("x",1.78);await move("z",2.36,0);await move("x",.93);
   await activate("file");await p.waitForFunction(()=>window.__quietCircuitWalk?.recorded);
   await use(p.getByRole("button",{name:"Room view",exact:true}));await room(p,Q.bend);
   a.equal(await p.evaluate(()=>QuietCircuitRoom.gate()),false);
   await p.reload();await use(p.locator("#btn-continue"));await room(p,Q.bend);
   a.equal(await p.evaluate(()=>QuietCircuitRoom.gate()),false);
   console.log("PASS actual first-person hold, backward movement, turn, sprint, catch, rattle, pickup and shared report state");
 }finally{await p.close();a.deepEqual(errors,[]);}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const m of process.argv.includes("--quick")?["desktop"]:["desktop","touch","fallback"])await run(b,m);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
