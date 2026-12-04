"use strict";

const assert = require("node:assert/strict");
const { currentLead } = require("./current-lead");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/hotbar";

async function open(browser, viewport, mobile = false) {
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(url);
  await page.locator("#btn-new").click();
  await page.evaluate(() => {
    Settings.set("reducedMotion", true);
    Settings.set("fog", false);
  });
  const tap = locator => mobile ? locator.tap() : locator.click();
  const scene = async id => {
    const arrow = page.locator(`.nav-arrow[data-hs="${id}"]:not([hidden])`);
    await tap(await arrow.count() ? arrow : page.locator(`[data-hs="${id}"].hotspot`));
  };
  const room = id => page.waitForFunction(id => document.getElementById("stage").dataset.room === id && !document.querySelector("#fader.on"), id);
  const slot = id => page.locator(`button[data-quick-item="${id}"]`);
  const close = async () => { await tap(page.locator(".popup-overlay:not(.closing) .popup-close").last()); };
  return { page, tap, scene, room, slot, close, errors };
}

async function desktop(browser) {
  const { page, scene, slot, room, close, errors } = await open(browser, { width: 1280, height: 800 });
  const backpack = page.getByRole("dialog", { name: "BACKPACK", exact: true });
  try {
    await page.keyboard.press("i");
    assert.equal(await backpack.count(), 0);
    assert.equal(await page.locator("#btn-inventory").isVisible(), false);
    assert.match(await currentLead(page), /way into House 17/);
    assert.equal(await page.locator(".mission-lead:visible").count(), 0);
    assert.equal(await page.locator("#hud-bottom").isVisible(), false);
    await scene("pot2");
    assert.equal(await page.locator('[data-quick-slot]').count(), 1);
    assert.equal(await slot("houseKey").getAttribute("aria-pressed"), "true");
    assert.equal(await slot("houseKey").getAttribute("aria-keyshortcuts"), "1");
    assert.equal(await page.locator("#hand-slot").getAttribute("aria-label"), "Use House key");
    assert.equal(await page.locator("#hand-slot kbd").isVisible(), true);
    await page.keyboard.press("1");
    assert.equal(await slot("houseKey").getAttribute("aria-pressed"), "false");
    assert.equal(await page.locator("#hand-slot").isVisible(), false);
    await page.keyboard.press("1");
    await page.keyboard.press("e");
    await room("hallway");
    assert.equal(await slot("houseKey").count(), 0);

    await page.evaluate(() => {
      State.addItem("torch"); State.addItem("lens");
      State.setFlag("act2"); State.setFlag("studyUnlocked");
      State.setRoom("study"); Rooms.render(); Game.refreshHUD();
    });
    await scene("satchel");
    assert.equal(await page.locator("#btn-inventory").isVisible(), true);
    assert.equal(await page.evaluate(() => State.flag("pageInBag") === true), false);
    assert.equal(await slot("notePage").count(), 1);
    await close();
    await page.keyboard.press("e");
    assert.equal(await page.evaluate(() => Flashlight.reading().on), true);
    await slot("lens").click();
    assert.equal(await page.evaluate(() => Flashlight.reading().on), false);
    await page.keyboard.press("i");
    await page.keyboard.press("e");
    assert.equal(await page.evaluate(() => Settings.get("labelsOn")), true);
    await backpack.waitFor({ state: "hidden" });

    await page.keyboard.press("i");
    await page.locator('[data-put="torch"]').click();
    assert.equal(await slot("torch").count(), 0);
    assert.equal(await page.evaluate(() => State.hasItem("torch")), true);
    const lensPosition = await slot("lens").getAttribute("data-quick-slot");
    await page.locator('[data-take="torch"]').click();
    assert.equal(await slot("torch").getAttribute("aria-pressed"), "true");
    assert.equal(await slot("lens").getAttribute("data-quick-slot"), lensPosition);
    await page.keyboard.press("i");

    await slot("notePage").click();
    await page.keyboard.press("e");
    await page.locator("[data-stow-note]").click();
    await page.keyboard.press("i");
    await page.locator('[data-take="notePage"]').click();
    await page.keyboard.press("i");
    await scene("sback");
    await room("landing");
    await scene("gostudy");
    await room("study");
    assert.equal(await page.evaluate(() => State.flag("pageEaten") === true), false);
    assert.equal(await slot("notePage").count(), 1);
    await page.keyboard.press("e");
    await page.locator("[data-stow-note]").click();
    await scene("sback");
    await room("landing");
    await scene("godown");
    await room("hallway");
    assert.equal(await page.evaluate(() => State.flag("pageEaten")), true);
    await page.evaluate(() => { State.addItem("pen"); State.addItem("paper"); });
    if (await slot("pen").getAttribute("aria-pressed") !== "true") await slot("pen").click();
    await page.keyboard.press("e");
    await page.getByRole("heading", { name: "THE PAGE, REWRITTEN" }).waitFor();
    assert.equal(await slot("page17").count(), 1);
    assert.equal(await slot("pen").count(), 0);

    await page.evaluate(() => {
      const save = State.get();
      delete save.quickSlots;
      save.flags.pageEaten = true;
      save.flags.pageRewritten = false;
      save.flags.torchOn = true;
      save.objective = "page_gone";
      save.flags.prevObj = "after_notebook";
      save.inventory = ["torch", "lens", "notePage", "torch"];
      save.bag = ["torch", "shard"];
      save.selected = "lens";
      State.save();
    });
    await page.reload();
    await page.locator("#btn-continue").click();
    assert.equal(await slot("torch").count(), 1);
    assert.equal(await page.evaluate(() => Flashlight.reading().on), false);
    assert.equal(await slot("notePage").count(), 1);
    assert.deepEqual(await page.evaluate(() => State.bagList()), ["shard"]);
    assert.equal(await page.evaluate(() => State.get().objective), "after_notebook");
    assert.equal(await page.evaluate(() => Controls.set("tool", "1")), false);

    // Late Entry 17 can coexist with all the optional tools and an unspent iron key.
    await page.evaluate(() => {
      State.removeItem("notePage");
      State.setFlag("pageEaten");
      State.retrieveItem("shard");
      for (const id of ["battery", "ironKey", "pen", "paper"]) State.addItem(id);
    });
    assert.equal(await page.locator("[data-quick-item]:not([data-quick-item=''])").count(), 6);
    assert.deepEqual(await page.evaluate(() => State.bagList()), ["paper"]);
    await page.keyboard.press("i");
    await page.locator('[data-take="paper"]').click();
    assert.equal(await page.locator(".inv-response").innerText(), "Stow an item to free a quick slot.");
    await page.locator('[data-put="shard"]').click();
    await page.locator('[data-take="paper"]').click();
    assert.equal(await slot("paper").getAttribute("aria-pressed"), "true");
    await close();
    assert.deepEqual(errors, []);
    await page.screenshot({ path: `${output}/desktop.png` });
    console.log("PASS: 1–6, context key use, flashlight lowered on selection, backpack capacity, stow/retrieve, Entry 17 and legacy migration");
  } finally { await page.close(); }
}

async function phone(browser) {
  const viewport = { width: 320, height: 568 };
  const { page, tap, scene, room, slot, errors } = await open(browser, viewport, true);
  try {
    await page.evaluate(() => {
      Settings.set("textSize", 1.4);
      State.addItem("lens"); State.addItem("torch");
      State.setRoom("hallway"); Rooms.render();
    });
    await tap(slot("torch"));
    await tap(page.locator("#hand-slot"));
    assert.equal(await page.evaluate(() => Flashlight.reading().on), true);
    assert.equal(await page.locator("[data-flashlight-reading]").isVisible(), true);
    assert.equal(await page.locator("#hand-slot").getAttribute("aria-label"), "Use Flashlight");
    assert.equal(await page.locator("#hand-slot kbd").isVisible(), false);
    const rowFits = async () => {
      const row = await page.locator("#hud-bottom").boundingBox();
      assert.ok(row && row.x >= -1 && row.x + row.width <= viewport.width + 1);
    };
    await rowFits();
    assert.equal(await page.locator("[data-quick-slot]").count(), 2);
    const hud = page.locator("#hud-left");
    const roomView = page.locator("#scene-view");
    const top = await hud.boundingBox(), view = await roomView.boundingBox();
    assert.ok(top.y + top.height <= view.y, "compact HUD must not cover the scene");
    await tap(page.getByRole("button", { name: "Hints", exact: true }));
    assert.equal(await page.locator(".mission-lead").isVisible(), false);
    await tap(page.getByRole("button", { name: /Reveal hint/ }));
    assert.equal(await page.locator(".hint-tier:visible").count(), 1);
    await tap(page.getByRole("button", { name: "Notes", exact: true }));
    assert.equal(await page.locator(".mission-lead").isVisible(), true);
    await tap(page.getByRole("button", { name: "Close", exact: true }));
    await page.getByRole("dialog", { name: "MISSION NOTES" }).waitFor({ state: "hidden" });
    await tap(page.getByRole("button", { name: "Zoom room", exact: true }));
    assert.equal(await page.getByRole("button", { name: "Full room", exact: true }).isVisible(), true);
    assert.equal(await page.locator("#room-zoom-guide").isVisible(), true);
    await tap(page.getByRole("button", { name: "Full room", exact: true }));
    assert.equal(await page.locator("#room-zoom-guide").isVisible(), false);
    await page.screenshot({ path: `${output}/portrait.png` });
    await page.evaluate(() => {
      State.get().flags.flashlightCell = { remaining: 0, at: State.get().playMs };
    });
    await page.locator("[data-flashlight-reading]", { hasText: "Battery empty" }).waitFor();
    await rowFits();
    await tap(slot("torch"));
    assert.equal(await page.evaluate(() => Flashlight.reading().on), false);
    assert.equal(await page.locator("#hand-slot").isVisible(), false);
    await scene("gokitchen");
    await room("kitchen");
    await scene("goback");
    await room("hallway");
    assert.deepEqual(errors, []);
    console.log("PASS: 320 px with 140% text, touch slots and Use fit, flashlight toggles, and room arrows still work");
  } finally { await page.close(); }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await desktop(browser);
    await phone(browser);
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
