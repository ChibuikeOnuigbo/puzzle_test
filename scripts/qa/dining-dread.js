"use strict";
const assert=require("node:assert/strict");
const {mkdir}=require("node:fs/promises");
const {chromium}=require("playwright-core");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const output=process.env.HOUSE17_DREAD_ART||"artifacts/dining-dread";
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{
  await mkdir(output,{recursive:true});
  for(const mobile of [false,true]){
   const page=await browser.newPage(mobile?{viewport:{width:360,height:800},isMobile:true,hasTouch:true,reducedMotion:"reduce"}:{viewport:{width:1280,height:720}});
   const errors=[],images=[];
   page.on("pageerror",e=>errors.push(e.message));
   page.on("request",r=>{if(r.resourceType()==="image")images.push(r.url());});
   await page.addInitScript(()=>window.__QA__=true);
   await page.goto(url);await page.locator("#loader").waitFor({state:"detached"});
   const use=e=>mobile?e.tap():e.press("Enter");
   const hit=id=>use(page.locator(`.hotspot[data-hs="${id}"]`));
   const shot=name=>page.screenshot({path:`${output}/${name}.png`});
   await use(page.locator("#btn-full-survey"));
   await page.evaluate(mobile=>{
    Settings.set("quality",mobile?"low":"high");
    Settings.set("reducedMotion",mobile);
    Settings.set("fog",false);
    State.setFlag("entered");
    State.setRoom("diningroom");Dialogue.clear();Rooms.render();Game.refreshHUD();
   },mobile);
   const frame=page.locator("#v_portrait");
   const canvas=frame.locator("[data-dining-canvas]");
   assert.equal(await frame.getAttribute("data-prop-state"),"hung");
   assert.equal(await canvas.count(),0);
   assert.equal(await page.locator("#layer-back [data-dining-wall]").count(),1);
   assert.equal(await page.locator("#layer-back [data-dining-floor]").count(),1);
   await hit("portrait");await hit("portrait");
   assert.equal(await frame.getAttribute("data-prop-state"),"turned");
   assert.equal(await canvas.getAttribute("data-dining-canvas"),mobile?"low":"high");
   assert.equal(await frame.locator("[data-dining-abrasion]").count(),1);
   assert.equal(await frame.locator("[data-dining-glare]").count(),1);
   await page.evaluate(()=>Dialogue.clear());
   await shot(mobile?"dining-phone":"dining-desktop");
   const hung=(await canvas.boundingBox()).y;
   await hit("portrait");
   if(!mobile)assert.equal(await frame.locator("animateTransform").count(),2);
   await page.waitForTimeout(600);
   assert.equal(await frame.getAttribute("data-prop-state"),"fallen");
   assert.ok((await frame.locator("[data-dining-fallen-inset]").boundingBox()).y>hung+80);
   await hit("portrait");
   await page.getByRole("dialog",{name:"THE FIFTH CHAIR",exact:true}).waitFor();
   assert.equal(await page.getByRole("img",{name:"A woman in mourning beside an empty dining chair"}).count(),1);
   assert.equal(await page.locator(".dining-paint-closeup [data-dining-glare]").count(),0);
   await shot(mobile?"portrait-phone":"portrait-desktop");
   await use(page.getByRole("button",{name:"Close",exact:true}));
   await page.evaluate(()=>{State.setFlag("roomDeleted_child");Rooms.render();});
   assert.ok(await page.locator("#v_chalk").count());
   await hit("intakeledger");
   assert.ok(await page.locator(".popup-overlay:not(.closing)").count());
   assert.deepEqual(errors,[]);assert.deepEqual(images,[]);
   console.log(`PASS ${mobile?"360px low/reduced motion":"desktop high/physical fall"}: face hidden until turned, anchored artwork and restoration surfaces, original archive input, no image requests.`);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
