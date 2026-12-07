"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { serviceWing, deadFeed, gateNegative } = require("../walk/routes");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";

async function test(browser, mode, variant=0) {
  const mobile = mode === "fresh" && variant === 3;
  const page = await browser.newPage({ viewport: mobile ? {width:360,height:800} : {width:1280,height:800},
    isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(12000);
  const act = loc => mobile ? loc.tap() : loc.press("Enter");
  const hs = id => page.locator(`#scene-holder .hotspot[data-hs="${id}"]`);
  const hit = (tab,id) => act(hs(id));
  const panel = page.locator("[data-gate-negative]");
  const control = key => panel.locator(`[data-gate-act="${key}"]`);
  const button = key => act(control(key));
  const ready = room => page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const resume = async () => { await page.reload(); await act(page.locator("#btn-continue")); await ready("basement"); await hit(page,"receiver"); };
  const close = async () => { await page.keyboard.press("Escape"); await page.getByRole("dialog").waitFor({state:"hidden"}); };
  const strikes = () => page.evaluate(()=>Number(State.flag("gate-negative-strikes"))||0);
  const success = page.getByRole("dialog",{name:"THE STREET REMEMBERS"});
  try {
    await page.goto(url);
    await act(page.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await page.evaluate(({mode,variant,mobile})=>{
      for(const [key,value] of Object.entries({reducedMotion:true,quality:"low",fog:false,tiredness:false,master:mobile?0:.8})) Settings.set(key,value);
      delete State.get().flags.gateNegativeCompare; // Exercise legacy glass, clamp, and jam recovery.
      delete State.get().flags.sluiceEscapeRequired; // This suite pins the previous receiver interlock.
      if (mode === "legacy") delete State.get().flags.gateNegativeRequired;
      State.get().counts.code=String(1000+variant);
      State.setFlag("act2"); State.setFlag("entered"); State.addItem("ironKey");
      State.setRoom(mode==="guide"?"hallway":"basement");
      if (mode!=="guide") { State.setFlag("basementPower"); State.setFlag("cage-filed"); }
      State.save(); Rooms.render(); Game.refreshHUD();
    },{mode,variant,mobile});
    if (mode==="guide") {
      await serviceWing(page,hit);
      await hit(page,"udoor"); await ready("basement");
      await deadFeed(page,hit);
      await gateNegative(page,hit);
      await hit(page,"receiver");
      await page.locator('[data-workbench="receiver"]').waitFor();
      assert.deepEqual(errors,[]); return;
    }
    if (mode==="standard") {
      assert.equal(await hs("gate-carrier").count(),0);
      assert.equal(await hs("receiver").count(),0);
      assert.deepEqual(errors,[]); return;
    }
    if (mode==="legacy") {
      assert.equal(await hs("gate-carrier").count(),0);
      await hit(page,"receiver");
      await page.locator('[data-workbench="receiver"]').waitFor();
      assert.deepEqual(errors,[]); return;
    }
    await hit(page,"receiver");
    await page.getByRole("dialog",{name:"THE UNCHECKED FEED"}).waitFor();
    await close();
    // The notebook's direct Survey.work path must not bypass the interlock.
    await page.evaluate(()=>Survey.work("receiver"));
    await page.getByRole("dialog",{name:"THE UNCHECKED FEED"}).waitFor();
    await close();
    await hit(page,"gate-carrier");
    const edge = await page.locator("[data-gate-chip]").innerText();
    await close();
    await hit(page,"receiver");
    await panel.locator("select").selectOption(edge==="left"?"right":"left");
    await button("fit");
    assert.match(await panel.getByRole("status").innerText(),/won't sit flush/);
    await panel.locator("select").selectOption(edge);
    await button("fit");
    const right = (variant+1)%4;
    await button("view-"+right);
    await button("file");
    assert.match(await panel.getByRole("status").innerText(),/Register Mara/);
    assert.equal(await strikes(),0);
    await button("view--1"); await button("register");
    await button("view-"+right); await button("file");
    assert.match(await panel.getByRole("status").innerText(),/Lay the registered/);
    assert.equal(await strikes(),0);
    await button("overlay");
    const survivors = [];
    for(let i=0;i<4;i++) {
      await button("view-"+i);
      await act(panel.locator("summary"));
      const t = await panel.locator("details p").innerText();
      if (/hinge matches; the drain matches\./.test(t) && /blacked out/.test(t)) survivors.push(i);
    }
    assert.deepEqual(survivors,[right]);
    assert.equal(await strikes(),0);
    const decoys = [0,1,2,3].filter(i=>i!==right);
    for(const [j,i] of decoys.entries()) {
      await button("view-"+i); await button("file");
      assert.equal(await strikes(),j+1);
    }
    await resume();
    await control("shut").waitFor();
    assert.equal(await control("file").count(),0);
    await button("shut");
    await resume();
    assert.equal(await control("shut").count(),0);
    await button("clear");
    assert.equal(await strikes(),0);
    await button("view-"+right); await button("overlay");
    assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth),true);
    if (mobile && process.env.HOUSE17_GATE_SHOT) {
      await button("view-"+decoys[1]); // Capture a rejected print so the screenshot does not spoil the solution.
      await page.screenshot({ path:process.env.HOUSE17_GATE_SHOT });
      await button("view-"+right);
    }
    await button("file");
    await success.getByText("never a vacant lot",{exact:false}).waitFor();
    await close();
    await page.reload(); await act(page.locator("#btn-continue")); await ready("basement");
    assert.equal(await hs("gate-carrier").count(),0);
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Gate Negative"] > 0));
    await hit(page,"receiver"); await page.locator('[data-workbench="receiver"]').waitFor();
    assert.deepEqual(errors,[]);
  } finally { await page.close(); }
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try {
    for(let i=0;i<4;i++) await test(browser,"fresh",i);
    for(const mode of ["legacy","standard","guide"]) await test(browser,mode);
    console.log("Gate Negative: four editions, informed filing, unique proofs, persistent jam and shutter, 360px native touch, legacy/Standard, notebook bypass defense, and service-to-receiver guided path pass.");
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error);process.exitCode=1; });
