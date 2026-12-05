"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { runReel } = require("./recorder-flow");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const frames = [[1,0],[2,0],[1,2]];
async function trial(browser, mode, mobile = false) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 360, height: 800 } : { width: 1280, height: 800 },
    isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const act = el => mobile ? el.tap() : el.press("Enter");
  const switchTo = name => act(page.getByRole("button", { name, exact: true }));
  const machine = () => act(page.locator(".hotspot[data-hs=machine]"));
  const current = () => page.evaluate(() => State.get().investigation.reel);
  try {
    await page.goto(url);
    await act(page.locator(mode === "standard" ? "#btn-new" : "#btn-full-survey"));
    // Complete the existing bench first in this fixture so this test isolates
    // the new reel work and can exercise the real ending controls.
    await page.evaluate(mode => {
      for (const [setting, value] of Object.entries({ reducedMotion:true, quality:"low", fog:false, tiredness:false })) Settings.set(setting, value);
      for (const flag of ["entered","act2","finalOpen","basementPower","annexProof"]) State.setFlag(flag);
      for (let i = 0; i < 3; i++) State.setFlag("survey-case-splice-" + i);
      State.setFlag("dispatchDestination", "register");
      // This fixture preserves coverage of the pre-Carrier three-frame route.
      delete State.get().flags.minuteCarrierRequired;
      if (mode === "legacy") delete State.get().flags.missingMinuteRequired;
      State.get().investigation.encounter = "restored";
      State.setRoom("memory"); Rooms.render(); Game.refreshHUD(); State.save();
    }, mode);
    await machine();
    if (["legacy","standard","guide"].includes(mode)) {
      await runReel(page);
    } else {
      for (const [i, pair] of frames.entries()) {
        const frame = page.locator(`[data-missing-minute="${i}"]`);
        const inspect = n => act(frame.locator(`[data-minute-object="${n}"]`));
        const read = frame.locator("[data-minute-reading]");
        const answer = (n, v) => frame.locator(`select[name="proof${n}"]`).selectOption(String(v));
        const file = () => act(frame.getByRole("button", { name: "File this frame" }));
        await frame.waitFor();
        assert.equal(await frame.locator("form").isVisible(), false);
        await inspect(0);
        assert.equal(await frame.locator("form").isVisible(), false);
        if (i === 1) {
          await page.reload();
          await act(page.locator("#btn-continue"));
          await machine();
          assert.equal(await current(), 1);
          assert.equal(await frame.locator('[data-minute-object="0"]').getAttribute("data-inspected"), "true");
        }
        await inspect(1);
        await inspect(2);
        assert.ok((await read.innerText()).length > 20);
        assert.equal(await frame.evaluate(e => e.scrollWidth <= e.clientWidth), true);
        await answer(0,(pair[0]+1)%3); await answer(1,pair[1]);
        await file();
        assert.match(await frame.getByRole("status").innerText(), /don't explain/);
        assert.equal(await current(), i);
        await answer(0,pair[0]); await file();
        assert.equal(await current(), i+1);
      }
    }
    assert.equal(await current(), 3);
    const master = page.getByRole("dialog", { name: "THE MASTER RECORDING" });
    await master.waitFor();
    if (mode !== "standard" && mode !== "legacy") assert.match(await master.innerText(), /leaves the office with no correction/);
    if (mode === "remember") {
      await switchTo("PLAY: remember it");
      await page.waitForFunction(() => ReturnDelivery.active());
      assert.equal(await page.evaluate(() => State.get().ending), null);
    } else {
      await switchTo("ERASE the evening");
      await page.locator('#ending[data-ending="erase"]').waitFor();
      if (mode !== "standard" && mode !== "legacy") assert.match(await page.locator("#ending").innerText(), /It never made it out of the room/);
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM || "/usr/bin/chromium", headless: true, args:["--no-sandbox"] });
  try {
    await trial(browser, "erase");
    await trial(browser, "remember", true);
    for (const mode of ["legacy","standard","guide"]) await trial(browser, mode);
    console.log("Missing Minute: three physical reconstructions, blind and wrong-answer gates, reload, 360px touch, legacy/Standard, guided route, ERASE and REMEMBER dispatch handoff pass.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
