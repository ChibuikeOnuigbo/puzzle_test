"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/vault-bench";

async function fixture(browser, { mobile = false, oldProof = false } = {}) {
  const context = await browser.newContext({
    viewport: mobile ? { width: 320, height: 568 } : { width: 1280, height: 800 },
    hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url);
  await page.locator("#btn-full-survey").click();
  await page.evaluate(prior => {
    Settings.set("reducedMotion", true);
    Settings.set("fog", false);
    State.setFlag("annexVaultOpen");
    State.setFlag("survey-source-linenroom-cloth");
    if (prior) {
      State.setFlag("annexProof");
      State.setFlag("survey-source-vault-ledger");
    }
    State.addItem("torch");
    State.setRoom("vault");
    Rooms.render();
    Game.refreshHUD();
  }, oldProof);
  const hotspot = id => page.locator(`.hotspot[data-hs="${id}"]`);
  const hit = id => mobile ? hotspot(id).tap() : hotspot(id).click();
  const art = page.locator("#v_loupe");
  const read = () => art.getAttribute("data-reading");
  const stock = () => art.getAttribute("data-negative");
  const offset = () => art.getAttribute("data-offset");
  const line = () => page.locator("#dialogue-text").innerText();
  const filed = () => page.evaluate(() => ({ proof: !!State.flag("annexProof"), checks: Survey.totalFiled() }));
  const close = () => page.locator(".popup-overlay:not(.closing) .popup-close").last().click();
  const zoom = () => page.locator("#btn-room-zoom").click();
  const resume = async () => {
    await page.reload();
    await page.locator("#btn-continue").click();
    await art.waitFor();
  };
  return { context, page, hotspot, hit, art, read, stock, offset, line, filed, close, zoom, resume, errors };
}

async function playScene(browser) {
  const { context, page, hit, hotspot, art, read, stock, offset, line, filed, close, resume, errors } = await fixture(browser);
  try {
    await page.evaluate(() => Dialogue.say("A safelight burns over three strips. The one I need is the only strip they didn't cut."));
    assert.equal(await hotspot("loupe-load").evaluate(key => {
      const { x, y, width, height } = key.getBoundingClientRect();
      return document.elementFromPoint(x + width / 2, y + height / 2) === key;
    }), true, "The entry narration leaves the mount selector clickable with equipment carried");
    assert.equal(await read(), "empty");
    await hit("loupe-read");
    assert.match(await line(), /Lay a strip/);
    await hit("loupe-load");
    assert.equal(await stock(), "family");
    await hit("loupe-read");
    assert.match(await line(), /Switch on the lamp/);
    await hit("loupe-lamp");
    assert.equal(await read(), "clipped");
    await hit("loupe-read");
    assert.match(await line(), /left edge is clipped/);
    await hit("trial");
    assert.equal(await read(), "perforations");
    await hit("loupe-read");
    assert.match(await line(), /three perforations/);
    assert.deepEqual(await filed(), { proof: false, checks: 0 });
    await hit("contact");
    await hotspot("loupe-right").press("Enter");
    assert.equal(await offset(), "-1");
    await resume();
    assert.equal(await read(), "offset");
    assert.equal(await stock(), "contact");
    assert.equal(await offset(), "-1");
    await hit("loupe-right");
    assert.equal(await read(), "ready");
    assert.match(await art.getAttribute("aria-label"), /4 perforations.*Property 17, vacant/);
    await hit("loupe-read");
    assert.match(await line(), /The duplicate log/i);
    assert.deepEqual(await filed(), { proof: false, checks: 0 });
    await hit("ledger");
    await page.getByRole("heading", { name: "THE DUPLICATE LOG" }).waitFor();
    await close();
    await hit("loupe-read");
    assert.match(await line(), /Property 17 · Vacant/);
    assert.equal(await read(), "filed");
    assert.deepEqual(await filed(), { proof: true, checks: 1 });
    await hit("loupe-read");
    assert.deepEqual(await filed(), { proof: true, checks: 1 });
    assert.equal(await page.locator(".popup-overlay:not(.closing)").count(), 0);
    await page.screenshot({ path: `${output}/vault-browser-filed.png` });
    await resume();
    assert.equal(await read(), "filed");
    assert.deepEqual(await filed(), { proof: true, checks: 1 });
    assert.deepEqual(errors, []);
    console.log("PASS: scene controls, cropped and test rejections, missing log, keyboard movement, persisted fixture and single filed case");
  } finally {
    await context.close();
  }
}

async function mobileView(browser) {
  const { context, page, hit, read, stock, offset, filed, close, zoom, errors } = await fixture(browser, { mobile: true, oldProof: true });
  try {
    await zoom();
    await hit("loupe-load");
    await hit("loupe-load");
    await hit("loupe-lamp");
    assert.equal(await stock(), "contact");
    await hit("loupe");
    const detail = page.locator('[data-workbench="loupe"]');
    assert.equal(await detail.locator('[data-negative="contact"]').getAttribute("aria-pressed"), "true");
    const picture = detail.getByRole("img");
    assert.match(await picture.getAttribute("aria-label"), /4 perforations.*Offset -2/);
    const frame = await picture.boundingBox();
    assert.ok(frame.width <= 320 && frame.x >= 0 && frame.x + frame.width <= 320);
    await detail.locator('[data-slide-negative="1"]').tap();
    await close();
    assert.equal(await offset(), "-1");
    await hit("loupe-right");
    await hit("loupe-read");
    assert.equal(await read(), "filed");
    assert.deepEqual(await filed(), { proof: true, checks: 1 });
    assert.deepEqual(errors, []);
    console.log("PASS: 320 px touch and optional magnifier share saved fixture state with a legacy contact proof");
  } finally {
    await context.close();
  }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await playScene(browser);
    await mobileView(browser);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
