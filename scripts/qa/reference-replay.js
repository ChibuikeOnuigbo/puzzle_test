"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");
const { referenceReplay } = require("../walk/routes");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = process.env.HOUSE17_REFERENCE_OUT || "artifacts/reference-replay";
const cases = [
  { code: "3123", preOptional: true, corrected: [["hallway", 12], ["kitchen", 15], ["study", 18]] },
  { code: "3124", corrected: [["kitchen", 14], ["study", 17], ["hallway", 20]], mobile: true },
  { code: "3125", corrected: [["study", 16], ["hallway", 19], ["kitchen", 22]] },
];

async function fixture(browser, { code, mobile = false, legacy = false, preOptional = false }) {
  const view = mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 };
  const context = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
  await context.addInitScript(() => { window.__QA__ = true; });
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url);
  await page.locator("#btn-full-survey").click();
  await page.evaluate(({ code, legacy, preOptional }) => {
    Settings.set("reducedMotion", true);
    Settings.set("quality", "low");
    Settings.set("fog", false);
    for (const flag of ["entered", "act2", "studyUnlocked", "basementUnlocked", "basementPower", "portraitSorted", "vacancyRegister", "visitedKitchen", "visitedUp", "service-wing-filed", "cage-filed", "gate-negative-filed", "sluice-escaped"]) State.setFlag(flag);
    for (const file of ["reference", "west"]) {
      for (let i = 0; i < 3; i++) State.setFlag("survey-case-" + file + "-" + i);
    }
    State.setFlag("hanging-docket", {filed:true}); // The earlier physical receiver gate is already complete.
    State.get().counts.code = code;
    State.get().investigation.cases = { hallway: "confirmed", kitchen: "confirmed", study: "confirmed" };
    if (legacy) delete State.get().flags.demonstrationRequired;
    else State.setFlag("demo-filed");
    delete State.get().flags.counterfoilRequired;
    if (legacy) delete State.get().flags.referenceReplayRequired;
    if (legacy || preOptional) delete State.get().flags.referenceFileOptional;
    State.setRoom("childroom");
    Rooms.render();
    Game.refreshHUD();
  }, { code, legacy, preOptional });
  const hit = async (tab, id) => {
    const arrow = tab.locator(`.nav-arrow[data-hs="${id}"]:not([hidden])`);
    const hotspot = await arrow.count() ? arrow : tab.locator(`.hotspot[data-hs="${id}"]`);
    if (mobile) await hotspot.tap();
    else await hotspot.click();
  };
  const ready = expected => page.waitForFunction(room => document.getElementById("stage").dataset.room === room &&
    !document.querySelector("#fader.on"), expected);
  const travel = async (id, destination) => { await hit(page, id); await ready(destination); };
  const resume = async expected => {
    await page.reload();
    await page.locator("#btn-continue").click();
    await ready(expected);
  };
  return { context, page, hit, travel, resume, errors };
}

async function testCassette(browser, test, i) {
  const { context, page, hit, travel, resume, errors } = await fixture(browser, test);
  try {
    await hit(page, "cdrawings");
    const doorway = page.getByRole("button", { name: "Look at the doorway" });
    if (test.preOptional) {
      assert.match(await page.locator("[data-survey-file=reference]").innerText(), /Second-pass cassette/);
      assert.ok(await doorway.isHidden());
    } else {
      await doorway.waitFor();
      assert.equal(await page.locator("[data-survey-file=reference]").count(),0);
    }
    await page.locator(".popup-close").click();
    await travel("cback", "landing");
    await travel("godown", "hallway");
    await travel("udoor", "basement");
    const saveScenes = i < 2;
    const shot = async (tab, name) => {
      const panel = await tab.locator(".popup-overlay:not(.closing) .popup-panel").last().boundingBox();
      const device = tab.viewportSize();
      assert.ok(panel && panel.x >= -1 && panel.x + panel.width <= device.width + 1);
      assert.ok(panel.y >= -1 && panel.y + panel.height <= device.height + 1);
      if (saveScenes) await tab.screenshot({ path: `${output}/${i}-${name}.png` });
    };
    const corrected = await referenceReplay(page, hit, shot, async room => {
      await resume(room);
      assert.equal(await page.evaluate(() => ReferenceReplay.checks()), 1);
      await page.getByRole("button", { name: "Mission notes" }).click();
      const notes = page.locator(".mission-book");
      assert.match(await notes.innerText(), /CAM 03 · Hallway.*5 seconds fast/);
      await page.keyboard.press("Escape");
    });
    assert.deepEqual(corrected, test.corrected);
    await resume("basement");
    assert.equal(await page.evaluate(() => ReferenceReplay.checks()), 4);
    await travel("goup", "hallway");
    await travel("goup", "landing");
    await travel("gochild", "childroom");
    await hit(page, "cdrawings");
    await page.getByRole("button", { name: "Look at the doorway" }).waitFor();
    assert.deepEqual(errors, []);
    console.log(`PASS: cassette ${i + 1}, unique frame changes, corrected order ${corrected.map(([room]) => room).join(" → ")}, save and gate ${test.mobile ? "(touch)" : "(desktop)"}`);
  } finally {
    await context.close();
  }
}

async function testLegacy(browser) {
  const { context, page, hit, resume, errors } = await fixture(browser, { code: "3123", legacy: true });
  try {
    await resume("childroom");
    await hit(page, "cdrawings");
    await page.getByRole("button", { name: "Look at the doorway" }).waitFor();
    assert.deepEqual(errors, []);
    console.log("PASS: existing Full Survey save reaches the bedroom without a new requirement");
  } finally {
    await context.close();
  }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    for (const [i, test] of cases.entries()) await testCassette(browser, test, i);
    await testLegacy(browser);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
