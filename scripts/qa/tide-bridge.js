"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const T=require("../../src/engine/TideCabinet"),B=require("../../src/engine/ButtonLedger"),S=require("../../src/engine/TideCabinetSpatial"),U=require("../../src/engine/UnheardFloor");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_BRIDGE_PROOF,seed=4120;
async function run(browser,{mobile=false,fallback=false}={}){
 const record=!mobile&&!fallback&&process.env.HOUSE17_BRIDGE_VIDEO;
 const started=Date.now();
 const p=await browser.newPage({viewport:mobile?{width:360,height:800}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce",
   ...(record?{recordVideo:{dir:record,size:{width:960,height:600}}}:{})});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.addInitScript(()=>{window.__QA__=true;});
 const click=l=>mobile?l.tap():l.press("Enter");
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:9500,polling:24});
 const box=()=>p.locator(".bell-walk");
 const tide=()=>p.evaluate(()=>window.__tideView),bay=()=>p.evaluate(()=>window.__unheardView);
 const launch=()=>click(p.locator('#hotspots [data-hs="tide-world"]'));
 const shot=async id=>{if(out)await p.screenshot({path:out+"/"+(mobile?"phone":"desktop")+"-"+id+".png",animations:"disabled"});};
 async function hold(dir,fn){
   if(!mobile){
     const k=dir==="up"?"KeyW":"KeyS";await p.keyboard.down(k);
     try{await fn();}finally{await p.keyboard.up(k);}
   }else{
     const c=await p.context().newCDPSession(p),r=await box().locator('[data-bell-move="'+dir+'"]').boundingBox();
     try{
       await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});
       await fn();
     }finally{await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await c.detach();}
   }
 }
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
   await click(p.locator("#btn-full-survey"));await wait(()=>!Rooms.transitioning());
   const orientation={yaw:Math.PI/2,pitch:0},start=mobile?"tidegallery":"tidecabinet",offset=.062;
   const data={
     q:B.edition(seed),seed,answer:T.edition(seed).target.tilt,orientation,start,center:S.passage.center,offset,fallback
   };
   await p.evaluate(({q,seed,answer,orientation,start,center,offset,fallback})=>{
     Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("entered");State.setFlag("mile-of-rain",{crossed:true,proof:true});State.get().counts.code=String(seed);
     State.setFlag("button-ledger",{sleeve:true,placed:true,dials:q.order.map(a=>q.buttons[a]),filed:true});
     State.setFlag("hem-exchange",{guide:true,strip:true,filed:true,at:"entry"});
     State.setFlag("tide-cabinet",{cup:true,bead:true,seated:true,tilt:answer,misses:0,filed:false});
     State.setRoom("tidecabinet");
     State.setFlag("tide-cabinet-view",{...orientation,room:"tidecabinet",origin:"tidecabinet",x:7.44,z:center+offset,open:false});
     Dialogue.clear();Rooms.render();Game.refreshHUD();
     if(fallback){
       const native=HTMLCanvasElement.prototype.getContext;
       HTMLCanvasElement.prototype.getContext=function(k,...options){return k==="webgl"&&State.get().room==="unheardfloor"?null:native.call(this,k,...options);};
     }
   },data);
   await launch();await wait(()=>!!window.__tideView);
   await hold("up",async()=>{await wait(()=>window.__tideView.x>7.85);await p.waitForTimeout(350);});
   a.ok((await tide()).x<=8.002,"unfiled cabinet wall is real and solid");
   a.equal(await p.evaluate(()=>State.get().room),"tidecabinet");
   await click(p.locator(".bell-walk-popup .popup-foot button"));await box().waitFor({state:"detached"});
   await p.evaluate(({answer,orientation,start,center,offset})=>{
     State.setFlag("tide-cabinet",{cup:true,bead:true,seated:true,tilt:answer,misses:0,filed:true});
     State.setRoom(start);State.setFlag("tide-cabinet-view",{...orientation,room:start,origin:start,x:start==="tidegallery"?2.92:7.44,z:center+offset,open:false});
     Rooms.render();Game.refreshHUD();
   },data);
   await launch();await wait(()=>!!window.__tideView);
   if(mobile)await box().locator("[data-bell-toggle]").tap();else await p.keyboard.press("KeyF");
   a.equal(await box().locator("[data-bell-toggle]").getAttribute("aria-pressed"),"false");
   if(record)console.log("CROSS_START",Date.now()-started);
   await hold("up",()=>wait(()=>State.get().room==="unheardfloor"));
   if(fallback){
     await p.getByText("3D is unavailable. The illustrated route still reaches all three treads.").waitFor();
     a.equal(await box().count(),0);a.equal(await p.locator("[data-unheard-map]").count(),1);
     a.equal(await p.locator('#hotspots [data-hs="unheard-out"]').count(),1);
     return;
   }
   await wait(()=>!!window.__unheardView);
   const v=await bay();
   a.ok(v.x>.62&&v.x<2.0);a.ok(Math.abs(v.z-U.passage.center-offset)<.04);
   a.ok(Math.abs(v.yaw-orientation.yaw)<.001,"the camera does not spin at the transfer");
   a.equal(await box().locator("[data-bell-toggle]").getAttribute("aria-pressed"),"false");
   await shot("unheard-arrival");
   await hold("down",()=>wait(()=>State.get().room==="tidecabinet"));
   await wait(()=>!!window.__tideView);
   const back=await tide();
   a.ok(back.x>6.55&&back.x<7.55);a.ok(Math.abs(back.z-S.passage.center-offset)<.045);
   a.ok(Math.abs(back.yaw-orientation.yaw)<.001);
   a.equal(await box().locator("[data-bell-toggle]").getAttribute("aria-pressed"),"false");
   await shot("tide-return");
   if(record)console.log("CROSS_END",Date.now()-started);
   a.equal(await p.evaluate(()=>State.get().chapterMs["The Unheard Floor"]>0),true);
   a.deepEqual(errors,[]);
 }finally{await p.close();if(record)console.log("VIDEO_PATH",await p.video().path());}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
 try{
   await run(b);console.log("PASS desktop: closed wall, native crossing both ways, facing, offset and beam preserved");
   await run(b,{mobile:true});console.log("PASS 360px: physical walk from Tide Gallery through both portals with beam continuity");
   await run(b,{fallback:true});console.log("PASS fallback: native crossing ends safely in illustrated destination without WebGL");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
