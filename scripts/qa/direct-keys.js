"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { serviceWing, deadFeed, gateNegative, sluiceEscape } = require("../walk/routes");
const { visitDocket } = require("../walk/hanging-docket");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";

async function check(browser, mobile, full) {
  const page=await browser.newPage({viewport:mobile?{width:360,height:800}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  page.setDefaultTimeout(12000);
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const fire=el=>mobile?el.tap():el.press("Enter");
  const hit=async (_,id)=>{
    const el=page.locator(`#scene-holder [data-hs="${id}"]`);
    if(!mobile)return fire(el);
    const p=await el.evaluate(node=>{
      const b=node.getBoundingClientRect();
      for(const x of [.5,.25,.75])for(const y of [.5,.25,.75]){
        const p=[b.x+x*b.width,b.y+y*b.height];if(document.elementFromPoint(...p)===node)return p;
      }
      return null;
    });
    assert.ok(p,id);await page.touchscreen.tap(...p);
  };
  const ready=w=>page.waitForFunction(w=>State.get().room===w&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),w);
  const go=async(id,room)=>{await hit(page,id);await ready(room);};
  const close=async()=>{await page.keyboard.press("Escape");await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const has=key=>page.evaluate(key=>State.hasItem(key),key);
  try {
    await page.goto(url);await fire(page.locator(full?"#btn-full-survey":"#btn-new"));
    await page.evaluate(()=>{
      Settings.set("reducedMotion",true);Settings.set("fog",false);Settings.set("quality","low");
      State.get().counts.code="1000";
    });
    if (!full) {
      await hit(page,"door");await ready("porch");
    }
    if (full) await page.evaluate(()=>State.setFlag("surveyGate","delivery"));
    await page.evaluate(()=>State.addItem("houseKey"));
    await go("door","hallway");
    assert.equal(await has("houseKey"),false);
    assert.equal(await page.evaluate(()=>Boolean(State.flag("survey-case-delivery-0"))),false);
    await go("goup","landing");
    await hit(page,"gostudy");await ready("landing");
    assert.equal(await page.evaluate(()=>Boolean(State.flag("studyUnlocked"))),false);
    if(full)await page.evaluate(()=>State.setFlag("surveyGate","inventory"));
    await page.evaluate(()=>State.addItem("studyKey"));
    await go("gostudy","study");
    assert.equal(await has("studyKey"),false);
    assert.equal(await page.evaluate(()=>Boolean(State.flag("survey-case-inventory-0"))),false);
    await go("sback","landing");
    await go("gostudy","study"); // no second key on a return
    await go("sback","landing");await go("godown","hallway");
    await page.evaluate(()=>{State.setFlag("act2");Rooms.render();});
    await hit(page,"udoor");await ready("hallway");
    await page.evaluate(()=>State.addItem("ironKey"));
    await go("udoor","basement");
    assert.equal(await has("ironKey"),false);
    assert.equal(await page.evaluate(()=>Boolean(State.flag("service-wing-filed"))),false);
    assert.equal(await page.evaluate(()=>Boolean(State.flag("cage-filed"))),false);
    await go("goup","hallway");await go("udoor","basement");
    if (full&&!mobile) {
      await deadFeed(page,hit);
      await hit(page,"receiver");
      await page.getByRole("dialog",{name:"THE RECEIVER NEEDS MARA’S RECEIPT"}).waitFor();await close();
      await go("goup","hallway");
      await serviceWing(page,hit);
      await go("udoor","basement");
      await gateNegative(page,hit);
      await sluiceEscape(page,hit);
      if (await page.evaluate(()=>DocketRoom.pending())) {
        await hit(page,"receiver");
        await page.getByRole("dialog",{name:"THE WIRE GOES UP"}).waitFor();await close();
        await visitDocket(page,hit);
      }
      await hit(page,"receiver");await page.locator('[data-workbench="receiver"]').waitFor();
    }
    assert.deepEqual(errors,[]);
  } finally { await page.close(); }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try {
    await check(browser,false,true);await check(browser,true,true);await check(browser,false,false);
    console.log("Direct keys: front door, Study and basement open on the first matching-key input with surveys empty. Returning needs no replacement keys. 360px touch, Standard, and moved receiver evidence path pass.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
