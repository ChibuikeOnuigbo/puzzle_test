"use strict";

const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { mkdirSync } = require("node:fs");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const art = process.env.LANTERN_CUT_QA_ART || "artifacts/lantern-cut";

async function run(browser, n, mobile) {
  const page = await browser.newPage({ viewport:mobile?{width:360,height:800}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(10000);
  const press = control => mobile ? control.tap() : control.press("Enter");
  const spot = id => page.locator(`#scene-holder [data-hs="${id}"]`);
  const hit = id => press(spot(id));
  const control = name => page.getByRole("button",{name,exact:true});
  const ready = name => page.waitForFunction(expected => State.get().room === expected && !Rooms.transitioning() && !document.querySelector("#fader.on"),name);
  const move = async (id,name) => {await hit(id);await ready(name);};
  const close = async () => {await press(control("Close"));await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const flag = k => page.evaluate(key=>State.flag("lantern-cut-"+key),k);
  const shot = name => page.screenshot({path:`${art}/${name}.png`});
  try {
    await page.goto(url);
    await page.locator("#loader").waitFor({state:"hidden"});
    await press(control("Full Survey"));
    await page.evaluate(({n,mobile}) => {
      for (const [key,val] of Object.entries({quality:mobile?"low":"high",fog:false,tiredness:false,reducedMotion:true,master:0})) Settings.set(key,val);
      State.get().counts.code=String(3600+n);
      State.setFlag("entered");
      State.setFlag("act2");
      State.setFlag("basementPower");
      State.setFlag("gate-negative-filed");
      Rooms.render();
    },{n,mobile});
    assert.equal(await spot("lantern-out").count(),0);
    await page.evaluate(() => {State.setFlag("sluice-escaped");Rooms.render();});
    assert.equal(await page.evaluate(() => !!Rooms.cameraFrame("porch").querySelector("[data-hs='lantern-out'],[id$='-v_lantern-out']")),false);
    await move("lantern-out","lanterncut");
    if (n===2) {await page.keyboard.press("Enter");await shot("street");}
    assert.equal(await page.locator(".mission-lead:visible").count(),0);
    await hit("cut-cross-0"); // blind crossing costs no strike, but cannot progress
    assert.match(await page.locator("#dialogue-text").innerText(), /compare/i);
    assert.equal(await page.evaluate(()=>LanternCut.pressure()),0);
    await hit("cut-hood");
    await page.getByRole("heading",{name:"THE FOLDING HOOD"}).waitFor();
    await close();
    await move("cut-wait","waitingroom");
    await hit("cut-lamp");
    assert.match(await page.locator("#dialogue-text").innerText(), /hood and slide/);
    await hit("cut-slide");
    await page.getByRole("heading",{name:"THE SMOKED SLIDE"}).waitFor();
    await close();
    await hit("cut-lamp");
    await press(control("Fit hood and slide"));
    const symbol = page.getByRole("dialog",{name:"MARA’S LANTERN"}).getByRole("img");
    const reversed = await symbol.getAttribute("aria-label");
    await press(control("Turn toward the street"));
    const corrected = await symbol.getAttribute("aria-label");
    assert.notEqual(reversed,corrected);
    assert.equal(reversed.split(",")[0],corrected.split(",")[0]);
    await close();
    if (n===2) await shot("waiting-room");
    await move("cut-street","lanterncut");
    await hit("cut-marks");
    const profiles = await page.locator(".lantern-cut-plates [role=img]").evaluateAll(images=>images.map(img=>img.getAttribute("aria-label")));
    const correct = profiles.indexOf(corrected), mirror = profiles.indexOf(reversed);
    assert.ok(correct>=0 && mirror>=0);
    assert.equal(new Set(profiles).size,3);
    await close();
    await hit("cut-cross-"+correct); // exposed crossing is never safe, even solved
    assert.match(await page.locator("#dialogue-text").innerText(),/watcher/i);
    await hit("cut-cross-"+mirror);
    assert.equal(await page.locator("[data-cut-watch]").getAttribute("data-cut-watch"),"2");
    await hit("cut-marks"); await close(); // reading does not advance threat
    await press(control("Hints")); await close();
    assert.equal(await page.evaluate(()=>LanternCut.pressure()),2);
    await hit("cut-cross-"+mirror);
    assert.equal(await page.locator("[data-cut-watch]").getAttribute("data-cut-watch"),"3");
    await page.reload();await press(control("Continue"));await ready("lanterncut");
    assert.equal(await page.evaluate(()=>LanternCut.pressure()),3);
    await hit("cut-cross-"+correct);
    assert.match(await page.locator("#dialogue-text").innerText(),/Use the stone awning/);
    await move("cut-wait","waitingroom"); // caught never blocks the waiting room or home
    await hit("cut-lamp");
    assert.equal(await page.getByRole("dialog",{name:"MARA’S LANTERN"}).getByRole("img").getAttribute("aria-label"),corrected);
    assert.equal(await flag("hood"),true);
    assert.equal(await flag("slide"),true);
    await close();
    await move("cut-street","lanterncut");
    await hit("cut-cover");
    assert.equal(await page.locator("[data-cut-watch]").getAttribute("data-cut-watch"),"away");
    await move("cut-cross-"+correct,"tramsteps");
    if (n===2) {await page.keyboard.press("Enter");await shot("tram-steps");}
    await hit("cut-tracks");
    await press(control("Record the tracks"));
    await page.locator(".popup-overlay").last().waitFor({state:"hidden"});
    assert.equal(await flag("proof"),true);
    await press(control("Mission notes"));
    assert.match(await page.getByRole("dialog",{name:"MISSION NOTES"}).innerText(),/two people past the copied street/);
    await page.locator(".house-plan summary").click();
    assert.match(await page.locator('.house-plan [aria-current="location"]').innerText(),/Tram Steps/);
    await close();
    await move("cut-back","lanterncut");
    await hit("cut-cross-"+mirror);
    assert.equal(await page.evaluate(()=>LanternCut.pressure()),0);
    await move("cut-cross-"+correct,"tramsteps"); // no repeat challenge once surveyed
    await move("cut-back","lanterncut");
    await move("cut-porch","porch");
    await move("door","hallway");
    assert.ok(await page.evaluate(() => State.get().chapterMs["Beyond the Last Lamp"]>0));
    assert.deepEqual(errors,[]);
    console.log(`PASS: edition ${n}, corrected ${corrected}, crossing ${correct}, ${mobile?"360px touch muted":"keyboard"}`);
  } finally { await page.close(); }
}

async function classic(browser, oldFull) {
  const page=await browser.newPage({reducedMotion:"reduce"});
  try {
    await page.goto(url);
    await page.getByRole("button",{name:oldFull?"Full Survey":"Standard Visit",exact:true}).click();
    await page.evaluate(() => { delete State.get().flags.lanternCutEnabled; State.setFlag("sluice-escaped"); Rooms.render(); });
    assert.equal(await page.locator("[data-hs='lantern-out']").count(),0);
    await page.getByRole("button",{name:"Mission notes"}).click();
    await page.locator(".house-plan summary").click();
    assert.equal(await page.locator(".house-plan").getByText("The Lantern Cut").count(),0);
  } finally { await page.close(); }
}

async function main() {
  mkdirSync(art,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try {
    for(const [n,mobile] of [[2,false],[4,true],[9,false],[11,true]]) await run(browser,n,mobile);
    for(const oldFull of [false,true]) await classic(browser,oldFull);
    console.log("PASS: Standard and existing Full Survey retain the original street");
  } finally { await browser.close(); }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
