"use strict";
const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");

const base = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = process.env.HOUSE17_PLUMBING_CAPTURE;
const attribute = (locator,name) => locator.getAttribute(name);

async function capture(browser,mobile) {
  const page = await browser.newPage({viewport:mobile?{width:360,height:780}:{width:1280,height:800}, isMobile:mobile, hasTouch:mobile});
  page.setDefaultTimeout(8500);
  const errors = [];
  page.on("pageerror", error=>errors.push(error.message));
  const spot = key=>page.locator(`[data-hs="${key}"]`);
  const hit = key=>mobile?spot(key).tap():spot(key).click();
  const render = (room,quality,reducedMotion)=>page.evaluate(({room,quality,reducedMotion})=>{
    Settings.set("quality",quality);Settings.set("reducedMotion",reducedMotion);
    State.setRoom(room);Rooms.render();Dialogue.clear();
  },{room,quality,reducedMotion});
  const sink = page.locator('#v_tap [data-plumbing="kitchen-sink"]');
  const bowl = page.locator("#v_btoilet");
  try {
    await page.goto(base);
    await page.locator("#btn-full-survey").click();
    await render("kitchen","high",false);
    assert.equal(await attribute(sink,"data-water"),"off");
    assert.equal(await sink.locator("#kfixture-steel").count(),1);
    assert.equal(await page.locator("#v_tap").count(),1);
    await hit("tap");
    assert.equal(await attribute(sink,"data-water"),"flowing");
    assert.ok(await sink.locator("[data-plumbing-stream] animate").count()>=2);
    assert.equal(await attribute(spot("tap"),"aria-label"),"Turn off the kitchen tap");
    if(output && !mobile) {
      await page.evaluate(()=>{Dialogue.clear();document.activeElement?.blur();});
      await page.mouse.move(1200,735);
      await page.screenshot({path:`${output}/kitchen-running.png`});
    }
    await hit("tap");
    assert.equal(await attribute(sink,"data-water"),"off");
    assert.equal(await sink.locator("[data-plumbing-stream]").count(),0);
    await render("kitchen","low",true);
    assert.equal(await sink.locator("#kfixture-steel").count(),0);
    await hit("tap");
    assert.equal(await attribute(sink,"data-water"),"flowing");
    assert.equal(await sink.locator("[data-plumbing-stream] animate").count(),0);
    await hit("tap");

    await render("bathroom","high",false);
    assert.equal(await attribute(bowl,"data-prop-state"),"closed");
    assert.equal(await bowl.locator("#bfixture-porcelain").count(),1);
    assert.equal(await page.locator("#v_bstand").count(),1);
    if(mobile) await hit("btoilet");
    else await spot("btoilet").press("Enter");
    assert.equal(await attribute(bowl,"data-prop-state"),"open");
    assert.equal(await attribute(spot("btoilet"),"aria-label"),"Close the toilet lid");
    await hit("bflush");
    assert.equal(await attribute(bowl,"data-flush-state"),"flushing");
    assert.equal(await attribute(bowl.locator("#v_bflush"),"data-lever"),"down");
    assert.ok(await bowl.locator("[data-flush-water] animate").count()>=2);
    if(output && !mobile) {
      await page.evaluate(()=>{Dialogue.clear();document.activeElement?.blur();});
      await page.mouse.move(1200,735);
      await page.screenshot({path:`${output}/bathroom-flushing.png`});
    }
    await page.waitForFunction(()=>document.querySelector("#v_btoilet")?.dataset.flushState==="idle");
    assert.equal(await attribute(bowl.locator("#v_bflush"),"data-lever"),"up");
    assert.equal(await bowl.locator("[data-flush-water]").count(),0);
    await page.reload();
    await page.locator("#btn-continue").click();
    assert.equal(await attribute(bowl,"data-prop-state"),"open","Seat persists like adjacent room props");
    await render("bathroom","medium",true);
    await hit("bflush");
    assert.equal(await attribute(bowl,"data-flush-state"),"flushing");
    assert.equal(await bowl.locator("[data-flush-water] animate").count(),0);
    assert.equal(await bowl.locator("[data-flush-water] path").count(),1);
    await hit("btoilet");
    assert.equal(await attribute(bowl,"data-prop-state"),"closed");
    assert.equal(await bowl.locator("[data-flush-water]").count(),0);
    assert.deepEqual(errors,[]);
    console.log(`PASS ${mobile?"360×780 touch":"1280×800 desktop"}: kitchen tap on/off, quality and reduced motion; flush/open/close and seat reload.`);
  } finally { await page.close(); }
}
(async()=>{
  if(output)mkdirSync(output,{recursive:true});
  const browser = await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{ await capture(browser,false);await capture(browser,true); }
  finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
