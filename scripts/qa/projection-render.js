"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");

const base = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/projection-render";

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(() => { window.__QA__ = true; });
    await page.goto(base);
    await page.locator("#btn-full-survey").click();
    await page.evaluate(() => {
      Settings.set("fog", false);
      Settings.set("reducedMotion", true);
      State.setRoom("projection");
      State.setFlag("basementPower");
      Rooms.render();
      const route = PROJECTION_PLANS.signal;
      route.start = { x: route.exit.x - .72, y: route.exit.y, angle: 0 };
      route.relays = [];
      route.faults = [];
      ProjectionRun.open();
    });
    await page.locator('.signal-run button[data-control="forward"]').press("Enter");
    await page.locator('.signal-run[data-run-state="complete"]').waitFor();
    assert.ok(await page.evaluate(() => State.flag("signalRunComplete")));
    await page.reload();
    await page.locator("#btn-continue").click();
    assert.ok(await page.evaluate(() => State.flag("signalRunComplete")));
    console.log("PASS the keyboard-activated Forward button completes and saves the Signal Test.");

    await page.evaluate(() => {
      const route = PROJECTION_PLANS.return;
      route.start = { x: 11.5, y: 3.7, angle: -Math.PI / 2 };
      route.initialLamps = [7];
      route.faults = [];
      ProjectionRun.open("return");
      const sample = y => {
        const canvas = document.querySelector(".signal-run canvas");
        const pixels = canvas.getContext("2d").getImageData(126, y, 104, 1).data;
        return Array.from(pixels);
      };
      const run = document.querySelector(".signal-run");
      window.readShutter = () => ({ closedTop: sample(56), gap: sample(160), raised: run.signalSnapshot().shutter });
    });
    const canvas = page.locator(".signal-run canvas");
    await canvas.waitFor();
    await page.waitForFunction(() => window.readShutter().gap.some((value, i) => i % 4 !== 3 && value > 0));
    const closed = await page.evaluate(() => window.readShutter());
    assert.equal(closed.raised, 0);
    await canvas.screenshot({ path: `${output}/shutter-closed.png` });
    await canvas.press("e");
    const opening = await page.waitForFunction(() => {
      const snapshot = window.readShutter();
      return snapshot.raised >= .50 && snapshot.raised <= .59 && snapshot;
    });
    const partial = await opening.jsonValue();
    await page.waitForFunction(() => window.readShutter().raised === 1);
    const open = await page.evaluate(() => window.readShutter());
    await canvas.screenshot({ path: `${output}/shutter-open.png` });
    const difference = (a, b) => a.reduce((sum, channel, i) => sum + Math.abs(channel - b[i]), 0);
    assert.ok(difference(partial.gap, open.gap) < difference(partial.gap, closed.gap) * .4);
    assert.ok(difference(partial.closedTop, closed.closedTop) < difference(partial.closedTop, open.closedTop) * .4);
    assert.deepEqual(errors, []);
    console.log("PASS the raised edge reveals the room below the slats before the upper part clears.");
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
