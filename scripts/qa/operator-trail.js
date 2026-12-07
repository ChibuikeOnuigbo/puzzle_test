"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");
const { transferTrail } = require("../walk/routes");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/transfer-trail";
const variants = [
  { code: "3123", middle: ["bathroom", "linenroom", "gallery", "servicepassage"], width: 168, opening: 180, climb: 144, tape: 352 },
  { code: "3124", middle: ["gallery", "bathroom", "servicepassage", "linenroom"], width: 182, opening: 194, climb: 136, tape: 336, mobile: true },
  { code: "3125", middle: ["linenroom", "servicepassage", "bathroom", "gallery"], width: 192, opening: 204, climb: 152, tape: 344 },
];

async function fixture(browser, { code, mobile = false, legacy = false }) {
  const viewport = mobile ? { width: Number(process.env.HOUSE17_CARRIER_PHONE || 390), height: 844 } : { width: 1280, height: 800 };
  const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
  await context.addInitScript(() => { window.__QA__ = true; });
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url);
  await page.locator("#btn-full-survey").click();
  await page.evaluate(({ code, legacy }) => {
    Settings.set("reducedMotion", true);
    Settings.set("quality", "low");
    Settings.set("fog", false);
    for (const flag of ["entered", "act2", "visitedUp", "visitedKitchen", "portraitSorted", "vacancyRegister",
      "basementPower", "basementUnlocked"]) State.setFlag(flag);
    for (let i = 0; i < 3; i++) State.setFlag("survey-case-west-" + i);
    State.get().counts.code = code;
    State.get().investigation.encounter = "restored";
    if (legacy) {
      delete State.get().flags.operatorTrailRequired;
      delete State.get().flags.refugeRequired;
    }
    State.setRoom("basement");
    Rooms.render();
    Game.refreshHUD();
  }, { code, legacy });
  const hit = async (tab, id) => {
    const arrow = tab.locator(`.nav-arrow[data-hs="${id}"]:not([hidden])`);
    const hotspot = await arrow.count() ? arrow : tab.locator(`.hotspot[data-hs="${id}"]`);
    if (mobile) await hotspot.tap();
    else await hotspot.click();
  };
  const ready = expected => page.waitForFunction(room =>
    document.getElementById("stage").dataset.room === room && !document.querySelector("#fader.on"), expected);
  const travel = async (id, destination) => { await hit(page, id); await ready(destination); };
  const resume = async expected => {
    await page.reload();
    await page.locator("#btn-continue").click();
    await ready(expected);
  };
  return { context, page, hit, travel, resume, errors };
}

async function testVariant(browser, { middle, width, opening, climb, tape, ...variant }, index) {
  const { context, page, hit, travel, resume, errors } = await fixture(browser, variant);
  try {
    await hit(page, "projectionentry");
    await page.getByRole("heading", { name: "THE REEL CABINET" }).waitFor();
    assert.match(await page.locator(".popup-body").innerText(), /West Bedroom chest/);
    await page.locator(".popup-close").click();
    await travel("goup", "hallway");
    await travel("goup", "landing");
    const shot = async (tab, name) => {
      const panel = await tab.locator(".popup-overlay:not(.closing) .popup-panel").last().boundingBox();
      const viewport = tab.viewportSize();
      assert.ok(panel && panel.x >= -1 && panel.x + panel.width <= viewport.width + 1);
      assert.ok(panel.y >= -1 && panel.y + panel.height <= viewport.height + 1);
      if(name==="walk-transfer-carrier"){
        const tiles=tab.locator('[data-carrier-opening]');
        assert.equal(await tiles.count(),3);
        assert.equal(await tiles.locator('input:checked').count(),1);
        assert.equal(await tab.locator('[data-carrier-result="seated"]').count(),1);
        assert.equal(await tab.getByRole("button",{name:/Refold the drawing\. Full board/}).getAttribute("aria-expanded"),"true");
        const colors=await tiles.locator("span").evaluateAll(items=>items.map(s=>getComputedStyle(s).color));
        assert.deepEqual(colors,Array(3).fill("rgb(241, 217, 179)"));
        for(const tile of await tiles.all()){
          const box=await tile.boundingBox();
          assert.ok(box.width>=44&&box.height>=44&&box.x>=0&&box.x+box.width<=tab.viewportSize().width);
        }
      }
      if (index < 2) await tab.screenshot({ path: `${output}/${index}-${name}.png` });
    };
    const outcome = await transferTrail(page, hit, shot, async room => {
      await resume(room);
      assert.equal(await page.evaluate(() => OperatorTrail.checks()), 3);
      await page.getByRole("button", { name: "Mission notes" }).click();
      assert.match(await page.locator(".mission-book").innerText(), /3 of 5 checks filed/);
      await page.locator(".popup-close").click();
    });
    assert.deepEqual(outcome, { order: ["westbedroom", ...middle, "diningroom"], width, opening, climb, tape });
    await resume("diningroom");
    assert.equal(await page.evaluate(() => OperatorTrail.checks()), 5);
    assert.ok(await page.evaluate(() => State.get().chapterMs["The Transfer Book"] > 0));
    await hit(page, "transfer-book");
    const heading = page.getByRole("heading", { name: "THE ORIGINAL DISPATCH" });
    await heading.waitFor();
    assert.match(await page.locator(".popup-body").innerText(), /follow|safelight/);
    await page.locator(".popup-close").click();
    await travel("dback", "kitchen");
    await travel("goback", "hallway");
    await travel("udoor", "basement");
    await travel("projectionentry", "projection");
    assert.deepEqual(errors, []);
    console.log(`PASS: transfer variant ${index + 1}, one valid order, physical carrier and stair math, saved dispatch and booth gate (${variant.mobile ? "touch" : "desktop"})`);
  } finally {
    await context.close();
  }
}

async function testLegacy(browser) {
  const { context, page, travel, resume, errors } = await fixture(browser, { code: "3123", legacy: true });
  try {
    await resume("basement");
    assert.equal(await page.evaluate(() => OperatorTrail.checks()), 0);
    await travel("projectionentry", "projection");
    assert.deepEqual(errors, []);
    console.log("PASS: an existing Full Survey save can enter the powered booth");
  } finally {
    await context.close();
  }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    for (const [index, variant] of variants.entries()) await testVariant(browser, variant, index);
    await testLegacy(browser);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
