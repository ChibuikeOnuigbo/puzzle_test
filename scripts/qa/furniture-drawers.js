"use strict";

const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const base = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const drawers = [["frontbedroom", "bedside-drawer"], ["childroom", "spare-drawer"]];

async function run(browser, mobile) {
  const page = await browser.newPage(mobile
    ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
    : { viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const setRoom = async (room, quality, reducedMotion) => page.evaluate(({ room, quality, reducedMotion }) => {
    for (const [k, v] of Object.entries({ quality, reducedMotion, fog: false, parallax: false })) Settings.set(k, v);
    State.setRoom(room);
    Rooms.render();
    Dialogue.clear();
  }, { room, quality, reducedMotion });
  const control = id => page.locator(`#scene-holder [data-hs="${id}"]`);
  const use = id => mobile ? control(id).tap() : control(id).click();
  const pose = (id, t) => page.evaluate(({ id, t }) => {
    const svg = document.querySelector("#scene-holder svg");
    svg.pauseAnimations();
    svg.setCurrentTime(t);
    const drawer = svg.querySelector("#v_" + id);
    const panel = drawer.querySelector("[data-drawer-front]");
    const pull = panel.querySelector("[data-drawer-pull]");
    return {
      open: State.flag(id) === true,
      panelY: panel.getCTM().f,
      pullY: pull.getCTM().f,
      anim: drawer.querySelectorAll("animateTransform").length,
      mounted: pull.closest("[data-drawer-front]") === panel
    };
  }, { id, t });
  try {
    await page.addInitScript(() => { window.__QA__ = true; });
    await page.goto(base);
    await page.locator("#btn-full-survey").click();
    for (const [room, id] of drawers) {
      await setRoom(room, "high", false);
      assert.match(await control(id).getAttribute("aria-label"), /^Open /);
      const before = await pose(id, 0);
      const capture = async variant => {
        if (mobile || !process.env.HOUSE17_DRAWER_SCREENSHOT_DIR) return;
        const furniture = page.locator(id === "bedside-drawer" ? "#v_bedside-front" : "#v_musicbox");
        await page.mouse.move(20, 20);
        const box = await furniture.boundingBox();
        await page.screenshot({
          path: `${process.env.HOUSE17_DRAWER_SCREENSHOT_DIR}/${id}-${variant}.png`,
          clip: { x: box.x - 6, y: box.y - 6, width: box.width + 12, height: box.height + 12 }
        });
      };
      await capture("closed");
      assert.equal(before.open, false);
      assert.equal(before.anim, 0);
      await use(id);
      assert.match(await control(id).getAttribute("aria-label"), /^Close /);
      const start = await pose(id, 0);
      const mid = await pose(id, .14);
      const open = await pose(id, .4);
      assert.ok(start.panelY < mid.panelY && mid.panelY < open.panelY, JSON.stringify([start, mid, open]));
      assert.equal(start.anim, 2);
      assert.equal(open.open, true);
      for (const sample of [before, start, mid, open]) {
        assert.ok(sample.mounted);
        assert.equal(sample.panelY, sample.pullY);
      }
      await capture("open");
      await setRoom("landing", "high", false);
      await setRoom(room, "high", false);
      assert.deepEqual(await pose(id, 0), { ...open, anim: 0 });
      await use(id);
      const closeStart = await pose(id, 0);
      const closeMid = await pose(id, .14);
      const closed = await pose(id, .4);
      assert.ok(closeStart.panelY > closeMid.panelY && closeMid.panelY > closed.panelY);
      assert.equal(closed.open, false);
      assert.equal(closed.panelY, before.panelY);
      for (const [quality, reducedMotion] of [["low", false], ["high", true]]) {
        await setRoom(room, quality, reducedMotion);
        const original = await pose(id, 0);
        await use(id);
        const immediate = await pose(id, 0);
        assert.ok(immediate.open && immediate.panelY > original.panelY);
        assert.equal(immediate.anim, 0);
        await use(id);
        assert.deepEqual(await pose(id, 0), original);
      }
    }
    await setRoom("childroom", "high", false);
    await use("musicbox");
    assert.equal(await page.evaluate(() => State.flag("heardMusicbox")), true);
    assert.equal((await pose("spare-drawer", .4)).open, false);
    await setRoom("diningroom", "low", true);
    await use("sideboard");
    assert.ok(await page.evaluate(() => State.flag("sbOpen")));
    await use("sideboard");
    assert.equal(await page.evaluate(() => State.flag("sbOpen")), false);
    assert.deepEqual(errors, []);
    console.log(`${mobile ? "mobile touch" : "desktop click"}: both drawers, mounted pulls, settled/reduced/low poses, room revisit, and nearby puzzle controls passed`);
  } finally {
    await page.close();
  }
}

(async () => {
  const executablePath = process.env.HOUSE17_CHROMIUM || process.env.CHROME_BIN || undefined;
  const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
  try {
    await run(browser, false);
    await run(browser, true);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
