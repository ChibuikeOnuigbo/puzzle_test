"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const hotspot = (page, id) => page.locator(`.hotspot[data-hs="${id}"]`);

async function solve(browser, mode) {
  const touch = mode === "touch";
  const fresh = touch || mode === "keyboard";
  const page = await browser.newPage({ viewport: touch ? { width: 360, height: 800 } : { width: 1280, height: 800 },
    isMobile: touch, hasTouch: touch, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const use = button => touch ? button.tap() : button.press("Enter");
  const hit = id => use(hotspot(page, id));
  const close = () => page.keyboard.press("Escape");
  const open = () => page.evaluate(() => State.flag("lockboxOpen"));
  async function submit(code) {
    const keypad = page.locator(".keypad-lock");
    if (await keypad.locator(".stock-type:not([open])").count()) await keypad.locator(".stock-type summary").click();
    await use(keypad.getByRole("button", { name: "Clear digits" }));
    for (const digit of code) await use(keypad.getByRole("button", { name: digit, exact: true }));
    const submit = keypad.getByRole("button", { name: "Submit code" });
    const closeButton = page.locator(".popup-panel").filter({ has: keypad }).getByRole("button", { name: "Close", exact: true });
    for (const control of [submit, closeButton]) {
      assert.equal(await control.locator('svg[aria-hidden="true"] path').count(),1);
      assert.equal((await control.textContent()).trim(),""); // icons must not depend on a font glyph
    }
    if(touch) assert.ok((await closeButton.boundingBox()).width>=44);
    await use(submit);
    return keypad.getByRole("status");
  }
  try {
    await page.goto(url);
    await use(page.locator(mode === "standard" ? "#btn-new" : "#btn-full-survey"));
    const counts = await page.evaluate(({ mode }) => {
      delete State.get().flags.washReceiptOptional; // simulate an older saved edition, before the Washhouse
      if (mode === "touch" || mode === "keyboard") State.setFlag("lockboxEvidenceRequired");
      // Isolate the kitchen act with the normal entry state after the porch.
      State.setFlag("entered");
      State.setRoom("hallway");
      Rooms.render();
      return State.get().counts;
    }, { mode });
    await hit("gokitchen");
    await page.waitForFunction(() => State.get().room === "kitchen" && !Rooms.transitioning());
    await hit("lockbox");
    if (fresh) {
      const status = await submit(counts.code);
      assert.match(await status.innerText(), /shopping list.*fridge shelf.*bread board.*apple bowl.*drawer/);
      assert.equal(Boolean(await open()), false);
      await close();
      // No extra click on the milk bottles: the open fridge reveals the full row.
      await hit("fridge");
      assert.equal(await page.evaluate(() => State.flag("clue_milk")), true);
      await hit("bread"); await hit("bowl"); await hit("drawer");
      await hit("lockbox");
      assert.match(await (await submit(counts.code)).innerText(), /Check the shopping list before/);
      assert.equal(Boolean(await open()), false);
      await close();
      await hit("list");
      assert.deepEqual(await page.locator(".shopping-list li").allTextContents(), ["milk", "bread", "apples", "batteries"]);
      await close();
      await page.reload();
      await use(page.locator("#btn-continue"));
      await hit("lockbox");
      const incorrect = (counts.milk === 1 ? "2" : "1") + counts.code.slice(1);
      assert.match(await (await submit(incorrect)).innerText(), /code did not fit/);
      assert.equal(Boolean(await open()), false);
    }
    await submit(counts.code);
    await page.waitForFunction(() => State.flag("lockboxOpen"));
    assert.equal(await page.evaluate(() => State.hasItem("studyKey")), false);
    await hit("lockbox");
    assert.equal(await page.evaluate(() => State.hasItem("studyKey")), true);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM,
    args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  try {
    for (const mode of ["keyboard", "touch", "standard", "legacy"]) await solve(browser, mode);
    console.log("Kitchen lockbox: evidence gate, live randomized code, wrong input retry, reload, keyboard, touch, Standard and legacy passed.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
