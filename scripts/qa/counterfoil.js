"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");
const { proveCounterfoil } = require("../walk/counterfoil");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const out = process.env.HOUSE17_COUNTERFOIL_OUTPUT || "artifacts/counterfoil";
const names = ["Mara’s counterfoil press", "Close"];

async function fixture(browser, code, mobile, mode) {
  const ctx = await browser.newContext({ viewport: { width: mobile ? 360 : 1280, height: mobile ? 800 : 900 }, hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", e => { if (e.type() === "error") errors.push(e.text()); });
  await page.goto(url);
  await page.locator(mode === "standard" ? "#btn-new" : "#btn-full-survey").click();
  await page.evaluate(({ code, mode, mobile }) => {
    Settings.set("reducedMotion", true);
    Settings.set("quality", mobile ? "low" : "high");
    Settings.set("fog", false);
    Settings.set("master", 0);
    State.get().counts.code = code;
    for (const key of ["entered", "studyUnlocked", "referenceReplayComplete"]) State.setFlag(key);
    if (mode !== "ready-later") State.setFlag("demo-filed");
    if (mode === "legacy") delete State.get().flags.counterfoilRequired;
    for (let i = 0; i < 3; i++) State.setFlag("survey-case-reference-" + i);
    State.setRoom("study");
    Rooms.render();
    Game.refreshHUD();
  }, { code, mode, mobile });
  const press = async loc => mobile ? loc.tap() : loc.press("Enter");
  const hit = (page, id) => press(page.locator(`.hotspot[data-hs="${id}"]`));
  const panel = page.getByRole("dialog", { name: names[0] });
  const close = () => press(panel.getByRole("button", { name: names[1], exact: true }));
  const op = name => panel.locator(`[data-cf="${name}"]`);
  const action = name => press(op(name));
  const reading = name => panel.locator(`[data-cf-reading="${name}"]`);
  const count = name => reading(name).locator('i[data-contact="1"]').count();
  const resume = async () => {
    await page.reload();
    await page.locator("#btn-continue").click();
    await page.locator('#stage[data-room="study"]').waitFor();
  };
  return { ctx, page, press, hit, action, op, count, close, resume, panel, errors };
}

async function solve(browser, code, idx) {
  const mobile = !!(idx % 2);
  const { ctx, page, press, hit, action, op, count, close, resume, panel, errors } = await fixture(browser, code, mobile, "fresh");
  const shot = name => idx < 2 && page.screenshot({ path: `${out}/${idx}-${name}.png` });
  try {
    assert.equal(await page.evaluate(() => Survey.guard("reference")), false);
    assert.match(await page.locator('[data-survey-file="reference"]').innerText(), /Mara’s press/);
    await page.keyboard.press("Escape");
    await shot("room");
    await hit(page, "counterfoil");
    await panel.waitFor();
    assert.equal(await panel.locator(".popup-head h2").evaluate(h => getComputedStyle(h).clipPath), "inset(50%)");
    assert.equal(await panel.locator(".counterfoil-reference [data-contact='1']").count(), 5);
    const help = panel.locator("details");
    assert.equal(await help.getAttribute("open"), null);
    await press(help.locator("summary"));
    assert.match(await help.innerText(), /only the middle ridge/);
    await press(help.locator("summary"));
    assert.equal(await help.getAttribute("open"), null);
    assert.ok(await op("join").isDisabled());
    assert.ok(await op("pull").isDisabled());
    await action("shoe");
    assert.ok(await op("join").isDisabled());
    await action("stop");
    await action("join");
    assert.ok(await op("file").isDisabled());
    await action("pull");
    assert.equal(await count("blank"), 2);
    await action("crush");
    await action("pull");
    assert.equal(await count("blank"), 0);
    await action("proof");
    assert.equal(await panel.locator("[data-cf-reading]").count(), 0);
    await action("pull");
    assert.equal(await count("blank"), 1);
    await action("left"); await action("pull");
    assert.ok(await op("file").isDisabled());
    await action("right"); await action("pull");
    assert.deepEqual([await count("left"), await count("right")], code % 2 ? [1, 4] : [4, 1]);
    await shot("compared");
    const rejected = code % 2 ? "left" : "right";
    await action(rejected);
    for (let i = 1; i <= 3; i++) {
      await action("file");
      assert.equal(await panel.locator(".counterfoil-strikes").getAttribute("aria-label"), `Catch: ${i} of 3`);
    }
    assert.equal(await page.locator("#v_counterfoil").getAttribute("data-counterfoil-room"), "latched");
    assert.ok(await op("left").isDisabled());
    await shot("jammed");
    await close();
    await resume();
    await hit(page, "counterfoil");
    await action("lift");
    await action("reset");
    assert.equal(await panel.locator(".counterfoil-strikes").count(), 0);
    assert.equal(await count(rejected), 1, "Physical recovery preserves both measured slips");
    await action(code % 2 ? "right" : "left");
    await action("file");
    await panel.getByText("8:16 · Original counterfoil filed", { exact: true }).waitFor();
    await shot("filed");
    assert.equal(await page.locator("#v_counterfoil").getAttribute("data-counterfoil-room"), "filed");
    assert.equal(await panel.evaluate(el => el.scrollWidth > el.clientWidth + 1), false);
    await close();
    await resume();
    assert.equal(await page.evaluate(() => Counterfoil.filed() && Survey.guard("reference")), true);
    assert.match(await page.evaluate(() => Counterfoil.journal()), /display copied ink, not pressure/);
    assert.deepEqual(errors, []);
    console.log(`PASS press ${code} ${mobile ? "native 360px touch" : "keyboard"}: calibration, both slips, three strikes, recovery and saved proof`);
  } finally { await ctx.close(); }
}

(async () => {
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    for (const [i, code] of [3120, 3121, 3122, 3123, 3124, 3125].entries()) await solve(browser, code, i);
    for (const mode of ["legacy", "standard", "ready-later"]) {
      const { ctx, page, hit, errors } = await fixture(browser, 3126, false, mode);
      try {
        assert.equal(await page.locator('[data-hs="counterfoil"]').count(), 0);
        if (mode === "ready-later") {
          await page.evaluate(() => { State.setFlag("demo-filed"); Rooms.render(); });
          await proveCounterfoil(page, hit, async () => {});
        }
        assert.equal(await page.evaluate(() => Survey.guard("reference")), true);
        assert.deepEqual(errors, []);
      } finally { await ctx.close(); }
    }
    console.log("PASS original Standard/old saves; fresh press appears only after the original tape");
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
