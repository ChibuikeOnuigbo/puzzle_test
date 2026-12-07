"use strict";
const assert=require("node:assert/strict"), {chromium}=require("playwright-core");
const {mkdir}=require("node:fs/promises");
const out=process.env.HOUSE17_PORCH_PROOF;
const url=process.env.HOUSE17_QA_URL||"http://127.0.0.1:3000";

async function run(browser,quality,touch) {
 const page=await browser.newPage({viewport:{width:touch?360:1280,height:800},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
 const errors=[];
 page.on("pageerror",e=>errors.push(String(e)));
 page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
 const use=loc=>touch?loc.tap():loc.click();
 const spot=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
 const ready=id=>page.waitForFunction(r=>!Rooms.transitioning()&&!document.querySelector("#fader.on")&&State.get().room===r,id);
 try{
   await page.goto(url);await page.locator("#loader").waitFor({state:"hidden"});await use(page.locator("#btn-new"));await ready("porch");
   await page.evaluate(q=>{
     for(const [k,v] of Object.entries({quality:q,master:0,reducedMotion:true,fog:false,tiredness:false}))Settings.set(k,v);
     State.setFlag("surveyGate","delivery");
     Rooms.render();
   },quality);
   assert.equal(await page.locator("#scene-holder [data-porch-gate]").count(),2);
   assert.equal(await page.locator("#scene-holder [data-gate-plaque]").count(),0);
   assert.equal(await page.locator("#scene-holder [data-fence-picket]").count(),16);
   assert.equal(await page.locator("#scene-holder [data-fence-fixed-section]").count(),2);
   assert.equal(await page.locator("#scene-holder [data-pot-crack]").count(),quality==="low"?0:3);
   assert.equal(await page.locator("#scene-holder [data-fence-fixing]").count(),quality==="low"?0:16);
   assert.equal(await page.locator("#scene-holder [data-fence-grain]").count(),quality==="low"?0:2);
   assert.equal(await page.locator("#scene-holder [data-pot-ground]").count(),3);
   assert.equal(await page.locator('#scene-holder image[href*="art/porch-grounds/"]').count(),quality==="low"?0:10);
   const siding=page.locator("[data-porch-siding]");
   assert.equal(await siding.count(),quality==="low"?0:1);
   if(quality!=="low"){
     assert.equal(await siding.getAttribute("pointer-events"),"none");
     assert.equal(await page.locator("#weathered-siding-grain image").getAttribute("href"),"art/porch-grounds/siding-"+quality+".webp");
     assert.equal(await siding.getAttribute("width"),"920");
   }
   assert.equal(await spot("signal-entry").count(),0);
   assert.equal(await page.locator("#scene-holder #v_pot2 [data-porch-planter] [transform=\"rotate(-13 0 -3)\"]").count(),0);
   assert.deepEqual(await page.locator("#scene-holder [data-pot-leaves]").evaluateAll(ns=>ns.map(n=>n.dataset.potLeaves)),["ivy","paper flowers","fern"]);
   assert.equal(await page.locator("#scene-holder [data-pot-drain]").count(),3);
   await use(spot("pot1"));
   assert.equal(await page.evaluate(()=>State.flag("porch-pot1-turned")),true);
   assert.match(await page.locator("#v_pot1 [data-pot-leaves]").getAttribute("transform"),/rotate\(-6/);
   assert.equal(await page.evaluate(()=>State.hasItem("houseKey")),false);
   await use(spot("pot1"));
   assert.equal(await page.evaluate(()=>State.flag("porch-pot1-turned")),false);
   assert.equal(await page.locator("#v_pot1 [data-pot-leaves]").getAttribute("transform"),null);
   await use(spot("pot2"));assert.ok(await page.evaluate(()=>State.hasItem("houseKey")));
   assert.equal(await page.locator("#scene-holder #v_pot2 [data-porch-planter] [transform=\"rotate(-13 0 -3)\"]").count(),1);
   await use(spot("door"));await ready("hallway");assert.equal(await page.evaluate(()=>State.hasItem("houseKey")),false);
   await page.evaluate(()=>{
     State.setFlag("fullSurvey");State.setFlag("returnDelivery");State.setFlag("dispatchDestination","register");State.setFlag("returnFrameFiled");
     State.setRoom("porch");Rooms.render();Game.refreshHUD();Dialogue.clear();RoomFeedback.clear();
   });
   await ready("porch");
   assert.deepEqual(await page.locator("#scene-holder [data-gate-plaque]").evaluateAll(p=>p.map(e=>e.dataset.gatePlaque)),["16","18"]);
   const geometry=await page.evaluate(()=>{
     const g=document.querySelector("#v_signal-entry"), post=g.querySelector("[data-path-placard]"),
       tree=document.querySelector("#v_near"), hit=document.querySelector('[data-hs="signal-entry"]');
     const a=post.getBoundingClientRect(), h=hit.getBoundingClientRect();
     return {
       behind:!!(g.compareDocumentPosition(tree)&Node.DOCUMENT_POSITION_FOLLOWING),
       grounded:post.getAttribute("transform")==="translate(1166 640)",
       covered:a.left>=h.left&&a.top>=h.top&&a.right<=h.right&&a.bottom<=h.bottom
     };
   });
   assert.deepEqual(geometry,{behind:true,grounded:true,covered:true});
   assert.equal(await page.locator("#v_signal-entry [data-path-engraving]").count(),1);
   if(out){await page.mouse.move(6,795);await page.screenshot({path:`${out}/porch-${quality}.png`,animations:"disabled"});}
   await use(spot("signal-entry"));await ready("signalawning");await use(spot("signal-home"));await ready("porch");
   assert.deepEqual(errors,[]);
   console.log("PASS",quality,touch?"360px touch":"desktop mouse","pot key, first use, gated sign and plate, ground/occlusion/hitbox, travel and return");
 }finally{await page.close();}
}
(async()=>{
 if(out)await mkdir(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{for(const [quality,touch] of [["high",false],["medium",false],["low",true]])await run(browser,quality,touch);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
