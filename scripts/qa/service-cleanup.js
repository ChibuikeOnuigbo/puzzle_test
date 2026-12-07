"use strict";
const assert=require("node:assert/strict"),{chromium}=require("playwright-core"),{mkdir}=require("node:fs/promises");
const out=process.env.HOUSE17_CLEANUP_PROOF,url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try {
  const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"}),problems=[];
  p.on("pageerror",e=>problems.push(e.message));
  await p.goto(url);await p.locator("#loader").waitFor({state:"hidden"});
  await p.locator("#btn-full-survey").click();
  await p.waitForFunction(()=>State.get().room==="porch"&&!Rooms.transitioning()&&!document.querySelector("#fader.on"));
  const room="rainarchive";
  const go=async id=>p.evaluate(id=>{State.setRoom(id);Dialogue.clear();Rooms.render();Game.refreshHUD();},id);
  const trace=p.locator("#v-surface-trace"),spot=p.locator('[data-hs="surface-trace"]');
  await p.evaluate(()=>{Settings.set("master",0);Settings.set("fog",false);Settings.set("reducedMotion",true);State.setFlag("entered");});
  await go(room);
  assert.equal(await trace.getAttribute("data-surface-cleaned"),null);
  if(out)await p.screenshot({path:out+"/shed-before.png"});
  await go("rainbasin");await go(room);
  assert.equal(await trace.getAttribute("data-surface-cleaned"),null);
  await go("rainbasin");
  // Step the active play clock, not wall time, so this regression is repeatable.
  await p.evaluate(()=>{State.get().playMs+=17000;});
  await go(room);
  assert.equal(await trace.getAttribute("data-surface-cleaned"),"true");
  assert.equal(await trace.locator("image").count(),0);
  await spot.click();
  await p.locator("#dialogue-text").filter({hasText:"It swept the floor."}).waitFor();
  if(out)await p.screenshot({path:out+"/shed-cleaned.png"});
  await p.reload();
  await p.locator("#loader").waitFor({state:"hidden"});await p.locator("#btn-continue").click();
  await p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning(),room);
  assert.equal(await trace.getAttribute("data-surface-cleaned"),"true");
  assert.deepEqual(problems,[]);
  console.log("PASS optional cleanup, no early sweep, scene remnant, voiced observation and Continue");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
