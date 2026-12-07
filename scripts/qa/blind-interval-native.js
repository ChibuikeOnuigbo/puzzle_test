"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir,writeFile}=require("node:fs/promises");
const F=require("../../src/engine/BlindInterval"),L=require("../../src/engine/FixedLanding"),S=require("../../src/engine/BlindIntervalWalk");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_BLIND_NATIVE_PROOF;
const eSeed=5218,e=F.edition(eSeed),here=(p,r)=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&Number(getComputedStyle(document.getElementById("fader")).opacity)<.025,r);
async function run(b,mode){
 const touch=mode==="touch",fallback=mode==="fallback",full=mode==="desktop";
 const p=await b.newPage({viewport:{width:touch?360:1280,height:touch?760:800},hasTouch:touch,isMobile:touch,reducedMotion:full?"no-preference":"reduce"});
 const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("response",r=>{if(r.status()>=400)errs.push(r.status()+" "+r.url());});
 await p.addInitScript(disable=>{
   window.__QA__=true;
   if(disable){
     const run=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(t,...args){return t.startsWith("webgl")?null:run.call(this,t,...args);};
   }
 },fallback);
 const h=id=>p.locator(`#scene-holder>svg > #hotspots [data-hs="bi-${id}"]`);
 const canvas=p.locator(".bell-walk canvas"),walk=p.locator(".bell-walk"),snap=()=>p.evaluate(()=>window.__blindIntervalWalk);
 const tap=l=>touch?l.tap():l.click();
 const settle=(s,held)=>p.waitForFunction(([phase,hold])=>{const n=window.__blindIntervalWalk;return n&&n.phase===phase&&n.hold===hold&&!n.moving;},[s,held]);
 const shot=async name=>{if(full&&out){await p.mouse.move(8,794);await p.screenshot({path:out+"/"+name+".png"});}};
 const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
 const aim=async(yaw,pitch)=>{
   const r=await canvas.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
   for(let i=0;i<12;i++){
    const v=await snap(),a=angle(yaw-v.yaw),d=pitch-v.pitch;
    if(Math.abs(a)<.025&&Math.abs(d)<.023)return;
    const dx=Math.max(-r.width*.4,Math.min(r.width*.4,a/.008)),dy=Math.max(-r.height*.36,Math.min(r.height*.36,-d/.006));
    await p.mouse.move(x,y);await p.mouse.down();
    await p.mouse.move(x+dx,y+dy,{steps:6});await p.mouse.up();
   }
   throw Error("unable to aim "+yaw+"/"+pitch+" from "+JSON.stringify(await snap()));
 };
 const hold=async(key,axis,goal,up)=>{
   await aim(0,0);await canvas.focus();await p.keyboard.down(key);
   try{await p.waitForFunction(([axis,goal,up])=>{
     const n=window.__blindIntervalWalk;return n&&(up?n[axis]>=goal:n[axis]<=goal);
   },[axis,goal,up],{timeout:12000});}
   catch(error){console.error("walk target",key,axis,goal,await snap());if(out)await p.screenshot({path:out+"/debug-walk.png"});throw error;}
   finally{await p.keyboard.up(key);}
 };
 const click=async(id)=>{
   const f=S.usable.find(v=>v.id===id),v=await snap();
   const x=f.x-v.x,z=f.z-v.z;
   await aim(Math.atan2(x,z),Math.atan2(f.y-S.eye,Math.hypot(x,z)));
   try{await p.waitForFunction(id=>window.__blindIntervalWalk?.pick===id,id,{timeout:4500});}
   catch(error){console.error("use ray",id,await snap());if(out)await p.screenshot({path:out+"/debug-aim.png"});throw error;}
   await canvas.focus();await p.keyboard.press("e");
 };
 const roomView=()=>p.getByRole("button",{name:"Room view",exact:true}).click();
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await tap(p.locator("#btn-full-survey"));await here(p,"porch");
  const [left,right,bridge]=L.taps.flatMap(l=>L.taps.flatMap(r=>[false,true].map(b=>[l,r,b]))).find(v=>L.levels(...v).every((q,i)=>Math.abs(q-L.edition(eSeed).witness[i])<.0001));
  await p.evaluate(({desktop,left,right,bridge,seed})=>{
    for(const [k,v]of Object.entries({quality:desktop?"high":"low",master:0,reducedMotion:!desktop,tiredness:false,fog:false}))Settings.set(k,v);
    State.setFlag("entered");State.get().counts.code=String(seed);
    State.setFlag("fixed-landing",{left,right,bridge,open:true,filed:true});State.setRoom("blindinterval");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{desktop:full,left,right,bridge,seed:eSeed});
  await tap(h("walk"));
  if(fallback){
   a.equal(await canvas.count(),0);
   a.match(await p.locator("#room-feedback").textContent(),/same reel and deck/);
   await tap(h("feed"));a.equal(await p.locator("#scene-holder>svg").getAttribute("data-bi-phase"),"1");
   console.log("PASS WebGL fallback retains the same physical puzzle");return;
  }
  await canvas.waitFor();await settle(0,false);
  if(touch){
   a.equal(await walk.getAttribute("data-walk-portrait"),"true");
   const c=await p.context().newCDPSession(p),w=await p.getByRole("button",{name:"Walk forward",exact:true}).boundingBox();
   await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:w.x+w.width/2,y:w.y+w.height/2}]});
   try{await p.waitForFunction(()=>window.__blindIntervalWalk?.z>-1.57);}
   finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
   a.equal(await walk.getAttribute("data-bell-spatial-room"),"press");
   await tap(p.getByRole("button",{name:"Room view",exact:true}));await here(p,F.main);
   console.log("PASS 360px native touch movement and exit");return;
  }
  await hold("d","x",2.01,true);await hold("w","z",1.69,true);
  await canvas.focus();await p.keyboard.down("w");await p.waitForTimeout(580);await p.keyboard.up("w");
  a.ok((await snap()).z<=1.93-S.radius+.002);
  await shot("00-native-shutter-closed");
  await hold("s","z",-.66,false);await hold("a","x",-1.53,false);
  for(let i=1;i<=e.gate;i++){await click("feed");await settle(i,false);}
  const wrong=F.pins.find(v=>v.id!==e.pin).id;
  await click(wrong);await p.waitForFunction(id=>window.__blindIntervalWalk?.pin===id,wrong);
  await hold("d","x",1.40,true);await click("brace");
  await p.waitForFunction(()=>document.querySelector("[data-bell-view-cue]")?.textContent==="It doesn’t seat.");
  await hold("a","x",-1.51,false);await click(e.pin);await p.waitForFunction(id=>window.__blindIntervalWalk?.pin===id,e.pin);
  await hold("d","x",1.39,true);await click("brace");await settle(e.gate,true);
  await hold("d","x",2.02,true);await hold("w","z",1.69,true);
  await p.keyboard.down("w");await p.waitForTimeout(550);await p.keyboard.up("w");
  const opened=await snap();a.equal(opened.gate,1);a.ok(opened.deck<1);a.ok(opened.z<1.93);
  await aim(0,-.23);await shot("01-native-raised-shutter-low-deck");
  await roomView();await here(p,F.main);await tap(h("walk"));await canvas.waitFor();await settle(e.gate,true);
  a.ok(Math.abs((await snap()).z-opened.z)<.04,"real pose resumes at the bank");
  await hold("s","z",-.66,false);await hold("a","x",-1.55,false);
  for(let i=e.gate-1;i>=e.deck;i--){await click("rewind");await settle(i,true);}
  await hold("d","x",2.02,true);await hold("w","z",1.43,true);await shot("02-native-level-deck");
  const capture=out&&process.env.HOUSE17_BLIND_NATIVE_CLIP?await p.context().newCDPSession(p):null,frames=[];
  if(capture){
   capture.on("Page.screencastFrame",({data,metadata,sessionId})=>{
    frames.push({data,time:metadata.timestamp});
    void capture.send("Page.screencastFrameAck",{sessionId}).catch(()=>{});
   });
   await capture.send("Page.startScreencast",{format:"jpeg",quality:84,maxWidth:1280,maxHeight:800,everyNthFrame:1});
   await p.waitForTimeout(550);
  }
  await hold("w","z",4.32,true);
  a.equal((await snap()).room,"shelter");a.equal((await snap()).crossed,true);
  await hold("a","x",-.75,false);await hold("w","z",4.87,true);
  await shot("03-native-shelter");
  await click("file");await p.waitForFunction(()=>window.__blindIntervalWalk?.filed);
  if(capture){
   await p.waitForTimeout(400);await capture.send("Page.stopScreencast");
   await capture.detach();
   const folder=out+"/frames";
   await mkdir(folder,{recursive:true});a.ok(frames.length>12);
   const manifest=[];
   for(const [i,{data,time}]of frames.entries()){
    const file=`frame-${String(i).padStart(5,"0")}.jpg`;
    await writeFile(folder+"/"+file,Buffer.from(data,"base64"));
    manifest.push(`file '${file}'`,`duration ${Math.max(.022,Math.min(.25,(frames[i+1]?.time??time+.05)-time)).toFixed(4)}`);
   }
   manifest.push(`file 'frame-${String(frames.length-1).padStart(5,"0")}.jpg'`);
   await writeFile(folder+"/frames.txt",manifest.join("\n")+"\n");
  }
  await roomView();await here(p,F.witness);
  a.equal(await p.locator("#scene-holder>svg").getAttribute("data-bi-filed"),"true");
  await p.reload();await tap(p.locator("#btn-continue"));await here(p,F.witness);
  await tap(h("walk"));await canvas.waitFor();await settle(e.deck,true);
  a.equal((await snap()).filed,true);
  await hold("d","x",2.02,true);await hold("s","z",-.68,false);
  a.equal((await snap()).room,"press");
  await hold("a","x",-2.00,false);
  await p.keyboard.down("s");try{await here(p,F.home);}finally{await p.keyboard.up("s");}
  a.equal(await p.evaluate(()=>State.flag("blind-interval")?.filed),true);
  console.log("PASS actual 3D shutter, pit, brace, cross, Continue and uninterrupted two-room return");
 }finally{await p.close();a.deepEqual(errs,[]);}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{for(const mode of process.argv.includes("--quick")?["desktop"]:["desktop","touch","fallback"])await run(b,mode);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
