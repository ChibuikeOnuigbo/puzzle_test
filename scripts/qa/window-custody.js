"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/window-custody";

async function visit(browser, code, viewport, touch) {
  const page = await browser.newPage({ viewport, hasTouch: touch, isMobile: touch, reducedMotion: "reduce" });
  const portrait = viewport.width < viewport.height;
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  try {
    const press = async (id, keyboard = false) => {
      const arrow = page.locator(`.nav-arrow[data-hs="${id}"]:not([hidden])`);
      const spot = await arrow.count() ? arrow : page.locator(`.hotspot[data-hs="${id}"]`);
      if (touch) await spot.tap();
      else if (keyboard) await spot.press("Enter");
      else await spot.click();
    };
    const waitRoom = name => page.waitForFunction(room => document.getElementById("stage").dataset.room === room
      && !document.querySelector("#fader.on"), name);
    const reload = async name => {
      await page.reload();
      await page.locator("#btn-continue").click();
      await waitRoom(name);
    };
    const modal = page.locator(".popup-overlay:not(.closing)").last();

    await page.goto(url);
    await page.locator("#btn-full-survey").click();
    await page.evaluate(code => {
      Settings.set("fog", false);
      Settings.set("reducedMotion", true);
      Settings.set("quality", "low");
      Settings.set("textSize", 1.4);
      State.addItem("torch");
      State.get().counts.code = code;
      for (const flag of ["entered", "act2", "visitedUp", "visitedKitchen", "finalOpen", "returnDelivery", "returnFrameFiled",
        "returnDocketFiled", "returnGate16", "returnGate18"]) State.setFlag(flag);
      State.setFlag("dispatchDestination", "sleeve");
      State.setFlag("returnDeliveryProof", "sleeve");
      for (const id of Object.keys(SECRETS)) State.foundSecret(id);
      Rooms.render();
      Game.refreshHUD();
      Dialogue.clear();
    }, String(code));

    await press("mat");
    const width = Number(await modal.locator("[data-custody-width]").getAttribute("data-custody-width"));
    const original = await modal.locator("[data-custody-pins]").getAttribute("data-custody-pins");
    const expected = original.split(",").map(pin => width - Number(pin)).reverse().join(",");
    await modal.getByRole("button", { name: "Take the sealed sleeve" }).click();
    await reload("porch");
    assert.equal(await page.evaluate(() => WindowCustody.carried()), true);
    for (const [id, room] of [["door", "hallway"], ["gokitchen", "kitchen"], ["godining", "diningroom"]]) {
      await press(id);
      await waitRoom(room);
    }
    assert.equal(await page.evaluate(() => ReturnDelivery.progress()), 3);
    if (portrait) await page.getByRole("button", { name: "Zoom room" }).tap();
    await press("custody-test", true);
    assert.equal(await page.evaluate(() => WindowCustody.seated()), false);
    await press("custody-index", true);
    const candidates = await modal.locator("[data-custody-option]").evaluateAll(rows => rows.map(row => ({
      name: row.dataset.custodyOption,
      pins: row.dataset.custodyPins,
    })));
    const solution = candidates.filter(candidate => candidate.pins === expected);
    assert.equal(solution.length, 1);
    const wrongRail = candidates.find(candidate => candidate.pins === original).name;
    await modal.getByRole("button", { name: "Close", exact: true }).click();
    const drawer = page.locator("#v_custody-drawer");
    const pick = async name => {
      for (let i = 0; i < candidates.length && await drawer.getAttribute("data-custody-rail") !== name; i++) {
        await press("custody-rail", true);
      }
      assert.equal(await drawer.getAttribute("data-custody-rail"), name);
    };
    await press("custody-turn", true);
    assert.equal(await drawer.getAttribute("data-custody-facing"), "window");
    await pick(wrongRail);
    await press("custody-test", true);
    assert.equal(await drawer.getAttribute("data-custody-phase"), "open");
    if (!portrait) {
      assert.equal(await page.locator('.hotspot[data-hs="custody-rail"]').evaluate(key => {
        const { x, y, width, height } = key.getBoundingClientRect();
        return document.elementFromPoint(x + width / 2, y + height / 2) === key;
      }), true, "Narration at enlarged text leaves the drawer controls clickable with equipment carried");
    }
    await press("custody-close", true);
    assert.equal(await page.evaluate(() => State.get().ending), null);
    await pick(solution[0].name);
    await press("custody-test", true);
    assert.equal(await drawer.getAttribute("data-custody-phase"), "seated");
    assert.equal(await page.evaluate(() => ReturnDelivery.progress()), 4);
    await page.screenshot({ path: `${output}/seated-${code}.png` });
    await reload("diningroom");
    assert.equal(await drawer.getAttribute("data-custody-phase"), "seated");
    if (portrait) await page.getByRole("button", { name: "Zoom room" }).tap();
    await press("custody-close", true);
    const ending = page.locator('#ending[data-ending="remember"]');
    await ending.waitFor();
    assert.equal(await page.evaluate(() => ReturnDelivery.progress()), 5);
    assert.equal(await ending.locator('[data-street-frame] [id$="-v_numplate"] text').textContent(), "—");
    assert.deepEqual(errors, []);
    console.log(`PASS ${viewport.width} × ${viewport.height}, code ${code}: reflected rail, wrong fit, saved custody and masked report`);
  } finally {
    await page.close();
  }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await visit(browser, 3123, { width: 1280, height: 800 }, false);
    await visit(browser, 3124, { width: 390, height: 844 }, true);
    await visit(browser, 3125, { width: 320, height: 568 }, true);
    await visit(browser, 3123, { width: 844, height: 390 }, true);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
