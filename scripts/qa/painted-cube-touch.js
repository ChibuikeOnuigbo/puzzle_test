"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{join}=require("node:path"),{mkdirSync}=require("node:fs");
const proof=process.env.HOUSE17_PAINT_WELLS_PROOF;
async function check(b,width){
 const mobile=width<=600,c=await b.newContext({viewport:{width,height:790},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 const use=e=>mobile?e.tap():e.click();
 const board=p.locator("[data-painted-witness]"),grip=board.locator("[data-paint-cube-grip]");
 const open=()=>use(p.locator('#scene-holder .hotspot[data-hs="witnesses"]'));
 const current=async()=>Number(await grip.locator(".paint-cube").getAttribute("data-witness-turn"));
 try{
   await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await use(p.locator("#btn-full-survey"));
   await p.evaluate(()=>{
    Object.entries({reducedMotion:true,fog:false,tiredness:false,master:0}).forEach(([k,v])=>Settings.set(k,v));
    State.setFlag("entered");State.setFlag("act2");
    State.setFlag("paint-pad");State.setFlag("paint-grip");State.setFlag("paint-tool");State.setFlag("paint-erased");
    State.get().counts.code="3007";State.setRoom("frontbedroom");Dialogue.clear();Rooms.render();Game.refreshHUD();
   });
   await open();let turn=await current();await use(board.locator("summary"));
   if(mobile){
    const box=await grip.boundingBox(),client=await c.newCDPSession(p);
    const y=box.y+box.height*.47,x=box.x+box.width*.32;
    await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
    for(let i=1;i<=5;i++)await client.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x+i*8,y:y+i/3}]});
    await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await client.detach();
   }else await grip.press("ArrowRight");
   a.equal(await current(),(turn+1)%4);
   a.equal(await board.locator("details").evaluate(e=>e.open),true);
   turn=await current();
   const rail=board.locator(".puzzle-stamp-rail");
   const tray=board.getByRole("group",{name:"Pigment wells"});
   a.equal(await tray.locator("[data-paint-well]").count(),5);
   a.equal(await tray.locator("[data-paint-well]").evaluateAll(items=>items.every(w=>{
     const box=w.getBoundingClientRect();
     return box.width>=44&&box.height>=44&&!!w.querySelector("ellipse");
   })),true,"Each drawn well has a usable tap target on phones");
   a.equal(await tray.locator("button").first().getAttribute("aria-label"),"Vermilion");
   // Send the first pigment tap immediately after rotation, without a cooldown.
   await use(board.locator('[data-paint-act="color-1"]'));
   await p.waitForFunction(()=>document.querySelector(".puzzle-stamp-rail")?.getAttribute("aria-label")==="Impression: Cobalt",null,{polling:50,timeout:1500});
   a.equal(await rail.getAttribute("aria-label"),"Impression: Cobalt");
   a.equal(await board.locator("details").evaluate(e=>e.open),true);
   // A second successive real tap adds exactly one stroke, not two.
   await use(board.locator('[data-paint-act="color-3"]'));
   a.equal(await rail.getAttribute("aria-label"),"Impression: Cobalt, Ochre");
   if(proof){
     mkdirSync(proof,{recursive:true});
     await use(board.locator("summary"));
     await p.screenshot({path:join(proof,"pigment-wells-"+width+".png")});
   }
   await p.reload();await use(p.locator("#btn-continue"));
   await p.waitForFunction(()=>State.get().room==="frontbedroom"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
   await open();a.equal(await current(),turn);
   a.equal(await rail.getAttribute("aria-label"),"Impression: Cobalt, Ochre");
   await use(board.locator('[data-paint-act="erase"]'));
   a.equal(await board.locator(".puzzle-stamp-rail").getAttribute("aria-label"),"Impression: empty");
   a.equal(await board.evaluate(e=>e.scrollWidth<=e.clientWidth),true);
   a.deepEqual(errors,[]);
   console.log("PASS Painted Witness cube",width,"single turn, accessible readout, draft continues after reload");
 }finally{await c.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{await check(b,1280);for(let i=0;i<(process.env.HOUSE17_CUBE_STRESS==="1"?5:1);i++){await check(b,360);await check(b,320);}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
