"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { deadFeed } = require("../walk/routes");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";

async function trial(browser, variant, { mobile = false, mode = "fresh" } = {}) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 360, height: 800 } : { width: 1280, height: 800 },
    isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const act = element => mobile ? element.tap() : element.press("Enter");
  const hit = (tab, id) => act(tab.locator(`#scene-holder .hotspot[data-hs="${id}"]`));
  const ready = room => page.waitForFunction(room => State.get().room === room && !Rooms.transitioning() && !document.querySelector("#fader.on"), room);
  const popup = page.locator("[data-dead-feed]");
  const powered = () => page.evaluate(() => !!State.flag("basementPower"));
  const close = () => page.keyboard.press("Escape");
  const travel = async (id, to) => { await hit(page, id); await ready(to); };
  const knob = name => popup.locator(`[name="${name}"]`);
  try {
    await page.goto(url);
    await act(page.locator(mode === "standard" ? "#btn-new" : "#btn-full-survey"));
    // Set up the preceding notebook unlock. The hatch, clue reads, sampling,
    // wrong routes and actual recorder startup below use player input.
    await page.evaluate(({ mode, variant }) => {
      for (const [key, value] of Object.entries({ reducedMotion: true, quality: "low", fog: false, tiredness: false })) Settings.set(key, value);
      State.get().counts.code = String(1112 + variant);
      delete State.get().flags.deadFeedCompact;
      if(mode==="fresh"||mode==="guide")State.setFlag("deadFeedPressureRequired");
      if (mode === "legacy") delete State.get().flags.deadFeedRequired;
      if (mode === "v1") delete State.get().flags.deadFeedPressureRequired;
      State.setFlag("act2"); State.setFlag("entered"); State.setFlag("service-wing-filed"); State.setFlag("cage-filed"); State.addItem("ironKey");
      State.setRoom("hallway"); Rooms.render(); Game.refreshHUD();
    }, { mode, variant });
    await travel("udoor", "basement");
    if (mode === "guide") {
      await deadFeed(page, hit);
    } else if (mode !== "fresh" && mode !== "v1") {
      await hit(page, "breaker");
      assert.equal(await powered(), true);
      assert.equal(await popup.count(), 0);
    } else {
      assert.equal(await page.locator('[data-hs="mon2"]').count(), 0);
      await hit(page, "breaker");
      await popup.waitFor();
      assert.match(await popup.innerText(), /Service card in coat/);
      assert.equal(await popup.locator("form").count(), 0);
      assert.equal(await powered(), false);
      await close();
      await hit(page, "boiler");
      await page.getByText("Notch I means quiet.", { exact: false }).waitFor();
      const side = mode === "fresh" ? await page.locator("[data-feed-cut]").getAttribute("data-feed-cut") : null;
      await close();
      await hit(page, "breaker");
      assert.equal(await popup.locator("form").count(), 0, "the gauge alone cannot energize the recorder");
      await close();
      await travel("goup", "hallway");
      await hit(page, "rack");
      await page.getByText("It will show you the end", { exact: false }).waitFor();
      await close();
      await travel("udoor", "basement");
      await hit(page, "breaker");
      const keep = (4 - variant) % 4, cut = (5 - variant) % 4;
      const submit = popup.getByRole("button", { name: "Throw the breaker" });
      const status = popup.locator(".work-response");
      if (side) {
        const join = popup.locator("[data-join-feed]");
        assert.equal(await popup.locator("form").isVisible(), false);
        await knob("feed-edge").selectOption(side === "right" ? "left" : "right");
        await act(join);
        assert.equal(await popup.locator("form").isVisible(), false);
        assert.equal(await page.evaluate(() => DeadFeedTrap.latched()), false);
        await knob("feed-edge").selectOption(side);
        await act(join);
      }
      await knob("keep").selectOption(String(keep));
      await knob("cut").selectOption(String(cut));
      await act(submit);
      assert.match(await status.innerText(), /Test and choose/, "a lucky blind answer is not enough");
      assert.equal(await powered(), false);
      for (let i = 0; i < 4; i++) {
        await knob("sample").selectOption(String(i));
        await act(popup.getByRole("button", { name: "Stroke the test lever" }));
      }
      assert.equal(await popup.locator("[data-feed-line]").count(), 4);
      assert.equal(await popup.locator("[data-gauge-art] svg").count(), 1);
      if (mobile && process.env.HOUSE17_DEAD_FEED_SHOT) await page.screenshot({ path: process.env.HOUSE17_DEAD_FEED_SHOT });
      await page.reload();
      await act(page.locator("#btn-continue"));
      await ready("basement");
      await hit(page, "breaker");
      assert.equal(await popup.locator("[data-feed-line]").count(), 4, "traces and clues survive reload");
      assert.equal(await popup.evaluate(e => e.scrollWidth <= e.clientWidth), true);
      const wrong = async () => {
        await knob("keep").selectOption(String(cut));
        await knob("cut").selectOption(String(keep));
        await act(submit);
        assert.equal(await powered(), false);
      };
      const recover = async () => {
        const echo = popup.locator("[data-vent-feed]");
        const text = await popup.locator(".feed-echo").getAttribute("aria-label");
        const row = Number(text.match(/Row (\d)/)[1]);
        await knob("feed-relief").selectOption(String(row % 3 + 1));
        await act(echo);
        assert.equal(await popup.locator("form").isVisible(), false);
        await knob("feed-relief").selectOption(String(row));
        await act(echo);
        assert.equal(await popup.locator("form").isVisible(), true);
      };
      await wrong();
      assert.match(await status.innerText(), /breaker falls back/);
      if (mode === "fresh") {
        await wrong(); await wrong();
        assert.match(await popup.locator("[data-feed-pressure]").innerText(), /3 strikes.*40\/100/);
        assert.equal(await popup.locator("form").isVisible(), false);
        if (variant === 0 || mobile) {
          await page.reload();
          await act(page.locator("#btn-continue"));
          await ready("basement"); await hit(page, "breaker");
          assert.match(await popup.locator("[data-feed-pressure]").innerText(), /3 strikes.*40\/100/);
          await recover();
          await wrong(); await wrong();
          assert.match(await popup.locator("[data-feed-pressure]").innerText(), /3 strikes.*0\/100/);
        }
        await recover();
      }
      await knob("keep").selectOption(String(keep));
      await knob("cut").selectOption(String(cut));
      await act(submit);
      assert.equal(await powered(), true);
    }
    await ready("basement");
    await hit(page, "mon2");
    await page.getByRole("dialog", { name: "BASEMENT RECORDER" }).waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM || "/usr/bin/chromium", headless: true, args: ["--no-sandbox"] });
  try {
    for (let variant = 0; variant < 4; variant++) await trial(browser, variant, { mobile: variant === 2 });
    await trial(browser, 0, { mode: "v1" });
    await trial(browser, 0, { mode: "legacy" });
    await trial(browser, 0, { mode: "standard" });
    await trial(browser, 0, { mode: "guide" });
    console.log("Dead Feed passes: physical assembly, four traces, real three-strike Pardon, reload at lockout, recovery at 0 Pardon, touch, v1, Standard, legacy and guided route.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
