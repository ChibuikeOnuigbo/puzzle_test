"use strict";
const assert = require("node:assert/strict");

async function proveCounterfoil(page, hit, shot) {
  await hit(page, "counterfoil");
  const panel = page.getByRole("dialog", { name: "Mara’s counterfoil press" });
  const press = op => panel.locator(`[data-cf="${op}"]`).click();
  for (const op of ["shoe", "stop", "join", "pull"]) await press(op);
  assert.match(await panel.locator('[data-cf-reading="blank"]').innerText(), /2 of 5/);
  await press("proof");
  await press("pull");
  assert.match(await panel.locator('[data-cf-reading="blank"]').innerText(), /1 of 5/);
  assert.equal(await panel.locator('[data-cf-reading="blank"] i[data-contact="1"]').evaluate(mark => [...mark.parentNode.children].indexOf(mark)), 2);
  for (const op of ["left", "right"]) {
    await press(op);
    await press("pull");
  }
  const matches = await panel.locator('[data-cf-reading]:has(i[data-contact="1"])').evaluateAll(rows => rows
    .filter(row => row.querySelectorAll('i[data-contact="1"]').length === 4)
    .map(row => row.dataset.cfReading));
  assert.equal(matches.length, 1);
  await shot(page, "walk-counterfoil-compared");
  await press(matches[0]);
  await press("file");
  await panel.getByText("8:16 · Original counterfoil filed", { exact: true }).waitFor();
  await shot(page, "walk-counterfoil-proof");
  await panel.getByRole("button", { name: "Close", exact: true }).click();
}

module.exports = { proveCounterfoil };
