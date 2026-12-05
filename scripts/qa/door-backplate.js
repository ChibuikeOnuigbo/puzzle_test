"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { doorBackplate } = require("../walk/routes");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";

async function trial(browser, variant, mode = "fresh") {
  const touch = variant === 1, landscape = variant === 2;
  const page = await browser.newPage({
    viewport: touch ? { width: 360, height: 800 } : landscape ? { width: 640, height: 360 } : { width: 1280, height: 800 },
    isMobile: touch, hasTouch: touch, reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  const act = item => touch ? item.tap() : item.press("Enter");
  const hit = async (tab, id) => {
    const el = tab.locator(`#scene-holder .hotspot[data-hs="${id}"]`);
    if (!touch) return act(el);
    const point = await el.evaluate(e => {
      const r = e.getBoundingClientRect();
      for (const x of [.5, .24, .76]) for (const y of [.5, .24, .76]) {
        const p = [r.x + r.width * x, r.y + r.height * y];
        if (document.elementFromPoint(...p) === e) return p;
      }
    });
    if (point) await tab.touchscreen.tap(...point);
    else await el.tap();
  };
  const ready = room => page.waitForFunction(room => State.get().room === room && !Rooms.transitioning() && !document.querySelector("#fader.on"), room);
  const go = async (id, room) => { await hit(page, id); await ready(room); };
  const close = () => page.keyboard.press("Escape");
  const solved = () => page.evaluate(() => !!State.flag("keypadSolved"));
  const panel = page.getByRole("dialog", { name: "THE BRASS BACKPLATE" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  async function enter(popup, code) {
    for (const key of ["C", ...code, "OK"]) await act(popup.locator(`[data-k="${key}"]`));
  }

  try {
    await page.goto(url);
    await act(page.locator(mode === "standard" ? "#btn-new" : "#btn-full-survey"));
    // Start at a restored-room checkpoint; clues, reading and the door
    // are played through real inputs from here.
    await page.evaluate(({ variant, mode }) => {
      for (const [key, value] of Object.entries({ reducedMotion: true, quality: "low", fog: false, tiredness: false })) Settings.set(key, value);
      State.get().counts.code = String(1110 + variant);
      for (const flag of ["entered","act2","studyUnlocked","basementUnlocked","basementPower","annexProof",
        "signalRunComplete","signalReturnComplete","operator-order","report-filed"]) State.setFlag(flag);
      for (let i = 0; i < 3; i++) State.setFlag("survey-case-cut-" + i);
      State.get().investigation.encounter = mode === "early" ? "" : "restored";
      delete State.get().flags.brassReaderRequired; // Retain the original Full Survey path for old saves.
      if (mode === "legacy") delete State.get().flags.doorBackplateRequired;
      State.setRoom("basement"); State.save();
      Rooms.render(); Game.refreshHUD();
    }, { variant, mode });
    if (mode === "guide") {
      await doorBackplate(page, hit);
    } else {
      await hit(page, "keypad");
      if (mode === "early") {
        await page.getByText("The brass plate is wedged", { exact: false }).waitFor();
        assert.equal(await page.locator(".kbtn").count(), 0);
        assert.equal(await solved(), false);
        return;
      }
      if (mode === "legacy" || mode === "standard") {
        await enter(page.getByRole("dialog", { name: "THE KEYPAD" }), "817");
      } else {
        const answer = ["521", "703", "498"][variant];
        const decoy = ["703", "498", "521"][variant];
        const turn = panel.locator("[data-turn-backplate]");
        const face = panel.locator("[data-plate-face]");
        await act(turn);
        await enter(panel, answer);
        assert.match(await panel.getByRole("status").innerText(), /Hallway clock/);
        assert.equal(await solved(), false);
        await close();
        await go("goup", "hallway");
        await hit(page, "gclock");
        await go("udoor", "basement");
        await hit(page, "keypad");
        await act(turn);
        await enter(panel, answer);
        assert.match(await panel.getByRole("status").innerText(), /Study drawer/);
        await close();
        await go("goup", "hallway");
        await go("goup", "landing");
        await go("gostudy", "study");
        await hit(page, "drawer1");
        await page.getByRole("dialog", { name: "LATCH SERVICE NOTE" }).waitFor();
        await close();
        await go("sback", "landing");
        await go("godown", "hallway");
        await go("udoor", "basement");
        await page.reload();
        await act(page.locator("#btn-continue"));
        await ready("basement");
        await hit(page, "keypad");
        assert.equal(await face.getAttribute("data-surface"), "polished");
        await enter(panel, answer);
        assert.match(await panel.getByRole("status").innerText(), /polished face/);
        await act(turn);
        assert.equal(await face.getAttribute("data-surface"), "worn");
        assert.equal(await panel.evaluate(e => e.scrollWidth <= e.clientWidth), true);
        if (touch && process.env.HOUSE17_BACKPLATE_SHOT) await page.screenshot({ path: process.env.HOUSE17_BACKPLATE_SHOT });
        for (const wrong of ["817", decoy]) {
          await enter(panel, wrong);
          assert.match(await panel.getByRole("status").innerText(), /code did not fit/);
          assert.equal(await solved(), false);
        }
        await enter(panel, answer);
      }
    }
    await page.waitForFunction(() => State.flag("keypadSolved"));
    await hit(page, "mdoor");
    for (const beat of ["short", "short", "long"]) await act(page.locator(`.knock-btn[data-t="${beat}"]`));
    await ready("memory");
    assert.equal(await page.evaluate(() => State.flag("finalOpen")), true);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM || "/usr/bin/chromium", headless: true, args: ["--no-sandbox"] });
  try {
    for (const variant of [0, 1, 2]) await trial(browser, variant);
    for (const mode of ["early", "legacy", "standard", "guide"]) await trial(browser, 0, mode);
    console.log("Door backplate passes: 3 editions, blind and decoy rejection, evidence reload, touch and landscape, legacy and Standard, guided route, live knock to Splice Room.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
