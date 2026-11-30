/* Solve the main route from clues the player can read, using the real controls. */
"use strict";
const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");
const { recorderFlow, knock, runReel } = require("./recorder-flow");

const url = "http://localhost:3000";
const out = "artifacts/puzzle-ui";
const active = ".popup-overlay:not(.closing):not([inert])";
const roomSpot = id => `#scene-holder .hotspot[data-hs="${id}"]`;
const words = ["zero", "one", "two", "three", "four", "five", "six"];

async function main() {
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.addInitScript(() => {
      window.__QA__ = true;
      if (!localStorage.getItem("house17_settings_v1")) {
        localStorage.setItem("house17_settings_v1", JSON.stringify({ reducedMotion: true, fog: false }));
      }
    });
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto(url);
    await page.locator("#loader").waitFor({ state: "hidden" });
    await page.locator("#btn-new").click();

    const popup = page.locator(active);
    const status = popup.getByRole("status");
    const shot = (tab, name) => tab.screenshot({ path: `${out}/${name}.png` });
    const hit = async (tab, id) => {
      const arrow = tab.locator(`.nav-arrow:not([hidden])[data-hs="${id}"]`);
      await (await arrow.count() ? arrow : tab.locator(roomSpot(id))).click();
    };
    const close = async () => {
      await page.keyboard.press("Escape");
      await page.locator(".popup-overlay.closing").last().waitFor({ state: "detached" });
    };
    const roomReady = name => page.waitForFunction(expected => document.getElementById("stage").dataset.room === expected
      && !document.getElementById("fader").classList.contains("on"), name);
    const travel = async (id, name) => { await hit(page, id); await roomReady(name); };
    const reload = async name => {
      await page.reload();
      await page.locator("#btn-continue").click();
      await roomReady(name);
      return true;
    };
    const type = async code => {
      for (const digit of code) await page.keyboard.press(digit);
    };
    const clueButton = () => popup.getByRole("button", { name: "Clues & hints", exact: true }).click();

    await page.locator(roomSpot("note")).focus();
    await page.keyboard.press("Enter");
    assert.match(await popup.innerText(), /where the light doesn't reach/);
    assert.equal(await popup.getByRole("dialog").getAttribute("aria-modal"), "true");
    for (const key of ["Tab", "Tab", "Shift+Tab"]) {
      await page.keyboard.press(key);
      assert.ok(await page.evaluate(() => Popups.top().panel.contains(document.activeElement)));
    }
    await close();
    assert.equal(await page.evaluate(() => document.activeElement.dataset.hs), "note");
    await page.keyboard.press("h");
    await page.keyboard.press("h");
    assert.equal(await page.locator(".popup-overlay:not(.closing)").count(), 1);
    const reveal = popup.getByRole("button", { name: /Reveal hint/ });
    await reveal.click();
    assert.equal(await popup.locator(".hint-tier:not([hidden])").count(), 1);
    await popup.getByRole("button", { name: "Notes", exact: true }).click();
    assert.match(await popup.innerText(), /Porch note/);
    await popup.getByRole("button", { name: "Hints", exact: true }).click();
    assert.equal(await popup.locator(".hint-tier:not([hidden])").count(), 1);
    await close();
    await hit(page, "pot0");
    assert.match(await page.locator("#dialogue-text").innerText(), /lamp/);
    await hit(page, "pot2");
    await travel("door", "hallway");
    await travel("goup", "landing");
    await hit(page, "gostudy");
    assert.match(await page.locator("#objective-text").innerText(), /locked/);
    await travel("godown", "hallway");
    await travel("gokitchen", "kitchen");

    await hit(page, "list");
    const order = await popup.locator(".shopping-list li").allTextContents();
    assert.equal(new Set(order).size, 4);
    await close();
    await hit(page, "fridge");
    const sources = {
      milk: ["milk", "#v_milk > g"],
      bread: ["bread", '#v_bread > path[fill="#b98d54"]'],
      apples: ["bowl", "#v_bowl > circle"],
      batteries: ["drawer", '#v_drawer > rect[fill="#b8b0a0"]'],
    };
    const found = new Map();
    for (const item of order) {
      const [object, art] = sources[item];
      await hit(page, object);
      const line = await page.locator("#dialogue-text").innerText();
      const count = words.indexOf(line.match(/\b(one|two|three|four|five|six)\b/i)[0].toLowerCase());
      assert.equal(await page.locator(art).count(), count, item + " art should agree with the clue");
      found.set(item, count);
    }
    const combination = order.map(item => found.get(item)).join("");

    await hit(page, "lockbox");
    await page.keyboard.press("1");
    await page.keyboard.press("Enter");
    assert.match(await status.innerText(), /all 4 digits/);
    await clueButton();
    assert.match(await popup.innerText(), /Shopping list order/);
    assert.equal(await popup.locator(".notebook-list li").count(), 4);
    assert.equal(await page.evaluate(() => document.querySelectorAll(".popup-overlay[inert]").length), 1);
    await shot(page, "01-kitchen-notebook");
    await close();
    assert.equal((await popup.locator("#kd").innerText()).trim(), "1");
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "Clues & hints");
    await page.keyboard.press("Backspace");
    await type("1111");
    await page.keyboard.press("Enter");
    assert.match(await status.innerText(), /code did not fit/i);
    await shot(page, "02-keypad-feedback");
    await type(combination);
    await page.keyboard.press("Enter");
    await close();
    await page.waitForTimeout(490);
    assert.equal(await page.locator("#v_skey").count(), 0, "closing the lock should cancel a pending attempt");
    await hit(page, "lockbox");
    await type(combination);
    await page.keyboard.press("Enter");
    await page.locator("#v_skey").waitFor({ state: "attached" });
    await hit(page, "lockbox");
    assert.equal(await page.locator("#v_skey").count(), 0);
    await travel("goback", "hallway");
    await travel("goup", "landing");
    await hit(page, "gostudy");
    await travel("gostudy", "study");

    const pictures = await page.locator('#scene-holder .hotspot[data-hs^="photo"]').evaluateAll(elements => elements
      .map(el => ({ id: el.dataset.hs, x: el.getBoundingClientRect().left })).sort((a, b) => a.x - b.x));
    const pairs = [];
    for (const picture of pictures) {
      await hit(page, picture.id);
      const text = await popup.innerText();
      const [, minute, mark] = text.match(/clock reads 8:(\d+)\.[\s\S]*The stamp is a (sun|star|moon)/);
      pairs.push({ minute: Number(minute), mark });
      await close();
    }
    const correct = [...pairs].sort((left, right) => left.minute - right.minute);
    assert.notDeepEqual(pairs, correct, "the wall should not supply the solution order");
    assert.equal(new Set(pairs.map(pair => pair.minute)).size, 3);
    await hit(page, "tape");
    const beats = (await popup.locator("[data-tape-knocks]").textContent()).trim().split(", ");
    const code = (await popup.innerText()).match(/TAPE 04 · (\d+):(\d+)/).slice(1).join("");
    await popup.getByRole("button", { name: "Replay return signal" }).click();
    await close();
    await reload("study");

    await hit(page, "notebook");
    await popup.getByRole("button", { name: "Try the clasp" }).click();
    assert.match(await status.innerText(), /Order the stamps/);
    await shot(page, "03-dial-feedback");
    for (const [i, pair] of correct.entries()) {
      const read = popup.locator(`#face${i} small`);
      let turns = 0;
      while (await read.innerText() !== pair.mark) {
        assert.ok(++turns < 3, "each dial must reach the indicated symbol");
        await popup.getByRole("button", { name: `Next symbol on dial ${i + 1}` }).click();
      }
    }
    await clueButton();
    assert.match(await popup.innerText(), /Study photographs · 3\/3/);
    assert.match(await popup.innerText(), new RegExp(beats.join(", ")));
    await close();
    assert.deepEqual(await popup.locator(".face small").allTextContents(), correct.map(pair => pair.mark));
    await popup.getByRole("button", { name: "Try the clasp" }).click();
    assert.match(await popup.innerText(), /iron key/);
    await close();
    await travel("sback", "landing");
    await travel("godown", "hallway");
    await travel("gokitchen", "kitchen");
    assert.equal(await page.locator("#v_skey").count(), 0, "a spent study key should stay out of the lockbox");
    await travel("goback", "hallway");
    await travel("udoor", "basement");
    assert.match(await page.locator("#objective-text").innerText(), /breaker/);
    await hit(page, "breaker");
    await roomReady("basement");

    await hit(page, "mon2");
    await page.selectOption("#recorder-category", "Stamp");
    await popup.getByRole("button", { name: "Record anomaly" }).click();
    assert.match(await status.innerText(), /reference frame/);
    await popup.getByRole("button", { name: "Reference frame" }).click();
    assert.equal(await popup.locator("select").inputValue(), "Stamp");
    await shot(page, "05-recorder-report");
    await close();

    await recorderFlow(page, hit, shot, roomReady, { reload, checkLetter: true });
    assert.match(await page.locator("#objective-text").innerText(), /Set the time on the keypad/);
    await hit(page, "keypad");
    await type(code);
    await page.keyboard.press("Enter");
    await popup.waitFor({ state: "hidden" });
    await hit(page, "mdoor");
    await knock(page, [beats[2], beats[0], beats[1]]);
    await status.filter({ hasText: "That rhythm did not fit" }).waitFor();
    await shot(page, "04-return-signal-feedback");
    await clueButton();
    assert.match(await popup.innerText(), new RegExp(beats.join(", ")));
    await close();
    await knock(page, beats);
    await roomReady("memory");
    await hit(page, "machine");
    await runReel(page);
    await popup.getByRole("button", { name: "PLAY: remember it" }).click();
    assert.match(await page.locator("#ending").innerText(), /THE EVENING, KEPT/);
    assert.ok(await page.evaluate(() => document.getElementById("scene-holder").inert
      && document.activeElement.matches("#ending h2")));

    const mobile = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    mobile.on("pageerror", error => errors.push(error.message));
    await mobile.goto(url);
    await mobile.locator("#loader").waitFor({ state: "hidden" });
    await mobile.evaluate(() => {
      Settings.set("reducedMotion", true);
      Settings.set("textSize", 1.15);
      Settings.set("fog", false);
      Game.newGame();
      State.setRoom("kitchen");
      Rooms.render();
    });
    const panel = mobile.locator(active);
    await mobile.locator(roomSpot("lockbox")).tap();
    await panel.locator('[data-k="1"]').tap();
    await panel.getByRole("button", { name: "Submit code" }).tap();
    await panel.getByRole("status").filter({ hasText: "all 4 digits" }).waitFor();
    assert.ok(await panel.evaluate(overlay => {
      const viewport = overlay.querySelector(".popup-body").getBoundingClientRect();
      return ["[role=status]", ".puzzle-prompt", ".keypad"].every(selector => {
        const box = overlay.querySelector(selector).getBoundingClientRect();
        return box.top >= viewport.top && box.bottom <= viewport.bottom;
      });
    }));
    await shot(mobile, "06-landscape-keypad");
    await panel.getByRole("button", { name: "Close", exact: true }).tap();
    await mobile.locator("#btn-menu").tap();
    await panel.getByRole("button", { name: "Settings", exact: true }).tap();
    await panel.locator("#snext").tap();
    await panel.locator('.keybind[data-action="hints"]').tap();
    await panel.getByRole("button", { name: "Close", exact: true }).tap();
    await mobile.keyboard.press("Escape");
    await mobile.keyboard.press("h");
    assert.match(await panel.innerText(), /MISSION NOTES/);
    await panel.getByRole("button", { name: "Close", exact: true }).tap();
    await mobile.locator("#btn-menu").tap();
    await panel.getByRole("button", { name: "Settings", exact: true }).tap();
    for (let i = 0; i < 4; i++) await panel.locator("#snext").tap();
    await panel.locator("#wipe").tap();
    await panel.getByRole("button", { name: "Erase", exact: true }).tap();
    assert.ok(await mobile.locator("#btn-continue").isDisabled());
    assert.equal(await mobile.locator(".nav-arrow:not([hidden])").count(), 0);
    await mobile.reload();
    assert.ok(await mobile.locator("#btn-continue").isDisabled());
    await mobile.close();
    assert.deepEqual(errors, []);
    console.log("PASS: clue-led porch to REMEMBER, focus, feedback, notes across reloads, touch controls, canceled rebinding and save erasure in the test profile.");
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
