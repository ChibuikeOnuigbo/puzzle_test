"use strict";

const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");

async function verifyMouse(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  try {
    await context.addInitScript(() => { window.__QA__ = window.__WALKTHROUGH__ = true; });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(process.env.HOUSE17_QA_URL || "http://localhost:3000");
    await page.locator("#loader").waitFor({ state: "hidden" });
    await page.locator("#btn-full-survey").click();
    await page.evaluate(() => {
      Settings.set("fog", false);
      Settings.set("quality", "low");
      State.setFlag("basementPower");
      State.setRoom("projection");
      Rooms.render();
    });

    const diagnostic = page.getByRole("button", { name: "Run the Signal Test" });
    const canvas = page.locator(".signal-run canvas");
    const ready = aiming => page.locator(`.signal-run[data-aiming="${aiming}"]`).waitFor();
    const snapshot = () => page.locator(".signal-run").evaluate(run => run.signalSnapshot());
    const heading = angle => page.waitForFunction(target => {
      const { player } = document.querySelector(".signal-run").signalSnapshot();
      return Math.abs(player.angle - target) < .025;
    }, angle);

    await diagnostic.click();
    const bounds = await canvas.boundingBox();
    const x = Math.round(bounds.x + bounds.width / 2);
    const y = Math.round(bounds.y + bounds.height / 2);
    const output = "artifacts/projection-mouse";
    mkdirSync(output, { recursive: true });
    await canvas.screenshot({ path: `${output}/wide.png` });
    await page.mouse.move(x, y);
    await page.mouse.down({ button: "right" });
    await ready(true);
    assert.equal((await snapshot()).tuned[0], false, "Right click aims without firing");
    assert.deepEqual(await canvas.evaluate(el => Array.from(el.getContext("2d").getImageData(188, 125, 1, 1).data)), [255, 242, 201, 255]);
    await canvas.screenshot({ path: `${output}/aimed.png` });
    await page.mouse.move(x + 40, y);
    await heading(40 * .008 * .52 / .72);
    await page.mouse.move(x, y);
    await heading(0);
    await page.mouse.down({ button: "left" });
    await page.mouse.up({ button: "left" });
    assert.equal((await snapshot()).tuned[0], true, "Left click fires while right click is held");
    assert.equal((await snapshot()).aiming, true, "Left release leaves the scope raised");
    await page.mouse.move(x, Math.round(bounds.y - 8));
    await page.mouse.up({ button: "right" });
    await ready(false);
    assert.equal(await canvas.evaluate(el => el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }))), false);

    await page.keyboard.press("Escape");
    await canvas.waitFor({ state: "hidden" });
    await diagnostic.click();
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 75, y, { steps: 5 });
    await page.mouse.up();
    await heading(.6);
    assert.equal((await snapshot()).tuned[0], false);
    assert.ok((await snapshot()).cooldown <= 0, "An ordinary drag turns without firing");
    await page.mouse.move(x + 75, y);
    await page.mouse.down();
    await page.mouse.move(x, y, { steps: 5 });
    await page.mouse.up();
    await heading(0);
    await page.mouse.click(x, y);
    assert.equal((await snapshot()).tuned[0], true, "Ordinary left click fires at the reticle");

    await page.mouse.down({ button: "right" });
    await ready(true);
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await ready(false);
    await page.mouse.up({ button: "right" });
    assert.deepEqual(errors, []);
    console.log("PASS mouse click and drag, narrowed aim, chording, release outside the view, context menu, and blur recovery.");
  } finally {
    await context.close();
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try { await verifyMouse(browser); }
  finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
