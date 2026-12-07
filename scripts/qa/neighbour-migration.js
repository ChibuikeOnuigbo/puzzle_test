/* Serve the previous release and candidate at distinct paths on the same origin. */
"use strict";
const a=require("node:assert/strict");
const {chromium}=require("playwright-core");
const before=process.env.HOUSE17_BASELINE_URL, after=process.env.HOUSE17_QA_URL;
if(!before||!after||before===after||new URL(before).origin!==new URL(after).origin)throw Error("Provide same-origin baseline and candidate URLs.");
async function run(browser,mobile,standard){
 const p=await browser.newPage({viewport:{width:mobile?390:1280,height:mobile?844:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const use=loc=>mobile?loc.tap():loc.click();
 const hit=id=>use(p.locator(`#scene-holder [data-hs="${id}"]`));
 const here=id=>p.waitForFunction(v=>State.get().room===v&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
 const go=async(id,to)=>{await hit(id);await here(to);};
 try{
  await p.goto(before);
  a.equal(await p.evaluate(()=>typeof NeighbourRoom),"undefined");
  await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await here("porch");
  await p.evaluate(()=>{
   Settings.set("reducedMotion",true);State.get().counts.code="3204";
   State.setFlag("surveyGate","delivery");State.addItem("houseKey");Rooms.render();
  });
  await go("door","hallway");
  await p.evaluate(({standard})=>{
   State.setFlag("act2");State.setFlag("portraitSorted");
   State.get().investigation.encounter="escaped";Investigation.restored();
   if(!standard)State.setFlag("drying-passage",{stop:1,mat:true,route:"quiet",passed:true});
   State.addItem("torch");
   State.setRoom("gallery");Rooms.render();Game.refreshHUD();
  },{standard});
  await go("gowest","westbedroom");
  await p.waitForTimeout(80);await p.evaluate(()=>State.save());
  const snapshot=await p.evaluate(()=>({
   flags:State.get().flags,inventory:State.get().inventory,place:State.get().room,
   chapters:State.get().chapterMs,investigation:State.get().investigation
  }));
  await p.goto(after);
  a.equal(await p.evaluate(()=>typeof NeighbourRoom),"object");
  await use(p.locator("#btn-continue"));await here(snapshot.place);
  const info=await p.evaluate(()=>({flags:State.get().flags,inventory:State.get().inventory,
   chapters:State.get().chapterMs,investigation:State.get().investigation}));
  for(const [id,value] of Object.entries(snapshot.flags))a.deepEqual(info.flags[id],value,"flag "+id);
  a.deepEqual(info.inventory,snapshot.inventory);
  a.deepEqual(info.investigation,snapshot.investigation);
  for(const [id,ms] of Object.entries(snapshot.chapters))a.ok(info.chapters[id]>=ms,"lost time for "+id);
  a.equal(info.flags["neighbour-landing"],undefined);
  if(standard){
   a.equal(await p.locator('[data-hs="neighbour-entry"]').count(),0);
   await p.evaluate(()=>Rooms.goto("neighbourlanding"));await here("westbedroom");
  }else{
   a.equal(info.flags["drying-passage"].passed,true);
   await go("neighbour-entry","neighbourlanding");await go("neighbour-refuge","neighbourrefuge");
   await hit("neighbour-latch");await go("neighbour-landing","neighbourlanding");
   await hit("neighbour-0");await hit("neighbour-pull");
   a.equal(await p.locator("[data-neighbour-shutter=up] animateTransform").count(),0);
   await go("neighbour-refuge","neighbourrefuge");
   await hit("neighbour-meet");
   await p.waitForFunction(()=>document.querySelector("#dialogue-text").textContent.includes("You left the blanket."));
   a.equal(await p.evaluate(()=>State.flag("neighbour-landing")?.met),true);
   await go("neighbour-landing","neighbourlanding");await go("neighbour-out","westbedroom");
  }
  await go("roomreturn","gallery");
  a.deepEqual(errors,[]);
  console.log("PASS legacy",standard?"Standard":"Full Survey",mobile?"touch":"mouse","retained flags, inventory and chapter clocks");
 }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{await run(b,false,false);await run(b,true,false);await run(b,false,true);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
