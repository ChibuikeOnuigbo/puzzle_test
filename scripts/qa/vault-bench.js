"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/vault-bench";

async function fixture(browser, { mobile = false, oldProof = false, legacy = false, standard = false, record = false, width = 320 } = {}) {
  const viewport = mobile ? { width, height: 568 } : { width: 1280, height: 800 };
  const context = await browser.newContext({
    viewport,
    ...(record ? { recordVideo: { dir: output, size: viewport } } : {}),
    hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url);
  await page.locator(standard ? "#btn-new" : "#btn-full-survey").click();
  await page.evaluate(({ prior, legacy }) => {
    Settings.set("reducedMotion", true);
    Settings.set("fog", false);
    if (legacy) delete State.get().flags.darkroomBypassRequired;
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
  }, { prior: oldProof, legacy });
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
  const { context, page, hit, hotspot, art, read, stock, offset, line, filed, close, resume, errors } = await fixture(browser, { legacy: true });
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

async function bypass(browser, mobile = false) {
  const record = !!process.env.HOUSE17_CAPTURE_DARKROOM && !mobile;
  const { context, page, hotspot, hit, art, read, filed, resume, zoom, errors } =
    await fixture(browser, { mobile, width: 360, record });
  page.setDefaultTimeout(10000);
  const action = element => mobile ? element.tap() : element.press("Enter");
  const modal = page.getByRole("dialog", { name: "THE DARKROOM BYPASS" });
  const check = () => action(modal.locator("[data-darkroom-check]"));
  const turn = i => action(modal.locator(`[data-darkroom-turn="${i}"]`));
  const status = modal.getByRole("status");
  const reading = modal.locator("[data-darkroom-reading]");
  const pause = () => record ? page.waitForTimeout(1450) : Promise.resolve();
  try {
    assert.equal(await page.evaluate(() => State.flag("darkroomBypassRequired")), true);
    if (mobile) await zoom();
    await hit("contact");
    await hit("loupe-lamp");
    await hit("loupe-right");
    await hit("loupe-right");
    assert.equal(await read(), "bypass");
    assert.doesNotMatch(await art.getAttribute("aria-label"), /Property 17/i);
    assert.equal(await art.getByText("PROPERTY 17 · VACANT").count(), 0);
    await page.evaluate(() => Annex.recoverContact());
    assert.deepEqual(await filed(), { proof: false, checks: 0 });
    await action(hotspot(mobile ? "loupe" : "loupe-read"));
    await modal.waitFor();
    await pause();
    await check();
    assert.match(await status.innerText(), /Both training cards/);
    await turn(0);
    assert.match(await reading.innerText(), /Screen: lit. Spill card: dark/);
    await check();
    assert.match(await status.innerText(), /A mirror sends/);
    await turn(0);
    assert.match(await reading.innerText(), /Screen: lit. Spill card: lit/);
    await pause();
    await check();
    assert.equal(await modal.locator("[data-darkroom-turn]").count(), 3);
    assert.equal(await modal.locator("[data-darkroom-impressions] span").count(), 5);
    assert.match(await modal.locator("[data-darkroom-proof]").innerText(), /fifth test impression/);
    await check();
    assert.match(await status.innerText(), /Light is reaching the training return/);
    await pause();
    await turn(2);
    await turn(2);
    assert.match(await reading.innerText(), /Safelight: Dark. Witness: White \+ amber. Training return: Dark/);
    await check();
    assert.match(await status.innerText(), /safelight is dark/);
    await turn(1);
    await turn(0);
    await turn(0);
    await check();
    assert.match(await status.innerText(), /witness needs white light alone/);
    await resume();
    assert.equal(await read(), "bypass");
    if (mobile && !await page.locator("#stage").evaluate(el => el.classList.contains("room-zoomed"))) await zoom();
    await action(hotspot("loupe"));
    await modal.waitFor();
    assert.match(await reading.innerText(), /Safelight: Amber. Witness: Dark. Training return: Dark/);
    await turn(0);
    assert.match(await reading.innerText(), /Safelight: Amber. Witness: White. Training return: Dark/);
    assert.equal(await modal.locator("[data-darkroom-impressions] span").count(), 4);
    assert.doesNotMatch(await modal.locator("[data-darkroom-proof]").innerText(), /fifth/);
    assert.equal(await modal.locator(".popup-body").evaluate(el => el.scrollWidth <= el.clientWidth), true);
    await page.screenshot({ path: `${output}/bypass-${mobile ? "touch" : "desktop"}.png` });
    await pause();
    await check();
    assert.match(await status.innerText(), /fifth impression is gone/);
    assert.deepEqual(await filed(), { proof: false, checks: 0 });
    await pause();
    await action(modal.getByRole("button", { name: "Back to the light bench" }));
    assert.equal(await read(), "ready");
    await hit("ledger");
    await page.getByRole("heading", { name: "THE DUPLICATE LOG" }).waitFor();
    await action(page.getByRole("button", { name: "Close", exact: true }).last());
    await action(hotspot("loupe-read"));
    assert.deepEqual(await filed(), { proof: true, checks: 1 });
    const solutions = await page.evaluate(() => {
      const wins = [];
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) {
        if (DarkroomBypass.trace([a,b,c]).ready) wins.push([a,b,c]);
      }
      return wins;
    });
    assert.deepEqual(solutions, [[1,2,1]]);
    await resume();
    assert.equal(await read(), "filed");
    assert.equal(await page.evaluate(() => State.flag("darkroomBypassFiled")), true);
    assert.deepEqual(errors, []);
    console.log(`PASS: ${mobile ? "360px touch" : "keyboard"} practice + unique optical routing, wrong outputs, draft reload, separate contact recovery`);
  } finally {
    const video = page.video();
    await context.close();
    if (video) await video.saveAs(`${output}/bypass-preview.webm`);
  }
}

async function standardVisit(browser) {
  const { context, page, hit, filed, errors } = await fixture(browser, { standard: true });
  try {
    assert.equal(await page.evaluate(() => State.flag("darkroomBypassRequired")), undefined);
    await hit("contact");
    await page.getByRole("button", { name: "Read under the lamp" }).click();
    await page.getByRole("heading", { name: "THE UNCROPPED FRAME" }).waitFor();
    assert.equal((await filed()).proof, true);
    assert.deepEqual(errors, []);
    console.log("PASS: Standard Visit keeps its independent contact-strip inspection");
  } finally { await context.close(); }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await bypass(browser);
    await bypass(browser, true);
    await standardVisit(browser);
    await playScene(browser);
    await mobileView(browser);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
