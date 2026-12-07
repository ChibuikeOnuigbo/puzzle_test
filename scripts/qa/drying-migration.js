/* Serve baseline and candidate at distinct paths on the same origin. */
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
  a.equal(await p.evaluate(()=>typeof DryingPassageRoom), "undefined");
  await use(p.locator(standard?"#btn-new":"#btn-full-survey"));await here("porch");
  await p.evaluate(()=>{
   Settings.set("reducedMotion",true);State.get().counts.code="3204";
   State.setFlag("surveyGate","delivery");State.addItem("houseKey");Rooms.render();
  });
  await go("door","hallway");a.equal(await p.evaluate(()=>State.hasItem("houseKey")),false);
  if(!standard){
   await go("leave","porch");await go("rain-bench-side","rainbench");await go("sill-entry","greensill");
   await go("sill-hide","sillalcove");await hit("sill-listen");await go("sill-unhide","greensill");
   await hit("sill-bolt-1");await go("sill-cross","sillwitness");
   await hit("sill-slate");
   await p.getByRole("dialog",{name:"THE NIGHT SLATE"}).waitFor();
   await p.keyboard.press("Escape");
   await p.getByRole("dialog",{name:"THE NIGHT SLATE"}).waitFor({state:"hidden"});
  }
  const snapshot=await p.evaluate(()=>({
   flags:State.get().flags,inventory:State.get().inventory,place:State.get().room,chapters:State.get().chapterMs
  }));
  await p.goto(after);
  a.equal(await p.evaluate(()=>typeof DryingPassageRoom),"object");
  await use(p.locator("#btn-continue"));await here(snapshot.place);
  const info=await p.evaluate(()=>({flags:State.get().flags,inventory:State.get().inventory,chapters:State.get().chapterMs}));
  for(const [id,value] of Object.entries(snapshot.flags))a.deepEqual(info.flags[id],value,"flag "+id);
  a.deepEqual(info.inventory,snapshot.inventory);
  for(const [id,ms] of Object.entries(snapshot.chapters))a.ok(info.chapters[id]>=ms,"lost time for "+id);
  if(standard){
   a.equal(info.flags.fullSurvey,undefined);
   a.equal(await p.locator('[data-hs="drying-entry"]').count(),0);
   await p.evaluate(()=>Rooms.goto("dryinggallery"));await here("hallway");
  }else{
   a.equal(info.flags["green-sill"].filed,true);
   a.equal(info.flags["drying-passage"],undefined);
   a.equal(await p.locator('[data-hs="sill-slate"]').count(),0);
   await go("drying-entry","dryinggallery");await go("drying-service","dryingservice");
   await hit("drying-felt");await go("drying-quiet","dryingdrop");
   await hit("drying-send");a.equal(await p.evaluate(()=>DryingPassage.state(State.flag("drying-passage")).passed),true);
   await go("drying-return","dryingservice");await go("drying-back","dryinggallery");await go("drying-out","sillwitness");
   a.equal(await p.evaluate(()=>State.flag("green-sill").filed),true);
  }
  a.deepEqual(errors,[]);
  console.log("PASS legacy",standard?"Standard":"Full Survey",mobile?"touch":"mouse","retained flags, inventory and chapter clocks");
 }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
 try{await run(b,false,false);await run(b,true,false);await run(b,false,true);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
