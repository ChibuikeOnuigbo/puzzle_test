"use strict";

const assert = require("node:assert/strict");
const { mkdir } = require("node:fs/promises");
const { chromium } = require("playwright-core");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/checkpoint-archive";

async function run(browser, mobile) {
  const viewport = mobile ? { width: 360, height: 800 } : { width: 1280, height: 800 };
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
  const click = locator => mobile ? locator.tap() : locator.click();
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", event => { if (event.type() === "error") errors.push(event.text()); });
  try {
    await page.goto(url);
    await click(page.locator("#btn-full-survey"));
    const stored = await page.evaluate(() => {
      Settings.set("reducedMotion", true);
      Settings.set("fog", false);
      Settings.set("quality", "low");
      Settings.set("textSize", 1.4);
      State.get().notes = Array.from({ length: 24 }, (_, i) => ({
        t: i + 1,
        note: i === 0 ? "The brass token was under the clock." : `Field checkpoint ${i + 1}.`,
        room: i % 2 ? "study" : "hallway",
      }));
      State.setCheckpoint("A fresh clue from the porch.");
      return State.notesList();
    });
    const notes = page.getByRole("button", { name: "Mission notes", exact: true });
    await click(notes);
    const panel = page.getByRole("dialog", { name: "MISSION NOTES" });
    const archive = panel.getByRole("region", { name: "Checkpoint archive" });
    const search = archive.getByRole("searchbox", { name: "Search checkpoints" });
    const room = archive.getByRole("combobox", { name: "Room" });
    const list = archive.getByRole("list");
    const rows = list.getByRole("listitem");
    const more = archive.getByRole("button", { name: "Show older checkpoints" });
    const status = archive.getByRole("status");
    const checkpoints = panel.getByRole("button", { name: "Checkpoints", exact: true });
    await click(checkpoints);
    assert.equal(await checkpoints.getAttribute("aria-pressed"), "true");
    assert.match(await status.innerText(), /Showing 12 of 25/);
    assert.match(await rows.first().innerText(), /A fresh clue/);
    assert.equal(await rows.count(), 12);
    await click(more);
    assert.equal(await rows.count(), 24);
    assert.equal(await rows.nth(12).evaluate(el => el === document.activeElement), true);
    await click(more);
    assert.equal(await rows.count(), 25);
    assert.match(await rows.last().innerText(), /brass token/);
    assert.equal(await more.isVisible(), false);

    await search.fill("BRASS  hallway");
    assert.equal(await rows.count(), 1);
    assert.match(await rows.first().innerText(), /brass token/);
    await room.selectOption({ label: "The Study" });
    assert.equal(await rows.count(), 0);
    assert.match(await status.innerText(), /No checkpoints match/);
    await search.fill("");
    assert.equal(await rows.count(), 12);
    assert.match(await rows.first().innerText(), /Field checkpoint 24/);
    assert.equal(await room.locator("option").count(), 4);
    const area = await panel.boundingBox();
    assert.ok(area && area.x >= 0 && area.x + area.width <= viewport.width + 1);
    assert.equal(await archive.evaluate(el => el.scrollWidth <= el.clientWidth), true);
    await page.screenshot({ path: `${output}/${mobile ? "portrait" : "desktop"}.png` });

    await click(panel.getByRole("button", { name: "Hints", exact: true }));
    assert.match(await panel.getByRole("button", { name: /Reveal hint/ }).innerText(), /Reveal hint 1/);
    assert.equal(await panel.getByRole("button", { name: "Survey file" }).isVisible(), true);
    assert.deepEqual(await page.evaluate(() => State.notesList()), stored);
    await page.reload();
    await click(page.locator("#btn-continue"));
    await click(notes);
    await click(checkpoints);
    await search.fill("brass");
    assert.equal(await rows.count(), 1);
    assert.deepEqual(await page.evaluate(() => State.notesList()), stored);
    assert.deepEqual(errors, []);
    console.log(`PASS: ${mobile ? "touch at 140% text" : "desktop"} checkpoint pagination, focus, search, room filters, hints and save reload`);
  } finally { await page.close(); }
}

async function main() {
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await run(browser, false);
    await run(browser, true);
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
