"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");
const { officeReport } = require("../walk/routes");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/office-report";
const editions = [
  { code: "3123", across: 3, down: -2, reel: "B", beats: "1,3,1,3" },
  { code: "3124", across: -2, down: 2, reel: "C", beats: "3,1,1,3", mobile: true, savedLetter: true },
  { code: "3125", across: 1, down: 3, reel: "A", beats: "1,1,3,1" },
];

async function fixture(browser, { code, mobile = false, savedLetter = false, legacy = false }) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 };
  const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
  await context.addInitScript(() => { window.__QA__ = true; });
  const page = await context.newPage();
  page.setDefaultTimeout(9500);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url);
  await page.locator("#btn-full-survey").click();
  await page.evaluate(({ code, savedLetter, legacy }) => {
    Settings.set("reducedMotion", true);
    Settings.set("quality", "low");
    Settings.set("fog", false);
    for (const flag of ["entered", "act2", "visitedUp", "visitedKitchen", "studyUnlocked", "childRestored",
      "basementPower", "basementUnlocked", "keypadSolved", "annexProof", "signalRunComplete", "signalReturnComplete", "operator-order"]) {
      State.setFlag(flag);
    }
    for (let i = 0; i < 3; i++) State.setFlag("survey-case-cut-" + i);
    if (savedLetter) State.setFlag("tookLetter");
    State.get().counts.code = code;
    State.get().investigation.encounter = "restored";
    if (legacy) delete State.get().flags.officeReportRequired;
    State.setRoom("basement");
    Rooms.render();
    Game.refreshHUD();
  }, { code, savedLetter, legacy });
  const hit = async (tab, id) => {
    const arrow = tab.locator(`.nav-arrow[data-hs="${id}"]:not([hidden])`);
    const hotspot = await arrow.count() ? arrow : tab.locator(`.hotspot[data-hs="${id}"]`);
    if (mobile) await hotspot.tap();
    else await hotspot.click();
  };
  const ready = expected => page.waitForFunction(room =>
    document.getElementById("stage").dataset.room === room && !document.querySelector("#fader.on"), expected);
  const resume = async expected => {
    await page.reload();
    await page.locator("#btn-continue").click();
    await ready(expected);
  };
  return { context, page, hit, ready, resume, errors };
}

async function testEdition(browser, { code, mobile, savedLetter, ...expected }, index) {
  const { context, page, hit, ready, resume, errors } = await fixture(browser, { code, mobile, savedLetter });
  try {
    await hit(page, "mdoor");
    assert.match(await page.locator('[data-survey-file="cut"]').innerText(), /Reconstruct Mara’s unsent report/);
    await page.locator(".popup-close").click();
    const shot = async (tab, name) => {
      const panel = await tab.locator(".popup-overlay:not(.closing) .popup-panel").last().boundingBox();
      const viewport = tab.viewportSize();
      assert.ok(panel && panel.x >= -1 && panel.x + panel.width <= viewport.width + 1);
      assert.ok(panel.y >= -1 && panel.y + panel.height <= viewport.height + 1);
      if (index < 2) await tab.screenshot({ path: `${output}/${index}-${name}.png` });
    };
    const outcome = await officeReport(page, hit, shot, async expectedRoom => {
      await resume(expectedRoom);
      assert.equal(await page.evaluate(() => OfficeReport.checks()), 2);
      await page.getByRole("button", { name: "Mission notes" }).click();
      assert.match(await page.locator(".mission-book").innerText(), /2 of 5 checks filed/);
      await page.locator(".popup-close").click();
    });
    assert.deepEqual(outcome, expected);
    await resume("basement");
    assert.equal(await page.evaluate(() => OfficeReport.checks()), 5);
    assert.ok(await page.evaluate(() => State.get().chapterMs["The Unsent Report"] > 0));
    await hit(page, "office-line");
    assert.match(await page.locator(".popup-body").innerText(), /File relay carried that proof/);
    await page.locator(".popup-close").click();
    await hit(page, "mdoor");
    for (const beat of ["short", "short", "long"]) await page.locator(`.knock-btn[data-t="${beat}"]`).click();
    await ready("memory");
    assert.deepEqual(errors, []);
    console.log(`PASS: report edition ${index + 1}, unique carbon alignment and reel, proof failures, saved report and sealed door (${mobile ? "touch" : "desktop"})`);
  } finally {
    await context.close();
  }
}

async function transport(browser) {
  const { context, page, hit, errors } = await fixture(browser, { code: "3123" });
  try {
    await page.evaluate(() => {
      for (const flag of ["report-letter", "report-impression", "report-carbon"]) State.setFlag(flag);
      window.reportPulses = [];
      const original = AudioM.reportPulse;
      AudioM.reportPulse = units => { window.reportPulses.push(units); original(units); };
    });
    await hit(page, "office-line");
    await page.locator("[data-report-play]").click();
    await page.waitForFunction(() => window.reportPulses.length > 0);
    await page.locator('[data-report-reel="B"]').click();
    assert.equal(await page.locator("[data-line-beats]").getAttribute("data-line-beats"), "");
    assert.equal(await page.evaluate(() => State.flag("report-read-A")), undefined);
    await page.locator("[data-report-play]").click();
    await page.getByRole("button", { name: "Play line", exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => window.reportPulses.slice(-4)), [1, 3, 1, 3]);
    assert.equal(await page.locator("[data-line-beats]").getAttribute("data-line-beats"), "1,3,1,3");
    assert.equal(await page.evaluate(() => State.flag("report-read-A")), undefined);
    assert.deepEqual(errors, []);
    console.log("PASS: changing reels cancels the interrupted playback and the visual strip matches the sound");
  } finally {
    await context.close();
  }
}

async function legacy(browser) {
  const { context, page, hit, resume, errors } = await fixture(browser, { code: "3123", legacy: true });
  try {
    await resume("basement");
    assert.equal(await page.evaluate(() => OfficeReport.checks()), 0);
    await hit(page, "mdoor");
    await page.locator(".knock-btn").first().waitFor();
    assert.deepEqual(errors, []);
    console.log("PASS: an earlier Full Survey save can still open the sealed door");
  } finally {
    await context.close();
  }
}

async function lateEntryRewrite(browser) {
  const { context, page, hit, resume, errors } = await fixture(browser, { code: "3123" });
  try {
    await page.evaluate(() => {
      for (const flag of ["report-letter", "pageEaten", "hasBag"]) State.setFlag(flag);
      State.addItem("pen");
      State.setRoom("childroom");
      Rooms.render();
      Game.refreshHUD();
    });
    await hit(page, "cdrawings");
    await page.getByRole("heading", { name: "THE WITNESS IMPRESSION" }).waitFor();
    assert.equal(await page.evaluate(() => State.hasItem("paper") && State.flag("report-impression")), true);
    await page.keyboard.press("Escape");
    await resume("childroom");
    assert.equal(await page.evaluate(() => OfficeReport.checks()), 2);
    await page.getByRole("button", { name: "Inventory", exact: true }).click();
    await page.getByRole("button", { name: /rewrite the page from memory/i }).click();
    await page.getByRole("heading", { name: "THE PAGE, REWRITTEN" }).waitFor();
    assert.equal(await page.evaluate(() => State.hasItem("page17")), true);
    assert.deepEqual(errors, []);
    console.log("PASS: restored drawings give the witness impression and Entry 17 paper in one visit, and the rewrite works after Continue");
  } finally {
    await context.close();
  }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    for (const [index, edition] of editions.entries()) await testEdition(browser, edition, index);
    await transport(browser);
    await legacy(browser);
    await lateEntryRewrite(browser);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
