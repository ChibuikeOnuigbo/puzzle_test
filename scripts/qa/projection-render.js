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
      route.start = { x: 11.5, y: 4.35, angle: -Math.PI / 2 };
      route.initialLamps = [7];
      route.faults = [];
      ProjectionRun.open("return");
      const sample = (y, x = 126, width = 104) => {
        const canvas = document.querySelector(".signal-run canvas");
        const pixels = canvas.getContext("2d").getImageData(x, y, width, 1).data;
        return Array.from(pixels);
      };
      const run = document.querySelector(".signal-run");
      window.readShutter = () => ({
        closedTop: sample(56), gap: sample(182), jamb: sample(83, 100, 1), raised: run.signalSnapshot().shutter,
      });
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
    for (const { jamb: [red, , blue] } of [closed, partial, open]) {
      assert.ok(red - blue > 18, "The copper shutter guide remains in place as the opening rises");
    }
    console.log("PASS the raised edge reveals the passage while its fixed metal guides remain visible.");

    for (const kind of ["crawler", "wraith"]) {
      await page.keyboard.press("Escape");
      await canvas.waitFor({ state: "hidden" });
      await page.evaluate(kind => {
        const route = PROJECTION_PLANS.signal;
        route.start = { x: 3.45, y: 5.49, angle: 0 };
        route.faults = [{ kind, integrity: 2, chance: 1, positions: [[4.14, 5.49]] }];
        ProjectionRun.open();
        window.readThreat = () => {
          const run = document.querySelector(".signal-run");
          const view = run.querySelector("canvas");
          const rgba = view.getContext("2d").getImageData(63, 5, 258, 161).data;
          let warm = 0;
          for (let i = 0; i < rgba.length; i += 4) {
            if (rgba[i] > 136 && rgba[i] - rgba[i + 1] > 34 && rgba[i + 1] - rgba[i + 2] > 14) warm++;
          }
          return { warm, prep: run.signalSnapshot().enemies[0].prep };
        };
      }, kind);
      await canvas.waitFor();
      await canvas.screenshot({ path: `${output}/${kind}-waiting.png` });
      const quiet = await page.evaluate(() => window.readThreat());
      await canvas.press("e");
      const threat = await page.waitForFunction(warm => {
        const snapshot = window.readThreat();
        return snapshot.prep > 0 && snapshot.warm > warm + 100 && snapshot;
      }, quiet.warm);
      assert.ok((await threat.jsonValue()).warm > quiet.warm + 100);
      await canvas.screenshot({ path: `${output}/${kind}-strike.png` });
      console.log(`PASS the ${kind} strike is visible on the creature at its actual attack distance.`);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
