"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const out = process.env.HOUSE17_MIRROR_OUT || "artifacts/mirror-material";

async function main() {
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  try {
    await page.goto(url);
    await page.locator("#btn-new").click();
    const room = name => page.waitForFunction(name =>
      State.get().room === name && !Rooms.transitioning() && !document.querySelector("#fader.on"), name).catch(async error => {
      console.error(await page.evaluate(() => ({room:State.get().room, transition:Rooms.transitioning(), fader:document.getElementById("fader")?.className, entered:State.flag("entered"), hp:State.hasItem("houseKey"), popup:Popups.count()})), errors);
      throw error;
    });
    const hit = async id => {
      const el = page.locator(`.hotspot[data-hs="${id}"]`);
      const point = await el.evaluate(element => {
        const {left, top, width, height} = element.getBoundingClientRect();
        for (const u of [.5, .25, .75, .1, .9]) for (const v of [.5, .25, .75, .1, .9]) {
          const x = left + width*u, y = top + height*v;
          if (document.elementFromPoint(x, y) === element) return [x, y];
        }
        return null;
      });
      assert.ok(point, `Room hotspot not hittable: ${id}`);
      await page.mouse.click(...point);
    };
    await room("porch");
    await hit("pot2");
    assert.equal(await page.evaluate(() => State.hasItem("houseKey")), true);
    await hit("door");
    await room("hallway");
    const mirror = page.locator("#v_mirror");
    const hall = mirror.locator("[data-mirror-optics=hall]");
    const art = (room, layer) => page.locator(`[data-mirror-${layer}="${room}"]`);
    assert.equal(await hall.getAttribute("opacity"), "0.06");
    await hit("hlamp");
    assert.equal(await hall.getAttribute("opacity"), "0.5");
    assert.equal(await hall.evaluate(el => el.parentElement.getAttribute("clip-path")), "url(#mirrorclip)");
    const tiers = async which => {
      for (const quality of ["high", "medium", "low"]) {
        await page.evaluate(quality => { Settings.set("quality", quality); Rooms.render(); }, quality);
        assert.equal(await art(which, "optics").count(), 1);
        assert.equal(await art(which, "wear").count(), quality === "low" ? 0 : 1);
        assert.equal(await art(which, "grain").count(), quality === "high" ? 1 : 0);
      }
      await page.evaluate(() => { Settings.set("quality", "high"); Rooms.render(); });
    };
    await tiers("hall");
    await page.screenshot({ path: `${out}/hall-lit.png` });

    // Enter the existing alternate mirror state; then exercise the real hotspot.
    await page.evaluate(() => { State.setFlag("act2"); Rooms.render(); });
    assert.equal(await mirror.getByText("LOOK AGAIN").count(), 1);
    for (let i = 0; i < 3; i++) await hit("mirror");
    assert.equal(await mirror.getAttribute("data-mirror-state"), "cracked");
    assert.equal(await mirror.getByText("LOOK AGAIN").count(), 0);
    await hit("mirror");
    assert.equal(await mirror.getAttribute("data-mirror-state"), "open");
    assert.equal(await hall.count(), 0);
    await page.screenshot({ path: `${out}/hall-shattered.png` });

    await hit("goup");
    await room("landing");
    await hit("gogallery");
    await room("gallery");
    await hit("gbath");
    await room("bathroom");
    const cabinet = page.locator("#v_bcab");
    const bath = art("bath", "optics");
    assert.equal(await cabinet.getAttribute("data-prop-state"), "open");
    assert.equal(await bath.getAttribute("overflow"), "hidden");
    const ajarOptics = await bath.innerHTML();
    await hit("bcab");
    assert.equal(await cabinet.getAttribute("data-prop-state"), "closed");
    assert.notEqual(await bath.innerHTML(), ajarOptics);
    await tiers("bath");
    await page.screenshot({ path: `${out}/bath-closed.png` });
    await hit("bcab");
    await page.evaluate(() => { Settings.set("reducedMotion", true); Rooms.render(); });
    await hit("bcab");
    assert.equal(await page.evaluate(() => State.flag("bathCabinetCracked")), true);
    assert.equal(await cabinet.locator("[data-door-mounted=crack]").getAttribute("opacity"), "0.83");
    assert.equal(await cabinet.locator("animate").count(), 0);
    await page.reload();
    await page.locator("#btn-continue").click();
    await room("bathroom");
    assert.equal(await cabinet.getAttribute("data-prop-state"), "closed");
    assert.equal(await cabinet.locator("[data-door-mounted=crack]").getAttribute("opacity"), "0.83");
    assert.deepEqual(errors, []);
    console.log("PASS: playable porch-to-mirrors route; clipped optics, quality tiers, original lamp/crack/hollow/cabinet states, reduced motion, and save/reload.");
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
