"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdirSync}=require("node:fs");
const Fit=require("../../src/engine/DoorwayFit");
const u=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000",out=process.env.HOUSE17_COT_OUT;
async function check(b,mode,seed){
 const touch=mode==="touch",key=mode==="key",width=touch?800:1280,height=touch?360:720;
 const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:key?"reduce":"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("response",r=>{if(r.status()>=400)errors.push(r.status()+": "+r.url());});
 const use=l=>touch?l.tap():key?l.press("Enter"):l.click(),hs=id=>p.locator(`#hotspots [data-hs="${id}"]`);
 const at=id=>p.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const shot=async name=>{
   if(!out)return;
   await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector("#fader")).opacity)<.035);
   await p.screenshot({path:out+"/"+mode+"-"+name+".png"});
 };
 const shell=()=>p.locator("#scene-holder > [data-cot-room]");
 try{
  await p.goto(u);await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-full-survey"));await at("porch");
  await p.evaluate(({seed,mode})=>{
    Settings.set("quality",mode==="touch"?"low":mode==="key"?"medium":"high");
    Settings.set("reducedMotion",mode==="key");Settings.set("master",0);Settings.set("fog",false);
    State.setFlag("entered",true);State.get().counts.code=String(seed).padStart(4,"0");
    State.setFlag("green-sill",{shifted:true,braced:true,filed:false});
    State.setRoom("sillwitness");Rooms.render();Game.refreshHUD();
  },{seed,mode});
  await at("sillwitness");
  a.equal(await hs("sill-slate").count(),1,"going to the next room does not require filing the optional slate");
  await use(p.locator("#nav-left"));await at("cotward");
  a.equal(await shell().locator("[data-wall-frame]").count(),2);
  const [left,top,right,floor]=(await shell().getAttribute("data-door-wall")).split(",").map(Number);
  for(const n of await shell().locator(":scope > #layer-mid > [data-wall-frame]").all()){
   const [x,y,width,height]=(await n.getAttribute("data-wall-frame")).split(",").map(Number);
   a.deepEqual(Fit.verify({x,y,width,height},{left,top,right,floor}),[]);
  }
  a.equal(await shell().locator("[data-receiving-room='cotwash']").count(),1,"open aperture looks into the actual wash bay");
  a.equal(await shell().locator("#cot-ticking").count(),touch?0:1);
  const attrs=await shell().locator("[data-cot-brake]").evaluateAll(ns=>ns.map(n=>[n.dataset.cotBrake,(n.getAttribute("aria-label")||"").split(": ").at(-1)]));
  a.equal(attrs.length,6);a.equal(await hs("cot-paper").count(),0);
  await shot("as-found");
  await use(hs("cot-wash"));await at("cotwash");
  const prints=await shell().locator("[data-cot-imprint]").evaluateAll(ns=>ns.map(n=>n.getAttribute("aria-label").split(": ").at(-1).split("; ")));
  a.equal(prints.length,2);a.equal(prints.filter(r=>r[1].startsWith("long skid")).length,1);
  const side=prints.findIndex(r=>r[1].startsWith("long skid"));
  a.ok(side>=0);
  const i=[0,1,2].find(i=>prints.every((p,j)=>attrs.find(row=>row[0]===i+","+j)[1]===p[0]));a.ok(Number.isInteger(i));
  await shot("skid-and-pivot");
  await use(hs("cot-back"));await at("cotward");
  await use(hs(`cot-brake-${i}-${1-side}`));a.equal(await hs("cot-paper").count(),0);
  a.match(await p.locator("#room-feedback").textContent(),/against its stop/);
  await use(hs(`cot-brake-${i}-${side}`));await hs("cot-paper").waitFor();
  a.equal(await shell().locator(`[data-cot-frame="${i}"] [data-cot-hinge]`).getAttribute("transform"),"scale(1 -0.84)");
  if(!key)await p.waitForTimeout(460);
  a.equal(await shell().locator("#v_cot-paper").count(),1);await shot("order-under-frame");
  await use(hs("cot-paper"));a.match(await p.getByText("I counted people, not furniture.",{exact:true}).textContent(),/people/);
  a.equal(await p.evaluate(()=>State.flag("empty-cot")?.filed),true);
  await p.keyboard.press("Escape");
  await use(hs("cot-out"));await at("sillwitness");
  a.equal(await hs("sill-slate").count(),1);
  a.equal(await p.evaluate(()=>{State.save();return State.hasSave();}),true);await p.reload();await p.locator("#loader").waitFor({state:"hidden"});
  await use(p.locator("#btn-continue"));await at("sillwitness");await use(p.locator("#nav-left"));await at("cotward");
  a.equal(await hs("cot-paper").count(),0);a.equal(await shell().locator(`[data-cot-frame="${i}"] [data-cot-hinge]`).getAttribute("transform"),"scale(1 -0.84)");
  a.ok(await p.evaluate(()=>{State.logTime();return State.get().chapterMs["Under the Empty Cot"]>0;}));
  a.deepEqual(errors,[]);
  console.log("PASS",mode,seed,"open doors, visible floor and wheel comparison, wrong catch, real order, return and Continue");
 }finally{await p.close();}
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try {
  for(const [mode,seed] of [["mouse",4],["touch",5],["key",61]]) await check(b,mode,seed);
  const p=await b.newPage({reducedMotion:"reduce"});
  await p.goto(u);await p.locator("#loader").waitFor({state:"hidden"});await p.locator("#btn-new").click();
  await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning());
  a.equal(await p.evaluate(()=>EmptyCotRoom.listed().length),0);await p.close();
  console.log("PASS Standard: no new case, door or required flag");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
