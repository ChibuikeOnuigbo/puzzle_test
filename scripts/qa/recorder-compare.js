"use strict";
const a=require("node:assert/strict");
const {chromium}=require("playwright-core");
async function run(b,w,h,mobile){
 const c=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const p=await c.newPage(),errors=[];p.setDefaultTimeout(10000);
 p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const act=x=>mobile?x.tap():x.click();
 const panel=p.locator(".recorder-panel"),screen=panel.locator(".recorder-screen");
 const current=panel.locator('[data-view-image="current"]'),reference=panel.locator('[data-view-image="reference"]');
 const frame=x=>x.locator("svg").getAttribute("viewBox");
 const flip=panel.locator("[data-recorder-flip]"),layout=panel.locator("[data-recorder-layout]");
 try{
  await p.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
  await act(p.locator("#btn-new"));
  await p.evaluate(()=>{
   Object.entries({master:0,reducedMotion:true,tiredness:false,fog:false}).forEach(([k,v])=>Settings.set(k,v));
   for(const key of ["act2","basementUnlocked","basementPower"])State.setFlag(key);
   State.setRoom("basement");Dialogue.clear();Rooms.render();Game.refreshHUD();
  });
  await act(p.locator('#scene-holder .hotspot[data-hs="mon2"]'));
  await act(panel.locator('[data-frame="compare"]'));
  a.equal(await current.isVisible(),true);
  a.equal(await reference.isVisible(),!mobile);
  a.equal(await flip.isVisible(),mobile);
  a.equal(await layout.isVisible(),!mobile);
  if(mobile){
   await p.selectOption("#recorder-category","Stamp");
   await act(panel.getByRole("button",{name:"Record anomaly"}));
   a.match(await panel.locator("[role=status]").innerText(),/reference frame/);
  }
  const start=await current.boundingBox();
  a.ok(start.width>=(mobile?w-76:175),"compare needs a truly usable image width");
  await (mobile?current.tap({position:{x:start.width*.5,y:start.height*.5}}):current.click({position:{x:start.width*.5,y:start.height*.5}}));
  const initial=await frame(current);
  a.notEqual(initial,"0 0 1280 720");a.equal(await frame(reference),initial);
  if(mobile){
   const client=await c.newCDPSession(p);
   const pos={x:start.x+start.width*.54,y:start.y+start.height*.55};
   await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[pos]});
   for(let i=1;i<=5;i++)await client.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:pos.x-i*6,y:pos.y+i*4}]});
   await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await client.detach();
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  }else{
   await p.mouse.move(start.x+start.width*.5,start.y+start.height*.5);
   await p.mouse.down();await p.mouse.move(start.x+start.width*.45,start.y+start.height*.57,{steps:5});await p.mouse.up();
  }
  const panned=await frame(current);
  a.notEqual(panned,initial);a.equal(await frame(reference),panned);
  const z=initial.split(" ").map(Number),t=panned.split(" ").map(Number);
  a.ok(t[0]>z[0]&&t[1]<z[1],"drag should move picture in the same direction as the finger");
  a.equal(t[2],z[2]);
  if(mobile){
   await act(flip);
   await current.waitFor({state:"hidden"});
   a.equal(await current.isVisible(),false);a.equal(await reference.isVisible(),true);
   a.equal(await frame(reference),panned);
   a.equal(await panel.locator("#recorder-category").inputValue(),"Stamp");
   a.equal(await reference.locator("[data-inspection-stamp]").count(),4);
   a.equal(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth),true);
   if(w===360&&process.env.HOUSE17_COMPARE_SHOT)await p.screenshot({path:process.env.HOUSE17_COMPARE_SHOT});
   await p.setViewportSize({width:h,height:w});
   await p.waitForFunction(()=>document.querySelector(".recorder-screen").classList.contains("comparing"));
   a.equal(await reference.isVisible(),true);a.equal(await current.isVisible(),true);
   a.equal(await frame(reference),panned);a.equal(await flip.isVisible(),false);
   await p.setViewportSize({width:w,height:h});await flip.waitFor();
   a.equal(await reference.isVisible(),true);
   await act(panel.getByRole("button",{name:"Record anomaly"}));
   a.match(await panel.locator(".recorder-report").innerText(),/Report filed/);
  }else{
   await current.press("ArrowLeft");
   const detail=await frame(current);
   a.notEqual(detail,panned);a.equal(detail,await frame(reference));
   await layout.press("Enter");
   a.equal(await current.evaluate(el => el.getBoundingClientRect().bottom <= el.closest(".popup-body").getBoundingClientRect().bottom),true,"image fits inside the popup");
   a.equal(await layout.getAttribute("aria-pressed"),"true");
   a.equal(await reference.isVisible(),false);
   const common=await current.boundingBox();
   await flip.press("Enter");
   a.equal(await current.isVisible(),false);
   a.equal(await reference.isVisible(),true);
   a.deepEqual(await reference.boundingBox(),common);
   a.equal(await frame(reference),detail);
   a.equal(await reference.locator("[data-inspection-stamp]").count(),4);
   if(process.env.HOUSE17_RECORDER_DESKTOP_SHOT)await p.screenshot({path:process.env.HOUSE17_RECORDER_DESKTOP_SHOT});
   await layout.press("Enter");
   a.equal(await current.isVisible(),true);
   a.equal(await reference.isVisible(),true);
   a.equal(await flip.isVisible(),false);
   a.equal(await frame(reference),detail);
   await reference.focus();
   await p.setViewportSize({width:360,height:790});
   await flip.waitFor();
   a.equal(await reference.isVisible(),true,"keep the selected reference after resize");
   a.equal(await reference.evaluate(el=>el===document.activeElement),true);
   await flip.press("Enter");
   await p.setViewportSize({width:w,height:h});
   await layout.waitFor();
   a.equal(await layout.evaluate(el=>el===document.activeElement),true,"focus follows hidden flip control");
   a.equal(await frame(current),detail);
   await p.selectOption("#recorder-category","Stamp");
   await act(panel.getByRole("button",{name:"Record anomaly"}));
   a.match(await panel.locator(".recorder-report").innerText(),/Report filed/);
  }
  await act(panel.getByRole("button",{name:"Full room",exact:true}));
  a.equal(await frame(current),"0 0 1280 720");
  a.deepEqual(errors,[]);
  console.log("PASS recorder",w,h,mobile?"native touch, flip and orientation":"mouse drag, keyboard, same-screen alignment and layout focus");
 }finally{await c.close();}
}
(async()=>{const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
 for(const row of [[1280,800,false],[360,790,true],[320,690,true]])await run(b,...row);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
