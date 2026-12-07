"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/splice-controls";

async function openFixture(browser, viewport, touch = false) {
  const page = await browser.newPage({ viewport, isMobile: touch, hasTouch: touch });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url);
  await page.locator("#btn-full-survey").click();
  await page.evaluate(() => {
    Settings.set("fog", false);
    Settings.set("reducedMotion", true);
    Settings.set("parallax", false);
    State.setRoom("memory");
    State.setFlag("finalOpen");
    State.get().investigation.reel = 3;
    State.save();
    Rooms.render();
    Game.refreshHUD();
  });
  const zoom = () => touch && page.locator("#btn-room-zoom").tap();
  await zoom();
  const hit = (id, keyboard = false) => {
    const object = page.locator(`.hotspot[data-hs="${id}"]`);
    return touch ? object.tap() : keyboard ? object.press("Enter") : object.click();
  };
  const rig = page.locator("#v_splice-rig");
  const read = name => rig.getAttribute(`data-${name}`);
  const record = () => page.evaluate(() => Survey.totalFiled());
  const speak = () => page.locator("#dialogue-text").innerText();
  const notes = async () => { for (const source of ["drawings", "smallcam", "figure"]) await hit(source); };
  const continueGame = async () => {
    await page.reload();
    await page.locator("#btn-continue").click();
    await rig.waitFor();
    await zoom();
  };
  return { page, errors, hit, read, record, speak, notes, continueGame };
}

async function physical(browser, viewport, touch = false) {
  const { page, errors, hit, read, record, speak, notes, continueGame } = await openFixture(browser, viewport, touch);
  try {
    assert.equal(await read("splice-phase"), "trim");
    assert.equal(await read("cut-frame"), "35");
    await hit("splice-mark");
    assert.match(await speak(), /remove one of the original impressions/);
    await hit("splice-forward", true);
    await hit("splice-fine-forward", true);
    assert.equal(await read("cut-frame"), "48");
    await hit("splice-mark");
    assert.match(await speak(), /master routing diagram/i);
    assert.equal(await record(), 0);
    await notes();
    await hit("splice-mark");
    assert.equal(await read("splice-phase"), "proof");
    assert.equal(await record(), 1);
    await hit("splice-fit");
    assert.match(await speak(), /Negative Vault/);
    await page.evaluate(() => State.setFlag("annexProof"));
    await hit("splice-run");
    assert.match(await speak(), /Fit the whole print/);
    await hit("splice-fit");
    await hit("splice-run");
    assert.match(await speak(), /Advance one minute/);
    assert.equal(await record(), 1);
    await hit("splice-gear");
    await hit("splice-gear");
    await hit("splice-turns");
    assert.equal(await read("advance"), "720");
    assert.equal(await read("turns"), "12");
    assert.equal(await read("gear"), "60");
    await page.screenshot({ path: `${output}/proof-${viewport.width}.png` });
    await continueGame();
    assert.equal(await read("advance"), "720");
    assert.equal(await read("fit"), "true");
    await hit("splice-run");
    assert.equal(await read("splice-phase"), "filed");
    assert.match(await speak(), /8:18/);
    assert.equal(await record(), 2);
    assert.equal(await page.locator(".popup-overlay").count(), 0);
    await hit("bed");
    await page.locator('[name="origin"]').selectOption("Porch");
    await page.locator('[name="address"]').fill("17");
    await page.locator('[data-destination="sleeve"]').click();
    await page.locator("[data-seal-dispatch]").click();
    assert.equal(await record(), 3);
    assert.equal(await page.evaluate(() => State.flag("dispatchDestination")), "sleeve");
    await page.locator("[data-work-next]").click();
    assert.deepEqual(errors, []);
    console.log(`PASS in-room trim, proof and dispatch at ${viewport.width} × ${viewport.height}${touch ? " touch with room zoom" : ""}`);
  } finally {
    await page.close();
  }
}

async function closeUp(browser) {
  const { page, errors, hit, read, record, notes } = await openFixture(browser, { width: 1280, height: 800 });
  try {
    await page.evaluate(() => State.setFlag("annexProof"));
    await notes();
    await hit("splice-forward");
    await hit("bed");
    const head = page.locator('[data-workbench="splicer"] [name="cut"]');
    assert.equal(await head.inputValue(), "47");
    await head.press("ArrowRight");
    await page.locator("[data-set-trim]").click();
    await page.locator("[data-work-next]").click();
    await page.locator("[data-contact-overlay]").click();
    await page.locator('[name="minute"]').selectOption("18");
    await page.locator('[name="advance"]').fill("720");
    await page.locator("[data-check-proof]").click();
    await page.locator("[data-work-next]").click();
    await page.locator(".popup-close").click();
    assert.equal(await read("splice-phase"), "filed");
    assert.equal(await record(), 2);
    assert.deepEqual(errors, []);
    console.log("PASS the enlarged workbench accepts both cases and updates the same room state.");
  } finally {
    await page.close();
  }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await physical(browser, { width: 1280, height: 800 });
    await physical(browser, { width: 390, height: 844 }, true);
    await closeUp(browser);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
