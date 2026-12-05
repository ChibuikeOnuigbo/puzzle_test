"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright-core");

const configurations = [
  [1280, "", "high", false], [1280, "", "medium", false],
  [360, "", "low", true], [360, "reduce", "high", true],
];

async function verify(browser, [width, osMotion, tier, touch]) {
  const page = await browser.newPage({
    viewport: {width, height: touch ? 780 : 800},
    hasTouch: touch, isMobile: touch, reducedMotion: osMotion || "no-preference",
  });
  let errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const shot = async (name, locator) => {
    if (!process.env.HOUSE17_WINDOW_SHOTS) return;
    fs.mkdirSync(process.env.HOUSE17_WINDOW_SHOTS, {recursive:true});
    await locator.evaluate(node => node.ownerSVGElement.pauseAnimations());
    await locator.screenshot({path:`${process.env.HOUSE17_WINDOW_SHOTS}/${name}.png`});
  };
  const scene = async (room) => {
    await page.evaluate(id => { Dialogue.clear(); State.setRoom(id); Rooms.render(); }, room);
    await page.locator("#scene-holder > svg").waitFor();
  };
  try {
    await page.goto(process.env.HOUSE17_QA_URL || "http://127.0.0.1:3000");
    await page.locator("#loader").waitFor({state:"hidden"});
    const entry = page.locator("#btn-full-survey");
    await (touch ? entry.tap() : entry.click());
    await page.evaluate(quality => {
      Settings.set("quality",quality);
      Settings.set("reducedMotion",false);
      Settings.set("parallax",false);
      Settings.set("fog",false);
    }, tier);

    const rooms = { diningroom:"dwin", gallery:"gwin", conservatory:"cons", hallway:"hkwin",
      kitchen:"kwin", landing:"lwin", attic:"awin", study:"swin", bathroom:"bwin",
      frontbedroom:"roomwindow", westbedroom:"roomwindow" };
    for (const [room, id] of Object.entries(rooms)) {
      await scene(room);
      const layer = page.locator(`[data-window-birds="${id}"]`);
      assert.equal(await layer.count(), 1, room);
      assert.equal(await layer.locator(".wb-bird").count(), osMotion || tier === "low" || !["cons","dwin","lwin","bwin","roomwindow"].includes(id)
        ? 1 : tier === "high" ? 3 : 2, room);
      assert.equal(await layer.evaluate(node => node.parentNode.getAttribute("clip-path")), `url(#wbclip-${id})`);
      const expectedClip = id === "awin" ? "circle" : "rect";
      assert.equal(await page.locator(`#wbclip-${id} ${expectedClip}`).count(), 1);
      if (room.endsWith("bedroom")) {
        assert.equal(await page.locator("[data-bed-window-reeds] path").count(), {high:35,medium:20,low:8}[tier]);
        const glass = page.locator("#v_roomwindow");
        assert.equal(await glass.locator("[data-window-rain]").count(), 1);
        assert.ok(await glass.locator("[data-glass-drops]").count());
        if (osMotion) assert.equal(await glass.locator("animateMotion, animateTransform").count(), 0);
      } else {
        const scenery = page.locator(`[data-window-orchard="${id}"]`);
        assert.equal(await scenery.getAttribute("data-quality"), tier);
        assert.equal(await scenery.locator("[data-window-depth]").count(), id === "bwin" ? 1 : tier === "low" ? 1 : tier === "high" && ["dwin","kwin","lwin","swin"].includes(id) ? 4 : 3);
        if (osMotion) assert.equal(await scenery.locator("animateTransform").count(), 0);
      }
      assert.equal(await layer.locator("[data-window-bird-still]").count(), osMotion ? 1 : 0);
      if (osMotion) assert.equal(await layer.locator("animateMotion, animateTransform").count(), 0);
    }

    await scene("diningroom");
    const layer = page.locator('[data-window-birds="dwin"]');
    if (!osMotion) {
      const times = await layer.evaluate(node => {
        const first = node.querySelector("[data-window-bird-flight]");
        const canvas = first.ownerSVGElement;
        const anim = first.querySelector("animateMotion");
        const start = parseFloat(anim.getAttribute("begin"));
        const duration = parseFloat(anim.getAttribute("dur"));
        const slice = parseFloat(anim.getAttribute("keyTimes").split(";")[1]);
        const pane = Number(canvas.getElementById("wbclip-dwin").firstElementChild.getAttribute("x"));
        const width = Number(canvas.getElementById("wbclip-dwin").firstElementChild.getAttribute("width"));
        canvas.pauseAnimations();
        const samples = [0,start+duration*slice*.45,start+duration*slice*.56,start+duration*.72,start+duration+duration*slice*.5];
        return samples.map(t => {
          canvas.setCurrentTime(t);
          const p = first.getCTM().e - first.parentNode.getCTM().e;
          return {center:p > pane && p < pane+width, visible:getComputedStyle(first).opacity==="1",x:p};
        });
      });
      assert.equal(times[0].visible,false,"empty window before first pass");
      assert.ok(times[1].center && times[2].center && times[1].visible && times[2].visible);
      assert.ok(Math.abs(times[1].x - times[2].x) > 5,"moves through the actual pane");
      assert.equal(times[3].center,false,"long holding phase off-glass");
      assert.equal(times[4].center,true,"next pass returns through the pane");
      assert.equal(await layer.locator("animateTransform").count() > 0, tier !== "low");
    }
    await shot(`dining-${tier}-${osMotion || "motion"}`, page.locator("#v_dwin"));
    await scene("frontbedroom");
    await shot(`garden-${tier}-${osMotion || "motion"}`, page.locator("#v_roomwindow > rect").first());
    const sash = page.locator('#hotspots [data-hs="roomwindow"]');
    await (touch ? sash.tap() : sash.click());
    assert.ok(await page.evaluate(() => State.flag("frontSashOpen")), "front sash still opens under decorative layer");
    await (touch ? sash.tap() : sash.click());
    assert.ok(!await page.evaluate(() => State.flag("frontSashOpen")), "front sash still closes");

    await scene("diningroom");
    await page.evaluate(() => { Settings.set("reducedMotion",true); Rooms.render(); });
    assert.equal(await layer.locator("[data-window-bird-still]").count(),1,"in-game master switch preserves silhouette");
    assert.equal(await layer.locator("animateMotion, animateTransform").count(),0);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.HOUSE17_CHROMIUM});
  try { for (const config of configurations) await verify(browser, config); }
  finally { await browser.close(); }
  console.log("PASS exterior window lanes, tiered layers, motion, static silhouettes and bedroom sash");
})().catch(e => { console.error(e); process.exitCode = 1; });
