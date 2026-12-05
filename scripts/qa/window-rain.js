"use strict";

const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(process.env.HOUSE17_QA_URL || "http://localhost:3000");
    await page.locator("#btn-new").click();
    const stats = (room, quality, motion = true) => page.evaluate(({ room, quality, motion }) => {
      Settings.set("quality", quality);
      AnimReg.set("drips", motion);
      State.setRoom(room);
      Rooms.render();
      const svg = document.querySelector("#scene-holder svg");
      const glass = svg.querySelector("[data-glass-drops]");
      const runner = glass.querySelector("[data-glass-runner]");
      const travel = runner?.querySelector("animateTransform");
      const animations = glass.querySelectorAll("animate, animateTransform");
      let distance = null;
      if (travel) {
        // The negative begin offset means each runner starts at a different
        // phase. Use a later full cycle to compare the same runner twice.
        svg.pauseAnimations();
        const dur = parseFloat(travel.getAttribute("dur"));
        const start = parseFloat(travel.getAttribute("begin"));
        const head = travel.parentElement;
        const y = phase => {
          svg.setCurrentTime(start + dur * (2 + phase));
          return head.transform.animVal.getItem(0).matrix.f;
        };
        distance = y(0.70) - y(0.10);
        svg.unpauseAnimations();
      }
      return {
        beads: Number(glass.dataset.beads),
        runners: Number(glass.dataset.runners),
        animations: animations.length,
        birds: svg.querySelectorAll("[data-window-birds] .wb-bird").length,
        distance,
        wet: !!glass.closest("g[clip-path]"),
      };
    }, { room, quality, motion });

    for (const room of ["childroom", "frontbedroom", "westbedroom"]) {
      const high = await stats(room, "high");
      assert.equal(high.beads, 48, room);
      assert.equal(high.runners, 6, room);
      assert.equal(high.animations, 36, room);
      assert.ok(high.wet && high.birds > 1 && high.distance > 40, room);
    }
    for (const [quality, beads, runners] of [["medium", 30, 4], ["low", 16, 2]]) {
      const tier = await stats("frontbedroom", quality);
      assert.equal(tier.beads, beads);
      assert.equal(tier.runners, runners);
      assert.equal(tier.animations, runners * 6);
    }
    const still = await stats("frontbedroom", "high", false);
    assert.equal(still.animations, 0);
    assert.equal(still.beads, 48);
    assert.equal(still.runners, 6);
    assert.deepEqual(errors, []);
    console.log("PASS: 3 bedroom windows keep birds and moving rain on the glass; quality tiers and still mode pass");
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
