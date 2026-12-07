"use strict";

const assert = require("node:assert/strict");
const { blankTrackRoute } = require("../walk/blank-track-route");
const fs = require("node:fs");
const vm = require("node:vm");
const { chromium } = require("playwright-core");
const { returnCircuit } = require("../walk/signal");

function checkReadings() {
  const context = vm.createContext({});
  for (const file of ["creature-art", "projection-plans", "projection-run"]) {
    vm.runInContext(fs.readFileSync(`js/${file}.js`, "utf8"), context);
  }
  const room = vm.runInContext("PROJECTION_PLANS.return", context);
  const engine = vm.runInContext("ProjectionRun", context);
  const floor = (x, y, shutterOpen) => room.plan[y]?.[x] === "." || (shutterOpen && room.plan[y]?.[x] === "+");
  function accessible(shutterOpen) {
    const seen = new Set();
    const queue = [[Math.floor(room.start.x), Math.floor(room.start.y)]];
    for (const [x, y] of queue) {
      if (!floor(x, y, shutterOpen) || seen.has(`${x},${y}`)) continue;
      seen.add(`${x},${y}`);
      queue.push([x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]);
    }
    return seen;
  }
  const square = ({ x, y }) => `${Math.floor(x)},${Math.floor(y)}`;
  const closed = accessible(false);
  assert.ok(room.relays.every(relay => closed.has(square(relay))));
  assert.ok(!closed.has(square(room.exit)) && accessible(true).has(square(room.exit)));

  const idle = { forward: 0, strafe: 0, turn: 0 };
  const combinations = [];
  for (const [seed, initial] of room.initialLamps.entries()) {
    const solutions = [];
    for (let attempt = 0; attempt < 8; attempt++) {
      const test = engine.create(() => .1, "return", seed);
      assert.equal(test.initialLamps, initial);
      for (const [i, relay] of room.relays.entries()) {
        if (attempt & (1 << i)) {
          test.player = { x: relay.x, y: relay.y, angle: 0 };
          engine.use(test);
        }
      }
      test.player = { x: room.start.x, y: room.start.y, angle: 0 };
      for (let i = 0; i < 30; i++) engine.step(test, .045, idle);
      if (test.shutter === 1) solutions.push(attempt);
    }
    assert.equal(solutions.length, 1);
    combinations.push(solutions[0]);
  }
  assert.deepEqual(combinations, [7, 3, 5, 6]);
}

async function play(browser, touch) {
  const context = await browser.newContext(touch
    ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }
    : { viewport: { width: 1280, height: 800 } });
  try {
    await context.addInitScript(() => {
      window.__QA__ = window.__WALKTHROUGH__ = true;
      localStorage.setItem("house17_settings_v1", JSON.stringify({ fog: false, reducedMotion: true, tiredness: false, quality: "low" }));
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(process.env.HOUSE17_QA_URL || "http://localhost:3000");
    await page.locator("#loader").waitFor({ state: "hidden" });
    if (touch) await page.locator("#btn-full-survey").tap();
    else await page.locator("#btn-full-survey").click();
    // Set up an energized booth. The walkthrough also reaches this room from the porch.
    await page.evaluate(() => {
      State.setFlag("basementPower");
      State.setRoom("projection");
      Rooms.render();
    });
    const entrance = page.getByRole("button", { name: "Run the Return Circuit" });
    const enter = () => touch ? entrance.tap() : entrance.press("Enter");
    await enter();
    const panel = page.locator(".popup-overlay:not(.closing)");
    assert.match(await panel.innerText(), /Clear the Signal Test/);
    assert.match(await panel.innerText(), /Recover the whole contact frame/);
    await panel.getByRole("button", { name: "Close", exact: true }).click();
    await page.evaluate(() => {
      State.setFlag("signalRunComplete");
      State.setFlag("annexProof");
      Rooms.render();
    });
    await enter();
    assert.match(await panel.innerText(), /Loading Bay/);
    await panel.getByRole("button", { name: "Close", exact: true }).click();
    const click = el => touch ? el.tap() : el.press("Enter");
    const hit = id => click(page.locator(`#scene-holder .hotspot[data-hs="${id}"]`));
    const travel = async (id,dest) => {
      await hit(id);
      await page.waitForFunction(r=>State.get().room===r && !Rooms.transitioning() && !document.querySelector("#fader.on"),dest);
    };
    const close = async () => {
      await click(page.getByRole("button",{name:"Close",exact:true}));
      await page.locator(".popup-overlay").last().waitFor({state:"hidden"});
    };
    await blankTrackRoute(page,hit,travel,close,undefined,click);
    await enter();
    const layout = await page.locator(".signal-run").evaluate(run => {
      const body = run.closest(".popup-body");
      const view = run.querySelector("canvas").getBoundingClientRect();
      const dodge = run.querySelector('[data-control="dodge"]').getBoundingClientRect();
      return { fits: body.scrollWidth <= body.clientWidth && view.width >= 250,
        dodgeVisible: dodge.bottom <= body.getBoundingClientRect().bottom,
        lamps: [...run.querySelectorAll("[data-return-lamp]")].map(lamp => lamp.textContent) };
    });
    assert.ok(layout.fits);
    assert.ok(layout.dodgeVisible, "Dodge should be visible as soon as the exposure opens");
    assert.deepEqual(layout.lamps, ["1 off", "2 on", "3 on"]);
    const artifacts = "artifacts/return-circuit";
    fs.mkdirSync(artifacts, { recursive: true });
    const mode = touch ? "touch" : "keyboard";
    const shot = async (page, name) => {
      if (/return-(closed|lit|exit)$/.test(name)) await page.screenshot({ path: `${artifacts}/${mode}-${name}.png` });
    };
    await returnCircuit(page, shot, { touch });
    await page.reload();
    await page.locator("#btn-continue").click();
    await page.locator('#stage[data-room="projection"]').waitFor();
    assert.ok(await page.evaluate(() => State.flag("signalReturnComplete")));
    assert.deepEqual(errors, []);
    console.log(`PASS ${mode} from closed shutter to saved return frame.`);
  } finally { await context.close(); }
}

(async () => {
  checkReadings();
  console.log("PASS all four starting patterns have one relay combination and a reachable shutter.");
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await play(browser, false);
    await play(browser, true);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
