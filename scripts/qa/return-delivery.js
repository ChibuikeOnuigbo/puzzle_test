"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");
const { secondDelivery } = require("../walk/routes");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/second-delivery";

async function ready(page, room) {
  await page.waitForFunction(expected => document.getElementById("stage").dataset.room === expected &&
    !document.querySelector("#fader.on"), room);
}

async function atMaster(browser, { destination, mobile = false }) {
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url);
  await page.locator("#btn-full-survey").click();
  await page.evaluate(choice => {
    for (const flag of ["entered", "act2", "basementUnlocked", "basementPower", "keypadSolved", "finalOpen"]) State.setFlag(flag);
    for (let i = 0; i < 3; i++) State.setFlag("survey-case-splice-" + i);
    if (choice) State.setFlag("dispatchDestination", choice);
    for (const id of Object.keys(SECRETS)) State.foundSecret(id);
    State.get().investigation.reel = 3;
    State.setRoom("memory");
    Rooms.render();
    Game.refreshHUD();
  }, destination ?? null);
  await ready(page, "memory");

  async function hit(tab, id) {
    // Follow the visible edge arrow in the hallway on narrow screens.
    const hotspot = tab.locator(id === "leave" ? "#nav-left" : `.hotspot[data-hs="${id}"]`);
    if (mobile) await hotspot.tap();
    else await hotspot.click();
  }
  async function resume(room) {
    await page.reload();
    await page.locator("#btn-continue").click();
    if (room) await ready(page, room);
  }
  await hit(page, "machine");
  return { context, page, hit, errors, resume };
}

async function branch(browser, destination, mobile) {
  const { context, page, hit, errors, resume } = await atMaster(browser, { destination, mobile });
  try {
    await page.getByRole("button", { name: "PLAY: remember it" }).click();
    await page.locator("#ending").waitFor({ state: "hidden" });
    const shot = async (tab, name) => {
      const panel = tab.locator(".popup-overlay:not(.closing) .popup-panel").last();
      if (await panel.count()) {
        const box = await panel.boundingBox();
        assert.ok(box && box.x >= -1 && box.x + box.width <= tab.viewportSize().width + 1);
      }
      await tab.screenshot({ path: `${output}/${destination}-${name}.png` });
    };
    await secondDelivery(page, hit, shot, destination);
    assert.equal(await page.evaluate(() => ReturnDelivery.progress()), 3);
    assert.equal(await page.evaluate(() => State.get().ending), null);
    await resume("porch");
    await hit(page, "mat");
    const name = destination === "register" ? "File the public receipt" : "Return the sealed sleeve";
    await page.getByRole("button", { name, exact: true }).click();
    const ending = page.locator("#ending");
    await ending.waitFor();
    assert.equal(await ending.getAttribute("data-ending"), "remember");
    assert.match(await ending.innerText(), /Closing checks filed · 3 of 3/);
    assert.match(await ending.locator("p.body").first().innerText(), destination === "register"
      ? /brass 17 is cold/ : /close the evidence sleeve on the original impression/);
    assert.match(await ending.innerText(), /office keeps a copy of the street return/);
    const receipt = await ending.locator("[data-return-receipt]").innerText();
    assert.match(receipt, destination === "register" ? /signature is legible/ : /custody note reached the window archive/);
    const plate = ending.locator('[data-street-frame] [id$="-v_numplate"] text');
    assert.equal(await plate.textContent(), destination === "register" ? "17" : "—");
    assert.ok(await page.evaluate(() => State.get().chapterMs["The Second Delivery"]) > 1000);
    await resume();
    assert.equal(await plate.textContent(), destination === "register" ? "17" : "—");
    assert.deepEqual(errors, []);
    console.log(`PASS: ${destination} correction and proof, Continue at the porch and at the ending, ${mobile ? "390 × 844 touch" : "1280 × 800 desktop"}`);
  } finally {
    await context.close();
  }
}

async function previousEnding(browser, destination, erase = false) {
  const { context, page, errors } = await atMaster(browser, { destination });
  try {
    await page.getByRole("button", { name: erase ? "ERASE the evening" : "PLAY: remember it" }).click();
    assert.equal(await page.locator("#ending").getAttribute("data-ending"), erase ? "erase" : "remember");
    assert.equal(await page.locator("[data-return-receipt]").count(), 0);
    assert.equal(await page.evaluate(() => ReturnDelivery.active()), false);
    assert.deepEqual(errors, []);
    console.log(erase ? "PASS: ERASE leaves the second delivery unopened" : "PASS: existing Full Survey save without a dispatch goes to REMEMBER");
  } finally {
    await context.close();
  }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await branch(browser, "register", false);
    await branch(browser, "sleeve", true);
    await previousEnding(browser);
    await previousEnding(browser, "register", true);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
