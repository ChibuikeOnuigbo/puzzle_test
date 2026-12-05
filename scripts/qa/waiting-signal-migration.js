/* Two versions on one origin; no edits to the saved campaign data during migration. */
"use strict";
const a=require("node:assert/strict"),{chromium}=require("playwright-core");
const prior=process.env.HOUSE17_BASELINE_URL,next=process.env.HOUSE17_QA_URL;
if(!prior||!next||prior===next||new URL(prior).origin!==new URL(next).origin)throw Error("Provide same-origin baseline and candidate URLs.");
async function visit(b,touch,sleeve){
 const p=await b.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const act=el=>touch?el.tap():el.click();
 const hit=n=>act(p.locator(`#scene-holder [data-hs="${n}"]`));
 const here=n=>p.waitForFunction(n=>State.get().room===n&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),n);
 const go=async(n,to)=>{await hit(n);await here(to);};
 const state=()=>p.evaluate(()=>({flags:State.get().flags,inventory:State.get().inventory,chapter:State.get().chapterMs,active:State.get().playMs}));
 try{
  await p.goto(prior);
  a.equal(await p.evaluate(()=>typeof WaitingRoom),"undefined");
  await act(p.locator("#btn-full-survey"));await here("porch");
  await p.evaluate(()=>{
   Settings.set("reducedMotion",true);
   State.get().counts.code="3600";
   State.setFlag("surveyGate","delivery");State.addItem("houseKey");Rooms.render();
  });
  await go("door","hallway");
  await p.evaluate(sleeve=>{
    for(const key of ["returnDelivery","returnFrameFiled","returnGate16"])State.setFlag(key);
    State.setFlag("dispatchDestination",sleeve?"sleeve":"register");
    State.addItem("torch");State.setRoom("porch");Rooms.render();State.save();
  },sleeve);
  const before=await state();
  await p.goto(next);
  await act(p.locator("#btn-continue"));await here("porch");
  const after=await state();
  a.deepEqual(after.inventory,before.inventory);
  for(const [k,v] of Object.entries(before.flags))a.deepEqual(after.flags[k],v,k);
  for(const [k,v] of Object.entries(before.chapter))a.ok(after.chapter[k]>=v,k);
  a.ok(after.active>=before.active);
  a.equal(after.flags["waiting-signal"],undefined);
  await go("signal-entry","signalawning");await go("signal-desk","signalbooth");
  await hit("signal-shutter-1");await hit("signal-strike");await go("signal-back","signalawning");
  await go("signal-cross","signalstreet");await hit("signal-witness");
  await go("signal-return","signalawning");await go("signal-home","porch");
  a.equal(await p.locator('#scene-holder [data-hs="returngate18"]').count(),1);
  a.equal(await p.locator('#scene-holder [data-hs="mat"]').count(),1);
  a.equal(await p.evaluate(()=>State.flag("waiting-signal")?.met),true);
  a.deepEqual(errors,[]);
  console.log("PASS",touch?"native touch":"mouse",sleeve?"sealed":"public","old return save, branch round trip, unchanged delivery flags");
 }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{await visit(b,false,false);await visit(b,true,true);}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
