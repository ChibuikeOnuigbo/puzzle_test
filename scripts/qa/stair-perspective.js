"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright-core");

async function main() {
  const out = "artifacts/stair-perspective";
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
    const hotspot = id => page.locator(`.hotspot[data-hs="${id}"]`);
    const room = async id => page.waitForFunction(room => State.get().room === room && !Rooms.transitioning() && !document.querySelector("#fader.on"), id);
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(process.env.HOUSE17_QA_URL || "http://localhost:3000");
    await page.locator("#btn-new").click();
    await room("porch");
    await hotspot("pot2").press("Enter");
    await hotspot("door").press("Enter");
    await room("hallway");
    await page.evaluate(() => { Settings.set("reducedMotion",true);Settings.set("fog",false);Rooms.render(); });
    const hall = page.locator("#v_stairs");
    assert.equal(await hall.locator("[data-hall-step]").count(), 12);
    assert.equal(await hall.locator("[data-stair-carriage]").count(), 1);
    assert.equal(await hall.locator("animate,animateTransform").count(), 0);
    assert.equal(await page.locator('.hotspot[data-target="v_stairs"]').count(), 1);
    assert.equal(await hotspot("udoor").count(), 1);
    await page.evaluate(() => { Settings.set("fog", false); Settings.set("quality", "high"); Rooms.render(); });
    await page.waitForTimeout(400);
    await page.locator("#scene-holder svg").first().screenshot({ path: `${out}/hallway-high.png` });
    assert.equal(await hall.locator("[data-stair-grain]").count(), 61);
    await page.evaluate(() => { Settings.set("quality", "medium"); Rooms.render(); });
    assert.equal(await hall.locator("[data-stair-grain]").count(), 24);
    await page.evaluate(() => { Settings.set("quality", "low"); Rooms.render(); });
    assert.equal(await hall.locator("[data-stair-grain]").count(), 0);
    await hotspot("goup").press("Enter");
    await room("landing");
    await hotspot("godown").press("Enter");
    await room("hallway");
    await hotspot("gokitchen").press("Enter");
    await room("kitchen");
    await hotspot("godining").press("Enter");
    await room("diningroom");
    await hotspot("serviceentry").press("Enter");
    await room("servicepassage");
    const service = page.locator("#v_linen");
    const vista=service.locator('[data-doorway-projection="linenroom"]');
    assert.equal(await vista.count(),1);
    assert.equal(await vista.locator("[data-hs]").count(),0);
    assert.equal(await service.locator('[data-stair-sign-mount="fixed-header"]').count(),1);
    assert.equal(await service.locator('[data-stair-surface]').count(),0);
    assert.equal(await service.locator("[data-service-step]").count(), await page.evaluate(() => Annex.serviceSteps));
    assert.equal(await service.locator("[data-stair-grain]").count(), 0);
    await page.evaluate(() => { Settings.set("quality", "high"); Rooms.render(); });
    assert.equal(await service.locator("[data-stair-grain]").count(), 16);
    for(const area of ["tread","riser"])assert.equal(await service.locator(`[data-stair-surface="${area}"][href$="high.webp"]`).count(),8);
    const mounts=await service.locator("[data-stair-surface]").evaluateAll(items=>items.map(el=>{
      const clip=el.getAttribute("clip-path").match(/^url\(#([^)]+)\)$/)?.[1];
      return el.closest("[data-service-step]")?.querySelector(`[id="${clip}"] path`)?.getAttribute("d")||null;
    }));
    assert.equal(new Set(mounts).size,16);
    assert.ok(mounts.every(Boolean));
    await page.waitForTimeout(400);
    await page.locator("#scene-holder svg").first().screenshot({ path: `${out}/service-high.png` });
    await page.evaluate(() => { Settings.set("quality", "medium"); Rooms.render(); });
    assert.equal(await service.locator('[data-stair-surface][href$="medium.webp"]').count(),16);
    await hotspot("linen").press("Enter");
    await room("linenroom");
    await hotspot("service").press("Enter");
    await room("servicepassage");
    assert.deepEqual(errors, []);
    console.log("PASS hallway and service stair quality, real Linen Room vista, 16 clipped surfaces on both texture tiers, fixed label and actual travel");
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
