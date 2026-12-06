"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { read } = require("../walk/study-evidence");
const { mkdir } = require("node:fs/promises");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const proof = process.env.HOUSE17_STUDY_PROOF;
const orders = [["star", "sun", "moon"], ["sun", "moon", "star"], ["moon", "sun", "star"]];
const marks = ["sun", "star", "moon"];

async function trial(browser, variant, { mobile = false, legacy = false, quality = "low" } = {}) {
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
    await page.evaluate(({ variant, legacy, quality }) => {
      Settings.set("reducedMotion", true); Settings.set("quality", quality); Settings.set("fog", false);
      State.get().counts.code = String(1110 + variant);
      if (legacy) delete State.get().flags.studyCalibrationRequired;
      State.setFlag("studyUnlocked");
      State.setRoom("study"); Rooms.render(); Game.refreshHUD();
    }, { variant, legacy, quality });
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
    const actual=[];
    for (const id of ["photoA", "photoB"]) {
      await hit(id);
      assert.equal(await photo.locator(".study-reading").getAttribute("open"),null);
      const {proof,comparison}=await read(photo);
      assert.equal(proof.clock,id.at(-1));
      assert.equal(comparison,null);
      actual.push(proof);
      const bitmap=photo.locator('[data-study-framed] image');
      assert.equal(await bitmap.count(),quality==="low"?0:1);
      if(quality!=="low"){
        const href=await bitmap.getAttribute("href");
        const width=await page.evaluate(async src=>{const image=new Image();image.src=src;await image.decode();return image.naturalWidth;},href);
        assert.equal(width,quality==="high"?486:294);
      }
      if(proof.clock==="B"&&variant===0&&process.env.HOUSE17_STUDY_PROOF)await page.screenshot({path:process.env.HOUSE17_STUDY_PROOF+"/01-window-seat.png",animations:"disabled"});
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
    const c=await read(photo);actual.push(c.proof);
    assert.equal(c.comparison.clock,["A","B","C"][variant]);
    assert.equal(c.comparison.delta,[8,12,-16][variant]);
    actual.find(v=>v.clock===c.comparison.clock).minute+=c.comparison.delta;
    assert.deepEqual(actual.sort((x,y)=>x.minute-y.minute).map(v=>v.symbol),orders[variant]);
    assert.equal(await photo.locator(".study-reading").getAttribute("open"),null);
    if(proof&&variant<2)await page.screenshot({path:proof+"/"+(mobile?"03-phone-mount":"02-desktop-mount")+".png",animations:"disabled"});
    await act(photo.getByText("Read the print",{exact:true}));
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
  if(proof)await mkdir(proof,{recursive:true});
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await trial(browser, 0,{quality:"high"});
    await trial(browser, 1, { mobile: true,quality:"medium" });
    await trial(browser, 2);
    await trial(browser, 0, { legacy: true });
    console.log("PASS: three visible and corrected orders, no default transcript, exact blind guesses blocked, slip persists, keyboard/touch and legacy iron key");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
