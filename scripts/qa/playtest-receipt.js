"use strict";

const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { chromium } = require("playwright-core");

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(() => {
      let time = 1500000000000;
      Date.now = () => time;
      window.addTestingTime = ms => { time += ms; };
      window.setTestingVisibility = hidden => {
        Object.defineProperty(document, "hidden", { value: hidden, configurable: true });
        document.dispatchEvent(new Event("visibilitychange"));
      };
    });
    const addTime = ms => page.evaluate(ms => window.addTestingTime(ms), ms);
    const visible = value => page.evaluate(value => window.setTestingVisibility(!value), value);
    const elapsed = () => page.evaluate(() => {
      State.logTime();
      return State.get().playMs;
    });
    const hit = id => page.locator(`.hotspot[data-hs="${id}"]`).click();
    const room = id => page.waitForFunction(id => document.getElementById("stage").dataset.room === id &&
      !document.querySelector("#fader.on"), id);

    await page.goto(process.env.HOUSE17_QA_URL || "http://localhost:3000");
    await page.locator("#btn-new").click();
    await addTime(1250);
    await visible(false);
    assert.equal(await elapsed(), 1250);
    await addTime(5100);
    await visible(true);
    assert.equal(await elapsed(), 1250);

    await addTime(750);
    await page.locator("#btn-menu").click();
    await addTime(4000);
    assert.equal(await elapsed(), 2000);
    await page.getByRole("button", { name: "Resume", exact: true }).click();
    await hit("pot2");
    await hit("door");
    await room("hallway");
    await hit("gokitchen");
    await room("kitchen");
    await addTime(1375);
    await page.reload();
    await page.locator("#btn-continue").click();
    await room("kitchen");
    assert.equal(await elapsed(), 3375);

    await addTime(625);
    await page.evaluate(() => Game.ending("erase"));
    await addTime(6000);
    assert.equal(await elapsed(), 4000);
    await page.reload();
    await page.locator("#btn-continue").click();
    await page.locator(".ending-timing summary").click();
    const downloadEvent = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download timing receipt" }).click();
    const receipt = await downloadEvent;
    assert.equal(receipt.suggestedFilename(), "house-17-playtest.json");
    const data = JSON.parse(await readFile(await receipt.path(), "utf8"));
    assert.deepEqual(data, {
      format: 1,
      mode: "standard-visit",
      ending: "erase",
      destination: null,
      foregroundMilliseconds: 4000,
      chapterMilliseconds: { "The Delivery": 2000, "Four in the Frame": 2000 },
      hintsUsed: 0,
      discoveries: 0,
      checksFiled: { survey: 0, demonstration: 0, referenceReplay: 0, transfers: 0, report: 0, closing: 0 },
    });
    assert.deepEqual(errors, []);
    console.log("PASS: pre-hide time, paused and hidden exclusions, refresh, ending reload, and downloaded timing receipt.");
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
