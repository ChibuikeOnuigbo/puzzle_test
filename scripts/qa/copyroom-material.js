"use strict";
const assert=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {chromium}=require("playwright-core");
const capture=process.env.HOUSE17_COPY_CAPTURE;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
 if(capture)mkdirSync(capture,{recursive:true});
 const page=await b.newPage({viewport:{width:1280,height:820}});
 const faults=[];page.on("pageerror",e=>faults.push(e.message));page.on("console",m=>{if(m.type()==="error")faults.push(m.text())});
 const material=page.waitForResponse(r=>r.url().includes("rough-plaster.webp")&&r.ok());
 await page.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");await page.locator("#loader").waitFor({state:"detached"});
 await page.locator("#btn-full-survey").press("Enter");
 await page.evaluate(()=>{
  Settings.set("master",0);Settings.set("fog",false);
  State.setFlag("entered");State.setFlag("handoff-filed");State.setFlag("roster-filed");
  State.setFlag("office-gallery",{position:2,filed:true,held:false,parts:3,bank:0,pulse:false,attention:0,tool:true});
  State.setRoom("impressionarchive");Rooms.render();Game.refreshHUD();Dialogue.clear();
 });
 const scene=page.locator("[data-pressure-room]");
 for(const q of ["high","medium","low"]){
  await page.evaluate(q=>{Settings.set("quality",q);Settings.set("reducedMotion",q==="medium");Rooms.render();},q);
  assert.equal(await scene.locator("[data-pressure-plaster]").count(),q==="low"?0:1);
  assert.equal(await scene.locator("[data-pressure-practical]").count(),1);
  assert.equal(await scene.locator("path[fill='url(#pressure-practical)'] animate").count(),q==="high"?1:0);
  assert.equal(await page.locator("#scene-holder [data-hs='pressure-press']").count(),1);
  assert.equal(await page.locator("#scene-holder [data-hs='pressure-exit']").count(),1);
  if(q==="high")await material;
  const spill=scene.locator("path[fill='url(#pressure-practical)']");
  assert.equal(await spill.getAttribute("filter"),q==="low"?null:"url(#pressure-practical-soft)");
  if(capture){
   await page.waitForTimeout(850);
   await page.mouse.move(1100,690);
   await page.screenshot({path:capture+"/copy-"+q+".png",animations:"disabled"});
  }
 }
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.evaluate(()=>{Settings.set("quality","high");Settings.set("reducedMotion",false);Rooms.render();});
 assert.equal(await scene.locator("path[fill='url(#pressure-practical)'] animate").count(),0,"OS reduced motion also keeps the high-tier lamp steady");
 assert.deepEqual(faults,[]);console.log("PASS texture fetched, high/medium visuals, low raster-free, reduced-light motion and same accessible route");
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
