"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");
const { collectDisc, restoreLeader } = require("../walk/demo-records");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/demo-records";
const editions = [
  { code: "3123", rpm: 72, ticks: [2, 4, 6], name: "B", speed: 12 },
  { code: "3124", rpm: 78, ticks: [3, 1, 5], name: "C", speed: 16, mobile: true },
  { code: "3125", rpm: 84, ticks: [4, 2, 3], name: "A", speed: 8 },
];

async function fixture(browser, { code, mobile, legacy = false, standard = false }) {
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    isMobile: !!mobile, hasTouch: !!mobile, reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.setDefaultTimeout(9500);
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url);
  await page.locator(standard ? "#btn-new" : "#btn-full-survey").click();
  await page.evaluate(({ code, legacy, standard }) => {
    Settings.set("reducedMotion", true);
    Settings.set("quality", "low");
    Settings.set("fog", false);
    State.get().counts.code = code;
    for (const flag of ["entered", "visitedUp", "studyUnlocked", "visitedKitchen", "referenceReplayComplete"]) State.setFlag(flag);
    for (const [room, spot] of [["hallway", "photo"], ["kitchen", "kclock"], ["study", "type"]]) {
      State.setFlag("survey-source-" + room + "-" + spot);
    }
    for (let i = 0; i < 3; i++) State.setFlag("survey-case-reference-" + i);
    if (legacy) delete State.get().flags.demonstrationRequired;
    // This fixture checks the tape in isolation from the subsequent press.
    if (!standard) delete State.get().flags.counterfoilRequired;
    State.setRoom("conservatory");
    Rooms.render();
    Game.refreshHUD();
  }, { code, legacy, standard });
  const hit = async (tab, id) => {
    const arrow = tab.locator(`.nav-arrow[data-hs="${id}"]:not([hidden])`);
    const control = await arrow.count() ? arrow : tab.locator(`.hotspot[data-hs="${id}"]`);
    if (mobile) await control.tap();
    else await control.click();
  };
  const ready = room => page.waitForFunction(expected =>
    document.getElementById("stage").dataset.room === expected && !document.querySelector("#fader.on"), room);
  const travel = async (id, room) => { await hit(page, id); await ready(room); };
  const resume = async room => {
    await page.reload();
    await page.locator("#btn-continue").click();
    await ready(room);
  };
  return { context, page, hit, travel, resume, errors };
}

const close = page => page.locator(".popup-overlay:not(.closing) .popup-close").last().click();

async function solveEdition(browser, edition, index) {
  const { context, page, hit, travel, resume, errors } = await fixture(browser, edition);
  try {
    const shot = async (tab, name) => {
      const panel = await tab.locator(".popup-overlay:not(.closing) .popup-panel").last().count();
      if (panel) {
        const bounds = await tab.locator(".popup-overlay:not(.closing) .popup-panel").last().boundingBox();
        const viewport = tab.viewportSize();
        assert.ok(bounds.x >= -1 && bounds.x + bounds.width <= viewport.width + 1);
        assert.ok(bounds.y >= -1 && bounds.y + bounds.height <= viewport.height + 1);
      }
      if (index < 2) await tab.screenshot({ path: `${output}/${index}-${name}.png` });
    };
    assert.equal(await page.evaluate(() => Survey.guard("reference")), false);
    assert.match(await page.locator("[data-survey-file=reference]").innerText(), /demonstration record at the Conservatory/);
    await close(page);
    await hit(page, "demo-sleeve");
    await close(page);
    await hit(page, "demo-stylus");
    assert.equal(await page.evaluate(() => DemoRecords.checks()), 1);
    assert.equal(await page.evaluate(() => State.flag("demo-groove")), undefined);
    assert.deepEqual(await collectDisc(page, hit, shot), { rpm: edition.rpm, ticks: edition.ticks });
    await resume("conservatory");
    assert.equal(await page.evaluate(() => DemoRecords.checks()), 2);
    assert.equal(await page.locator("#v_demo-regulator").getAttribute("data-demo-rpm"), String(edition.rpm));
    await travel("cback", "gallery");
    await travel("gback", "landing");
    await travel("gostudy", "study");
    await hit(page, "tape");
    assert.equal(await page.locator("[data-tape-knocks]").innerText(), "short, short, long");
    await close(page);
    await hit(page, "demo-run");
    assert.equal(await page.evaluate(() => DemoRecords.checks()), 2);
    await hit(page, "demo-card");
    await close(page);
    await hit(page, "demo-leader");
    await hit(page, "demo-run");
    assert.equal(await page.evaluate(() => State.flag("demo-filed")), undefined);
    assert.deepEqual(await restoreLeader(page, hit, shot, edition.ticks), { name: edition.name, speed: edition.speed });
    await resume("study");
    assert.equal(await page.evaluate(() => DemoRecords.checks()), 4);
    assert.equal(await page.evaluate(() => DemoRecords.pending()), false);
    assert.equal(await page.evaluate(() => Survey.guard("reference")), true);
    assert.deepEqual(errors, []);
    console.log(`PASS: demonstration ${edition.code}, unique measured match, wrong settings, saved controls and proof (${edition.mobile ? "touch" : "desktop"})`);
  } finally { await context.close(); }
}

async function proveAccessibility(browser) {
  const { context, page, hit, errors } = await fixture(browser, editions[1]);
  try {
    await page.evaluate(() => {
      window.demoPulseTimes = [];
      const original = AudioM.reportPulse;
      AudioM.reportPulse = units => { window.demoPulseTimes.push(performance.now()); original(units); };
    });
    const result = await collectDisc(page, hit, async () => {});
    const groupTotal = result.ticks.reduce((sum, ticks) => sum + ticks, 0);
    await page.waitForFunction(count => window.demoPulseTimes.length === count, groupTotal);
    const groups = await page.evaluate(() => {
      const times = window.demoPulseTimes;
      const sizes = [1];
      for (let i = 1; i < times.length; i++) {
        if (times[i] - times[i - 1] > 460) sizes.push(1);
        else sizes[sizes.length - 1]++;
      }
      return sizes;
    });
    assert.deepEqual(groups, result.ticks);
    assert.deepEqual(errors, []);
    console.log("PASS: audible contact groups match the readable rubbing");
  } finally { await context.close(); }
}

async function proveCompatibility(browser) {
  const earlier = await fixture(browser, { ...editions[0], legacy: true });
  try {
    assert.equal(await earlier.page.evaluate(() => Survey.guard("reference")), true);
    assert.equal(await earlier.page.locator('[data-hs="demo-sleeve"]').count(), 1);
  } finally { await earlier.context.close(); }
  const standard = await fixture(browser, { ...editions[0], standard: true });
  try {
    assert.equal(await standard.page.locator('[data-hs="demo-sleeve"]').count(), 0);
    await standard.hit(standard.page, "gramophone");
    await standard.page.getByRole("heading", { name: "THE GRAMOPHONE" }).waitFor();
    assert.deepEqual(standard.errors, []);
  } finally { await standard.context.close(); }
  console.log("PASS: earlier Full Survey saves can opt in, and Standard keeps its discovery");
}

(async () => {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    for (const [i, edition] of editions.entries()) await solveEdition(browser, edition, i);
    await proveAccessibility(browser);
    await proveCompatibility(browser);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
