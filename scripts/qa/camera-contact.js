"use strict";

const assert = require("node:assert/strict");
const { mkdir } = require("node:fs/promises");
const { chromium } = require("playwright-core");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/camera-contact";
const capture = !!process.env.HOUSE17_CAPTURE;

async function run(browser, variant, mobile) {
  const viewport = mobile ? { width: 360, height: 800 } : { width: 1280, height: 800 };
  const recording = capture && !mobile;
  const context = await browser.newContext({
    viewport, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce",
    ...(recording ? { recordVideo: { dir: output, size: viewport } } : {}),
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  page.on("console", event => { if (event.type() === "error") errors.push(event.text()); });
  const action = locator => mobile ? locator.tap() : locator.click();
  const hold = () => recording ? page.waitForTimeout(1600) : Promise.resolve();
  try {
    await page.goto(url);
    await action(page.locator("#btn-full-survey"));
    await page.evaluate(variant => {
      Settings.set("reducedMotion", true);
      Settings.set("fog", false);
      Settings.set("quality", "low");
      State.get().counts.code = variant;
      for (const flag of ["entered", "act2", "basementUnlocked", "basementPower", "demo-filed"]) State.setFlag(flag);
      // This is a fixture for the appendix, not a replay of the earlier receiver gates.
      for (const flag of ["service-wing-filed", "cage-filed", "gate-negative-filed", "sluice-escaped"]) State.setFlag(flag);
      State.setFlag("hanging-docket", { filed: true });
      for (let i = 0; i < 3; i++) State.setFlag("survey-case-reference-" + i);
      State.setRoom("basement");
      Rooms.render();
      Game.refreshHUD();
    }, variant);

    const receiver = page.locator(".hotspot[data-hs=receiver]");
    const strip = page.locator('.hotspot[data-hs="cam03-strip"]');
    assert.equal(await strip.count(),0,"not visible before filing");
    await action(receiver);
    await page.keyboard.press("Escape");
    await page.evaluate(() => {State.setFlag("referenceReplayComplete");Rooms.render();});
    assert.equal(await page.locator("[data-cam03-strip]").count(),1);
    await action(receiver);
    assert.equal(await page.locator("[data-open-contact]").count(),0,"no duplicate control in the filed modal");
    await page.keyboard.press("Escape");
    await page.locator(".popup-overlay").last().waitFor({state:"hidden"});
    await action(strip);
    await hold();
    const appendix = page.getByRole("dialog", { name: "CAM 03 · AFTER THE LIGHT RETURNS" });
    const exposures = appendix.locator("[data-contact-frame]");
    const figure = appendix.locator("[data-contact-figure]");
    const lamp = appendix.locator("[id$='-v_stable']");
    const select = appendix.getByRole("combobox", { name: "Location" });
    const submit = appendix.getByRole("button", { name: "File the sighting" });
    const status = appendix.getByRole("status");
    const zone = mobile ? "stairs" : "table";

    assert.equal(await figure.count(), 0);
    assert.equal(await lamp.getAttribute("data-prop-state"), "lit");
    await select.selectOption(zone);
    await action(submit);
    assert.match(await status.innerText(), /Review all four/);
    await action(exposures.nth(1));
    assert.equal(await figure.count(), 0);
    assert.equal(await lamp.getAttribute("data-prop-state"), "dark");
    await hold();
    await action(exposures.nth(2));
    assert.equal(await figure.count(), 1);
    assert.equal(await lamp.getAttribute("data-prop-state"), "lit");
    await hold();
    const placement = await figure.getAttribute("transform");
    await action(exposures.nth(3));
    assert.equal(await figure.getAttribute("transform"), placement);
    assert.equal(await lamp.getAttribute("data-prop-state"), "lit");
    await hold();

    await action(exposures.nth(1));
    await action(submit);
    assert.match(await status.innerText(), /relay fault/);
    await action(exposures.nth(3));
    await select.selectOption("door");
    await action(submit);
    assert.match(await status.innerText(), /Nothing remains at the marked spot/);
    const panel = await appendix.boundingBox();
    assert.ok(panel && panel.x >= 0 && panel.x + panel.width <= viewport.width + 1);
    const region = appendix.locator(`[data-contact-area=${zone}]`);
    if (mobile) await region.tap();
    else {
      await region.focus();
      await page.keyboard.press("Enter");
    }
    assert.equal(await select.inputValue(), zone);
    assert.equal(await region.getAttribute("aria-pressed"), "true");
    await page.screenshot({ path: `${output}/${mobile ? "portrait" : "desktop"}.png` });
    await action(submit);
    assert.match(await status.innerText(), /lamp recovered; the figure remained/);
    await hold();
    await page.reload();
    await action(page.locator("#btn-continue"));
    assert.equal(await page.evaluate(() => State.flag("hallContactFiled")), zone);
    assert.equal(await page.evaluate(() => ReferenceReplay.pending()), false);
    await action(strip);
    assert.match(await status.innerText(), /Filed/);
    assert.equal(await submit.isDisabled(), true);
    assert.deepEqual(errors, []);
    console.log(`PASS: ${mobile ? "touch" : "keyboard"} exact area report, rejects relay and other false positives, preserves receipt on reload`);
  } finally {
    const video = page.video();
    await context.close();
    if (video) await video.saveAs(`${output}/preview.webm`);
  }
}

async function main() {
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await run(browser, 3124, false);
    await run(browser, 3125, true);
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
