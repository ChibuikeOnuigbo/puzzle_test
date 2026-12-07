"use strict";
const a=require("node:assert/strict"),path=require("node:path"),{chromium}=require("playwright-core"),
 out=process.env.HOUSE17_WEATHER_OUT,q=process.argv.at(2)==="--touch"?"low":process.argv.at(2)==="--keyboard"?"medium":"high",touch=q==="low";
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:touch?360:1280,height:touch?800:760},isMobile:touch,hasTouch:touch,reducedMotion:q==="high"?"no-preference":"reduce"});
  const errors=[],timber=[];
  p.on("pageerror",e=>{errors.push(e.message);console.error(e.stack);});
  p.on("response",r=>{if(r.url().includes("/art/record-shed/")&&!r.url().includes("/js/"))timber.push(r.url().split("/").pop());if(r.status()>=400)errors.push(r.status()+":"+r.url());});
  const tap=async id=>{
   const el=p.locator('#scene-holder > svg #hotspots [data-hs="'+id+'"]');
   if(touch)return el.tap();
   if(q==="medium"){await el.focus();return p.keyboard.press("Enter");}
   return el.click();
  };
  const wait=(f,a)=>p.waitForFunction(f,a,{timeout:16000}),ready=r=>wait(k=>State.get().room===k&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
  const shot=async n=>{if(out){await p.mouse.move(10,9);await p.screenshot({path:path.join(out,n+".png"),animations:"disabled"});}};
  await p.goto(process.env.HOUSE17_QA_URL+"/?qa");
  await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-full-survey").click();await ready("porch");
  await p.evaluate(q=>{
   Settings.set("quality",q);Settings.set("reducedMotion",q!=="high");Settings.set("fog",false);Settings.set("master",0);
   State.get().counts.code="4120";State.setFlag("entered");State.setFlag("bell-exchange",{proof:true});
   State.setFlag("mile-of-rain",{crossed:true,proof:false});State.setRoom("rainarchive");
   Dialogue.clear();Rooms.render();Game.refreshHUD();
  },q);
  await ready("rainarchive");
  const stage=p.locator("#scene-holder > svg"),rack=stage.locator("[data-shed-rack]"),leaf=rack.locator("[data-shed-print-leaf]");
  const hear=()=>p.locator("#room-feedback").textContent();
  a.equal(await rack.getAttribute("data-shed-rack"),"0");
  const check=await p.evaluate(()=>{
   const one=s=>document.querySelector("#scene-holder > svg "+s);
   const b=one("[data-shed-cool-sash]").getBBox(),door=one("[data-shed-door=rainbasin]").getBBox(),
    fast=one("[data-shed-print-fasteners]").getBBox(),rack=one("[data-shed-rack]").getBBox();
   const rackFrame=one("[data-shed-folio-rack]"),f=rackFrame.getBBox(),m=rackFrame.transform.baseVal.consolidate().matrix;
   const jamb=one("[data-shed-door=rainbasin]").dataset.wallFrame.split(",").map(Number);
   const shelfRight=m.a*(f.x+f.width)+m.e,shelfBottom=m.d*(f.y+f.height)+m.f;
   return {sash:[b.x,b.y,b.width,b.height],door:[door.x,door.y,door.width,door.height],
    fast:[fast.x,fast.y,fast.width,fast.height],rack:[rack.x,rack.y,rack.width,rack.height],
    safeShelf:shelfRight+3<b.x&&shelfBottom+2<jamb[1],shelfRight,shelfBottom,jamb,
    drops:getComputedStyle(one("[data-shed-drops]")).animationName,
    hot:[...one("#hotspots").querySelectorAll("[data-hs]")].filter(e=>e.getAttribute("data-hs")==="rain-proof").length};
  });
  a.ok(check.sash[0]>check.door[0]+check.door[2]);a.ok(check.sash[0]+check.sash[2]<check.rack[0]);
  a.ok(check.safeShelf,"the folio rack cannot cover the window or enter a doorway");
  a.equal(check.drops,q==="high"?"shed-drop":"none");a.equal(check.hot,1);
  await shot("shed-wall-and-sash-"+q);
  const fasteners=await rack.locator("[data-shed-print-fasteners]").innerHTML();
  await tap("rain-rack");
  a.equal(await rack.getAttribute("data-shed-rack"),"1");
  a.equal(await rack.locator("[data-shed-print-fasteners]").innerHTML(),fasteners);
  a.equal(await leaf.getAttribute("transform"),"scale(1 0.24)");
  a.match(await hear(),/other sheet is dry/);
  await p.waitForTimeout(q==="high"?320:50);await shot("shed-rack-proof-"+q);
  await tap("rain-basin");await ready("rainbasin");
  await tap("rain-archive");await ready("rainarchive");
  a.equal(await rack.getAttribute("data-shed-rack"),"1","short exits don't reset the paper");
  await tap("rain-basin");await ready("rainbasin");
  // Inject only the elapsed clock. Real movement/render exercise the same
  // save and return edges; waiting with a pause would not advance this.
  await p.evaluate(()=>{State.get().playMs=State.flag(HouseCleanup.shedProof.due)+2;});
  await tap("rain-archive");await ready("rainarchive");
  a.equal(await rack.getAttribute("data-shed-rack"),"0");await tap("rain-rack");
  a.match(await hear(),/House clipped it back/);
  // Preserve the actual inward mark and the drawer while the later paper
  // remains merely optional environmental lore.
  await tap("rain-proof");a.equal(await p.evaluate(()=>State.flag("mile-of-rain").proof),true);
  await tap("rain-drawer");a.equal(await stage.locator("[data-shed-drawer-open]").getAttribute("data-shed-drawer-open"),"1");
  a.deepEqual([...new Set(timber)],q==="low"?[]:["dark-planks-"+q+".webp"]);
  a.deepEqual(errors,[]);
  console.log("PASS Record Shed",q,touch?"360 touch":q==="medium"?"keyboard":"desktop","original proof, mounted sash, pinned print, away restore",{check,timber:[...new Set(timber)]});
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
