"use strict";

const assert = require("node:assert/strict");

const answers = {
  delivery: [[17, 380], ["C", 115], [19, "M"]],
  inventory: [[2, 3], [1125, 300], ["Stew", 5]],
  reference: [[17, 17], [17, 19], [4, "Glass"]],
  west: [["Clockwise", "Below"], [220, 160], [17, 4]],
  archive: [[38, 33], [130, 185], ["Service Passage", "Linen Room", "Back Landing"]],
  cut: [["Contact strip", 4], [30, 2.5], [24, 36]],
  splice: [[48, 4], [18, 720], ["Porch", 17]],
};
async function file(page, id, shot) {
  const sheet = page.locator(`[data-survey-file="${id}"]`);
  await sheet.waitFor();
  assert.doesNotMatch(await sheet.innerText(), /Collect the field records/);
  for (const [i, fields] of answers[id].entries()) {
    const form = sheet.locator(`form[data-survey-case="${i}"]`);
    await form.waitFor();
    if (i === 0) await page.waitForTimeout(3200);
    if (id === "delivery" && i === 0) {
      await form.locator('[name="field0"]').fill("18");
      await form.locator('[name="field1"]').fill("380");
      await form.getByRole("button", { name: "File deduction" }).click();
      assert.match(await sheet.getByRole("status").innerText(), /disagree/);
      await shot(page, "survey-wrong-deduction");
    }
    for (const [index, answer] of fields.entries()) {
      const field = form.locator(`[name="field${index}"]`);
      if (typeof answer === "number") await field.fill(String(answer));
      else await field.selectOption(answer);
    }
    await page.waitForTimeout(675);
    await form.getByRole("button", { name: "File deduction" }).click();
    await page.waitForTimeout(850);
    await sheet.locator("[data-survey-next]").click();
  }
  await sheet.waitFor({ state: "hidden" });
}

async function journal(page, id, shot) {
  await page.locator("#btn-notes").click();
  await page.locator("[data-open-survey]").click();
  await file(page, id, shot);
  await close(page);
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
  await journal(page, "west", shot);
  await travel("roomreturn", "gallery");
  await travel("gback", "landing");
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
  await hit(page, "family");
  await page.getByRole("button", { name: "Read under the lamp" }).click();
  await shot(page, "walk-cropped-strip");
  await close(page);
  await hit(page, "contact");
  await page.getByRole("button", { name: "Read under the lamp" }).click();
  await shot(page, "walk-uncropped-strip");
  await close(page);
  await hit(page, "projection");
  await room(page, "projection");
  await hit(page, "diagnostic");
  await circuit(page, shot);
  await journal(page, "cut", shot);
  await hit(page, "basement");
  await room(page, "basement");
}

module.exports = { file, journal, westRooms, cutFrames };
