
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright-core");


const path = require("node:path");
const { runInNewContext } = require("node:vm");

function verifySignalCircuit() {
  const modules = ["creature-art", "projection-plans", "projection-run"].map(name =>
    fs.readFileSync(path.join(__dirname, "../../js", name + ".js"), "utf8"));
  const sim = runInNewContext(modules.join("\n") + "\nProjectionRun");
  const idle = { forward: 0, turn: 0, strafe: 0 };
  const stop = s => { for (let i = 0; i < 32; i++) sim.step(s, .016, idle); };
  const move = (s, x, y) => {
    for (let i = 0; i < 600; i++) {
      const d = Math.hypot(x - s.player.x, y - s.player.y);
      if (d < .02 || s.status !== "running") return;
      const angle = Math.atan2(y - s.player.y, x - s.player.x);
      sim.step(s, Math.min(.022, d / 2.25), { ...idle, forward: 1, look: angle - s.player.angle });
    }
    assert.fail("Could not reach the circuit waypoint " + x + ", " + y);
  };
  const blocked = sim.create(() => .1);
  blocked.player = { x: 2.5, y: 5.5, angle: Math.PI / 2 };
  Object.assign(blocked.enemies[0], { x: 2.5, y: 7.5 });
  assert.ok(Math.abs(sim.ray(2.5, 5.5, 0, 1).depth - .5) < 1e-8);
  assert.equal(sim.pulse(blocked), "pulse");
  assert.equal(blocked.enemies[0].integrity, 2);
  for (let i = 0; i < 90; i++) sim.step(blocked, .017, { ...idle, forward: 1 });
  assert.ok(blocked.player.y <= 5.82);

  const s = sim.create(() => .1);
  assert.equal(sim.pulse(s), "tune");
  assert.equal(sim.pulse(s), undefined);
  stop(s);
  assert.equal(sim.pulse(s), "hit");
  stop(s);
  assert.equal(sim.pulse(s), "hit");
  assert.equal(s.enemies[0].integrity, 0);
  for (const [x, y] of [[1.5, 5.5], [1.5, 9.5], [8.5, 9.5], [8.5, 5.5]]) move(s, x, y);
  s.player.angle = 0;
  for (let i = 0; i < 5 && !s.tuned[1]; i++) {
    if (!s.tuned[1]) sim.pulse(s);
    stop(s);
  }
  assert.equal(s.tuned.join(","), "true,true");
  for (const [x, y] of [[8.5, 9.5], [13.5, 9.5], [13.5, 1.5]]) move(s, x, y);
  assert.equal(s.status, "complete");
  assert.ok(s.integrity > 0);
}


async function main() {
  verifySignalCircuit();
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await context.addInitScript(() => { window.__QA__ = true; });
    const page = await context.newPage();
    const errors = [];
    page.setDefaultTimeout(12000);
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto(process.env.HOUSE17_QA_URL || "http://localhost:3000");
    await page.locator("#loader").waitFor({ state: "hidden" });
    await page.evaluate(() => {
      Settings.set("reducedMotion", true);
      Settings.set("fog", false);
      Game.newGame();
    });
    const out = "artifacts/room-audit";
    fs.mkdirSync(out, { recursive: true });
    const shot = name => page.screenshot({ path: `${out}/${name}.png` });
    const get = key => page.locator(`#scene-holder .hotspot[data-hs="${key}"]`);
    const hit = async key => {
      const nav = page.locator(`.nav-arrow:not([hidden])[data-hs="${key}"]`);
      await (await nav.count() ? nav : get(key)).click();
    };
    const room = name => page.waitForFunction(expected =>
      State.get().room === expected && document.querySelector("#stage").dataset.room === expected
      && !document.querySelector("#fader.on"), name);
    const travel = async (key, name) => { await hit(key); await room(name); };
    const close = async () => {
      await page.keyboard.press("Escape");
      await page.locator(".popup-overlay").last().waitFor({ state: "hidden" });
    };
    const continued = async name => {
      await page.reload();
      await page.locator("#btn-continue").click();
      await room(name);
    };
    const view = (id, flag) => page.waitForFunction(([id, flag]) =>
      document.getElementById(id)?.dataset.propState === flag, [id, flag]);

    const inventory = await page.evaluate(() => {
      const start = State.get().room;
      const data = Object.keys(ROOM_CONFIG).map(room => {
        State.setRoom(room);
        Rooms.render();
        return { room, doors: [...document.querySelectorAll("#scene-holder [data-door-width]")].map(el => ({
          name: el.id, width: +el.dataset.doorWidth, height: +el.dataset.doorHeight,
        })) };
      });
      State.setRoom(start);
      Rooms.render();
      const plan=document.createElement("div");plan.innerHTML=Annex.floorPlan();
      const roomIds=Object.keys(ROOM_CONFIG).sort(), registered=Object.keys(HOUSE_GRAPH).sort();
      return { data, min: RoomArt.doorRatio, standardPlan:plan.querySelectorAll(".house-plan li").length,
        roomIds, registered, dangling:Object.values(HOUSE_GRAPH).flat().filter(id=>!Object.hasOwn(ROOM_CONFIG,id)) };
    });
    assert.equal(inventory.standardPlan,19,"a fresh Standard Visit still shows nineteen locations");
    assert.deepEqual(inventory.registered,inventory.roomIds,"all registered room IDs have graph nodes");
    assert.deepEqual(inventory.dangling,[],"there are no missing registered destinations");
    assert.equal(inventory.data.length,inventory.roomIds.length,"geometry inspection covers every registered room");
    const doors = inventory.data.flatMap(room => room.doors);
    assert.ok(doors.length >= 20);
    for (const { name, width, height } of doors) {
      assert.ok(width / height >= inventory.min, `${name} ${width} × ${height}`);
    }

    await hit("pot2");
    await travel("door", "hallway");
    assert.equal(await page.locator("#v_photo [data-inspection-stamp]").count(), 4);
    await travel("gokitchen", "kitchen");
    await hit("fridge");
    await view("v_fridge", "open");
    assert.equal(await page.locator("#v_milk").count(), 1);
    await shot("fridge-open");
    await hit("fridge");
    await view("v_fridge", "closed");
    assert.equal(await page.locator("#v_milk").count(), 0);
    await hit("kwin");
    await view("v_kwin", "open");
    await hit("kwin");
    await view("v_kwin", "closed");
    await travel("godining", "diningroom");
    assert.equal(await page.locator("#scene-holder #v_marks, #scene-holder .hotspot[data-hs=marks]").count(),0,
      "the removed dining survey strip has no art or invisible hotspot");
    assert.equal(await page.locator("#nav-right:not([hidden])[data-hs=dback]").count(),1,
      "removing the strip does not remove the kitchen return arrow");

    assert.equal(await page.locator('#v_fire ellipse[cy="250"], #v_fire ellipse[cy="252"], #v_fire circle').count(), 0);
    assert.ok(await page.locator("#v_dwin [data-window-birds]").count());
    assert.ok(await page.evaluate(() => {
      const bounds = selector => document.querySelector(selector).getBoundingClientRect();
      // The orchard and bird paths start outside the glass, but are SVG-clipped.
      // Compare the fixed visible window sill, not the scenery group's raw bounds.
      return bounds("#v_dwin > path:last-of-type").bottom < bounds("#v_fire").top
        && bounds("#v_dtable [data-furniture-top]").right < bounds("#v_serviceentry rect").left;
    }));
    await hit("portrait");
    await hit("portrait");
    await view("v_portrait", "turned");
    await hit("portrait");
    await view("v_portrait", "fallen");
    await continued("diningroom");
    await view("v_portrait", "fallen");
    await shot("broken-picture");

    await travel("serviceentry", "servicepassage");
    assert.equal(await page.locator("#fx-lights [data-fx=light]").count(), 1);
    await travel("linen", "linenroom");
    await travel("backlanding", "gallery");
    await travel("gbath", "bathroom");
    await view("v_bcab", "open");
    await hit("bcab");
    await view("v_bcab", "closed");
    await hit("bcab");
    await hit("bcab");
    await view("v_bcab", "closed");
    assert.ok(await page.evaluate(() => State.flag("bathCabinetCracked")));
    await continued("bathroom");
    await shot("cabinet-crack");
    await travel("bback", "gallery");

    await travel("gowest", "frontbedroom");
    assert.ok(await page.evaluate(() => State.flag("portraitDetour")));
    await continued("frontbedroom");
    const layers = page.locator("#v_roomwindow [data-window-depth]");
    assert.ok(await layers.count() >= 2);
    assert.equal(await page.locator('#v_roomwindow [data-window-rain] animateTransform').count(), 0);
    await page.evaluate(() => { Settings.set("reducedMotion", false); Rooms.render(); });
    await page.mouse.move(980, 250);
    await page.waitForFunction(() => [...document.querySelectorAll("#v_roomwindow [data-window-depth]")]
      .every(layer => layer.getAttribute("transform")?.includes("translate")));
    assert.ok(await page.locator('#v_roomwindow [data-window-rain] animateTransform').count());
    await hit("roomwindow");
    assert.ok(await page.evaluate(() => State.flag("frontSashOpen")));
    await page.waitForTimeout(480);
    await shot("front-sash-open");
    await hit("roomwindow");
    assert.equal(await page.evaluate(() => State.flag("frontSashOpen")), false);
    await page.evaluate(() => { Settings.set("reducedMotion", true); Rooms.render(); });
    await travel("roomreturn", "gallery");
    await travel("gowest", "frontbedroom");

    await hit("witnesses");
    await shot("witness-plates");
    const statements = await page.locator(".witness-cards > div").allTextContents();
    const claims = statements.map(statement => {
      const [, speaker, target, claim] = statement.match(/(Brass|Oak|Glass)\s*The (Brass|Oak|Glass) frame (tells the truth|is lying)/);
      return { speaker, target, honest: claim === "tells the truth" };
    });
    const candidates = claims.map(claim => claim.speaker).filter(liar => claims.every(({ speaker, target, honest }) =>
      (speaker !== liar) === ((target !== liar) === honest)));
    assert.equal(candidates.length, 1);
    const forged = candidates[0].toLowerCase();
    const pick = id => page.locator(`[data-forged="${id}"]`).click();
    await pick(forged !== "brass" ? "brass" : "glass");
    assert.match(await page.locator(".witness-board [role=status]").innerText(), /snaps back/);
    await pick(forged);
    assert.match(await page.locator(".popup-head").last().innerText(), /THE WEST DOORWAY/);
    await close();
    await travel("roomreturn", "landing");
    await travel("gogallery", "gallery");
    await travel("gowest", "westbedroom");
    await hit("register");
    const lines = await page.locator(".vacancy-register tbody tr").allTextContents();
    const records = lines.map(line => {
      const [, strip, hour, minute, rate, direction] = line.match(/([A-E])\s*(\d+):(\d+) PM\s*(\d+) min (fast|slow)/);
      return { strip, actual: +hour * 60 + +minute + (direction === "slow" ? +rate : -rate) };
    });
    const matching = records.filter(record => record.actual > 8 * 60 + 16);
    assert.equal(matching.length, 1);
    const answer = matching[0];
    const choose = id => page.locator(`[data-test-strip="${id}"]`).click();
    await choose(records.find(record => record !== answer).strip);
    assert.match(await page.locator(".vacancy-register [role=status]").innerText(), /Corrected time/);
    await choose(answer.strip);
    assert.match(await page.locator(".popup-body").last().innerText(), /8:17/);
    await close();
    await continued("westbedroom");
    assert.ok(await page.evaluate(() => State.flag("vacancyRegister")));
    await shot("west-bedroom-detail");
    await travel("roomreturn", "gallery");
    await travel("gback", "landing");
    await travel("gofront", "frontbedroom");
    await travel("roomreturn", "landing");

    await page.evaluate(() => {
      State.setRoom("basement");
      State.setFlag("basementPower");
      Rooms.render();
      window.savedRandom = Math.random;
      Math.random = () => .15;
    });
    await travel("projectionentry", "projection");
    await hit("diagnostic");
    await page.evaluate(() => { Math.random = window.savedRandom; delete window.savedRandom; });
    const monitor = page.locator(".signal-run canvas");
    const status = page.locator(".signal-message");
    await monitor.focus();
    const samples = () => monitor.evaluate(el => {
      const ctx = el.getContext("2d");
      return new Set(ctx.getImageData(8, 10, 290, 193).data).size;
    });
    await page.waitForFunction(() => document.querySelector(".signal-run canvas")
      .getContext("2d").getImageData(13, 13, 1, 1).data[0] > 0);
    assert.ok(await samples() > 40);
    await shot("signal-test");
    await page.keyboard.press("Space");
    await page.waitForFunction(() => document.querySelector("[data-relays]").textContent === "Relays 1/2");
    assert.match(await status.innerText(), /Relay A/);
    await page.waitForTimeout(530);
    await page.getByRole("button", { name: "Pulse", exact: true }).click();
    await page.waitForFunction(() => document.querySelector(".signal-message").textContent.includes("recoils"));
    await shot("signal-pulse");
    await page.waitForSelector('.signal-run[data-run-state="failed"]', { timeout: 18000 });
    await page.getByRole("button", { name: "Restart test" }).click();
    await page.waitForSelector('.signal-run[data-run-state="running"]');
    assert.match(await page.locator("[data-integrity]").innerText(), /4\/4/);
    await close();
    await room("projection");
    assert.equal(await page.locator(".signal-run").count(), 0);

    const touch = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    await touch.addInitScript(() => { window.__QA__ = true; });
    const mobile = await touch.newPage();
    mobile.on("pageerror", error => errors.push(error.message));
    await mobile.goto(process.env.HOUSE17_QA_URL || "http://localhost:3000");
    await mobile.locator("#loader").waitFor({ state: "hidden" });
    await mobile.evaluate(() => {
      Settings.set("reducedMotion", true);
      Settings.set("fog", false);
      Game.newGame();
      State.setRoom("projection");
      Rooms.render();
    });
    await mobile.locator('[data-hs="diagnostic"]').tap();
    assert.ok(await mobile.evaluate(() => {
      const body = document.querySelector(".signal-panel .popup-body").getBoundingClientRect();
      const controls = document.querySelector(".signal-controls").getBoundingClientRect();
      const view = document.querySelector(".signal-run canvas").getBoundingClientRect();
      return controls.bottom <= body.bottom + 1 && view.bottom <= body.bottom + 1;
    }));
    await mobile.getByRole("button", { name: "Pulse", exact: true }).tap();
    await mobile.waitForFunction(() => document.querySelector("[data-relays]").textContent === "Relays 1/2");
    await mobile.screenshot({ path: `${out}/signal-touch.png` });
    await touch.close();
    assert.deepEqual(errors, []);
    console.log("PASS: 19 Standard locations, " + inventory.data.length + " inspected registered rooms, " + doors.length + " door ratios, loop, both puzzles, prop state, vector depth and rainfall, keyboard and touch pulses, and replay.");
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
