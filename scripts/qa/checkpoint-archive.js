"use strict";

const assert = require("node:assert/strict");
const { mkdir } = require("node:fs/promises");
const { chromium } = require("playwright-core");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = process.env.HOUSE17_CHECKPOINT_ART || "artifacts/checkpoint-archive";

async function run(browser, mobile) {
  const viewport = mobile ? { width: 320, height: 720 } : { width: 1280, height: 800 };
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
  const click = locator => mobile ? locator.tap() : locator.click();
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", event => { if (event.type() === "error") errors.push(event.text()); });
  try {
    await page.goto(url);
    await click(page.locator("#btn-full-survey"));
    const porchNote = page.getByRole("button", { name: "A note, pinned to the door" });
    await click(porchNote);
    await click(page.getByRole("button", { name: "Close", exact: true }));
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
    const journal = panel.locator('[data-notebook-page="notes"]');
    assert.equal(await journal.isVisible(), true);
    assert.equal(await journal.locator(".mission-lead").isVisible(), true);
    assert.match(await journal.innerText(), /Porch note/);
    assert.equal(await journal.locator(".house-plan summary").isVisible(), true);
    assert.doesNotMatch(await journal.innerText(), /A fresh clue|Field checkpoint|Recent checkpoints/);
    assert.equal(await panel.locator(".note-row").count(), 0);
    await page.screenshot({ path: `${output}/notes-${mobile ? "portrait" : "desktop"}.png` });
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

    await click(panel.getByRole("button", { name: "Notes", exact: true }));
    assert.equal(await archive.isVisible(), false);
    await click(checkpoints);
    assert.equal(await room.inputValue(), "The Study");
    assert.equal(await rows.count(), 12);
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
    console.log(`PASS: ${mobile ? "touch at 140% text" : "desktop"} single archive, journal and lead, pagination, focus, filters, hints and save reload`);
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
