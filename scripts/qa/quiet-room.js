// Verify visible room feedback separately from saved progress and clue narration.
"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { mkdir } = require("node:fs/promises");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    const errors = [];
    const output = process.env.HOUSE17_QUIET_OUTPUT || "artifacts/quiet-room";
    await mkdir(output, { recursive: true });
    for (const mobile of [false, true]) {
      const page = await browser.newPage(mobile
        ? { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true }
        : { viewport: { width: 1280, height: 720 } });
      page.on("pageerror", error => errors.push(error.message));
      await page.addInitScript(() => { window.__QA__ = true; });
      await page.goto(url);
      await page.locator("#loader").waitFor({ state: "hidden" });
      const click = selector => mobile ? page.locator(selector).tap() : page.locator(selector).click();
      await click("#btn-new");
      await page.evaluate(() => {
        Settings.set("reducedMotion", true);
        Settings.set("fog", false);
        if (window.innerWidth < 400) Settings.set("textSize", 1.4);
        State.setObjective("find_study");
        Rooms.goto("hallway");
      });
      await page.waitForFunction(() => document.getElementById("stage").dataset.room === "hallway" && !document.querySelector("#fader.on"));
      const status = page.locator("#room-feedback");
      assert.equal(await status.textContent(), "");
      assert.equal(await page.locator(".mission-toast").count(), 0);
      await click("#btn-hint");
      await click("[data-next-hint]");
      assert.match(await page.locator(".hint-tier:not([hidden])").innerText(), /hallway lamp/i);
      await click(".popup-overlay:not(.closing) .popup-close");
      const lamp = page.locator('.hotspot[data-hs="hlamp"]');
      assert.equal(await lamp.getAttribute("aria-pressed"), "false");
      await (mobile ? lamp.tap() : lamp.click());
      assert.equal(await lamp.getAttribute("aria-pressed"), "true");
      assert.equal(await page.locator("#dialogue").isVisible(), false);
      assert.equal(await page.evaluate(() => State.flag("hallLampOn")), true);
      assert.equal(await status.textContent(), "");
      await page.screenshot({ path: output + (mobile ? "/hall-phone.png" : "/hall-desktop.png") });
      const next = page.getByRole("button", { name: "Next line", exact: true });
      await page.evaluate(() => Dialogue.say(["First clue", "Second clue"]));
      assert.equal(await next.innerText(), "");
      if (mobile) {
        const bounds = await next.boundingBox();
        assert.ok(bounds.width >= 43 && bounds.height >= 43 && bounds.y + bounds.height <= 568);
        await next.tap();
      } else {
        await page.locator("#stage").focus();
        await page.keyboard.press("Enter");
      }
      assert.equal(await page.locator("#dialogue-text").textContent(), "Second clue");
      await page.evaluate(() => {
        Dialogue.clear();
        RoomFeedback.show("[Footsteps upstairs]", true);
        toast("Flashlight battery low");
        toast("Flashlight battery empty");
        RoomFeedback.show("[Movement downstairs]", true);
        State.setCheckpoint("The saved hallway evidence waits in the notebook.");
      });
      assert.equal(await status.textContent(), "Flashlight battery empty");
      assert.equal(await status.count(), 1);
      assert.equal(await status.getAttribute("aria-live"), "polite");
      await click("#btn-notes");
      await click('[data-notebook="checkpoints"]');
      assert.match(await page.locator("[data-checkpoint-results]").innerText(), /saved hallway evidence/i);
      await page.close();
    }
    assert.deepEqual(errors, []);
    console.log("PASS: quiet arrivals and saves, requested hints, priority feedback, and dialogue on desktop and 320px touch.");
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
