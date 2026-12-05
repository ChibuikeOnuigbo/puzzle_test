"use strict";

const assert = require("node:assert/strict");
const { create } = require("./capture");
const { sealDispatch, secondDelivery, finishCustody } = require("./routes");

async function recordAlternate(browser, { storageState, url, hit, shot }) {
  const capture = await create(browser, { storageState, alternate: true });
  const page = await capture.context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url);
  await capture.start(page);
  await page.locator("#btn-continue").click();
  await page.waitForFunction(() => document.getElementById("stage").dataset.room === "memory" && !document.querySelector("#fader.on"));
  await hit(page, "bed");
  await sealDispatch(page, shot, "sleeve");
  await hit(page, "machine");
  await page.getByRole("button", { name: "PLAY: remember it" }).click();
  const take = await secondDelivery(page, hit, shot, "sleeve");
  await finishCustody(page, hit, shot, take);
  assert.match(await page.locator("#ending").innerText(), /Closing checks filed · 5 of 5/);
  assert.match(await page.locator("[data-return-receipt]").innerText(), /window archive/);
  assert.equal(await page.locator('[data-street-frame] svg [id$="-v_numplate"] text').textContent(), "—");
  assert.deepEqual(errors, []);
  await shot(page, "walk-custody-ending");
  await capture.finish(page);
}

module.exports = { recordAlternate };
