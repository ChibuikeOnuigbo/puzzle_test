"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  const page=await b.newPage({viewport:{width:1280,height:720},reducedMotion:"reduce"}),errors=[];
  page.on("pageerror",e=>errors.push(String(e)));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const w=(predicate,arg)=>page.waitForFunction(predicate,arg,{timeout:16000,polling:25});
  const scene=room=>w(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const act=id=>page.locator('#hotspots [data-hs="lintel-'+id+'"]').press("Enter");
  await page.goto(process.env.HOUSE17_QA_URL+"/?qa");await page.locator("#loader").waitFor({state:"hidden"});
  await page.locator("#btn-full-survey").click();await scene("porch");
  await page.evaluate(()=>{
   State.setFlag("entered");
   State.setFlag("breath-register",{filed:true});
   State.setFlag("blind-landing",{filed:true});
   Settings.set("reducedMotion",true);Settings.set("master",0);Settings.set("fog",false);
   // Deliberately put the existing keeper at the worst-case point in
   // the adjacent bay. The recovery and refit are real player input.
   State.setFlag("lintel-survey",{room:"recess",cap:true,collar:true,wear:true,mark:true,actor:{room:"bay",position:{x:0,y:0,z:0}}});
   State.setRoom("lintelrecess");Dialogue.clear();Rooms.render();
  });
  await scene("lintelrecess");await act("bay");
  await w(()=>State.get().room==="lintelbay");
  // In the same fixed frame the actual bay must remain interactive.
  await w(()=>document.querySelector('[data-hs="lintel-inspect"]')!==null);
  await scene("lintelthreshold");
  assert.deepEqual(await page.evaluate(()=>{const s=State.flag("lintel-survey");return [s.cap,s.collar,s.wear,s.mark,s.arrival];}),[true,true,true,true,0]);
  await act("bay");await scene("lintelbay");await act("inspect");
  await w(()=>document.querySelector('[data-hs="lintel-fit"]')!==null);
  await act("fit");await w(()=>State.flag("lintel-survey")?.fitted===true);
  assert.deepEqual(errors,[]);
  console.log("PASS crowded Lintel return appears, catches a standing player after its grace, preserves evidence, and real re-entry fits the parts.");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
