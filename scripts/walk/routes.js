"use strict";

const assert = require("node:assert/strict");

async function setRange(workbench, name, value) {
  const slider = workbench.locator(`input[name="${name}"]`);
  const { min, max, step } = await slider.evaluate(input => ({ min: +input.min, max: +input.max, step: +input.step || 1 }));
  const fromMin = (value - min) / step;
  const fromMax = (max - value) / step;
  await slider.press(fromMin <= fromMax ? "Home" : "End");
  for (let i = 0; i < Math.min(fromMin, fromMax); i++) await slider.press(fromMin <= fromMax ? "ArrowRight" : "ArrowLeft");
  assert.equal(Number(await slider.inputValue()), value);
}

function bench(page, id) { return page.locator(`[data-workbench="${id}"]`); }

async function next(workbench, readySelector) {
  await workbench.locator("[data-work-next]").click();
  if (readySelector) await workbench.locator(readySelector).first().waitFor();
  else await workbench.waitFor({ state: "hidden" });
}

async function delivery(page, shot) {
  const work = bench(page, "route");
  await work.locator('select[name="plate"]').selectOption("18");
  await work.locator("[data-check-route]").click();
  assert.match(await work.locator(".work-response").innerText(), /street order/);
  await work.locator('select[name="plate"]').selectOption("17");
  await setRange(work, "left", 40);
  await setRange(work, "right", 60);
  assert.match(await work.getByRole("img").getAttribute("aria-label"), /380 centimetres/);
  await shot(page, "walk-route-stops");
  await work.locator("[data-check-route]").click();
  await next(work, "[data-pot]");
  await work.locator('[data-pot="C"]').click();
  await setRange(work, "offset", 115);
  await shot(page, "walk-route-lamp");
  await work.locator("[data-check-pot]").click();
  await next(work, '[name="light"]');
  await work.locator('[name="light"]').selectOption("left");
  assert.match(await work.getByRole("status").innerText(), /6:19/);
  await work.locator('[name="mark"]').selectOption("M");
  await work.locator('[name="minute"]').fill("19");
  await shot(page, "walk-route-carbon");
  await work.locator("[data-check-carbon]").click();
  await next(work);
}

async function kitchen(page, hit, shot) {
  await hit(page, "scale");
  const work = bench(page, "scale");
  for (let i = 0; i < 2; i++) await work.locator('[data-bottle="1"]').click();
  for (let i = 0; i < 3; i++) await work.locator('[data-roll="1"]').click();
  await shot(page, "walk-loaded-scale");
  await work.locator("[data-check-reserve]").click();
  await next(work, "[data-weigh]");
  await work.locator("[data-weigh]").click();
  assert.match(await work.locator(".work-response").innerText(), /1,125 g/);
  await work.locator('[data-pan="dish"]').click();
  await work.locator("[data-lid]").click();
  await work.locator("[data-food]").click();
  await work.locator("[data-zero]").click();
  await work.locator("[data-food]").click();
  assert.match(await work.locator("output").innerText(), /^300 g/);
  await shot(page, "walk-tare-dish");
  await work.locator("[data-weigh]").click();
  await next(work);
}

async function service(page, hit, shot) {
  await hit(page, "servingslip");
  const work = bench(page, "service");
  await work.locator('[data-meal="Stew"]').click();
  await work.locator('[data-setting="3"]').click();
  assert.match(await work.getByRole("status").innerText(), /porcelain rings/);
  await work.locator('[data-setting="5"]').click();
  await shot(page, "walk-tin-setting");
  await work.locator("[data-log-service]").click();
  await next(work);
}

async function receiver(page, hit, shot) {
  const travel = async (id, destination) => { await hit(page, id); await room(page, destination); };
  await travel("godown", "hallway");
  await travel("udoor", "basement");
  await hit(page, "receiver");
  const work = bench(page, "receiver");
  await work.locator("[data-play-call]").click();
  await setRange(work, "hall", -2);
  await setRange(work, "kitchen", 3);
  await shot(page, "walk-intake-aligned");
  await work.locator("[data-register-call]").click();
  await next(work, '[name="study"]');
  await setRange(work, "study", 1);
  await setRange(work, "backup", 19);
  await work.locator("select").selectOption("Case sleeve");
  await shot(page, "walk-return-print");
  await work.locator("[data-file-return]").click();
  await next(work, "[data-glass]");
  await work.locator("[data-glass]").click();
  assert.match(await work.getByRole("img").getAttribute("aria-label"), /rises with the glass/);
  await work.locator('[name="stamps"]').selectOption("4");
  await work.locator('[name="surface"]').selectOption("Glass");
  await shot(page, "walk-lift-inspection-glass");
  await work.locator("[data-log-plate]").click();
  await next(work);
  await travel("goup", "hallway");
  await travel("goup", "landing");
}

async function close(page) {
  await page.keyboard.press("Escape");
  await page.locator(".popup-overlay.closing").last().waitFor({ state: "hidden" });
}

function room(page, expected) {
  return page.waitForFunction(room =>
    document.getElementById("stage").dataset.room === room && !document.querySelector("#fader.on"), expected);
}

async function westRooms(page, hit, shot) {
  const travel = async (spot, destination) => {
    await hit(page, spot);
    await room(page, destination);
  };
  await travel("gogallery", "gallery");
  await travel("gowest", "frontbedroom");
  await shot(page, "walk-west-loop");
  await travel("roomreturn", "gallery");
  await travel("gowest", "frontbedroom");
  await hit(page, "witnesses");
  const lines = await page.locator(".witness-cards > div").allTextContents();
  const claims = lines.map(line => {
    const [, speaker, target, claim] = line.match(/(Brass|Oak|Glass)\s*The (Brass|Oak|Glass) frame (tells the truth|is lying)/);
    return { speaker, target, honest: claim === "tells the truth" };
  });
  const liars = claims.map(claim => claim.speaker).filter(liar => claims.every(({ speaker, target, honest }) =>
    (speaker !== liar) === ((target !== liar) === honest)));
  assert.equal(liars.length, 1);
  await shot(page, "walk-witnesses");
  await page.locator(`[data-forged="${liars[0].toLowerCase()}"]`).click();
  await close(page);
  await travel("roomreturn", "landing");
  await travel("gogallery", "gallery");
  await travel("gowest", "westbedroom");
  await hit(page, "roomwindow");
  await shot(page, "walk-west-window");
  await hit(page, "register");
  const rows = await page.locator(".vacancy-register tbody tr").allTextContents();
  const late = rows.map(row => {
    const [, strip, hour, minute, rate, direction] = row.match(/([A-E])\s*(\d+):(\d+) PM\s*(\d+) min (fast|slow)/);
    return { strip, actual: +hour * 60 + +minute + (direction === "slow" ? +rate : -rate) };
  }).filter(record => record.actual > 8 * 60 + 16);
  assert.equal(late.length, 1);
  await shot(page, "walk-register");
  await page.locator(`[data-test-strip="${late[0].strip}"]`).click();
  await close(page);
  await hit(page, "surveyfolio");
  const work = bench(page, "folio");
  await work.locator("[data-overlay]").click();
  await work.locator('[data-turn="1"]').click();
  await shot(page, "walk-window-overlay");
  await work.locator("[data-check-window]").click();
  await next(work, "[data-cut-linen]");
  for (const cut of ["sheet", "slip", "slip", "seam"]) await work.locator(`[data-cut-linen="${cut}"]`).click();
  assert.match(await work.locator("output").innerText(), /160 cm/);
  await shot(page, "walk-linen-bolt");
  await work.locator("[data-check-linen]").click();
  await next(work, '[name="corrected"]');
  await work.locator('[name="corrected"]').selectOption("17");
  await work.locator('[name="reports"]').selectOption("4");
  await work.locator("[data-log-register]").click();
  await next(work);
  await travel("roomreturn", "gallery");
  await travel("gback", "landing");
}

async function archive(page, hit, shot) {
  await hit(page, "intakeledger");
  const work = bench(page, "archive");
  await setRange(work, "rail", 38);
  await setRange(work, "equipment", 33);
  await shot(page, "walk-archive-clearance");
  await work.locator("[data-check-clearance]").click();
  await next(work, "[data-leaf]");
  await work.locator('[data-leaf="trace"]').click();
  await work.locator("[data-reverse-leaf]").click();
  assert.match(await work.getByRole("img").getAttribute("aria-label"), /smooth ink circles/);
  await shot(page, "walk-duplicate-leaf");
  await work.locator('[data-sorting-slot="copy"]').click();
  for (const [leaf, slot] of [["dawn", "light"], ["rain", "heavy"]]) {
    await work.locator(`[data-leaf="${leaf}"]`).click();
    await work.locator("[data-unframe]").click();
    await work.locator(`[data-sorting-slot="${slot}"]`).click();
  }
  await work.locator("[data-commit-sort]").click();
  await next(work, "[data-route-tag]");
  for (const index of [0, 1, 2]) await work.locator(`[data-route-tag="${index}"]`).click();
  await shot(page, "walk-return-route");
  await work.locator("[data-approve-route]").click();
  await next(work);
}

async function circuit(page, shot) {
  const canvas = page.locator(".signal-run canvas");
  const snapshot = () => page.evaluate(() => document.querySelector(".signal-run").signalSnapshot());
  const waitFor = (predicate, data, timeout = 9500) => page.waitForFunction(predicate, data, { timeout });
  const angle = (dx, dy) => Math.atan2(dy, dx);

  async function face(heading) {
    const { player } = await snapshot();
    const turn = Math.atan2(Math.sin(heading - player.angle), Math.cos(heading - player.angle));
    if (Math.abs(turn) < .04) return;
    const rect = await canvas.boundingBox();
    const x = turn > 0 ? rect.x + 13 : rect.x + rect.width - 13;
    const y = rect.y + rect.height * .52;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + turn / .008, y, { steps: 12 });
    await page.mouse.up();
    await waitFor(target => {
      const { angle: current } = document.querySelector(".signal-run").signalSnapshot().player;
      return Math.abs(Math.atan2(Math.sin(target - current), Math.cos(target - current))) < .065;
    }, heading, 2000);
  }

  async function move(x, y) {
    const { player } = await snapshot();
    if (Math.hypot(player.x - x, player.y - y) < .13) return;
    await face(angle(x - player.x, y - player.y));
    await page.keyboard.down("w");
    try {
      await waitFor(([x, y]) => {
        const { player, status } = document.querySelector(".signal-run").signalSnapshot();
        return status === "failed" || Math.hypot(player.x - x, player.y - y) < .14;
      }, [x, y]);
      assert.notEqual((await snapshot()).status, "failed");
    } finally {
      await page.keyboard.up("w");
    }
  }

  async function fire() {
    await waitFor(() => document.querySelector(".signal-run").signalSnapshot().cooldown <= 0);
    await canvas.focus();
    await page.keyboard.press("Space");
  }

  async function defeat(index) {
    for (let i = 0; i < 7; i++) {
      await waitFor(() => document.querySelector(".signal-run").signalSnapshot().cooldown <= 0);
      const { player, enemies } = await snapshot();
      const target = enemies[index];
      if (!target.integrity) return;
      await face(angle(target.x - player.x, target.y - player.y));
      await fire();
    }
    assert.equal((await snapshot()).enemies[index].integrity, 0);
  }

  await canvas.focus();
  await shot(page, "walk-signal-entrance");
  await move(3.45, 5.5);
  await waitFor(() => document.querySelector(".signal-run").signalSnapshot().enemies[0].prep > 0);
  await page.keyboard.down("s");
  await page.keyboard.down("Shift");
  await waitFor(() => document.querySelector(".signal-run").signalSnapshot().dodgeCooldown > 0);
  await page.keyboard.up("Shift");
  await page.keyboard.up("s");
  await waitFor(() => document.querySelector(".signal-run").signalSnapshot().dodgeFor <= 0);
  assert.equal((await snapshot()).integrity, 4);
  await shot(page, "walk-signal-dodge");
  await page.waitForSelector('.signal-run[data-run-state="failed"]', { timeout: 26000 });
  await shot(page, "walk-signal-lost");
  await page.getByRole("button", { name: "Restart test" }).click();

  await fire();
  await waitFor(() => document.querySelector(".signal-run").signalSnapshot().tuned[0]);
  await defeat(0);
  await shot(page, "walk-fault-defeated");
  await move(1.55, 9.5);
  await move(8.5, 9.5);
  await move(8.5, 5.5);
  await defeat(1);
  await face(0);
  await fire();
  await waitFor(() => document.querySelector(".signal-run").signalSnapshot().tuned.every(Boolean));
  await shot(page, "walk-two-relays");
  await move(8.5, 9.5);
  await move(13.5, 9.5);
  await face(-Math.PI / 2);
  await page.keyboard.down("w");
  await page.waitForSelector('.signal-run[data-run-state="complete"]', { timeout: 12000 });
  await page.keyboard.up("w");
  assert.ok(await page.evaluate(() => State.flag("signalRunComplete")));
  await shot(page, "walk-signal-exit");
  await close(page);
}

async function cutFrames(page, hit, shot) {
  await hit(page, "projectionentry");
  await room(page, "projection");
  await hit(page, "cans");
  await hit(page, "selector");
  const slots = page.locator(".annex-order select");
  for (const [index, frame] of ["Place", "Name", "Door"].entries()) await slots.nth(index).selectOption(frame);
  await page.getByRole("button", { name: "Run the frames" }).click();
  await shot(page, "walk-selector");
  await close(page);
  await hit(page, "vault");
  await room(page, "vault");
  await hit(page, "ledger");
  await shot(page, "walk-duplicate-log");
  await close(page);
  await hit(page, "loupe");
  const loupe = bench(page, "loupe");
  await loupe.locator('[data-negative="family"]').click();
  await loupe.locator("[data-lamp]").click();
  await loupe.locator("[data-check-negative]").click();
  assert.match(await loupe.locator(".work-response").innerText(), /fails one/);
  await shot(page, "walk-cropped-strip");
  await loupe.locator('[data-negative="contact"]').click();
  for (let i = 0; i < 2; i++) await loupe.locator('[data-slide-negative="1"]').click();
  assert.match(await loupe.getByRole("img").getAttribute("aria-label"), /Property 17, vacant/);
  await shot(page, "walk-uncropped-strip");
  await loupe.locator("[data-check-negative]").click();
  await next(loupe);
  await hit(page, "projection");
  await room(page, "projection");
  await hit(page, "timingpanel");
  const timing = bench(page, "timing");
  await setRange(timing, "segment", 30);
  await timing.locator("select").selectOption("2.5");
  await shot(page, "walk-shutter-hold");
  await timing.locator("[data-run-shutter]").click();
  await next(timing, "[data-pulse-timing]");
  await setRange(timing, "relay", 24);
  await setRange(timing, "gate", 36);
  await shot(page, "walk-relay-timing");
  await timing.locator("[data-pulse-timing]").click();
  await next(timing);
  await hit(page, "diagnostic");
  await circuit(page, shot);
  await hit(page, "basement");
  await room(page, "basement");
}

async function splicer(page, shot) {
  await page.locator('[data-survey-station="splicer"]').click();
  const work = bench(page, "splicer");
  await setRange(work, "cut", 48);
  await shot(page, "walk-trim-frame");
  await work.locator("[data-set-trim]").click();
  await next(work, "[data-contact-overlay]");
  await work.locator("[data-contact-overlay]").click();
  await work.locator('[name="minute"]').selectOption("18");
  await work.locator('[name="advance"]').fill("720");
  await shot(page, "walk-whole-print");
  await work.locator("[data-check-proof]").click();
  await next(work, '[name="origin"]');
  await work.locator('[name="origin"]').selectOption("Porch");
  await work.locator('[name="address"]').fill("17");
  await work.locator('[data-destination="register"]').click();
  await shot(page, "walk-sealed-dispatch");
  await work.locator("[data-seal-dispatch]").click();
  await next(work);
}

module.exports = { delivery, kitchen, service, receiver, westRooms, archive, cutFrames, splicer };
