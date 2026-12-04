"use strict";

const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync, mkdirSync } = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright-core");

const source = readFileSync(path.join(__dirname, "../../js/fx.js"), "utf8");
const baseline = process.env.HOUSE17_BASELINE_FX;
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/ambient-fx";
const positionHash = "c75b604382b9f761042e83eceb57519248b1496f42c7896d1fe673951ab215f8"; // 4f68006 matched baseline: seeded snapshots at 180 frames.

async function runIsolated(page, code) {
  await page.setContent('<main id="fixture" style="width:640px;height:360px"></main>');
  return page.evaluate(code => {
    const host = document.getElementById("fixture");
    const pointerTarget = new EventTarget();
    const queued = new Map();
    let clock = 0, next = 0, moving = true;
    let seed = 1;
    const seeded = Object.create(Math);
    seeded.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const fx = new Function("window", "performance", "requestAnimationFrame", "cancelAnimationFrame", "AnimReg", "State", "Settings", "Math",
      code + "\nreturn FX;")(
      pointerTarget, { now: () => clock }, callback => { const id = next++; queued.set(id, callback); return id; },
      id => queued.delete(id), { on: () => moving }, { flag: () => false }, { get: () => !moving }, seeded,
    );
    fx.trackPointer();
    const observer = new MutationObserver(() => {});
    observer.observe(host, { attributes: true, subtree: true, attributeFilter: ["cx", "cy"] });
    function apply(room) {
      host.innerHTML = '<svg width="640" height="360" viewBox="0 0 1280 720"></svg>';
      fx.apply(host, room);
      observer.takeRecords();
    }
    function tick(dt = 16.6) {
      const callbacks = [...queued.values()];
      queued.clear();
      clock += dt;
      for (const paint of callbacks) paint(clock);
      return callbacks.length;
    }
    const snapshot = () => [...host.querySelectorAll(".fx-fly,.fx-mote")].map(el =>
      [el.getAttribute("class"), el.getAttribute("cx"), el.getAttribute("cy")]);
    const movingTrace = [];
    let writes = 0, scheduled = 0;
    apply("kitchen");
    const kitchen = snapshot();
    // The fly store is seeded. Re-render one existing room and then switch
    // rooms, without replacing the scheduling loop in between.
    for (let frame = 0; frame < 180; frame++) {
      if (frame === 45) apply("kitchen");
      if (frame === 90 || frame === 135) apply("diningroom");
      if (frame % 3 === 0) pointerTarget.dispatchEvent(new PointerEvent("pointermove", {
        clientX: 200 + (frame * 13) % 220, clientY: 110 + (frame * 7) % 95,
      }));
      scheduled += tick(frame % 17 === 0 ? 33.2 : 16.6);
      writes += observer.takeRecords().filter(({ target }) =>
        target.matches(".fx-fly,.fx-mote")).length;
      movingTrace.push(snapshot());
    }
    const dining = snapshot();
    moving = false;
    apply("diningroom");
    const stoppedOnSetting = queued.size;
    let idleTicks = 0;
    for (let i = 0; i < 36; i++) idleTicks += tick();
    moving = true;
    apply("kitchen");
    const resumed = queued.size;
    host.innerHTML = "";
    fx.apply(host, "kitchen");
    const stoppedOnEmpty = queued.size;
    fx.teardown();
    observer.disconnect();
    return { movingTrace, writes, scheduled, idleTicks, stoppedOnSetting, resumed, stoppedOnEmpty,
      kitchen: kitchen.filter(row => row[0] === "fx-fly").length, dining: dining.filter(row => row[0] === "fx-fly").length };
  }, code);
}

async function settingsSmoke(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator("#btn-new").click();
    await page.evaluate(() => {
      Settings.set("fog", false);
      Settings.set("animToggles", {});
      Settings.set("reducedMotion", false);
      // Force this run's first kitchen population to spawn; the real FX
      // formulas still drive later frames after restoring randomness.
      const random = Math.random;
      Math.random = () => .42;
      try { State.setRoom("kitchen"); Rooms.render(); } finally { Math.random = random; }
    });
    const particles = page.locator("#scene-holder .fx-mote,#scene-holder .fx-fly");
    const count = await particles.count();
    assert.ok(count > 20);
    for (const quality of ["high", "medium", "low"]) {
      await page.evaluate(quality => { Settings.set("quality", quality); Rooms.render(); }, quality);
      assert.equal(await particles.count(), count);
      const circle = particles.first();
      const start = await circle.getAttribute("cy");
      await page.waitForFunction(start => document.querySelector("#scene-holder .fx-mote")?.getAttribute("cy") !== start, start);
    }
    await page.screenshot({ path: `${output}/kitchen-particles.png` });
    await page.evaluate(() => { Settings.set("reducedMotion", true); Rooms.render(); });
    assert.equal(await particles.count(), 0);
    await page.evaluate(() => { AnimReg.set("motes", true); Rooms.render(); });
    await page.waitForFunction(() => document.querySelector("#scene-holder .fx-mote"));
    assert.equal(await page.locator("#scene-holder .fx-fly").count(), 0);
    await page.evaluate(() => { State.setRoom("diningroom"); Rooms.render(); });
    assert.ok(await page.locator("#scene-holder .fx-light").count() >= 1);
    await page.screenshot({ path: `${output}/diningroom-reduced.png` });
    assert.deepEqual(errors, []);
    console.log("PASS: actual rooms keep counts and motion on every quality tier; reduced-motion custom dust still works");
  } finally { await page.close(); }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    const page = await browser.newPage();
    const after = await runIsolated(page, source);
    assert.ok(after.kitchen > 0 && after.dining > 0, "Both fixtures need live flies");
    assert.equal(after.scheduled, 180);
    assert.equal(after.idleTicks, 0);
    assert.equal(after.stoppedOnSetting, 0);
    assert.equal(after.stoppedOnEmpty, 0);
    assert.equal(after.resumed, 1);
    const hash = createHash("sha256").update(JSON.stringify(after.movingTrace)).digest("hex");
    if (baseline) {
      const before = await runIsolated(page, readFileSync(baseline, "utf8"));
      assert.deepEqual(after.movingTrace, before.movingTrace);
      assert.equal(before.idleTicks, 36);
      assert.ok(after.writes < before.writes);
      console.log(`Seeded SVG geometry hash: ${hash}; coordinate writes ${before.writes} → ${after.writes} (${((1 - after.writes / before.writes) * 100).toFixed(1)}% fewer); no-particle callbacks ${before.idleTicks} → ${after.idleTicks}.`);
    } else {
      assert.equal(hash, positionHash);
    }
    await page.close();
    await settingsSmoke(browser);
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
