"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { delivery } = require("../walk/routes");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const screenshotDir = process.env.HOUSE17_QA_SCREEN_DIR;

async function run(browser, touch) {
  const page = await browser.newPage({ viewport: touch ? { width: 360, height: 800 } : { width: 1280, height: 800 },
    isMobile: touch, hasTouch: touch, reducedMotion: "reduce" });
  const shot = async () => {};
  const act = button => touch ? button.tap() : button.press("Enter");
  const hit = id => act(page.locator(`[data-hs="${id}"]`));
  const hasKey = () => page.evaluate(() => State.hasItem("houseKey"));
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await page.goto(url);
    await act(page.locator("#btn-full-survey"));
    await page.evaluate(() => State.setFlag("porchRetainerRequired")); // saved older route
    await hit("pot2");
    await page.locator('[data-survey-file="delivery"]').waitFor();
    assert.equal(await hasKey(), false);
    assert.equal(await page.evaluate(() => SurveyDelivery.openRetainer()), false);
    await page.keyboard.press("Escape");
    await hit("door");
    await page.locator('[data-survey-file="delivery"]').waitFor();
    assert.equal(await page.evaluate(() => State.get().room), "porch");
    await page.keyboard.press("Escape");
    await hit("note");
    await page.getByRole("dialog", { name: "PROPERTY OFFICE · FIELD REQUEST" }).waitFor();
    await page.keyboard.press("Escape");
    await hit("plate");
    await hit("mat");
    await delivery(page, shot);
    assert.equal(await hasKey(), false, "filing the route is not the release step");
    await page.reload();
    await act(page.locator("#btn-continue"));
    await hit("pot2");
    const pane = page.locator("[data-porch-retainer]");
    await pane.waitFor();
    assert.equal(await pane.evaluate(el => el.scrollWidth <= el.clientWidth), true);
    const stage = pane.locator("[data-retainer-stage]");
    const pull = side => act(pane.locator(`[data-pull-lever="${side}"]`));
    const fit = mark => act(pane.locator(`[data-fit-leaf="${mark}"]`));
    const snap = async name => {
      if (screenshotDir) await page.screenshot({ path: `${screenshotDir}/${name}-${touch ? "touch" : "desktop"}.png` });
    };
    assert.equal(await stage.locator("svg").count(), 1);
    assert.equal(await stage.locator("image").count(), 0, "art renders with no runtime image paths");
    await snap("ready");
    await pull("right");
    assert.match(await pane.getByRole("status").innerText(), /Fit a leaf/);
    await fit("R");
    assert.equal(await stage.getAttribute("data-leaf"), "R");
    await pull("right");
    assert.match(await pane.getByRole("status").innerText(), /notch misses/);
    assert.equal(await hasKey(), false);
    await fit("M");
    assert.equal(await pane.getByRole("button", { name: "Fit receipt leaf M" }).getAttribute("aria-pressed"), "true");
    await pull("left");
    assert.match(await pane.getByRole("status").innerText(), /clip binds/);
    assert.equal(await hasKey(), false);
    await pull("right");
    assert.match(await pane.getByRole("status").innerText(), /clip opens/);
    assert.equal(await stage.getAttribute("data-released"), "");
    await snap("release");
    assert.equal(await hasKey(), true);
    await act(pane.getByRole("button", { name: "Back to the porch" }));
    await hit("door");
    await page.waitForFunction(() => State.get().room === "hallway");
    assert.equal(await hasKey(), false);
    await page.reload();
    await act(page.locator("#btn-continue"));
    assert.equal(await page.evaluate(() => State.flag("entered")), true);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function unaffected(browser, legacy, hadKey = false) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  try {
    await page.goto(url);
    await page.locator(legacy ? "#btn-full-survey" : "#btn-new").click();
    if (legacy) {
      await page.evaluate(owned => {
        State.setFlag("porchRetainerRequired", false);
        if (owned) State.addItem("houseKey");
      }, hadKey);
      await page.reload();
      await page.locator("#btn-continue").click();
    }
    if (hadKey) {
      await page.locator('[data-hs="door"]').press("Enter");
      await page.waitForFunction(() => State.get().room === "hallway");
      assert.equal(await page.evaluate(() => State.hasItem("houseKey")), false, "a matching key opens the ordinary door on first use");
    } else {
      await page.locator('[data-hs="pot2"]').press("Enter");
      assert.equal(await page.evaluate(() => State.hasItem("houseKey")), true);
    }
    assert.equal(await page.locator("[data-porch-retainer]").count(), 0);
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM,
    args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  try {
    await run(browser, false);
    await run(browser, true);
    await unaffected(browser, false);
    await unaffected(browser, true);
    await unaffected(browser, true, true);
    console.log("Porch retainer: keyboard/touch evidence chain, reload, rejected attempts, hallway, Standard and legacy passed.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
