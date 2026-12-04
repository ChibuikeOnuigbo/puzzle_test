const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { mkdirSync } = require("node:fs");
const { recorderFlow, knock } = require("./recorder-flow");

async function main() {
  const executablePath = process.env.HOUSE17_CHROMIUM;
  const browser = await chromium.launch({ executablePath });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await context.addInitScript(() => { window.__QA__ = true; });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto("http://localhost:3000");
    await page.waitForFunction(() => typeof Investigation !== "undefined");
    await page.locator("#loader").waitFor({ state: "hidden" });
    await page.evaluate(() => {
      Settings.set("reducedMotion", true);
      Settings.set("quality", "low");
      Settings.set("fog", false);
      Game.newGame();
      for (const flag of ["act2", "studyUnlocked", "basementUnlocked", "basementPower"]) State.setFlag(flag);
      State.setRoom("basement");
      State.setFlag("sawCBed");
      Rooms.render();
      Game.refreshHUD();
    });
    mkdirSync("artifacts/investigation-qa", { recursive: true });
    const shot = async (tab, name) => tab.screenshot({ path: `artifacts/investigation-qa/${name}.png` });
    const hit = async (tab, id) => {
      const box = await tab.locator(`.hotspot[data-hs="${id}"]`).boundingBox();
      assert.ok(box, `No hotspot: ${id}`);
      await tab.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    };
    const roomReady = room => page.waitForFunction(expected => State.get().room === expected && !document.querySelector("#fader.on"), room);
    const reload = async room => {
      await page.reload();
      await page.locator("#btn-continue").click();
      await roomReady(room);
      return true;
    };

    await recorderFlow(page, hit, shot, roomReady, { reload, checkLetter: true });
    assert.equal(await page.evaluate(() => State.flag("sawCBed")), true);
    assert.deepEqual((await page.evaluate(() => State.get().investigation.checked)).sort(), ["hallway", "kitchen", "porch", "study"]);
    console.log("PASS: monitor navigation, wrong report, evolving clock, physical confirmations, hidden and erased-room reloads, Archive substitution, persistent sky tray, restored letter");

    await hit(page, "keypad");
    for (const digit of "817") await page.locator(`.kbtn[data-k="${digit}"]`).click();
    await page.locator('.kbtn[data-k="OK"]').click();
    await page.waitForFunction(() => State.flag("keypadSolved"));
    await hit(page, "mdoor");
    await knock(page);
    await roomReady("memory");
    await hit(page, "machine");
    await page.getByRole("button", { name: "Follow the extra stamp" }).click();
    await reload("memory");
    await hit(page, "machine");
    await shot(page, "reel-pixels");
    assert.match(await page.locator(".popup-head").innerText(), /The address in the margin/i);
    await page.getByRole("button", { name: "Follow the red line" }).click();
    await page.getByRole("button", { name: "Return to the switches" }).click();
    await page.evaluate(() => Object.keys(SECRETS).forEach(id => State.foundSecret(id)));
    await page.getByRole("button", { name: "ERASE the evening" }).click();
    assert.match(await page.locator("#ending").innerText(), /THE EVENING, LOST/);
    assert.doesNotMatch(await page.locator("#ending").innerText(), /EPILOGUE/);
    await shot(page, "ending-erase");
    await reload("memory");
    assert.equal(await page.locator("#ending").getAttribute("data-ending"), "erase");
    console.log("PASS: keypad, tape knock, pixel reel resume, ERASE and ending reload");

    await page.evaluate(() => {
      State.get().ending = null;
      State.save();
    });
    await reload("memory");
    await hit(page, "machine");
    await page.getByRole("button", { name: "PLAY: remember it" }).click();
    assert.match(await page.locator("#ending").innerText(), /THE EVENING, KEPT/);
    assert.match(await page.locator("#ending").innerText(), /EPILOGUE/);
    await shot(page, "ending-remember");
    await page.getByRole("button", { name: "Play again" }).click();
    await roomReady("porch");
    assert.equal(await page.evaluate(() => State.get().ending), null);

    await page.evaluate(() => {
      Game.toMenu(false); // Stop the live session's pagehide autosave before injecting the invalid fixture.
      localStorage.setItem(GAME_CONFIG.saveKey, JSON.stringify({ room: "nowhere" }));
    });
    await page.reload();
    await page.waitForFunction(() => document.getElementById("btn-continue").disabled);
    assert.deepEqual(errors, []);
    console.log("PASS: REMEMBER, six-discovery epilogue, new run, invalid-save recovery, zero browser errors");
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
