"use strict";

const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";

async function exercise(browser, touch) {
  const page = await browser.newPage({
    viewport: touch ? { width: 360, height: 800 } : { width: 1280, height: 800 },
    isMobile: touch, hasTouch: touch, reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  const button = target => touch ? target.tap() : target.press("Enter");
  const hintTotal = () => page.evaluate(() => State.get().hintsUsed);
  try {
    await page.goto(url);
    await button(page.locator("#btn-full-survey"));
    await page.evaluate(() => {
      Settings.set("reducedMotion", true);
      Settings.set("quality", "low");
      Settings.set("fog", false);
      for (const flag of ["entered", "act2", "basementUnlocked", "basementPower",
        "annexProof", "signalReturnComplete", "report-letter", "report-impression", "report-carbon", "report-line", "roster-filed", "handoff-filed"]) State.setFlag(flag);
      State.setFlag("office-gallery", { filed:true }); // isolate the desk after upstream evidence
      State.get().investigation.encounter = "restored";
      State.setRoom("basement");
      State.setCheckpoint("The recorder case carries a crescent scratch.");
      Rooms.render();
      Game.refreshHUD();
    });
    await button(page.locator(".hotspot[data-hs=office-line]"));
    const desk = page.getByRole("dialog", { name: "THE WITNESS DESK" });
    const clues = desk.getByRole("button", { name: "Clues & hints" });
    const carbon = desk.locator('[data-witness-row="register-original"]');
    await button(carbon);
    assert.equal(await carbon.getAttribute("aria-pressed"), "true");
    const workArea = desk.locator(".popup-body");
    const scrollBefore = await workArea.evaluate(el => {
      el.scrollTop = 100;
      return el.scrollTop;
    });
    await button(clues);
    const notebook = page.getByRole("dialog", { name: "MISSION NOTES" });
    const checkpoints = notebook.getByRole("button", { name: "Checkpoints", exact: true });
    const hints = notebook.getByRole("button", { name: "Hints", exact: true });
    const reveal = notebook.locator("[data-next-hint]");
    const visible = notebook.locator(".hint-tier:not([hidden])");
    if (!touch) assert.equal(await notebook.getByRole("button", { name: "Notes", exact: true }).evaluate(el => el === document.activeElement), true);
    assert.equal(await notebook.getByText("The recorder case carries a crescent scratch.").count(), 0);
    await button(checkpoints);
    const archive = notebook.getByRole("region", { name: "Checkpoint archive" });
    assert.match(await archive.getByRole("listitem").first().innerText(), /crescent scratch/);
    await button(hints);
    assert.equal(await visible.count(), 0);
    await button(reveal);
    assert.equal(await visible.count(), 1);
    const first = await visible.first().innerText();
    assert.equal(await hintTotal(), 1);
    const back = notebook.getByRole("button", { name: "Back to puzzle" });
    assert.equal(await back.isVisible(), true);
    await button(back);
    await notebook.waitFor({ state: "hidden" });
    assert.equal(await workArea.evaluate(el => el.scrollTop), scrollBefore);
    assert.equal(await carbon.getAttribute("aria-pressed"), "true");
    if (!touch) {
      assert.equal(await clues.evaluate(el => el === document.activeElement), true);
      await carbon.focus();
      await page.keyboard.press("h");
    } else {
      await button(clues);
      await button(hints);
    }
    assert.equal(await visible.count(), 1);
    assert.equal(await visible.first().innerText(), first);
    assert.equal(await hintTotal(), 1);
    assert.match(await reveal.innerText(), /Reveal hint 2 of 3/);
    await button(reveal);
    assert.equal(await visible.count(), 2);
    assert.equal(await hintTotal(), 2);
    await page.keyboard.press("Escape");
    await notebook.waitFor({ state: "hidden" });
    if (!touch) assert.equal(await carbon.evaluate(el => el === document.activeElement), true);
    assert.equal(await carbon.getAttribute("aria-pressed"), "true");
    await page.keyboard.press("Escape");
    await desk.waitFor({ state: "hidden" });

    // A different workbench instance must not inherit stale hint reveals.
    await button(page.locator(".hotspot[data-hs=office-line]"));
    await button(clues);
    await button(hints);
    assert.equal(await visible.count(), 0);
    assert.equal(await hintTotal(), 2);
    await page.keyboard.press("Escape");
    await notebook.waitFor({ state: "hidden" });
    await page.keyboard.press("Escape");
    await desk.waitFor({ state: "hidden" });
    await button(page.getByRole("button", { name: "Hints", exact: true }));
    await notebook.waitFor();
    assert.equal(await back.count(), 0);
    assert.equal(await visible.count(), 0);
    assert.equal(await hintTotal(), 2);
    assert.deepEqual(errors, []);
    console.log(`PASS: ${touch ? "360px touch" : "keyboard + H shortcut"} preserves revealed workbench hints, puzzle focus, and the true hint count`);
  } finally { await page.close(); }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await exercise(browser, false);
    await exercise(browser, true);
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
