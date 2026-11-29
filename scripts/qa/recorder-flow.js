const assert = require("node:assert/strict");

async function recorderFlow(page, hit, shot, roomReady, { reload = async () => {}, visitArchive = false } = {}) {
  const dismiss = async () => {
    await page.keyboard.press("Escape");
    await page.locator(".popup-overlay").last().waitFor({ state: "hidden" });
  };
  const report = async (channel, category) => {
    await page.locator(`[data-channel="${channel}"]`).click();
    const description = page.locator(".recorder-description");
    const current = await description.textContent();
    await page.locator('[data-frame="reference"]').click();
    assert.notEqual(await description.textContent(), current);
    await page.locator('[data-frame="current"]').click();
    await page.selectOption("#recorder-category", category);
    await page.getByRole("button", { name: "Record anomaly" }).click();
    assert.match(await page.locator(".recorder-report").innerText(), /Report filed/);
  };

  await hit(page, "mon2");
  await page.locator("[data-map]").click();
  assert.match(await page.locator(".recorder-map").innerText(), /Basement/);
  await page.locator('[data-channel="0"]').click();
  await page.selectOption("#recorder-category", "Figure");
  await page.getByRole("button", { name: "Record anomaly" }).click();
  assert.match(await page.locator("[role=status]").innerText(), /doesn't support/);
  await report(2, "Figure");
  await shot(page, "21-cam3");
  await dismiss();

  await hit(page, "goup");
  await roomReady("hallway");
  await hit(page, "photo");
  assert.match(await page.locator(".popup-head").innerText(), /A PLACE AT THE EDGE/);
  await dismiss();
  await hit(page, "udoor");
  await roomReady("basement");

  await hit(page, "mon1");
  assert.match(await page.locator(".recorder-description").innerText(), /8:18/);
  await report(1, "Time");
  assert.match(await page.locator(".recorder-description").innerText(), /8:19/);
  await shot(page, "21b-cam2-advanced");
  await dismiss();
  await hit(page, "goup");
  await roomReady("hallway");
  await hit(page, "gokitchen");
  await roomReady("kitchen");
  await reload("kitchen");
  assert.equal(await page.evaluate(() => Investigation.value("kitchen")), 19);
  await hit(page, "kclock");
  assert.match(await page.locator(".popup-head").innerText(), /A MINUTE CARRIED FORWARD/);
  await dismiss();
  await hit(page, "goback");
  await roomReady("hallway");
  await hit(page, "udoor");
  await roomReady("basement");

  await hit(page, "mon3");
  await report(3, "Writing");
  await shot(page, "21c-cam4-slip");
  await dismiss();
  await hit(page, "goup");
  await roomReady("hallway");
  await hit(page, "goup");
  await roomReady("landing");
  await hit(page, "gostudy");
  await roomReady("study");
  await hit(page, "type");
  assert.match(await page.locator(".popup-head").innerText(), /A RULE LEFT IN THE RIBBON/);
  await dismiss();
  await hit(page, "sback");
  await roomReady("landing");
  await hit(page, "gochild");
  await roomReady("childroom");
  await hit(page, "cdrawings");
  await page.getByRole("button", { name: "Look at the doorway" }).click();
  assert.equal(await page.evaluate(() => State.flag("roomDeleted_child")), true);
  await shot(page, "21d-retriever");
  await hit(page, "cback");
  assert.equal(await page.evaluate(() => Investigation.encounter()), "pursuit");
  await shot(page, "21d2-pursuit");
  await hit(page, "bed");
  assert.equal(await page.evaluate(() => Investigation.encounter()), "hidden");
  if (await reload("childroom")) {
    assert.equal(await page.evaluate(() => Investigation.encounter()), "hidden");
    await hit(page, "bed");
  }
  await page.getByRole("button", { name: "Hold still" }).click();
  await hit(page, "cback");
  await roomReady("landing");
  await reload("landing");
  if (visitArchive) {
    await hit(page, "godown");
    await roomReady("hallway");
    await hit(page, "gokitchen");
    await roomReady("kitchen");
    await hit(page, "godining");
    await roomReady("diningroom");
    assert.equal(await page.locator('#v_shelves').count(), 1);
    assert.equal(await page.locator('[data-hs="dtable"]').count(), 0);
    await shot(page, "21d3-dining-archive");
    await hit(page, "dback");
    await roomReady("kitchen");
    await hit(page, "goback");
    await roomReady("hallway");
    await hit(page, "goup");
    await roomReady("landing");
  }
  assert.equal(await page.locator('[data-hs="gochild"]').count(), 0);
  assert.equal(await page.locator('[data-hs="chwall"]').count(), 1);
  await hit(page, "chwall");
  await knock(page, ["long", "short", "short"]);
  await page.waitForFunction(() => !document.querySelector("#wseq").textContent);
  assert.equal(await page.evaluate(() => State.flag("roomDeleted_child")), true);
  await knock(page);
  await page.waitForFunction(() => Investigation.ready());
  await roomReady("landing");
  assert.equal(await page.locator('[data-hs="gochild"]').count(), 1);
  await shot(page, "21e-restored");
  await hit(page, "godown");
  await roomReady("hallway");
  await hit(page, "udoor");
  await roomReady("basement");
  assert.deepEqual(await page.evaluate(() => ({ ...State.get().investigation.cases })), {
    hallway: "confirmed", kitchen: "confirmed", study: "confirmed",
  });
}

async function knock(page, pattern = ["short", "short", "long"]) {
  for (const beat of pattern) await page.locator(`.knock-btn[data-t="${beat}"]`).click();
}

async function runReel(page) {
  for (const name of ["Follow the fifth chair", "Follow the hand", "Return to the switches"]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
}

module.exports = { recorderFlow, knock, runReel };
