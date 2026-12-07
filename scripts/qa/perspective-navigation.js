"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");

async function inspect(browser,width,height,mobile){
 const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const press=locator=>mobile?locator.tap():locator.click();
 try{
  await page.goto(process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000");
  await press(page.locator("#btn-full-survey"));
  const audit=await page.evaluate(()=>{
   Settings.set("reducedMotion",true);Settings.set("fog",false);State.setFlag("entered");
   const go=room=>{State.setRoom(room);Dialogue.clear();Rooms.render();};
   const svg=()=>document.querySelector("#scene-holder svg");
   const intersect=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 &&
     Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
   const failures=[],inspected=[];
   for(const room of Object.keys(NAV_ARROWS)){
    go(room);
    const nodes=[...document.querySelectorAll(".nav-arrow:not([hidden])")];
    const doors=[...svg().querySelectorAll("[data-door-width], [data-door-casing], .hotspot")];
    if(document.querySelector("#nav-rail").hidden===Boolean(nodes.length))failures.push(room+" rail");
    for(const btn of nodes){
     const box=btn.getBoundingClientRect();
     if(doors.some(d=>intersect(box,d.getBoundingClientRect())))failures.push(room+" overlaps "+btn.id);
     if(box.left<0||box.top<0||box.right>innerWidth||box.bottom>innerHeight)failures.push(room+" offscreen "+btn.id);
     if(!svg().querySelector('[data-hs="'+btn.dataset.hs+'"]'))failures.push(room+" absent route");
     inspected.push(room+"/"+btn.dataset.hs);
    }
   }
   const tiers={}; State.setFlag("cage-filed");
   const table=document.createElement("template");
   table.innerHTML="<svg>"+FurnitureArt.table("test-extreme",{x:10,y:10,w:100,splay:999,depth:24,floor:70})+"</svg>";
   const extreme=table.content.querySelector("[data-furniture-top]").getAttribute("points").split(" ").map(x=>x.split(",").map(Number));
   for(const level of ["high","medium","low"]){
    Settings.set("quality",level);go("mobench");
    const top=svg().querySelector("#v_margin-routing-top [data-furniture-top]");
    const points=el=>el.getAttribute("points").split(" ").map(x=>x.split(",").map(Number));
    const sole=[...svg().querySelectorAll("[data-mo-deck] polygon")][0];
    const deck=svg().querySelector("[data-mo-platen]");
    const front=svg().querySelector("[data-mo-platen-front]");
    const hit=svg().querySelector('[data-hs="mo-work"]');
    const at=(x,y)=>{const point=svg().createSVGPoint();point.x=x;point.y=y;return point;};
    tiers[level]={top:points(top),sole:points(sole),deck:points(deck),front:points(front),
      pointsOnTop:points(sole).every(([x,y])=>top.isPointInFill(at(x,y))),
      pointsOnHotspot:points(deck).every(([x,y])=>hit.isPointInFill(at(x,y))),
      detail:svg().querySelectorAll("[data-mo-deck] path,[data-mo-deck] ellipse").length};
   }
   go("hallway"); Game.refreshHUD();
   return {failures,inspected,tiers,extreme};
  });
  assert.deepEqual(audit.failures,[],width+" navigation rule");assert.ok(audit.inspected.length>=10);
  assert.equal(audit.extreme[2][0]-audit.extreme[3][0],128);
  const {high,medium,low}=audit.tiers;
  for(const tier of [high,medium,low]){
   assert.ok(tier.pointsOnTop&&tier.pointsOnHotspot,"base sits on wood and equipment can be clicked");
   assert.deepEqual(tier.top,high.top);assert.deepEqual(tier.deck,high.deck);
   assert.deepEqual(tier.front.slice(0,2),tier.deck.slice(2).reverse());
  }
  assert.ok(high.detail>medium.detail&&medium.detail>low.detail,"reduce actual vector work by tier");
  const landing=page.locator("#nav-right");
  await press(landing);
  await page.waitForFunction(()=>State.get().room==="landing"&&!Rooms.transitioning());
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(()=>State.get().room==="hallway"&&!Rooms.transitioning());
  assert.deepEqual(errors,[]);
  console.log("PASS",width+"x"+height,audit.inspected.length,"shortcuts clear of doors/hotspots, input routes, deck contact, three graphical tiers");
 }finally{await page.close();}
}
(async()=>{const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});try{
 for(const viewport of [[1280,720,false],[320,690,true],[320,568,true],[667,375,true],[568,320,true]])await inspect(browser,...viewport);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
