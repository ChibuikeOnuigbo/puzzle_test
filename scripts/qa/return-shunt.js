"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const URL=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",OUT=process.env.HOUSE17_SHUNT_PROOF;
const names={east:"shunteast",west:"shuntwest",work:"shuntworks",cover:"shuntcover"};
async function route(b,q,touch,seed){
 const p=await b.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const errors=[];
 p.on("pageerror",err=>errors.push(err.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const press=l=>touch?l.tap():q==="medium"?l.press("Enter"):l.click();
 const button=key=>p.locator('#scene-holder .hotspot[data-hs="rs-'+key+'"]');
 const click=key=>press(button(key));
 const room=key=>p.waitForFunction(key=>State.get().room===key&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),key);
 const go=async key=>{await click("go-"+key);await room(key);};
 const stage=()=>p.locator("#scene-holder > [data-shunt-room]");
 const shot=async key=>{if(OUT)await p.screenshot({path:OUT+"/"+key+"-"+q+".png",animations:"disabled"});};
 const state=()=>p.evaluate(()=>State.flag("return-shunt"));
 try{
  await p.goto(URL);await p.locator("#loader").waitFor({state:"hidden"});await press(p.locator("#btn-full-survey"));await room("porch");
  await p.evaluate(({q,seed})=>{
   for(const [k,v] of Object.entries({quality:q,reducedMotion:true,fog:false,tiredness:false,master:0}))Settings.set(k,v);
   State.get().counts.code=String(seed);State.setFlag("entered");
   State.setFlag("tether-court",{items:{witness:"inventory"},next:2,tethers:true});
   const m=LongWard(PardonMeter,LongWardGeometry),s=m.fresh(0);
   Object.assign(s,{slat:true,felt:true,rubbed:true,hingeSeen:true,attached:true,crossed:true,proof:true,bed:0});
   State.setFlag("long-ward",m.pack(s));State.setRoom("longrecord");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },{q,seed});
  await click("entry");await room(names.work);
  const frames=await stage().locator("[data-wall-frame]").count();assert.equal(frames,4);
  assert.equal(await stage().locator("[data-doorway-projection]").count(),4);
  assert.equal(await stage().locator("[data-doorway-projection] #hotspots,[data-doorway-projection] [data-shunt-mark]").count(),0);
  assert.equal(await stage().locator("#rs-wall-grain image").count(),q==="low"?0:1);
  assert.equal(await stage().locator('[data-shunt-thread="pull"]').count(),2);
  assert.equal((await state()).phase,"survey");
  // Read the metalwork actually in both bays. No seeding hidden solutions.
  const marks={};
  for(const r of [names.east,names.west]){
   await go(r);marks[r]=await stage().locator("[data-shunt-mark]").count()?await stage().locator("[data-shunt-mark]").getAttribute("data-shunt-mark"):null;
   await go(names.work);
  }
  await go(names.cover);await click("wind");await go(names.work);await click("face");
  assert.equal(await stage().getAttribute("data-shunt-view"),"instruments");
  assert.equal(await stage().locator("[data-wall-frame]").count(),0);
  await click("trip");
  const gone=await stage().locator("[data-shunt-missing]").getAttribute("data-shunt-missing");
  assert.deepEqual((await stage().locator("[data-shunt-missing]").getAttribute("data-shunt-tells")).split(" "),["still-thread","dead-rebound"]);
  assert.equal(await button("go-"+gone).count(),0);
  assert.equal(await stage().locator(`[data-doorway-projection="${gone}"]`).count(),0);
  if(q==="high"){
   await p.evaluate(()=>{Settings.set("fog",true);Rooms.render();});
   const fog=await stage().locator("[data-doorway-fog]").evaluateAll(nodes=>nodes.length>0&&nodes.every(n=>!!n.closest("[data-doorway-clipped]")?.getAttribute("clip-path")));
   assert.equal(fog,true);
   await p.evaluate(()=>{Settings.set("fog",false);Rooms.render();});
  }
  assert.ok(marks[Object.keys(marks).find(r=>r!==gone)]);
  await click("hear-"+gone);
  assert.match(await p.locator("#room-feedback").textContent(),/no echo/);
  await shot("01-wall-and-still-thread");
  const alive=Object.keys(marks).find(r=>r!==gone),tune=marks[alive];
  await go(names.cover);
  const fabric=stage().locator("[data-shunt-felt-material]");
  assert.equal(await fabric.count(),q==="low"?0:1);
  if(q!=="low"){
    assert.equal(await fabric.getAttribute("clip-path"),"url(#rs-wet-felt)");
    assert.equal(await fabric.getAttribute("href"),"art/return-shunt/scuffed-felt-"+q+".webp");
  }
  const coverShape=stage().locator("[data-shunt-felt-shift]");
  const beforeShift=await coverShape.getAttribute("style");
  await shot("03-baffle-hangs");
  await click("hide");assert.equal(await stage().getAttribute("data-shunt-covered"),"true");
  assert.notEqual(await coverShape.getAttribute("style"),beforeShift);
  assert.match(await coverShape.getAttribute("style"),/translateX/);
  await shot("04-baffle-gathers");
  if(q==="high"){
   await click(tune==="cup"?"reed":"cup");await go(names.work);
   await room(names.cover);assert.ok((await state()).retreats>=1);
   assert.equal(await stage().getAttribute("data-shunt-covered"),"true");
  }
  await click(tune);
  await p.waitForFunction(()=>document.querySelector("#room-feedback").textContent.includes("heavy click"));
  await go(names.work);
  await stage().locator("[data-shunt-pawn] [data-shunt-witness-band]").waitFor();
  const fingerprint=()=>stage().locator("[data-shunt-pawn]").evaluate(el=>[el.dataset.shuntPawn,el.dataset.shuntSteps]);
  const before=await fingerprint();
  await shot("02-one-runner-on-scale");
  await click("face");await click("swap");
  assert.equal(await stage().locator("[data-shunt-missing]").getAttribute("data-shunt-missing"),alive);
  assert.equal(await stage().locator("[data-shunt-pawn]").count(),0);
  const clock=()=>stage().locator("[data-shunt-clock]").getAttribute("transform");
  if(q==="high"){
   await press(p.getByRole("button",{name:"Pause",exact:true}));await p.getByRole("button",{name:"Resume",exact:true}).waitFor();
   const stopped=await clock();await p.waitForTimeout(650);assert.equal(await clock(),stopped);
   await press(p.getByRole("button",{name:"Resume",exact:true}));
  }
  await go(gone);await click("lift");
  await p.reload();await press(p.locator("#btn-continue"));await room(gone);
  assert.equal((await state()).sheet,true);assert.equal((await state()).gone,alive);
  await go(names.work);await click("return");
  assert.deepEqual(await fingerprint(),before,"same identity and exact wrist pose");
  assert.equal(await stage().locator("[data-shunt-missing]").getAttribute("data-shunt-missing"),gone);
  await click("verify");await go(names.cover);await click("file");assert.ok((await state()).done);
  await go(names.work);await go("longrecord");
  assert.deepEqual(errors,[]);
  console.log("PASS preview, two tells, ring, capture, swap, returned identity, no-error route",q);
 }finally{await p.close();}
}
(async()=>{
 if(OUT)await mkdir(OUT,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  await Promise.all([route(b,"high",false,4227),route(b,"medium",false,4228),route(b,"low",true,4233)]);
  const p=await b.newPage();
  await p.goto(URL);await p.locator("#btn-new").click();
  assert.equal(await p.evaluate(()=>ReturnShuntRoom.enabled()),false);
  await p.close();console.log("PASS Standard mode is unchanged.");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
