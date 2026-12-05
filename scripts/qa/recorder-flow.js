const assert = require("node:assert/strict");
const { currentLead } = require("./current-lead");
const { collectorRoute } = require("./collector-route");
const { scanBorrow,setBorrowShoes,act:borrowAct } = require("../walk/borrowed-wall-route");

async function recorderFlow(page, hit, shot, roomReady, { reload = async () => {}, checkLetter = false, walk } = {}) {
  const dismiss = async () => {
    await page.keyboard.press("Escape");
    await page.locator(".popup-overlay").last().waitFor({ state: "hidden" });
  };
  const image = page.locator('[data-view-image="current"]');
  const currentFrame = image.locator("svg");
  const referenceFrame = page.locator('[data-view-image="reference"] svg');
  const description = page.locator(".recorder-description");
  const fullRoom = "0 0 1280 720";
  const report = async (channel, category) => {
    await page.locator(`[data-channel="${channel}"]`).click();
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
  await page.locator("[data-map]").click();
  assert.equal(await description.isVisible(), false);
  await page.locator('[data-channel="0"]').click();
  await page.selectOption("#recorder-category", "Stamp");
  await page.getByRole("button", { name: "Record anomaly" }).click();
  assert.match(await page.locator("[role=status]").innerText(), /doesn't support/);
  await page.locator('[data-channel="2"]').click();
  await page.locator('[data-frame="compare"]').click();
  assert.equal(await currentFrame.locator("[data-inspection-stamp]").count(), 5);
  assert.equal(await referenceFrame.locator("[data-inspection-stamp]").count(), 4);
  assert.match(await currentFrame.locator('[id$="-v_photo"]').getAttribute("id"), /^recording-/);
  assert.equal(await referenceFrame.locator('[id$="-v_mirror"]').count(), 1);
  assert.equal(await currentFrame.locator(".hotspot, animate, animateTransform, animateMotion").count(), 0);
  assert.ok(await page.locator(".recorder-screen").evaluate(screen => {
    const ids = [...screen.querySelectorAll("[id]")].map(element => element.id);
    return new Set(ids).size === ids.length;
  }));
  await shot(page, "21-recorder-compare");
  const bounds = await image.boundingBox();
  await image.click({ position: { x: bounds.width * 545 / 1280, y: bounds.height * 253 / 720 } });
  const zoomed = await currentFrame.getAttribute("viewBox");
  assert.notEqual(zoomed, fullRoom);
  assert.equal(await referenceFrame.getAttribute("viewBox"), zoomed);
  await shot(page, "21-recorder-detail");
  await image.press("ArrowRight");
  assert.notEqual(await currentFrame.getAttribute("viewBox"), zoomed);
  assert.equal(await currentFrame.getAttribute("viewBox"), await referenceFrame.getAttribute("viewBox"));
  await page.getByRole("button", { name: "Full room", exact: true }).click();
  assert.equal(await currentFrame.getAttribute("viewBox"), fullRoom);
  await page.locator(".recorder-transcript summary").click();
  assert.match(await description.innerText(), /fifth stamp/);
  await page.locator(".recorder-transcript summary").click();
  await report(2, "Stamp");
  await shot(page, "21-cam3");
  await dismiss();

  await hit(page, "goup");
  await roomReady("hallway");
  await hit(page, "photo");
  assert.match(await page.locator(".popup-head").innerText(), /A STAMP AT THE EDGE/);
  await dismiss();
  await hit(page, "udoor");
  await roomReady("basement");

  await hit(page, "mon1");
  assert.match(await description.textContent(), /8:18/);
  assert.equal(await currentFrame.locator('[id$="-v_kclock"], [id$="-v_fridge"]').count(), 2);
  await report(1, "Time");
  assert.match(await description.textContent(), /8:19/);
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
  assert.match(await currentFrame.locator('[id$="-v_type"] text').textContent(), /THE BED HIDES YOU/);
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
  if (walk) await walk.beforeDeletion();
  await hit(page, "gochild");
  await roomReady("childroom");
  await hit(page, "cdrawings");
  await page.getByRole("button", { name: "Look at the doorway" }).click();
  assert.equal(await page.evaluate(() => State.flag("roomDeleted_child")), true);
  await page.locator(".pixel-room-image").waitFor();
  await shot(page, "21d-retriever");
  await hit(page, "cback");
  assert.equal(await page.evaluate(() => Investigation.encounter()), "pursuit");
  await shot(page, "21d2-pursuit");
  if (walk) {
    await hit(page, "cback");
    assert.equal(await page.evaluate(() => Investigation.encounter()), "caught");
    await shot(page, "walk-bedroom-caught");
    await page.getByRole("button", { name: "Retry the escape" }).click();
    await page.locator(".popup-overlay").last().waitFor({ state: "hidden" });
  }
  await hit(page, "bed");
  assert.equal(await page.evaluate(() => Investigation.encounter()), "hidden");
  if (await reload("childroom")) {
    assert.equal(await page.evaluate(() => Investigation.encounter()), "hidden");
    await hit(page, "bed");
  }
  if (walk) await shot(page, "walk-under-bed");
  await page.getByRole("button", { name: "Hold still" }).click();
  await hit(page, "cback");
  if (await page.evaluate(() => CollectorRun.active())) await collectorRoute(page, hit, shot, roomReady);
  await roomReady("landing");
  await reload("landing");
  assert.equal(await page.locator('[data-hs="gochild"]').count(), 0);
  assert.equal(await page.locator('[data-hs="chwall"]').count(), 1);
  await hit(page, "chwall");
  assert.match(await page.locator(".popup-head").innerText(), /THE WALL HOLDS/);
  assert.equal(await page.locator(".knock-btn").count(), 0);
  await dismiss();

  const travel = async (id, room) => {
    await hit(page, id);
    await roomReady(room);
  };
  const collect = async (id, title) => {
    await hit(page, id);
    assert.match(await page.locator(".popup-head").innerText(), title);
    await dismiss();
  };

  await travel("godown", "hallway");
  await travel("gokitchen", "kitchen");
  await travel("godining", "diningroom");
  assert.equal(await page.locator("#v_shelves").count(), 1);
  assert.equal(await page.locator('[data-hs="dtable"]').count(), 0);
  await shot(page, "21d3-dining-archive");
  const withFinder = await page.evaluate(()=>BorrowedWall.pending());
  let borrowSill, borrowJamb;
  if (withFinder) await borrowAct(page,"part").click();
  if (walk) {
    await hit(page, "shelves");
    await shot(page, "walk-archive-shelves");
    if(await page.locator(".popup-overlay:not(.closing)").count())await dismiss();
  }
  await hit(page, "skytray");
  await page.getByRole("button", { name: "Read routing slip" }).click();
  assert.match(await page.locator(".sky-tray [role=status]").innerText(), /Collect all three/);
  await dismiss();
  await collect("dwin", /DAWN TRACING/);
  await collect("mbox2", /RAIN TRACING/);
  assert.match(await currentLead(page), /2\/3/);

  await travel("serviceentry", "servicepassage");
  if (walk) {
    await hit(page, "board");
    await shot(page, "walk-serving-board");
    await dismiss();
  }
  await travel("linen", "linenroom");
  if(withFinder){await borrowAct(page,"part").click();borrowSill=await scanBorrow(page,undefined,shot);}
  if (walk) {
    await hit(page, "cloth");
    await shot(page, "walk-linen-seam");
    await dismiss();
  }
  await travel("backlanding", "gallery");
  await travel("gbath", "bathroom");
  await reload("bathroom");
  await collect("bwin", /SEA TRACING/);
  await travel("bback", "gallery");
  await travel("linenentry", "linenroom");
  await travel("service", "servicepassage");
  await travel("dining", "diningroom");
  await hit(page, "skytray");
  const marks = await page.locator("[data-sky-slot] > span").allTextContents();
  const tracings = await page.locator("[data-sky-trace]").evaluateAll(cards => cards.map(card =>
    ({ id: card.dataset.skyTrace, detail: card.querySelector("span").textContent.toLowerCase() })));
  const matches = marks.map(mark => tracings.filter(trace => trace.detail.includes(mark.split(" · ")[0].toLowerCase())));
  assert.ok(matches.every(matchesForTag => matchesForTag.length === 1));
  const solution = matches.map(([trace]) => trace.id);
  assert.equal(new Set(solution).size, 3);
  const fit = async (index, trace) => {
    await page.locator(`[data-sky-slot="${index}"]`).click();
    await page.locator(`[data-sky-trace="${trace}"]`).click();
  };
  await fit(0, solution[0]);
  await fit(1, solution[2]);
  await fit(2, solution[1]);
  await page.getByRole("button", { name: "Read routing slip" }).click();
  assert.match(await page.locator(".sky-tray [role=status]").innerText(), /1 of 3 tags fit/);
  if (await reload("diningroom")) await hit(page, "skytray");
  assert.match(await page.locator('[data-sky-slot="0"]').innerText(), /Sea tracing/);
  assert.match(await page.locator('[data-sky-slot="1"]').innerText(), /Dawn tracing/);
  await fit(1, solution[1]);
  await fit(2, solution[2]);
  await shot(page, "21d4-sky-tray");
  await page.getByRole("button", { name: "Read routing slip" }).click();
  assert.match(await page.locator(".popup-overlay").last().innerText(), /RAIN · BED · UPSTAIRS CORRIDOR/);
  await dismiss();
  await hit(page, "skytray");
  assert.match(await page.locator(".popup-head").innerText(), /THE BED'S ROUTING SLIP/);
  await dismiss();
  if (walk) await walk.archiveBench();
  if(withFinder) borrowJamb=await scanBorrow(page,undefined,shot);
  await travel("serviceentry", "servicepassage");
  await travel("linen", "linenroom");
  await travel("backlanding", "gallery");
  await travel("gback", "landing");
  await hit(page, "chwall");
  if(withFinder){
    await setBorrowShoes(page,borrowJamb,borrowSill);
    await shot(page,"walk-borrowed-wall");
    await borrowAct(page,"commit").click();
    await page.locator("[data-borrow-restored-seam]").waitFor();
    await hit(page,"chwall");
  }
  const rubbing = page.locator("[data-negative-space]");
  if (await rubbing.isVisible()) {
    const pin = rubbing.locator("[data-pin-jamb]");
    await rubbing.locator('[name="jamb"]').selectOption("right");
    await rubbing.locator('[name="break"]').selectOption("left");
    await pin.click();
    assert.match(await rubbing.getByRole("status").innerText(), /blind impression/);
    await rubbing.getByRole("button", { name: "Blind impression" }).click();
    await pin.click();
    assert.match(await rubbing.getByRole("status").innerText(), /spaced far apart/);
    await rubbing.locator('[name="jamb"]').selectOption("left");
    await pin.click();
    assert.match(await rubbing.getByRole("status").innerText(), /lower edge/);
    await rubbing.locator('[name="break"]').selectOption("right");
    await shot(page, "walk-negative-space");
    await pin.click();
    await rubbing.getByRole("button", { name: "Give the return signal" }).click();
  }
  await knock(page, ["long", "short", "short"]);
  await page.getByRole("status").filter({ hasText: "That rhythm did not fit" }).waitFor();
  assert.equal(await page.evaluate(() => State.flag("roomDeleted_child")), true);
  await knock(page);
  await page.waitForFunction(() => Investigation.ready());
  await roomReady("landing");
  assert.equal(await page.locator('[data-hs="gochild"]').count(), 1);
  await shot(page, "21e-restored");
  if (walk?.transferTrail) {
    await walk.transferTrail();
    await travel("dback", "kitchen");
    await travel("goback", "hallway");
  } else if (checkLetter) {
    await travel("gogallery", "gallery");
    await travel("linenentry", "linenroom");
    await travel("service", "servicepassage");
    await travel("dining", "diningroom");
    assert.equal(await page.locator("#v_shelves").count(), 0);
    if (!await page.locator('[data-hs="letter"]').count()) await hit(page, "sideboard");
    await hit(page, "letter");
    assert.match(await page.locator(".popup-body").innerText(), /Four checks show an empty property/);
    await dismiss();
    await travel("dback", "kitchen");
    await travel("goback", "hallway");
  } else {
    await travel("godown", "hallway");
  }
  await hit(page, "udoor");
  await roomReady("basement");
  assert.deepEqual(await page.evaluate(() => ({ ...State.get().investigation.cases })), {
    hallway: "confirmed", kitchen: "confirmed", study: "confirmed",
  });
}

async function knock(page, pattern = ["short", "short", "long"]) {
  for (const beat of pattern) await page.locator(`.knock-btn[data-t="${beat}"]`).click();
}

async function runReel(page, shot) {
  const missing = page.locator("[data-missing-minute]");
  if (await missing.count()) {
    const carrier=await page.evaluate(()=>MinuteCarrier.enabled());
    const pairs=carrier?[[1,0],[2,0]]:[[1,0],[2,0],[1,2]];
    for (const [index, pair] of pairs.entries()) {
      const frame = page.locator(`[data-missing-minute="${index}"]`);
      for (const object of [0,1,2]) await frame.locator(`[data-minute-object="${object}"]`).click();
      for (const [n, answer] of pair.entries()) await frame.locator(`[name="proof${n}"]`).selectOption(String(answer));
      await frame.getByRole("button", { name: "File this frame" }).click();
    }
    if(carrier) await require("../walk/minute-carrier-route").minuteCarrierRoute(page,shot);
    return;
  }
  for (const name of ["Follow the extra stamp", "Follow the red line", "Return to the switches"]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
}

module.exports = { recorderFlow, knock, runReel };
