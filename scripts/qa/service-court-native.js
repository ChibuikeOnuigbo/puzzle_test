"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_COURT_NATIVE_PROOF;
async function run(browser,mode){
 const touch=mode==="touch",fallback=mode==="fallback";
 const p=await browser.newPage({viewport:touch?{width:360,height:790}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(20000);
 await p.addInitScript(fallback=>{
   window.__QA__=true;
   if(fallback){
     const context=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(kind,...args){
       return /^webgl/.test(kind)?null:context.call(this,kind,...args);
     };
   }
 },fallback);
 const press=el=>touch?el.tap():el.click();
 const h=id=>p.locator('#hotspots [data-hs="'+id+'"]');
 const walk=p.getByRole("dialog",{name:"Walk the Service Court"});
 const trace=()=>p.evaluate(()=>window.__courtNative);
 const waitPred=fn=>p.waitForFunction(fn);
 const readyRoom=()=>p.waitForFunction(()=>State.get().room==="servicecourt"&&!Rooms.transitioning());
 const state=()=>p.evaluate(()=>State.flag("service-court"));
 const enter=async()=>{await press(h("sc-walk"));if(!fallback){await walk.waitFor();await waitPred(()=>window.__courtNative);}};
 try{
   await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await press(p.locator("#btn-full-survey"));
   await p.waitForFunction(()=>!Rooms.transitioning());
   await p.evaluate(()=>{
     Settings.set("quality","high");Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
     State.setFlag("wash-receipt-filed");State.setFlag("lockboxOpen");
     // Mid-campaign test fixture, the playable approach itself is covered
     // without injected answers by turned-place.js --bolt.
     State.get().counts.code="0100";
     const e=LastReply.edition("0100");
     State.setFlag("last-reply",{line:e.live,capped:false,heard:63,press:true,filed:true});
     State.setRoom("servicecourt");Dialogue.clear();Rooms.render();Game.refreshHUD();
   });
   if(fallback){
     await enter();assert.equal(await walk.count(),0);assert.match(await p.locator("#room-feedback").innerText(),/illustrated court/);
     await press(h("sc-screen1"));await press(h("sc-cross1"));await press(h("sc-recover"));
     assert.equal((await state()).filed,true);assert.deepEqual(errors,[]);console.log("PASS no-WebGL route stays playable");return;
   }
   await enter();
   if(touch){
     const canvas=walk.locator("canvas"),b=await canvas.boundingBox(),client=await p.context().newCDPSession(p);
     const drag=async dx=>{
       const x=b.x+b.width/2,y=b.y+b.height/2;
       await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
       await client.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+dx,y}]});
       await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
     };
     await drag(-69);
     await waitPred(()=>window.__courtNative?.yaw<2.76);
     await press(walk.getByRole("button",{name:"Examine"}));
     await waitPred(()=>window.__courtNative?.screen===1);
     await drag(69);
     await client.detach();
     await waitPred(()=>Math.abs(window.__courtNative?.yaw-Math.PI)<.06);
   }
   if(!touch){
     await p.keyboard.down("w");
     await walk.waitFor({state:"hidden"});
     await p.keyboard.up("w");assert.equal((await state()).side,-1);
     assert.match(await p.locator("#room-feedback").innerText(),/back under the lean-to/);
     await enter();
     await p.keyboard.down("ArrowLeft");
     await waitPred(()=>window.__courtNative?.yaw<2.70);
     await p.keyboard.up("ArrowLeft");
     await p.keyboard.press("e");
     await waitPred(()=>window.__courtNative?.screen===1);
     await p.keyboard.down("ArrowRight");
     await waitPred(()=>window.__courtNative?.yaw>=Math.PI-.025);
     await p.keyboard.up("ArrowRight");
   }
   assert.equal((await trace()).screen,1);
   const advance=async next=>{
     if(!touch){
       await p.keyboard.down("w");
       try{await next();}finally{await p.keyboard.up("w");}
     }else{
       const el=walk.getByRole("button",{name:"Walk forward"}),b=await el.boundingBox(),client=await p.context().newCDPSession(p);
       await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
       try{await next();}finally{await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await client.detach();}
     }
   };
   await advance(()=>waitPred(()=>window.__courtNative?.z<4.65));
   const mid=await trace();assert.equal(mid.view,"crossing");assert.ok(Math.abs(mid.x)<.32);
   if(out){
     await press(walk.getByRole("button",{name:"Flashlight",exact:true}));
     await p.waitForFunction(()=>document.querySelector("[data-bell-toggle]")?.getAttribute("aria-pressed")==="true");
     await walk.locator("canvas").screenshot({path:out+"/native-"+mode+".png"});
   }
   await press(walk.getByRole("button",{name:"Room view"}));
   await walk.waitFor({state:"hidden"});await p.reload();await p.locator("#btn-continue").click();await readyRoom();
   await enter();
   assert.ok(Math.abs((await trace()).z-mid.z)<.19,"Continue starts at the saved shadow coordinates");
   await advance(()=>waitPred(()=>window.__courtNative?.side===1));
   await waitPred(()=>document.querySelector("[data-bell-use]")?.getAttribute("aria-disabled")==="false");
   if(touch)await press(walk.getByRole("button",{name:"Examine"}));else await p.keyboard.press("e");
   await waitPred(()=>window.__courtNative?.filed===true);
   await press(walk.getByRole("button",{name:"Room view"}));await walk.waitFor({state:"hidden"});
   assert.equal((await state()).filed,true);
   assert.equal(await h("kb-enter").count(),1);
   assert.deepEqual(errors,[]);
   console.log("PASS "+mode+" genuine native motion, protected crossing, precise Continue and shared sash");
 }finally{await p.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{for(const mode of ["desktop","touch","fallback"])await run(b,mode);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
