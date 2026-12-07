"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/street-carrier";

async function fixture(browser, { mobile = false, legacyProof = false } = {}) {
  const context = await browser.newContext({
    viewport: mobile ? { width: 320, height: 568 } : { width: 1280, height: 800 },
    hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(url);
  await page.locator("#btn-full-survey").click();
  await page.evaluate(prior => {
    Settings.set("reducedMotion", true);
    Settings.set("fog", false);
    for (const flag of ["entered", "finalOpen", "hasBag", "returnDelivery", "returnFrameFiled", "returnGate16", "returnGate18", "returnDocketFiled"]) State.setFlag(flag);
    State.setFlag("dispatchDestination", "register");
    if (prior) State.setFlag("returnDeliveryProof", "register");
    State.setRoom("porch");
    Dialogue.clear();
    Rooms.render();
    Game.refreshHUD();
  }, legacyProof);
  const hotspot = id => page.locator(`.hotspot[data-hs="${id}"]`);
  const hit = id => mobile ? hotspot(id).tap() : hotspot(id).click();
  const art = page.locator("#v_street-carrier");
  const status = page.locator("#dialogue-text");
  const scale = () => art.getAttribute("data-scale");
  const shift = () => art.getAttribute("data-shift");
  const close = () => page.locator(".popup-overlay:not(.closing) .popup-close").last().click();
  async function resume() {
    await page.reload();
    await page.locator("#btn-continue").click();
    await art.waitFor();
  }
  return { context, page, hit, hotspot, art, scale, shift, status, close, resume, errors };
}

async function desktop(browser) {
  const { context, page, hit, hotspot, art, scale, shift, status, close, resume, errors } = await fixture(browser);
  try {
    const stamp=art.locator("[data-carrier-stamped-reference]");
    assert.match(await stamp.getAttribute("aria-label"), /98 mm.*1,470 cm.*30 cm east/);
    assert.equal(await hotspot("carrier-guide").count(),0);
    assert.equal(await page.getByRole("dialog").count(),0);
    assert.equal(await art.locator("path[data-carrier-arrow]").count(),2);
    assert.doesNotMatch(await art.textContent(),/[◀▶]/u);
    const frame = await page.evaluate(() => Rooms.cameraFrame("porch", "second-delivery").outerHTML);
    assert.doesNotMatch(frame, /street-carrier/);
    assert.equal(await scale(), "120");
    assert.equal(await shift(), "0");
    await hit("carrier-pin");
    await status.getByText(/differ in length/).waitFor();
    await hotspot("carrier-scale").press("Enter");
    assert.equal(await scale(), "150");
    await hit("carrier-pin");
    await status.getByText(/until its ends meet both posts/).waitFor();
    await hit("carrier-west");
    await hit("carrier-east");
    assert.equal(await shift(), "0");
    await hit("carrier-west");
    await resume();
    assert.equal(await shift(), "-10");
    assert.equal(await scale(), "150");
    await hit("mat");
    const panel = page.locator('[data-return-work="register"]');
    assert.equal(await panel.locator('[name="carrier"]').inputValue(), "-10");
    await panel.locator('[name="carrier"]').press("ArrowLeft");
    await close();
    assert.equal(await shift(), "-20");
    await hit("carrier-west");
    assert.equal(await shift(), "-30");
    assert.match(await art.getAttribute("aria-label"), /1 to 150.*30 cm west/);
    await page.evaluate(()=>{Dialogue.clear();RoomFeedback.clear();document.activeElement?.blur();});
    await page.mouse.move(1269,745);
    await page.screenshot({ path: `${output}/desktop-aligned.png` });
    await hit("carrier-pin");
    const file = page.getByRole("button", { name: "File the public receipt" });
    await file.waitFor();
    assert.equal(await page.evaluate(() => ReturnDelivery.progress()), 3);
    await file.click();
    assert.equal(await page.locator("#ending").getAttribute("data-ending"), "remember");
    assert.deepEqual(errors, []);
    console.log("PASS: direct engraved guide, SVG arrows, wrong settings, keyboard and mouse operation with the satchel, reload, enlarged inspection sync, and public receipt.");
  } finally {
    await context.close();
  }
}

async function touch(browser) {
  const { context, page, hit, shift, errors } = await fixture(browser, { mobile: true });
  try {
    await page.getByRole("button", { name: "Zoom room" }).tap();
    await hit("carrier-scale");
    for (let i = 0; i < 3; i++) await hit("carrier-west");
    assert.equal(await shift(), "-30");
    await page.screenshot({ path: `${output}/portrait-aligned.png` });
    await hit("carrier-pin");
    await page.getByRole("button", { name: "File the public receipt" }).waitFor();
    assert.deepEqual(errors, []);
    console.log("PASS: native portrait touch controls at 320 pixels wide with room zoom.");
  } finally {
    await context.close();
  }
}

async function previousProof(browser) {
  const { context, page, hit, art, errors } = await fixture(browser, { legacyProof: true });
  try {
    assert.equal(await art.count(), 0);
    await hit("mat");
    await page.getByRole("button", { name: "File the public receipt" }).click();
    assert.equal(await page.locator("#ending").getAttribute("data-ending"), "remember");
    assert.deepEqual(errors, []);
    console.log("PASS: existing verified register save reaches the public ending.");
  } finally {
    await context.close();
  }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await desktop(browser);
    await touch(browser);
    await previousProof(browser);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
