"use strict";
const a=require("node:assert/strict"),fs=require("node:fs/promises"),{chromium}=require("playwright-core"),F=require("../../src/engine/WashRinseFlow");
const url=process.env.HOUSE17_QA_URL,out=process.env.HOUSE17_WASH_FLOW_PROOF;
const basin=p=>p.locator("#scene-holder>svg>#layer-mid [data-service-washbench]");
const snap=p=>basin(p).evaluate(n=>{
 const r=n.querySelector("[data-wash-airlet]"),first=n.querySelector("[data-wash-first-contact]");
 return {head:r.y.animVal.value,depth:r.height.animVal.value,wet:first.opacity?.animVal??Number(getComputedStyle(first).opacity),
  running:n.hasAttribute("data-wash-running"),simple:n.hasAttribute("data-wash-static")};
});
const ready=(p,r)=>p.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
async function fixture(b,lo){
 const p=await b.newPage({viewport:{width:lo?360:1280,height:800},isMobile:lo,hasTouch:lo,reducedMotion:lo?"reduce":"no-preference"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",e=>{if(e.type()==="error")errors.push(e.text());});
 const hit=l=>lo?l.tap():l.click();
 try{
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});await hit(p.locator("#btn-full-survey"));await ready(p,"porch");
  await p.evaluate(lo=>{
   Settings.set("quality",lo?"low":"high");Settings.set("reducedMotion",lo);Settings.set("master",0);Settings.set("fog",false);
   State.get().counts.code="4120";State.setFlag("entered");State.setFlag("wash-receipt-filed");
   State.setRoom("stockwash");Dialogue.clear();Rooms.render();Game.refreshHUD();
  },lo);
  const initial=await snap(p);a.equal(initial.running,false);
  const shot=async n=>{if(out)await p.screenshot({path:out+"/wash-rinse-"+n+".png"});};
  const turn=()=>hit(p.locator("#scene-holder>svg>#hotspots [data-hs=stock-rinse]"));
  if(!lo){
    // Freeze only SVG clocks, not the actual click or CSS renderer, then
    // sample authentic elements during this same accepted in-game action.
    const clock=p.locator("#scene-holder>svg");
    const set=t=>clock.evaluate((el,v)=>el.setCurrentTime(4+v),t);
    await clock.evaluate(el=>{el.pauseAnimations();el.setCurrentTime(4);});
    await turn();
    await set(.13);const start=await snap(p);a.ok(start.depth>6&&start.depth<38);a.equal(start.head,352);a.equal(start.wet,0);
    await set(F.arrival+.16);const full=await snap(p);a.ok(full.depth>78&&full.wet>.57);
    const stream=basin(p).locator("[data-wash-stream]");
    await stream.evaluate(n=>n.getAnimations().forEach(a=>{a.pause();a.currentTime=680;}));
    if(out)await shot("drain-arrival");
    await set(F.shut+F.arrival*.59);const tail=await snap(p);
    a.ok(tail.head>369&&tail.depth<59&&Math.abs(tail.head+tail.depth-432)<.1);
    await set(F.shut+F.arrival+.02);a.ok((await snap(p)).depth<.06);
    await clock.evaluate(el=>el.unpauseAnimations());
  }else{
    await turn();const w=await snap(p);a.equal(w.simple,true);a.equal(w.depth,80);a.equal(w.head,352);
    await shot("steady-360");
  }
  await p.waitForFunction(()=>!document.querySelector("#scene-holder>svg [data-wash-running]"));
  a.equal(await basin(p).locator("[data-wash-stream]").evaluate(n=>getComputedStyle(n).opacity),"0");
  a.equal(await p.evaluate(()=>WashReceipt.get("filed")),true);
  a.deepEqual(errors,[]);
  console.log("PASS Real Washhouse water",lo?"360 low/reduced steady":"1280 angular launch, delayed impact, and falling tail");
 }finally{await p.close();}
}
(async()=>{if(out)await fs.mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
try{await fixture(b,false);await fixture(b,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
