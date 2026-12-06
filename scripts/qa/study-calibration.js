"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const proof = process.env.HOUSE17_STUDY_PROOF;
const orders = [["star", "sun", "moon"], ["sun", "moon", "star"], ["moon", "sun", "star"]];
const marks = ["sun", "star", "moon"];

async function trial(browser, variant, { mobile = false, legacy = false } = {}) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 360, height: 800 } : { width: 1280, height: 800 },
    isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  const act = item => mobile ? item.tap() : item.press("Enter");
  const hit = id => act(page.locator(`.hotspot[data-hs="${id}"]`));
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  try {
    await page.goto(url);
    await act(page.locator("#btn-full-survey"));
    await page.evaluate(({ variant, legacy }) => {
      Settings.set("reducedMotion", true); Settings.set("quality", "low"); Settings.set("fog", false);
      State.get().counts.code = String(1110 + variant);
      if (legacy) delete State.get().flags.studyCalibrationRequired;
      State.setFlag("studyUnlocked");
      State.setRoom("study"); Rooms.render(); Game.refreshHUD();
    }, { variant, legacy });
    const dialog = page.getByRole("dialog", { name: "THE RED NOTEBOOK" });
    const submit = dialog.getByRole("button", { name: "Try the clasp" });
    const status = dialog.getByRole("status");
    const current = () => page.evaluate(() => State.flag("notebookOpen") === true);
    const open = () => hit("notebook");
    async function set(order) {
      for (const [i, name] of order.entries()) {
        const label = dialog.locator(`#face${i} small`);
        for (let n = 0; n < marks.length && (await label.innerText()) !== name; n++) {
          await act(dialog.locator(`[data-d="${i}"][data-dir="1"]`));
        }
        assert.equal(await label.innerText(), name);
      }
    }
    const photo = page.getByRole("dialog", { name: /^PHOTOGRAPH/ });
    const close = async p => { await page.keyboard.press("Escape"); await p.waitFor({ state: "hidden" }); };
    assert.equal(await page.locator("#scene-holder [data-study-print]").count(),3);
    assert.equal(await page.locator("#scene-holder [data-study-mounting-slip]").count(),legacy?0:1);
    await open();
    assert.equal(await dialog.locator(".face [data-study-stamp]").count(),3);
    assert.equal(await dialog.locator(".dial button .study-chevron").count(),6);
    await set(legacy ? marks : orders[variant]);
    await act(submit);
    if (legacy) {
      assert.equal(await current(), true);
      return;
    }
    assert.match(await status.innerText(), /all three photographs/);
    assert.equal(await current(), false);
    await close(dialog);
    for (const id of ["photoA", "photoB"]) {
      await hit(id);
      assert.match(await photo.innerText(), new RegExp(`Clock ${id.at(-1)} reads`));
      await close(photo);
    }
    await open();
    await set(orders[variant]); await act(submit);
    assert.match(await status.innerText(), /all three photographs/);
    assert.equal(await current(), false);
    await close(dialog);
    await hit("photoC");
    assert.equal(await photo.locator("[data-study-slip]").count(),0);
    assert.equal(await photo.locator(".study-photo > svg").count(),1);
    assert.equal(await photo.locator('[data-study-stamp="moon"]').count(),1);
    assert.equal(await page.evaluate(()=>State.flag("studyCalibrationRead")===true),true);
    if(proof&&variant===0)await page.screenshot({path:proof+"/"+(mobile?"phone":"desktop")+"-study.png",animations:"disabled"});
    assert.match(await photo.locator("[data-study-calibration]").innerText(), /Clock [ABC] ran (8|12|16) minutes (fast|slow)/);
    // Old saves may already have all photographs but not the old second click.
    await page.evaluate(()=>{State.setFlag("studyCalibrationRead",false);});
    await close(photo);
    await open();await set(orders[variant]);await act(submit);
    assert.match(await status.innerText(),/mounting slip/);
    await close(dialog);await hit("photoC");
    await page.reload();
    await act(page.locator("#btn-continue"));
    await open();
    await set(marks); await act(submit);
    assert.match(await status.innerText(), /corrected times/);
    assert.equal(await current(), false);
    await set(orders[variant]); await act(submit);
    assert.equal(await current(), true);
    assert.equal(await page.evaluate(() => State.hasItem("ironKey")), true);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await trial(browser, 0);
    await trial(browser, 1, { mobile: true });
    await trial(browser, 2);
    await trial(browser, 0, { legacy: true });
    console.log("PASS: three corrected orders, exact blind guesses blocked, slip persists, keyboard/touch and legacy iron key");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
