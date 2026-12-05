"use strict";

const assert = require("node:assert/strict");
const popup = page => page.locator(".popup-overlay:not(.closing)").last();
const close = page => popup(page).locator(".popup-close").click();

async function setDial(page, hit, id, instrument, attribute, target, positions) {
  const face = page.locator(instrument);
  for (let i = 0; i < positions; i++) {
    if (await face.getAttribute(attribute) === String(target)) return;
    await hit(page, id);
  }
  assert.equal(await face.getAttribute(attribute), String(target));
}

async function collectDisc(page, hit, shot) {
  await hit(page, "demo-sleeve");
  const turns = Number(await popup(page).locator("[data-demo-turns]").getAttribute("data-demo-turns"));
  assert.ok(turns > 0);
  await shot(page, "walk-demo-sleeve");
  await close(page);
  const rpm = turns * 60 / 10;
  await setDial(page, hit, "demo-regulator", "#v_demo-regulator", "data-demo-rpm", rpm, 4);
  await hit(page, "demo-stylus");
  await shot(page, "walk-demo-regulator");
  await hit(page, "demo-sleeve");
  const ticks = (await popup(page).locator("[data-demo-ticks]").getAttribute("data-demo-ticks")).split(",").map(Number);
  assert.equal(ticks.length, 3);
  await shot(page, "walk-demo-rubbing");
  await close(page);
  return { rpm, ticks };
}

async function restoreLeader(page, hit, shot, ticks) {
  await hit(page, "demo-card");
  const card = popup(page);
  const speeds = (await card.locator("[data-demo-speeds]").getAttribute("data-demo-speeds")).split(",").map(Number);
  const leaders = await card.locator("[data-demo-leader]").evaluateAll(rows => rows.map(row => ({
    name: row.dataset.demoLeader,
    lengths: row.dataset.demoLengths.split(",").map(Number),
  })));
  const solutions = leaders.flatMap(({ name, lengths }) => speeds
    .filter(speed => lengths.every((length, i) => length * 4 === ticks[i] * speed))
    .map(speed => ({ name, speed })));
  assert.equal(solutions.length, 1, "One leader and capstan speed should match every burst");
  const [{ name, speed }] = solutions;
  await shot(page, "walk-demo-card");
  await close(page);
  await setDial(page, hit, "demo-leader", "#v_demo-leader", "data-demo-loaded", name, leaders.length);
  await setDial(page, hit, "demo-capstan", "#v_demo-capstan", "data-demo-cms", speed, speeds.length);
  await shot(page, "walk-demo-tape-loaded");
  await hit(page, "demo-run");
  await page.getByRole("heading", { name: "THE ORIGINAL DEMONSTRATION" }).waitFor();
  assert.match(await popup(page).innerText(), /8:16.*four inspections.*17/s);
  await shot(page, "walk-demo-proof");
  await close(page);
  return { name, speed };
}

module.exports = { collectDisc, restoreLeader };
