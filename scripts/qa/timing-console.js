"use strict";

const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

async function run(browser, viewport, touch) {
  const page = await browser.newPage({ viewport, isMobile: touch, hasTouch: touch, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const scene = page.locator("#v_timingpanel");
  const state = name => scene.getAttribute(`data-${name}`);
  const hit = async id => {
    const spot = page.locator(`.hotspot[data-hs="${id}"]`);
    if (touch) await spot.tap();
    else await spot.click();
  };
  const zoom = async () => { if (touch && viewport.width < viewport.height) await page.locator("#btn-room-zoom").tap(); };
  try {
    await page.goto(process.env.HOUSE17_QA_URL || "http://localhost:3000");
    await page.locator("#btn-full-survey").click();
    await page.evaluate(() => {
      Settings.set("reducedMotion", true);
      Settings.set("fog", false);
      Settings.set("quality", "low");
      Settings.set("textSize", 1.4);
      State.setFlag("annexVaultOpen");
      State.setRoom("projection");
      Rooms.render();
    });
    await zoom();
    await hit("timing-test");
    assert.equal(await state("phase"), "1");
    await hit("timing-drum-1");
    await hit("timing-drum-1");
    await hit("timing-drum-2");
    assert.equal(await state("door"), "30");
    assert.equal(await state("hold"), "2.5");
    await hit("timing-test");
    assert.equal(await state("phase"), "1", "field records are required even with a valid setting");
    await page.evaluate(() => State.setFlag("survey-source-linenroom-cloth"));
    await hit("cans");
    await page.reload();
    await page.locator("#btn-continue").click();
    await zoom();
    assert.equal(await state("door"), "30");
    assert.equal(await state("hold"), "2.5");
    await hit("timingpanel");
    const work = page.locator('[data-workbench="timing"]');
    assert.equal(await work.locator('[name="segment"]').inputValue(), "30");
    assert.equal(await work.locator('[name="seconds"]').inputValue(), "2.5");
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await hit("timing-test");
    assert.equal(await state("phase"), "2");
    await hit("timing-test");
    assert.equal(await state("phase"), "2");
    await hit("timing-drum-1");
    await hit("timing-drum-2");
    assert.equal(await state("relay"), "24");
    assert.equal(await state("gate"), "36");
    await hit("timing-test");
    assert.equal(await state("phase"), "0");
    assert.equal(await page.evaluate(() => Survey.totalFiled()), 2);
    assert.deepEqual(errors, []);
    console.log(`PASS in-room shutter and relay timing, evidence, saved dials, close-up and filing at ${viewport.width} × ${viewport.height}`);
  } finally { await page.close(); }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await run(browser, { width: 1280, height: 800 }, false);
    await run(browser, { width: 390, height: 844 }, true);
    await run(browser, { width: 844, height: 390 }, true);
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
