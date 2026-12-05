/* Solve the main route from clues the player can read, using the real controls. */
"use strict";
const assert = require("node:assert/strict");
const { currentLead } = require("./current-lead");
const { mkdirSync } = require("node:fs");
const { setTimeout: delay } = require("node:timers/promises");
const { chromium } = require("playwright-core");
const { recorderFlow, knock, runReel } = require("./recorder-flow");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const out = "artifacts/puzzle-ui";
const active = ".popup-overlay:not(.closing):not([inert])";
const roomSpot = id => `#scene-holder .hotspot[data-hs="${id}"]`;
const words = ["zero", "one", "two", "three", "four", "five", "six"];

async function kitchenCombination(page, inspect, dismiss) {
  await inspect("list");
  const order = await page.locator(active).locator(".shopping-list li").allTextContents();
  assert.equal(new Set(order).size, 4);
  await dismiss();
  await inspect("fridge");
  const sources = {
    milk: ["milk", "#v_milk > g"],
    bread: ["bread", '#v_bread [data-count-item=loaf]'],
    apples: ["bowl", "#v_bowl [data-count-item=apple]"],
    batteries: ["drawer", '#v_drawer > rect[fill="#b8b0a0"]'],
  };
  const found = new Map();
  for (const item of order) {
    const [object, art] = sources[item];
    await inspect(object);
    const line = await page.locator("#dialogue-text").innerText();
    const count = words.indexOf(line.match(/\b(one|two|three|four|five|six)\b/i)[0].toLowerCase());
    assert.equal(await page.locator(art).count(), count, item + " art should agree with the clue");
    found.set(item, count);
  }
  return order.map(item => found.get(item)).join("");
}

async function swipe(session, start, dx, dy) {
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] });
  for (const step of [.08, .21, .38, .54, .71, .88, 1]) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: Math.round(start.x + dx * step), y: Math.round(start.y + dy * step) }],
    });
    await delay(20);
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}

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
    assert.match(await currentLead(page), /locked/);
    await travel("godown", "hallway");
    await travel("gokitchen", "kitchen");

    const combination = await kitchenCombination(page, id => hit(page, id), close);

    await hit(page, "lockbox");
    await popup.locator(".stock-type summary").click();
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
    assert.match(await currentLead(page), /breaker/);
    await hit(page, "breaker");
    await roomReady("basement");
    assert.match(await currentLead(page), /Compare the Hallway frames/);

    await hit(page, "mon2");
    await page.selectOption("#recorder-category", "Stamp");
    await popup.getByRole("button", { name: "Record anomaly" }).click();
    assert.match(await status.innerText(), /reference frame/);
    await popup.getByRole("button", { name: "Reference frame" }).click();
    assert.equal(await popup.locator("select").inputValue(), "Stamp");
    await shot(page, "05-recorder-report");
    await close();

    await recorderFlow(page, hit, shot, roomReady, { reload, checkLetter: true });
    assert.match(await currentLead(page), /Set the time on the keypad/);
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
    await panel.locator(".stock-type summary").tap();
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
    await mobile.evaluate(() => {
      for (const flag of ["act2", "basementUnlocked", "basementPower"]) State.setFlag(flag);
      State.setRoom("basement");
      Dialogue.clear();
      Rooms.render();
      Game.refreshHUD();
    });
    await mobile.locator(roomSpot("mon2")).tap();
    await panel.getByRole("button", { name: "Compare", exact: true }).tap();
    const view = panel.locator('[data-view-image="current"]');
    assert.ok(await panel.evaluate(overlay => {
      const body = overlay.querySelector(".popup-body").getBoundingClientRect();
      return [".recorder-image", '[type="submit"]'].every(selector => {
        const box = overlay.querySelector(selector).getBoundingClientRect();
        return box.top >= body.top && box.bottom <= body.bottom;
      });
    }));
    await shot(mobile, "07-landscape-recorder");
    const bounds = await view.boundingBox();
    await view.tap({ position: { x: bounds.width * 545 / 1280, y: bounds.height * 253 / 720 } });
    const zoom = (await view.locator("svg").getAttribute("viewBox")).split(" ").map(Number);
    assert.ok(zoom[2] >= 160 && zoom[2] <= 320);
    assert.equal(zoom[2] / zoom[3], 16 / 9);

    await mobile.setViewportSize({ width: 390, height: 844 });
    await panel.getByRole("button", { name: "Full room", exact: true }).tap();
    await panel.getByRole("button", { name: "Current frame", exact: true }).tap();
    assert.equal(await view.locator("svg").getAttribute("viewBox"), "0 0 1280 720");
    assert.ok(await panel.evaluate(overlay => {
      const body = overlay.querySelector(".popup-body").getBoundingClientRect();
      return [".recorder-channels", ".recorder-image", '[type="submit"]', "[data-map]"].every(selector => {
        const box = overlay.querySelector(selector).getBoundingClientRect();
        return box.top >= body.top && box.bottom <= body.bottom;
      });
    }));
    await shot(mobile, "08-portrait-recorder");
    await mobile.selectOption("#recorder-category", "Stamp");
    await panel.getByRole("button", { name: "Record anomaly" }).tap();
    assert.match(await panel.locator(".recorder-report").innerText(), /Report filed/);
    await panel.getByRole("button", { name: "Close", exact: true }).tap();
    const pause = await mobile.locator("#btn-menu").boundingBox();
    const navigation = await mobile.locator(".nav-arrow:not([hidden])").first().boundingBox();
    const scene = await mobile.locator("#scene-holder").boundingBox();
    assert.ok(pause.height >= 44 && pause.y + pause.height < scene.y);
    assert.ok(navigation.width >= 43.5 && navigation.y + navigation.height < scene.y);
    await shot(mobile, "09-portrait-room");
    await mobile.setViewportSize({ width: 844, height: 390 });
    await mobile.locator("#btn-menu").tap();
    await panel.getByRole("button", { name: "Settings", exact: true }).tap();
    await panel.getByRole("tab",{name:"Keys",exact:true}).tap();
    await panel.locator('.keybind[data-action="hints"]').tap();
    await panel.getByRole("button", { name: "Close", exact: true }).tap();
    await mobile.keyboard.press("Escape");
    await mobile.keyboard.press("h");
    assert.match(await panel.innerText(), /MISSION NOTES/);
    await panel.getByRole("button", { name: "Close", exact: true }).tap();
    await mobile.locator("#btn-menu").tap();
    await panel.getByRole("button", { name: "Settings", exact: true }).tap();
    await panel.getByRole("tab",{name:"Game",exact:true}).tap();
    await panel.locator("#wipe").tap();
    await panel.getByRole("button", { name: "Erase", exact: true }).tap();
    assert.ok(await mobile.locator("#btn-continue").isDisabled());
    assert.equal(await mobile.locator(".nav-arrow:not([hidden])").count(), 0);
    await mobile.setViewportSize({ width: 390, height: 844 });
    await mobile.reload();
    await mobile.locator("#loader").waitFor({ state: "hidden" });
    assert.ok(await mobile.locator("#btn-continue").isDisabled());
    await shot(mobile, "10-portrait-menu");
    await mobile.locator("#btn-new").tap();
    assert.equal(await mobile.locator("#stage").getAttribute("data-room"), "porch");
    const tap = id => mobile.locator(roomSpot(id)).tap();
    const closeTouch = async () => {
      await panel.getByRole("button", { name: "Close", exact: true }).tap();
      await panel.waitFor({ state: "hidden" });
    };
    const roomTouch = name => mobile.waitForFunction(room =>
      document.getElementById("stage").dataset.room === room
      && !document.getElementById("fader").classList.contains("on"), name);
    const roomView = mobile.locator("#scene-view");
    const zoomRoom = mobile.locator("#btn-room-zoom");
    const getPan = () => roomView.evaluate(viewport => [viewport.scrollLeft, viewport.scrollTop]);

    await tap("note");
    assert.match(await panel.innerText(), /where the light doesn't reach/);
    await closeTouch();
    const pot = await mobile.locator(roomSpot("pot2")).boundingBox();
    const nearPot = [pot.x + pot.width + 7, pot.y + pot.height / 2];
    assert.equal(await mobile.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest(".hotspot"), nearPot), false);
    await mobile.mouse.click(...nearPot);
    assert.equal(await mobile.evaluate(() => State.hasItem("houseKey")), false);
    await mobile.touchscreen.tap(nearPot[0] + 15, nearPot[1]);
    assert.equal(await mobile.evaluate(() => State.hasItem("houseKey")), false);
    await mobile.touchscreen.tap(...nearPot);
    assert.equal(await mobile.evaluate(() => State.hasItem("houseKey")), true);

    const fullScene = await roomView.boundingBox();
    await zoomRoom.tap();
    assert.equal(await zoomRoom.getAttribute("aria-label"), "Full room");
    assert.ok((await roomView.boundingBox()).height > fullScene.height + 60);
    const enlargedPot = await mobile.locator(roomSpot("pot2")).boundingBox();
    assert.ok(Math.abs(enlargedPot.width / pot.width - 2) < .01);
    await shot(mobile, "11-portrait-porch-zoom");

    const initialPan = await getPan();
    const door = await mobile.locator(roomSpot("door")).boundingBox();
    const finger = { x: Math.round(door.x + door.width / 2), y: Math.round(door.y + door.height / 2) };
    const touch = await mobile.context().newCDPSession(mobile);
    await swipe(touch, finger, -120, 0);
    await mobile.waitForFunction(left => document.getElementById("scene-view").scrollLeft > left + 100, initialPan[0]);
    assert.equal(await mobile.evaluate(() => State.get().room), "porch");
    assert.equal(await mobile.evaluate(() => State.hasItem("houseKey")), true);

    // Recenter before using the door. Its hotspot is still usable at double size.
    await zoomRoom.tap();
    await zoomRoom.tap();
    await tap("door");
    await roomTouch("hallway");
    assert.equal(await zoomRoom.getAttribute("aria-label"), "Zoom room");
    assert.deepEqual(await getPan(), [0, 0]);
    await mobile.locator("#nav-left").tap();
    await roomTouch("kitchen");

    const touchCombination = await kitchenCombination(mobile, tap, closeTouch);
    await zoomRoom.tap();
    const priorPan = await getPan();
    await roomView.press("ArrowRight");
    await mobile.waitForFunction(left => document.getElementById("scene-view").scrollLeft > left, priorPan[0]);
    assert.equal(await mobile.evaluate(() => State.get().room), "kitchen");
    await tap("lockbox");
    await panel.locator(".stock-type summary").tap();
    for (const digit of touchCombination) await panel.locator(`[data-k="${digit}"]`).tap();
    await panel.getByRole("button", { name: "Submit code" }).tap();
    await mobile.locator("#v_skey").waitFor({ state: "attached" });
    assert.equal(await zoomRoom.getAttribute("aria-label"), "Full room");
    assert.ok((await getPan())[0] > 0, "a prop redraw should preserve the close-up");
    await tap("lockbox");
    assert.equal(await mobile.evaluate(() => State.hasItem("studyKey")), true);
    await shot(mobile, "12-portrait-kitchen-zoom");
    await mobile.setViewportSize({ width: 844, height: 390 });
    assert.equal(await zoomRoom.isVisible(), false);
    await mobile.waitForFunction(() => !document.getElementById("stage").classList.contains("room-zoomed"));
    assert.deepEqual(await getPan(), [0, 0]);
    await mobile.setViewportSize({ width: 390, height: 844 });

    await mobile.locator("#nav-right").tap();
    await roomTouch("hallway");
    await mobile.locator("#nav-right").tap();
    await roomTouch("landing");
    await tap("gostudy");
    await roomTouch("study");
    await zoomRoom.tap();
    await tap("oldphoto");
    assert.match(await panel.innerText(), /THE FIRST INSPECTION PRINT/);
    assert.equal(await mobile.evaluate(() => State.hasItem("lens")), false);
    await closeTouch();
    await tap("lens");
    assert.equal(await mobile.evaluate(() => State.hasItem("lens")), true);
    assert.equal(await zoomRoom.getAttribute("aria-label"), "Full room");
    await mobile.close();

    const narrow = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
    narrow.on("pageerror", error => errors.push(error.message));
    await narrow.goto(url);
    await narrow.locator("#loader").waitFor({ state: "hidden" });
    await narrow.evaluate(() => {
      Settings.set("reducedMotion", true);
      Settings.set("textSize", 1.3);
      Settings.set("fog", false);
      Game.newGame();
      State.setRoom("study");
      State.setFlag("hasBag");
      Rooms.render();
      Game.refreshHUD();
    });
    await narrow.locator("#btn-room-zoom").tap();
    await narrow.evaluate(() => Dialogue.say([
      "The inspection copy shows four stamps along the bottom of the plate. I can make out the pressure marks where each stamp struck the paper. The extra mark sits on the glass with no impression underneath. It only looks like part of the first survey.",
      "The fifth stamp came later.",
    ]));
    const dialogue = narrow.locator("#dialogue-text");
    const nextLine = narrow.locator("#dialogue-key");
    const area = await dialogue.boundingBox();
    const nextRect = await nextLine.boundingBox();
    assert.ok(nextRect.y + nextRect.height <= 568, "the next-line key should fit above the screen edge");
    assert.ok(await dialogue.evaluate(text => text.scrollHeight > text.clientHeight));
    const narrowTouch = await narrow.context().newCDPSession(narrow);
    await swipe(narrowTouch, { x: Math.round(area.x + area.width / 2), y: Math.round(area.y + area.height * .8) }, 0, -74);
    await narrow.waitForFunction(() => document.getElementById("dialogue-text").scrollTop > 0);
    assert.match(await dialogue.innerText(), /four stamps/);
    await shot(narrow, "13-small-portrait-dialogue");
    await nextLine.tap();
    assert.ok(await dialogue.isVisible());
    assert.equal(await dialogue.innerText(), "The fifth stamp came later.");
    assert.equal(await dialogue.evaluate(text => text.scrollTop), 0);
    await narrow.close();
    assert.deepEqual(errors, []);
    console.log("PASS: clue-led porch to REMEMBER, focus, feedback, notes across reloads, portrait taps and room panning, landscape touch controls, canceled rebinding and save erasure in the test profile.");
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
