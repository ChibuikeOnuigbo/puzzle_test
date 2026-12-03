"use strict";

const assert = require("node:assert/strict");
const { mkdir } = require("node:fs/promises");
const { chromium } = require("playwright-core");

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference" });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(() => {
      window.__QA__ = true;
      let time = 1500000000000;
      Date.now = () => time;
      window.advanceBatteryTest = ms => { time += ms; };
      window.hideBatteryTest = hidden => {
        Object.defineProperty(document, "hidden", { value: hidden, configurable: true });
        document.dispatchEvent(new Event("visibilitychange"));
      };
    });
    const output = "artifacts/flashlight";
    await mkdir(output, { recursive: true });
    const advance = ms => page.evaluate(ms => window.advanceBatteryTest(ms), ms);
    const reading = () => page.evaluate(() => { State.logTime(); return Flashlight.reading(); });
    const hit = id => page.locator(`.hotspot[data-hs="${id}"]`).click();
    const aim = () => page.locator("#scene-holder #torch-hole");
    const mask = () => page.locator("#scene-holder #layer-front > rect").first();
    const room = id => page.waitForFunction(id => document.getElementById("stage").dataset.room === id &&
      !document.querySelector("#fader.on"), id);
    async function select(id) {
      const slot = page.locator(`[data-quick-item="${id}"]`);
      if (await slot.getAttribute("aria-pressed") !== "true") {
        await page.keyboard.press(await slot.getAttribute("data-quick-slot"));
      }
      assert.equal(await slot.getAttribute("aria-pressed"), "true");
    }

    await page.goto(process.env.HOUSE17_QA_URL || "http://localhost:3000");
    await page.locator("#btn-new").click();
    await page.evaluate(() => {
      Settings.set("reducedMotion", false);
      Settings.set("fog", false);
      Settings.set("tiredness", false);
      State.setRoom("landing");
      Rooms.render();
    });
    await hit("closet");
    await hit("torch");
    await hit("flashlight-battery");
    await select("torch");
    assert.equal((await reading()).status, "off");
    assert.equal(await page.locator('#scene-holder [data-hs="flashlight-battery"]').count(), 0);
    await page.keyboard.press("e");
    assert.equal((await reading()).status, "steady");
    assert.ok(await aim().count());
    await hit("ahatch");
    await room("attic");
    assert.equal(await mask().getAttribute("mask"), "url(#torchmask)");
    await page.screenshot({ path: `${output}/attic-lit.png` });

    const start = (await reading()).remaining;
    await advance(10000);
    assert.equal((await reading()).remaining, start - 10000);
    await page.locator("#btn-menu").click();
    await advance(39000);
    assert.equal((await reading()).remaining, start - 10000);
    await page.getByRole("button", { name: "Resume", exact: true }).click();
    await page.evaluate(() => window.hideBatteryTest(true));
    await advance(37000);
    await page.evaluate(() => window.hideBatteryTest(false));
    assert.equal((await reading()).remaining, start - 10000);

    await advance(start - 10000 - 79000);
    assert.equal((await reading()).status, "low");
    const flicker = await page.evaluate(() => {
      const displayed = [];
      for (let sample = 0; sample < 46; sample++) {
        window.advanceBatteryTest(125);
        State.logTime();
        const info = Flashlight.reading();
        Flashlight.paint(info);
        displayed.push(Number(document.getElementById("torch-hole").getAttribute("opacity")));
      }
      Settings.set("reducedMotion", true);
      const steady = [];
      for (let sample = 0; sample < 46; sample++) {
        window.advanceBatteryTest(125);
        State.logTime();
        Flashlight.paint();
        steady.push(Number(document.getElementById("torch-hole").getAttribute("opacity")));
      }
      return { displayed: Math.max(...displayed) - Math.min(...displayed), steady: Math.max(...steady) - Math.min(...steady) };
    });
    assert.ok(flicker.displayed > .27 && flicker.steady < .04, JSON.stringify(flicker));
    await page.screenshot({ path: `${output}/attic-low.png` });

    const remaining = (await reading()).remaining;
    await page.reload();
    await page.locator("#btn-continue").click();
    await room("attic");
    assert.equal((await reading()).remaining, remaining);
    await advance(remaining + 300);
    await page.waitForFunction(() => Flashlight.reading().status === "empty" && !State.flag("torchOn"));
    assert.equal(await mask().getAttribute("mask"), null);
    await page.screenshot({ path: `${output}/attic-empty.png` });
    await page.keyboard.press("e");
    assert.equal((await reading()).on, false);
    await hit("trunk");
    assert.match(await page.locator(".popup-body").last().innerText(), /by touch and hold it over the hatch/);
    await page.keyboard.press("Escape");
    await page.locator(".popup-overlay").waitFor({ state: "detached" });
    await hit("aback");
    await room("landing");
    await select("battery");
    await page.keyboard.press("e");
    assert.equal(await page.evaluate(() => State.hasItem("battery")), false);
    assert.equal((await reading()).fraction, 1);
    assert.equal((await reading()).status, "off");
    await select("torch");
    await page.keyboard.press("e");
    assert.equal((await reading()).on, true);
    assert.equal(await page.locator('[data-flashlight-reading]').innerText(), "On · 100%");
    assert.deepEqual(errors, []);
    console.log("PASS real closet and attic controls, foreground-only drain, gentle low flicker, steady reduced motion, persisted depletion and battery reload.");
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
