"use strict";

const assert = require("node:assert/strict");
const { readFileSync, mkdirSync } = require("node:fs");
const { runInNewContext } = require("node:vm");
const { chromium } = require("playwright-core");
const { firstCircuit } = require("../walk/signal");

function verifyPursuit() {
  const source = ["creature-art", "projection-plans", "projection-run"]
    .map(name => readFileSync(`js/${name}.js`, "utf8")).join("\n");
  const engine = runInNewContext(source + "\nProjectionRun");
  const idle = { forward: 0, strafe: 0, turn: 0 };
  function advance(run, frames, input = idle) {
    for (let i = 0; i < frames; i++) engine.step(run, .045, input);
  }

  const bend = engine.create(() => .1);
  bend.player = { x: 2.5, y: 5.5, angle: Math.PI / 2 };
  bend.enemies.length = 1;
  const fault = Object.assign(bend.enemies[0], { x: 2.5, y: 7.5, wait: 0 });
  advance(bend, 10);
  assert.equal(fault.trail, null, "A wall hides a quiet inspector");
  assert.equal(engine.pulse(bend), "pulse");
  assert.equal(fault.integrity, 2, "The pulse still stops at the wall");
  assert.equal(bend.cue.kind, "echo");
  advance(bend, 10, { ...idle, strafe: -1 });
  assert.ok(bend.player.x > 3.45);
  assert.ok(fault.x < 2.15, "The fault takes the corridor around the wall");
  assert.ok(Math.abs(fault.y - 7.5) < .001);
  assert.equal(fault.trail.x, 2.5, "The remembered sound stays fixed during unseen movement");

  const cover = engine.create(() => .1);
  cover.player = { x: 2.25, y: 5.5, angle: Math.PI };
  cover.enemies.length = 1;
  const watcher = Object.assign(cover.enemies[0], { x: 6.4, y: 5.5, wait: 9 });
  advance(cover, 1);
  assert.equal(cover.cue.text, "A fault stirs behind you.");
  advance(cover, 7, { ...idle, forward: 1 });
  advance(cover, 1, { ...idle, forward: 1, look: -Math.PI / 2 });
  advance(cover, 10, { ...idle, forward: 1 });
  const lastSeen = watcher.trail.y;
  advance(cover, 10, { ...idle, forward: 1 });
  assert.ok(cover.player.y > lastSeen + 1);
  assert.equal(watcher.trail.y, lastSeen);
  advance(cover, 70);
  assert.equal(watcher.trail, null, "Cover breaks pursuit after a finite search");
  assert.equal(cover.integrity, 4);

  const gate = engine.create(() => .1, "return");
  gate.player = { x: 11.5, y: 3.5, angle: -Math.PI / 2 };
  gate.enemies.length = 1;
  const listener = Object.assign(gate.enemies[0], { x: 11.5, y: 1.5, wait: 9 });
  engine.pulse(gate);
  advance(gate, 18);
  assert.equal(listener.trail, null, "The closed shutter blocks sight and echoes");
  gate.tuned.fill(true);
  advance(gate, 15);
  assert.equal(gate.shutter, 1);
  assert.equal(listener.trail.y, 3.5, "Opening the shutter restores sight");
  console.log("PASS pulse hearing around a bend, last-known sight, search expiry, and acoustic cover.");
}

async function verifyBrowser(browser) {
  const quality=process.env.HOUSE17_PROJECTION_QUALITY==="high"?"high":"low";
  const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:quality==="low"?"reduce":"no-preference"});
  try {
    await context.addInitScript(() => { window.__QA__ = window.__WALKTHROUGH__ = true; });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(process.env.HOUSE17_QA_URL || "http://localhost:3000");
    await page.locator("#loader").waitFor({ state: "hidden" });
    await page.locator("#btn-full-survey").click();
    await page.evaluate(quality => {
      Settings.set("fog", false);
      Settings.set("quality", quality);
      State.setFlag("basementPower");
      State.setRoom("projection");
      Rooms.render();
    },quality);
    await page.getByRole("button", { name: "Run the Signal Test" }).click();
    await page.evaluate(() => {
      const message = document.querySelector(".signal-message");
      window.encounterCaptions = [];
      new MutationObserver(() => window.encounterCaptions.push(message.textContent))
        .observe(message, { childList: true });
    });
    const output = "artifacts/projection-encounter";
    mkdirSync(output, { recursive: true });
    const shot = async (tab, name) => {
      if (/signal-(dodge|lost|exit)$/.test(name)) await tab.screenshot({ path: `${output}/${name}.png` });
    };
    await firstCircuit(page, shot);
    const captions = await page.evaluate(() => window.encounterCaptions.join("\n"));
    assert.match(captions, /A fault stirs ahead/);
    assert.match(captions, /A fault braces to strike/);
    assert.match(captions, /The fault ended this exposure/);
    await page.reload();
    await page.locator("#btn-continue").click();
    assert.ok(await page.evaluate(() => State.flag("signalRunComplete")));
    assert.deepEqual(errors, []);
    console.log("PASS Signal Test ("+quality+"): captions, dodge, deliberate re-entry, fatal exposure, retry, and saved completion.");
  } finally {
    await context.close();
  }
}

async function main() {
  verifyPursuit();
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try { await verifyBrowser(browser); }
  finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
