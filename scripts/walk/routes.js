"use strict";

const assert = require("node:assert/strict");
const { currentLead } = require("../qa/current-lead");
const { refugeRoute } = require("./refuge-route");
const { blankTrackRoute } = require("./blank-track-route");
const { foldStairRoute } = require("./fold-stair-route");
const { firstCircuit, returnCircuit } = require("./signal");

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

async function serviceWing(page, hit, shot = async () => {}, beforeHall) {
  const travel = async (id, destination) => { await hit(page, id); await room(page, destination); };
  await travel("gokitchen", "kitchen");
  await travel("godining", "diningroom");
  await travel("serviceentry", "servicepassage");
  await hit(page, "trolley");
  const direction = await page.locator("[data-service-v]").innerText();
  await close(page);
  await travel("linen", "linenroom");
  await hit(page, "iron");
  await page.getByRole("dialog", { name: "BENEATH THE IRON" }).waitFor();
  await close(page);
  await travel("service", "servicepassage");
  await hit(page, "service-proof");
  const turns = ["top","right","bottom","left"].indexOf(direction);
  for (let i = 0; i < turns; i++) await page.locator("[data-turn-mask]").click();
  await page.locator("[data-fit-mask]").click();
  if(await page.evaluate(()=>ChimeRoom.enabled())){
    await require("./physical-chime").visitChimeHall(page,hit,shot);
  }else{
    await page.getByRole("button", { name: "Ring the service chime" }).click();
    const panel = page.locator("[data-service-routes]");
    const wear = await panel.locator("[data-card-wear]").textContent();
    const knock = await panel.locator("[data-card-knock]").textContent();
    let found = false;
    for (let i = 0; i < 3; i++) {
      await panel.locator(`[data-service-door="${i}"]`).click();
      await panel.locator("[data-service-sill]").click();
      await panel.locator("[data-service-knock]").click();
      const evidence = await panel.locator("[data-service-evidence]").innerText();
      if (!evidence.includes(wear + " side") || !evidence.includes(knock)) continue;
      await shot(page, "walk-service-wing");
      await panel.locator("[data-service-cross]").click(); found = true; break;
    }
    assert.equal(found, true);
    const latch=panel.locator("[data-service-close-latch]");
    if(await latch.isVisible()){
      await latch.click();
      await panel.locator("[data-service-take-cover]").click();
    }
  }
  await room(page, "linenroom");
  await hit(page, "service-receipt");
  await page.getByRole("dialog", { name: "MARA’S SERVICE RECEIPT" }).waitFor();
  await close(page);
  if (await page.locator('.hotspot[data-hs="cage-entry"]').count()) return dispatchCage(page, hit, shot, beforeHall);
  await travel("service", "servicepassage");
  await travel("dining", "diningroom");
  await travel("dback", "kitchen");
  await travel("goback", "hallway");
}

async function dispatchCage(page, hit, shot = async () => {}, beforeHall) {
  await hit(page, "cage-entry"); await room(page, "dispatchcage");
  await hit(page, "cage-frame");
  await page.getByRole("dialog", { name: "THE DISPATCH PRESS FRAME" }).waitFor();
  await close(page);
  await hit(page, "cage-carbon");
  const edge = await page.locator("[data-carbon-edge]").innerText();
  await close(page);
  await hit(page, "cage-press");
  const press = page.locator("[data-cage-press]");
  await press.locator('select[name="cage-edge"]').selectOption(edge);
  await press.locator("[data-cage-fit]").click();
  const beam = press.locator("[data-cage-beam]");
  await beam.click();
  const stop = (await press.getByRole("img").getAttribute("aria-label")).match(/At stop (III|IV|II|I),/)[1];
  for (let i = 0; i < 2 && await press.locator("[data-cage-stop]").innerText() !== stop; i++) {
    await press.locator('[data-cage-wheel="1"]').click();
  }
  assert.equal(await press.locator("[data-cage-stop]").innerText(), stop);
  await beam.click();
  await press.locator("[data-cage-chain]").click();
  await beam.click();
  await shot(page, "walk-dispatch-press");
  await press.locator("[data-cage-file]").click();
  await page.getByRole("dialog", { name: "THE FIRST DISPATCH" }).waitFor();
  await close(page);
  await beforeHall?.(page,hit,shot);
  await hit(page, "cage-hall"); await room(page, "hallway");
}

async function doorBackplate(page, hit, shot = async () => {}) {
  const travel = async (id, destination) => { await hit(page, id); await room(page, destination); };
  const newer=await page.evaluate(()=>BrassReaderPuzzle.enabled());
  await travel("goup", "hallway");
  if (!await page.evaluate(() => State.flag("clue_gclock"))) await hit(page, "gclock");
  if(newer&&await page.locator('[data-hs="brass-shoe"]').count())await hit(page,"brass-shoe");
  await travel("goup", "landing");
  await travel("gostudy", "study");
  await hit(page, "drawer1");
  await page.getByRole("dialog", { name: "LATCH SERVICE NOTE" }).waitFor();
  await close(page);
  await travel("sback", "landing");
  await travel("godown", "hallway");
  await travel("udoor", "basement");
  if(newer&&await page.locator('[data-hs="brass-lug"]').count())await hit(page,"brass-lug");
  await hit(page, "keypad");
  if(newer){
    const panel=page.getByRole("dialog",{name:"THE BRASS READER"});
    const act=(id,v="")=>panel.locator(`[data-reader-action="${id}"][data-reader-value="${v}"]`).click();
    for(const part of ["shoe","lug"])if(await panel.locator(`[data-reader-action="mount"][data-reader-value="${part}"]`).count())await act("mount",part);
    await panel.locator("details summary").click();
    const marks=(await panel.locator("[data-reader-clock]").innerText()).replace(":","").split("").map(Number);
    const cue=panel.locator("[data-reader-scar]"),base=Number(await cue.getAttribute("data-reader-scar")),side=Number(await cue.getAttribute("data-reader-direction"));
    const target=(base+side*marks.reduce((sum,v,i)=>sum+v*(i+1),0)+400)%4;
    await act("stop",target);
    for(let i=0;i<3;i++){
      const stud=await panel.locator(`[data-reader-rail="${i}"] [data-reader-stud]:has([data-reader-witness])`).getAttribute("data-reader-stud");
      await act("pin",i+":"+stud);
    }
    await panel.locator("details summary").click();
    await shot(page,"walk-brass-reader");
    await act("read");await page.waitForFunction(()=>State.flag("keypadSolved"));return;
  }
  const panel = page.getByRole("dialog", { name: "THE BRASS BACKPLATE" });
  await panel.locator(".backplate-notes summary").click();
  const stamp = (await panel.locator("[data-stopped-time]").innerText()).replace(":", "");
  await panel.locator("[data-turn-backplate]").click();
  const digits = [];
  for (const n of stamp) digits.push(await panel.locator(`[data-clock-digit="${n}"]`).innerText());
  await panel.locator(".backplate-notes summary").click();
  await shot(page, "walk-brass-backplate");
  for (const n of digits) await panel.locator(`[data-k="${n}"]`).click();
  await panel.getByRole("button", { name: "Submit code" }).click();
  await page.waitForFunction(() => State.flag("keypadSolved"));
}

async function deadFeed(page, hit, shot = async () => {}) {
  const room = async name => page.waitForFunction(name => State.get().room === name && !document.querySelector("#fader.on"), name);
  if(await page.evaluate(()=>DeadFeed.compact())){
    await hit(page,"breaker");
    const board=page.locator("[data-dead-feed-compact]");
    const lines=await board.locator("[data-feed-select] polyline").evaluateAll(plots=>plots.map(plot=>
      plot.getAttribute("points").split(" ").map(pair=>Number(pair.split(",")[1]))));
    const live=lines.findIndex(([a,b,c])=>a>b&&b===c);
    assert.ok(live>=0&&lines.filter(([a,b,c])=>a>b&&b===c).length===1);
    await board.locator(`[data-feed-select="${live}"]`).click();
    await shot(page,"walk-live-breaker");
    await board.getByRole("button",{name:"Throw the breaker"}).click();
    await page.waitForFunction(()=>State.flag("basementPower")&&!document.querySelector("#fader.on"));
    return;
  }
  await hit(page, "goup"); await room("hallway");
  await hit(page, "rack"); await page.getByText("It will show you the end", { exact: false }).waitFor();
  await page.keyboard.press("Escape");
  await hit(page, "udoor"); await room("basement");
  await hit(page, "boiler"); await page.getByText("Notch I means quiet.", { exact: false }).waitFor();
  const slip = page.locator("[data-feed-cut]");
  const side = await slip.count() ? await slip.getAttribute("data-feed-cut") : null;
  await page.keyboard.press("Escape");
  await hit(page, "breaker");
  const panel = page.locator("[data-dead-feed]");
  if (side && await panel.locator("[data-join-feed]").count()) {
    await panel.locator('[name="feed-edge"]').selectOption(side);
    await panel.locator("[data-join-feed]").click();
  }
  const test = panel.getByRole("button", { name: "Stroke the test lever" });
  const select = name => panel.locator(`select[name="${name}"]`);
  let keep, cut;
  for (const index of ["0", "1", "2", "3"]) {
    await select("sample").selectOption(index);
    await test.click();
    const reading = (await panel.locator(`[data-feed-line="${index}"] td`).allTextContents()).join(" ");
    if (reading === "I IV IV") keep = index;
    if (reading === "IV IV IV") cut = index;
  }
  assert.notEqual(keep, undefined);
  assert.notEqual(cut, undefined);
  await select("keep").selectOption(keep);
  await select("cut").selectOption(cut);
  await shot(page, "walk-dead-feed");
  await panel.getByRole("button", { name: "Throw the breaker" }).click();
  await page.waitForFunction(() => State.flag("basementPower") && !document.querySelector("#fader.on"));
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

async function porchRetainer(page, hit, shot) {
  await hit("pot2");
  const retainer = page.locator("[data-porch-retainer]");
  await retainer.locator('[data-fit-leaf="M"]').click();
  await retainer.locator('[data-pull-lever="right"]').click();
  assert.match(await retainer.getByRole("status").innerText(), /clip opens/);
  await shot(page, "walk-route-key-retainer");
  await retainer.getByRole("button", { name: "Back to the porch" }).click();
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

async function gateNegative(page, hit, shot = async () => {}) {
  if (await page.evaluate(() => GateNegative.pending() && GateNegative.compare())) {
    await hit(page, "receiver");
    const work = page.locator("[data-gate-compare]");
    await work.waitFor();
    const match = await work.evaluate(el => {
      const read = frame => {
        const marks = frame.querySelector("[data-gate-hinge]").dataset;
        return [marks.gateHinge, marks.gateDrain, !!frame.querySelector("[data-gate-number]")];
      };
      const [hinge, drain] = read(el.querySelector("[data-gate-original]"));
      return [...el.querySelectorAll("[data-gate-print]")].filter(frame => {
        const [h, d, number] = read(frame);
        return h === hinge && d === drain && !number;
      }).map(frame => frame.dataset.gatePrint);
    });
    assert.equal(match.length, 1, "Exactly one print preserves both fixtures and removes the number");
    await shot(page, "walk-gate-negative");
    await work.locator(`[data-gate-print="${match[0]}"]`).click();
    await work.locator("[data-gate-keep]").click();
    await page.getByRole("dialog", {name:"THE STREET REMEMBERS"}).waitFor();
    await close(page);
    return;
  }

  if (!await page.locator('#scene-holder [data-hs="gate-carrier"]').count()) return;
  await hit(page, "gate-carrier");
  const edge = await page.locator("[data-gate-chip]").innerText();
  await close(page);
  await hit(page, "receiver");
  const work = page.locator("[data-gate-negative]");
  const act = key => work.locator(`[data-gate-act="${key}"]`).click();
  if (await work.locator('select[name="gate-edge"]').count()) {
    await work.locator('select[name="gate-edge"]').selectOption(edge);
    await act("fit");
  }
  await act("register");
  for (let index = 0; index < 4; index++) {
    await act("view-" + index);
    if (index === 0) await act("overlay");
    await work.locator("summary").click();
    const transcript = await work.locator("details p").innerText();
    if (/hinge matches; the drain matches\./.test(transcript) && /blacked out/.test(transcript)) {
      await shot(page, "walk-gate-negative");
      await act("file");
      await page.getByRole("dialog",{name:"THE STREET REMEMBERS"}).waitFor();
      await close(page);
      return;
    }
  }
  assert.fail("No exposure passed both registration marks and the blacked-out address");
}

async function sluiceEscape(page, hit, shot = async () => {}, onPorch = async () => {}) {
  if (!await page.locator('#scene-holder [data-hs="sluice-inlet"]').count() ||
      await page.evaluate(() => SluiceEscape.done())) return;
  const wait = name => page.locator(`#scene-holder [data-sluice-view="${name}"]`).waitFor();
  if (await page.locator('#scene-holder [data-hs="sluice-coil"]').count()) {
    await hit(page, "sluice-coil"); await close(page);
  }
  await hit(page, "sluice-inlet"); await wait("intake");
  if (!await page.evaluate(() => State.flag("sluice-assembled"))) {
    await hit(page, "sluice-shoe");
    const side = await page.locator("[data-sluice-face]").textContent();
    await close(page);
    await hit(page, "sluice-fit");
    await page.locator(`[data-sluice-seat="${side}"]`).click();
    await page.locator("[data-sluice-fit]").waitFor({state:"hidden"});
  }
  await hit(page, "sluice-bend"); await wait("bend");
  const trace = page.locator("#scene-holder [data-sluice-trace]");
  const open = await trace.evaluate(el => Number(el.closest("[data-sluice-mouth]").dataset.sluiceMouth));
  assert.ok(Number.isInteger(open) && open >= 0 && open < 3, "Room evidence identifies one of the three mouths");
  await shot(page, "walk-sluice-tracks");
  await hit(page, "sluice-line");
  const deck = page.locator("[data-sluice-deck]");
  await shot(page, "walk-sluice-decoy");
  await deck.locator(`[data-sluice-route="${open}"]`).click();
  await hit(page, "sluice-cross"); await wait("grille");
  await hit(page, "sluice-latch"); await hit(page, "sluice-ladder"); await room(page, "porch");
  await onPorch(page, hit, shot);
  await hit(page, "sluice-porch"); await wait("grille");
  await hit(page, "sluice-shortcut"); await room(page, "basement");
}

async function receiver(page, hit, shot, onPorch) {
  const travel = async (id, destination) => { await hit(page, id); await room(page, destination); };
  await travel("godown", "hallway");
  await travel("udoor", "basement");
  await gateNegative(page, hit, shot);
  await sluiceEscape(page, hit, shot, onPorch);
  if(await page.evaluate(()=>DocketRoom.pending()))await require("./hanging-docket").visitDocket(page,hit,shot,false,true);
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
  await work.locator("[data-take-return]").click();
  await shot(page, "walk-return-print");
  await work.locator('[data-file-return="sleeve"]').click();
  await next(work, "[data-glass]");
  await work.locator("[data-glass]").click();
  await work.locator('.receiver-impression[data-rip-busy="false"]').waitFor();
  assert.match(await work.getByRole("img").getAttribute("aria-label"), /rises with the glass/);
  await work.locator('[data-rip-tool="rake"]').click();
  const held = await work.locator('[data-rip-glass] [data-rip-stamp]').getAttribute("data-rip-stamp");
  await work.locator(`[data-rip-tag="${held}"]`).click();
  await shot(page, "walk-lift-inspection-glass");
  await work.locator("[data-log-plate]").click();
  await next(work);
  await referenceReplay(page, hit, shot);
  await contactStrip(page, hit, shot);
  await travel("goup", "hallway");
  await travel("goup", "landing");
}

async function contactStrip(page,hit,shot){
  await hit(page,"cam03-strip");
  const panel=page.getByRole("dialog", {name:"CAM 03 · AFTER THE LIGHT RETURNS"});
  const frames=panel.locator("[data-contact-frame]"),figure=panel.locator("[data-contact-figure]");
  for(let i=0;i<4;i++){
    await frames.nth(i).click();
    assert.equal(await figure.count(),i<2?0:1);
    if(i===2){
      const before=await figure.getAttribute("transform");
      await frames.nth(3).click();
      assert.equal(await figure.getAttribute("transform"),before);
    }
  }
  const x=await figure.evaluate(el=>{const b=el.getBoundingClientRect();return b.left+b.width/2;});
  const seen=await panel.locator("[data-contact-area]").evaluateAll((zones,x)=>zones.filter(el=>{
    const b=el.getBoundingClientRect();return b.left<=x&&x<=b.right;
  }).map(el=>el.dataset.contactArea),x);
  assert.equal(seen.length,1,"the surviving figure can be read from the rendered image");
  await panel.locator(`[data-contact-area="${seen[0]}"]`).click();
  await shot(page,"walk-contact-after-return");
  await panel.getByRole("button",{name:"File the sighting"}).click();
  assert.match(await panel.getByRole("status").textContent(),/The lamp recovered; the figure remained/);
  await close(page);
}

async function referenceReplay(page, hit, shot, resume = async () => {}) {
  const travel = async (id, destination) => { await hit(page, id); await room(page, destination); };
  const read = async name => {
    await hit(page, "intake-tag");
    const ink = page.locator("[data-camera-bias]");
    const bias = Number(await ink.getAttribute("data-camera-bias"));
    await shot(page, "walk-intake-tag-" + name);
    await close(page);
    return bias;
  };
  await hit(page, "receiver");
  const cassette = page.locator(".intake-replay");
  const mark = cassette.locator("[data-mark-intake]");
  const status = cassette.locator("[data-intake-status]");
  const deck = cassette.locator("[data-intake-align]");
  await deck.click();
  assert.match(await page.locator(".popup-body").last().innerText(), /Flag an exposure on Hallway, Kitchen, Study/);
  await close(page);
  await mark.click();
  assert.match(await status.innerText(), /Review all four exposures/);
  const records = new Map();
  for (const [track, prop, changed] of [["hallway", "stable", "dark"], ["kitchen", "fridge", "open"], ["study", "type", "dropped"]]) {
    await cassette.locator(`[data-intake-track="${track}"]`).click();
    const frames = cassette.locator("[data-intake-frame]");
    if (track === "hallway") {
      await cassette.locator("[data-intake-play]").click();
      await frames.last().and(cassette.locator('[aria-pressed="true"]')).waitFor();
      await mark.click();
      assert.match(await status.innerText(), /change is elsewhere/);
      await cassette.locator("[data-intake-zoom]").click();
      await frames.first().click();
      assert.equal(await status.textContent(), "");
    }
    const renderedProp = cassette.locator(`svg [id$="-v_${prop}"]`);
    const anomalies = [];
    for (let index = 0; index < 4; index++) {
      const button = frames.nth(index);
      await button.click();
      if (await renderedProp.getAttribute("data-prop-state") === changed) anomalies.push(index);
    }
    assert.equal(anomalies.length, 1);
    const exposure = frames.nth(anomalies[0]);
    await exposure.click();
    const reading = Number((await exposure.innerText()).slice(-2));
    await shot(page, "walk-intake-" + track);
    await mark.click();
    assert.match(await status.innerText(), /filed/);
    records.set(track, { reading });
  }
  await deck.click();
  assert.match(await page.locator(".popup-body").last().innerText(), /tag beside the refrigerator/);
  await close(page);
  await close(page);

  await travel("goup", "hallway");
  records.get("hallway").bias = await read("hallway");
  await resume("hallway");
  await travel("gokitchen", "kitchen");
  records.get("kitchen").bias = await read("kitchen");
  await travel("goback", "hallway");
  await travel("goup", "landing");
  await travel("gostudy", "study");
  records.get("study").bias = await read("study");
  await travel("sback", "landing");
  await travel("godown", "hallway");
  await travel("udoor", "basement");
  await hit(page, "receiver");
  await deck.click();
  const ledger = page.locator("[data-intake-ledger]");
  const response = page.locator(".work-response").last();
  const submit = ledger.getByRole("button", { name: "File the transfer times" });
  const pin = name => ledger.locator(`input[name="${name}"]`);
  const origin = ledger.locator("[name=origin]");
  for (const [name, { reading }] of records) await pin(name).fill(String(reading));
  await origin.selectOption("hallway");
  await submit.click();
  assert.match(await response.innerText(), /Check the Hallway counter/);
  const corrected = [...records].map(([name, { reading, bias }]) => [name, reading - bias]).sort((a, b) => a[1] - b[1]);
  for (const [name, seconds] of corrected) await pin(name).fill(String(seconds));
  await origin.selectOption(corrected.at(-1)[0]);
  await submit.click();
  assert.match(await response.innerText(), /pins from left to right/);
  await origin.selectOption(corrected[0][0]);
  await shot(page, "walk-intake-ledger");
  await submit.click();
  await page.getByRole("heading", { name: "SECOND PASS · FILED" }).waitFor();
  await shot(page, "walk-intake-filed");
  await close(page);
  return corrected;
}

async function close(page) {
  await page.keyboard.press("Escape");
  await page.locator(".popup-overlay.closing").last().waitFor({ state: "hidden" });
}

function room(page, expected) {
  return page.waitForFunction(room =>
    document.getElementById("stage").dataset.room === room && !document.querySelector("#fader.on"), expected);
}

async function paintedWitness(page, hit, shot = async () => {}) {
  const board = page.locator("[data-painted-witness]");
  const control = id => board.locator(`button[data-paint-act="${id}"]`);
  if(!await page.evaluate(()=>!!State.flag("paint-grip"))){await hit(page,"paint-grip");await close(page);}
  await hit(page,"witnesses");
  if(await control("fit").count())await control("fit").click();
  if(await control("light").count()){
    if(!await board.locator("[data-paint-shadows]").count())await control("light").click();
    const noShadow = (await board.locator("[data-paint-shadows]").textContent()).split(". ").findIndex(line=>line.includes("no cast shadow"));
    assert.ok(noShadow>=0);
    await shot(page,"walk-paint-shadows");
    await control("lift-"+noShadow).click();
  }
  const trace = await board.locator("[data-paint-tracing]").textContent();
  const [, mark, side, order] = trace.match(/Put the (\w+) mark to the (left|right)\. The groove runs (.*)\./);
  let faces;
  for (let i=0;i<4;i++) {
    faces = Object.fromEntries((await board.locator("[data-paint-facets]").textContent()).split(". ").map(item=>{
      const [,position,color,glyph] = item.match(/(Left|Right|Crown): (\w+) \/ (\w+)/);
      return [position.toLowerCase(),{color,glyph:glyph.toLowerCase()}];
    }));
    if (faces[side].glyph===mark) break;
    await control("cw").click();
  }
  assert.equal(faces[side].glyph,mark);
  for (const position of order.split(" → ")) await board.getByRole("button",{name:faces[position.toLowerCase()].color,exact:true}).click();
  await shot(page,"walk-paint-cube");
  await control("file").click();
  await page.getByRole("dialog",{name:"THE WEST DOORWAY"}).waitFor();
  await close(page);
}

async function westRooms(page, hit, shot) {
  const travel = async (spot, destination) => {
    await hit(page, spot);
    await room(page, destination);
  };
  await travel("gogallery", "gallery");
  const painted = await page.evaluate(() => PaintedWitness.pending());
  if (painted) {
    await travel("linenentry","linenroom");
    await hit(page,"paint-pad"); await close(page);
    await travel("backlanding","gallery");
  }
  await travel("gowest", "frontbedroom");
  await shot(page, "walk-west-loop");
  await travel("roomreturn", "gallery");
  await travel("gowest", "frontbedroom");
  if (painted) await paintedWitness(page,hit,shot);
  else {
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
  }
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
  if (await work.locator("[data-overlay]").count()) await work.locator("[data-overlay]").click();
  await work.locator('[data-turn="1"]').click();
  await shot(page, "walk-window-overlay");
  await work.locator("[data-check-window]").click();
  await next(work, "[data-cut-linen]");
  for (const cut of ["sheet", "slip", "slip", "seam"]) await work.locator(`[data-cut-linen="${cut}"]`).click();
  assert.match(await work.locator("output").innerText(), /160 cm/);
  await shot(page, "walk-linen-bolt");
  await work.locator("[data-check-linen]").click();
  await next(work, "[data-west-dial]");
  await work.locator(`[data-west-tab="${late[0].strip}"]`).click();
  for(let i=0;i<3&&+(await work.locator(".west-sleeve").getAttribute("data-west-minute"))!==late[0].actual-8*60;i++)
    await work.locator("[data-west-dial]").click();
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
  await work.locator("[data-fit-spacer]").click();
  for(const i of [0,1]){
    const probe=work.locator(`[data-slide-gauge="${i}"]`);
    await probe.click();await probe.click();
    assert.equal(await work.locator(`[data-clear-slide="${i}"]`).getAttribute("data-clear-contact"),"true");
  }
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

function permute(options) {
  if (!options.length) return [[]];
  return options.flatMap(option => permute(options.filter(value => value !== option)).map(rest => [option, ...rest]));
}

async function transferTrail(page, hit, shot, resume = async () => {}, afterWest = async () => {}) {
  const travel = async (id, destination) => { await hit(page, id); await room(page, destination); };
  const work = id => page.locator(`[data-operator-work="${id}"]`);
  const readNote = () => page.locator(".popup-overlay:not(.closing) [data-transfer-relation]").evaluate(note => ({
    ...note.dataset,
  }));

  await travel("gogallery", "gallery");
  await travel("gowest", "westbedroom");
  await afterWest(travel);
  await refugeRoute(page, id => hit(page,id), travel, close, shot);
  await hit(page, "surveyfolio");
  const fit = work("carrier");
  const sketch=Number(await fit.locator("[data-board-sketch]").getAttribute("data-board-sketch"));
  const openings = (await fit.locator("[data-carrier-opening]").evaluateAll(parts =>
    parts.map(part => Number(part.dataset.carrierOpening)))).sort((a, b) => a - b);
  const nativeTouch = await page.evaluate(()=>navigator.maxTouchPoints>0);
  const choose=opening=>{
    const part=fit.locator(`[data-carrier-opening="${opening}"]`);
    return nativeTouch?part.tap():part.locator("input").press("Space");
  };
  const use=el=>nativeTouch?el.tap():el.click();
  const seat = fit.getByRole("button", { name: "Seat the board" });
  await choose(openings.at(-1));await use(seat);
  assert.match(await fit.getByRole("status").innerText(), /Only one side/);
  await use(fit.getByRole("button",{name:/Unfold the drawing/}));
  const full = Number(await fit.locator("[data-board-full]").getAttribute("data-board-full"));
  assert.equal(full,sketch*2);
  assert.equal(await fit.locator('[name="board"]').count(),0);
  const [safe] = openings.filter(width => (width - full) / 2 >= 5);
  assert.ok(safe);
  await choose(openings[0]);await use(seat);
  assert.match(await fit.getByRole("status").innerText(), /felt edges pinch/);
  await choose(openings.at(-1));await use(seat);
  assert.match(await fit.getByRole("status").innerText(), /rattles/);
  await choose(safe);
  await shot(page, "walk-transfer-carrier");
  await use(seat);
  await page.getByRole("heading", { name: "INSIDE THE CARRIER" }).waitFor();
  await close(page);

  await travel("roomreturn", "gallery");
  await travel("gbath", "bathroom");
  await hit(page, "transfer-book");
  await page.getByRole("heading", { name: "THE BLOTTING STUB" }).waitFor();
  const bath = await readNote();
  await shot(page, "walk-transfer-blotter");
  await close(page);
  await travel("bback", "gallery");
  await travel("linenentry", "linenroom");
  await hit(page, "transfer-book");
  const linen = await readNote();
  const rise = Number(await page.locator("[data-step-rise]").getAttribute("data-step-rise"));
  const tread = Number(await page.locator("[data-step-tread]").getAttribute("data-step-tread"));
  await shot(page, "walk-transfer-linen");
  await close(page);
  await resume("linenroom");
  await travel("service", "servicepassage");
  const steps = await page.locator("[data-service-step]").count();
  assert.equal(steps, 8);
  await hit(page, "transfer-book");
  const stairs = work("stair");
  assert.equal(await stairs.locator("[data-transfer-tread]").count(), steps);
  await stairs.locator("input[name=climb]").fill(String(steps * rise));
  const tape = stairs.locator("input[name=tape]");
  await tape.fill(String(steps * tread));
  const verify = stairs.getByRole("button", { name: "Verify the tally" });
  await verify.click();
  assert.match(await stairs.getByRole("status").innerText(), /both faces/);
  await tape.fill(String(steps * (rise + tread)));
  await stairs.getByRole("button", { name: "Trace the tape" }).click();
  await shot(page, "walk-transfer-stair");
  await verify.click();
  await page.getByRole("heading", { name: "THE STAIR TALLY MATCHES" }).waitFor();
  const staff = await readNote();
  await close(page);
  if(await page.locator('[data-hs="sf-enter"]').count()){
    await travel("sf-enter","softlanding");
    const worn=page.getByRole("button",{name:/^Worn notch; set this catch/});
    if(nativeTouch)await worn.tap();else await worn.press("Enter");
    await hit(page,"sf-turn");
    await hit(page,"sf-take");
    await hit(page,"sf-runner");
    await travel("sf-step","softstore");
    await hit(page,"sf-file");
    await page.getByRole("dialog",{name:"THE UNCOUNTED PARCELS"}).waitFor();
    await close(page);
    await travel("sf-back","softlanding");
    await travel("sf-back","servicepassage");
  }

  await travel("dining", "diningroom");
  await hit(page, "transfer-book");
  const book = work("book");
  await book.getByText("Read the recovered notes", { exact: true }).click();
  const middles = ["bathroom", "linenroom", "gallery", "servicepassage"];
  const valid = permute(middles).filter(order => [bath, linen, staff].every(({ left, right, transferRelation }) => {
    const distance = order.indexOf(right) - order.indexOf(left);
    return transferRelation === "next" ? distance === 1 : distance > 0;
  }));
  assert.equal(valid.length, 1);
  const order = ["westbedroom", ...valid[0], "diningroom"];
  const submit = book.getByRole("button", { name: "File the transfer order" });
  const stamp = name => book.locator(`[data-transfer-stamp="${name}"]`);
  for (const name of ["westbedroom", ...valid[0].slice().reverse(), "diningroom"]) await stamp(name).click();
  await submit.click();
  assert.match(await book.getByRole("status").innerText(), /Check the note from/);
  await book.getByRole("button", { name: "Clear all stamps" }).click();
  assert.equal(await book.getByRole("status").textContent(), "");
  for (const name of order) await stamp(name).click();
  await shot(page, "walk-transfer-book");
  await submit.click();
  await page.getByRole("heading", { name: "THE ORIGINAL DISPATCH" }).waitFor();
  await shot(page, "walk-transfer-dispatch");
  await close(page);
  return { order, width: full, opening: safe, climb: steps * rise, tape: steps * (rise + tread) };
}

async function turnFrame(page, hit, index, frame) {
  const id = `selector-${index + 1}`;
  const slot = page.locator(`.hotspot[data-hs="${id}"]`);
  for (let turn = 0; turn < 4; turn++) {
    if ((await slot.getAttribute("aria-label")).endsWith(`. ${frame}`)) return;
    await hit(page, id);
  }
  throw new Error(`Frame slot ${index + 1} did not reach ${frame}.`);
}

async function cutFrames(page, hit, shot, afterFold, afterBanister) {
  await hit(page, "projectionentry");
  await room(page, "projection");
  await hit(page, "cans");
  for (const [index, frame] of ["Place", "Name", "Door"].entries()) await turnFrame(page, hit, index, frame);
  await hit(page, "selector-run");
  await page.getByText("CONTACT · 4 HOLES · LEFT EDGE INTACT", { exact: true }).waitFor();
  await shot(page, "walk-selector");
  await hit(page, "vault");
  await room(page, "vault");
  await hit(page, "ledger");
  await shot(page, "walk-duplicate-log");
  await close(page);
  if (await page.evaluate(() => DarkroomBypass.pending())) {
    await hit(page, "loupe");
    const panel = page.getByRole("dialog", { name: "THE DARKROOM BYPASS" });
    const optics = panel.locator("[data-darkroom-turn]");
    const rotateTo = async (i, label) => {
      const control = optics.nth(i);
      for (let attempt = 0; attempt < 3; attempt++) {
        if ((await control.innerText()).endsWith(label)) return;
        await control.click();
      }
      throw new Error(`Darkroom optic ${i} could not reach ${label}.`);
    };
    const check = panel.locator("[data-darkroom-check]");
    if (await optics.count() === 1) {
      await rotateTo(0, "Split to screen and spill");
      await shot(page, "walk-darkroom-practice");
      await check.click();
    }
    await rotateTo(0, "Toward C");
    await rotateTo(1, "Straight to safelight");
    await rotateTo(2, "Mirror to witness");
    await shot(page, "walk-darkroom-bypass");
    await check.click();
    await panel.getByRole("button", { name: "Back to the light bench" }).click();
  }
  const loupe = page.locator("#v_loupe");
  await hit(page, "loupe-load");
  await hit(page, "loupe-lamp");
  await hit(page, "loupe-read");
  assert.equal(await loupe.getAttribute("data-reading"), "clipped");
  await shot(page, "walk-cropped-strip");
  await hit(page, "loupe-load");
  for (let i = 0; i < 2; i++) await hit(page, "loupe-right");
  assert.equal(await loupe.getAttribute("data-reading"), "ready");
  await shot(page, "walk-uncropped-strip");
  await hit(page, "loupe-read");
  assert.equal(await loupe.getAttribute("data-reading"), "filed");
  await hit(page, "projection");
  await room(page, "projection");
  const timing = page.locator("#v_timingpanel");
  for (let i = 0; i < 2; i++) await hit(page, "timing-drum-1");
  await hit(page, "timing-drum-2");
  assert.equal(await timing.getAttribute("data-door"), "30");
  assert.equal(await timing.getAttribute("data-hold"), "2.5");
  await shot(page, "walk-shutter-hold");
  await hit(page, "timing-test");
  assert.equal(await timing.getAttribute("data-phase"), "2");
  await hit(page, "timing-drum-1");
  await hit(page, "timing-drum-2");
  assert.equal(await timing.getAttribute("data-relay"), "24");
  assert.equal(await timing.getAttribute("data-gate"), "36");
  await shot(page, "walk-relay-timing");
  await hit(page, "timing-test");
  assert.equal(await timing.getAttribute("data-phase"), "0");
  await hit(page, "diagnostic");
  await firstCircuit(page, shot);
  await close(page);
  await blankTrackRoute(page, id=>hit(page,id), async (id,dest)=>{await hit(page,id);await room(page,dest);}, close, shot);
  await hit(page, "returncircuit");
  await returnCircuit(page, shot);
  await foldStairRoute(page, id=>hit(page,id), async (id,dest)=>{await hit(page,id);await room(page,dest);}, close, shot, undefined, afterBanister);
  await afterFold?.(page,hit,shot);
  await hit(page, "basement");
  await room(page, "basement");
}

async function nightRoster(page, hit, shot = async () => {}) {
  if (!await page.evaluate(() => NightRoster.pending())) return;
  if (await page.locator('#scene-holder [data-hs="roster-shoe"]').count()) {
    await hit(page,"roster-shoe"); await close(page);
  }
  await hit(page,"roster-arch"); await room(page,"nightroster");
  const bench = page.locator("[data-roster-work]");
  const button = id => bench.locator(`[data-roster-act="${id}"]`).click();
  await hit(page,"roster-card");
  const edge = await page.locator("[data-roster-edge]").innerText(); await close(page);
  await hit(page,"roster-mural"); await close(page);
  await hit(page,"roster-clock");
  if (await bench.locator("select").count()) {
    await bench.locator("select").selectOption(edge);
    await button("fit");
  }
  if (await bench.locator('[data-roster-act="reset"]').count()) await button("reset");
  await button("overlay"); await shot(page,"walk-night-roster");
  for (let i=0;i<16&&!await page.evaluate(()=>NightRoster.done());i++) {
    const current = await bench.locator("[data-roster-position]").innerText();
    const mirror = "DCBA"["ABCD".indexOf(current[0])]+current[1];
    const hand = (await bench.locator(`[data-roster-cell="${mirror}"]`).textContent()).match(/hand points (\w+)/)?.[1];
    assert.ok(hand, "Expected a hand on the opposite face at "+mirror);
    await button("move-"+["up","left","down","right"].indexOf(hand));
  }
  await page.getByRole("dialog",{name:"THE RELIEF ROSTER"}).waitFor(); await close(page);
  if(await page.evaluate(()=>NameSidingRoom.pending()))await require("./name-siding").visitNameSiding(page,hit,shot);
  await hit(page,"roster-back"); await room(page,"study");
}

async function surveyHandoff(page, hit, shot = async () => {}, afterHandoff) {
  if (!await page.evaluate(() => SurveyHandoff.pending())) return;
  const travel=async(id,dest)=>{await hit(page,id);await room(page,dest);};
  await travel("goup","hallway"); await travel("goup","landing"); await travel("gostudy","study");
  await travel("roster-arch","nightroster"); await travel("handoff-entry","handoff");
  for (const id of ["handoff-carrier","handoff-tape"]) {
    if (await page.locator(`#scene-holder [data-hs="${id}"]`).count()) {await hit(page,id);await close(page);}
  }
  await hit(page,"handoff-rubbing");
  await shot(page,"walk-transfer-landing");
  const expected = (await page.locator("[data-handoff-source]").getAttribute("data-handoff-source"))
    .split(",").map(n=>2-Number(n)).join(",");
  await close(page);
  await hit(page,"handoff-press");
  const bench=page.locator("[data-handoff-work]");
  const button=id=>bench.locator(`[data-handoff-act="${id}"]`).click();
  const tape=bench.locator("[data-handoff-tape-face]");
  if(await tape.count()){
    if(await tape.getAttribute("data-handoff-tape-face")!=="wax")await button("turn-tape");
    await button("fit");
  }
  let found=false;
  for(let i=0;i<3;i++){
    await button("slot-"+i);
    if(await bench.locator("[data-handoff-impression]").getAttribute("data-handoff-impression")!==expected)continue;
    found=true;await button("send");break;
  }
  assert.ok(found,"one face-down parcel matches the reflected rubbing");
  await page.getByRole("dialog",{name:"THE UNSIGNED HANDOFF"}).waitFor(); await close(page);
  await afterHandoff?.(page,hit,shot);
  if (await page.evaluate(() => UnfiredPlateRoom.pending())) await require("./unfired-plate").visitUnfiredPlate(page,hit,shot,{shift:await page.evaluate(()=>ShiftDummyRoom.pending() || State.flag("shiftDummyRequired")===true),orchard:true});
  if (await page.evaluate(() => OfficeGallery.pending())) await require("./office-gallery").visitOfficeGallery(page, hit, shot);
  if (await page.evaluate(() => HoistRoom.pending())) await require("./stone-hoist").visitStoneHoist(page, hit, shot);
  if (await page.evaluate(() => BreathRoom.pending())) await require("./breath-register").visitBreathRegister(page, hit, shot);
  if (await page.evaluate(() => BlindRoom.pending())) await require("./blind-landing").visitBlindLanding(page, hit, shot);
  await travel("handoff-down","basement");
  await hit(page,"office-line");
}

async function officeReport(page, hit, shot, resume = async () => {}, afterHandoff) {
  const travel = async (id, destination) => { await hit(page, id); await room(page, destination); };
  const work = id => page.locator(`[data-report-work="${id}"]`);
  await travel("goup", "hallway");
  await travel("gokitchen", "kitchen");
  await travel("godining", "diningroom");
  if (!await page.locator('.hotspot[data-hs="letter"]').count()) await hit(page, "sideboard");
  await hit(page, "letter");
  await page.getByRole("heading", { name: "MARA’S UNSENT REPORT" }).waitFor();
  await shot(page, "walk-report-letter");
  await close(page);
  await travel("dback", "kitchen");
  await travel("goback", "hallway");
  await travel("goup", "landing");
  await travel("gochild", "childroom");
  await hit(page, "cdrawings");
  const beats = await page.locator("[data-witness-beats]").getAttribute("data-witness-beats");
  await shot(page, "walk-report-impression");
  await close(page);
  if(await page.evaluate(()=>WeightRoom.pending()))await require("./weight-junction").visitWeightJunction(page,hit,undefined,()=>require("./return-pump").visitReturnPump(page,hit));
  await travel("cback", "landing");
  if(await page.evaluate(()=>FalseRookeryRoom.pending()))await require("./false-rookery").visitFalseRookery(page,hit,shot);
  await travel("gostudy", "study");
  await resume("study");
  if(await page.evaluate(()=>CorkRoom.pending()))await require("./cork-walk").visitCorkWalk(page,hit,shot);
  await nightRoster(page,hit,shot);
  await hit(page, "type");
  const carbon = work("carbon");
  const seat = carbon.getByRole("button", { name: "Seat the carbon" });
  await seat.click();
  assert.match(await carbon.locator(".work-response").innerText(), /wrong edge/);
  await carbon.locator("[data-report-flip]").click();
  const reading = await carbon.locator("[data-report-pin-readings]").innerText();
  const first = reading.match(/Circle guide (\d+), (\d+)\. Carbon (-?\d+), (-?\d+)\./);
  assert.ok(first);
  const [across, down] = [+first[1] - +first[3], +first[2] - +first[4]];
  await seat.click();
  assert.match(await carbon.locator(".work-response").innerText(), /marks are apart/);
  await setRange(carbon, "across", across);
  await setRange(carbon, "down", down);
  assert.match(await carbon.locator("[data-report-pin-readings]").innerText(), /Triangle guide 9, 6\. Carbon 9, 6/);
  await shot(page, "walk-report-carbon");
  await seat.click();
  await page.getByRole("heading", { name: "THE ORIGINAL GUIDE INSTRUCTIONS" }).waitFor();
  await close(page);
  await travel("sback", "landing");
  await travel("godown", "hallway");
  await travel("udoor", "basement");

  await hit(page, "office-line");
  const reels = work("reels");
  const transport = reels.getByRole("button", { name: "Play line", exact: true });
  const log = reels.getByRole("button", { name: "File this line" });
  await log.click();
  assert.match(await reels.getByRole("status").innerText(), /Compare all three/);
  const matches = [];
  const select = name => reels.locator(`[data-report-reel="${name}"]`).click();
  for (const name of ["A", "B", "C"]) {
    await select(name);
    if (name === "A") {
      await transport.click();
      await transport.waitFor();
    } else await reels.locator("[data-report-print]").click();
    const pulse = await reels.locator("[data-line-beats]").getAttribute("data-line-beats");
    assert.equal(pulse.split(",").length, 4);
    if (pulse === beats) matches.push(name);
  }
  assert.equal(matches.length, 1);
  await select(matches[0] === "A" ? "B" : "A");
  await log.click();
  assert.match(await reels.getByRole("status").innerText(), /pressure marks disagree/);
  await select(matches[0]);
  await shot(page, "walk-report-recording");
  await log.click();
  if(await page.evaluate(()=>SurveyHandoff.pending())){
    await page.getByRole("dialog",{name:"THE UNSIGNED PARCEL"}).waitFor();
    await close(page);
    await surveyHandoff(page,hit,shot,afterHandoff);
  }
  if (await work("witness").count()) {
    const board = work("witness");
    const sheet = id => board.locator(`[data-witness-sheet="${id}"]`).click();
    // The live entry must be supported by both wrapper marks, not just one.
    const entryContaining = phrase => board.locator("[data-witness-row]").filter({ hasText: phrase });
    await entryContaining("Left edge intact").click();
    await sheet("street");
    const street = entryContaining("Filed in the live register");
    const acceptedMarks = await street.locator(".witness-stamps").innerText();
    await street.click();
    await sheet("desk");
    const matchingWrapper = entryContaining(acceptedMarks);
    assert.equal(await matchingWrapper.count(), 1);
    await matchingWrapper.click();
    await shot(page, "walk-report-witness");
    await board.locator("[data-witness-file]").click();
    await page.getByRole("heading", { name: "THE TWO STAMPS AGREE" }).waitFor();
    await shot(page, "walk-report-witness-receipt");
    await page.getByRole("button", { name: "Reconstruct the filing route" }).click();
  }
  if(await page.evaluate(()=>QuietCircuitRoom.gate())){
    await page.getByRole("heading",{name:"THE KEEPER’S QUIET CIRCUIT"}).waitFor();
    await close(page);
    await require("./quiet-circuit").visitQuietCircuit(page,hit,shot);
    await hit(page,"office-line");
  }
  const report = work("route");
  const proof = report.locator("[data-report-proof]");
  const submit = report.getByRole("button", { name: "File the reconstruction" });
  await report.locator('[data-report-patch="training"]').click();
  await report.locator('[data-report-patch="mask"]').click();
  await proof.click();
  assert.match(await report.getByRole("img").getAttribute("aria-label"), /Waiting in Hold/);
  await submit.click();
  assert.match(await report.getByRole("status").innerText(), /stayed at Hold/);
  await report.locator('[data-report-patch="file"]').click();
  await submit.click();
  assert.match(await report.getByRole("status").innerText(), /Run a proof/);
  await proof.click();
  assert.match(await report.getByRole("img").getAttribute("aria-label"), /address blank/);
  await shot(page, "walk-report-proof");
  await submit.click();
  await page.getByRole("heading", { name: "THE LOST ADDRESS" }).waitFor();
  await shot(page, "walk-report-receipt");
  await close(page);
  return { across, down, reel: matches[0], beats };
}

async function splicer(page, hit, shot, beforeDispatch, destination = "register") {
  await page.locator('[data-survey-file="splice"]').waitFor();
  await close(page);
  const rig = page.locator("#v_splice-rig");
  assert.equal(await rig.getAttribute("data-splice-phase"), "trim");
  await hit(page, "splice-forward");
  await hit(page, "splice-fine-forward");
  assert.equal(await rig.getAttribute("data-cut-frame"), "48");
  await shot(page, "walk-trim-frame");
  await hit(page, "splice-mark");
  assert.equal(await rig.getAttribute("data-splice-phase"), "proof");
  await hit(page, "splice-fit");
  await hit(page, "splice-gear");
  await hit(page, "splice-gear");
  await hit(page, "splice-turns");
  assert.equal(await rig.getAttribute("data-advance"), "720");
  await shot(page, "walk-whole-print");
  await hit(page, "splice-run");
  assert.equal(await rig.getAttribute("data-splice-phase"), "filed");
  await beforeDispatch?.();
  await hit(page, "bed");
  await sealDispatch(page, shot, destination);
}

async function sealDispatch(page, shot, destination) {
  const work = bench(page, "splicer");
  await work.locator('[name="origin"]').selectOption("Porch");
  await work.locator('[name="address"]').fill("17");
  await work.locator(`[data-destination="${destination}"]`).click();
  await shot(page, "walk-sealed-dispatch");
  await work.locator("[data-seal-dispatch]").click();
  await next(work);
}

async function secondDelivery(page, hit, shot, destination = "register", afterPorch) {
  await hit(page, "returnbasement");
  await room(page, "basement");
  assert.match(await currentLead(page), /Review CAM 05/);
  await hit(page, "mon5");
  const feed = page.locator(".return-replay");
  const streetPlate = feed.locator('[id$="-v_numplate"] text');
  assert.equal(await streetPlate.textContent(), "17");
  await feed.locator("[data-mark-copy]").click();
  assert.match(await feed.getByRole("status").innerText(), /Compare all three exposures/);
  await feed.locator("[data-return-replay]").click();
  await feed.locator('[data-return-frame="2"][aria-pressed="true"]').waitFor();
  assert.equal(await streetPlate.textContent(), "17");
  await feed.locator('[id$="-v_secondpacket"]').waitFor();
  await shot(page, "walk-return-envelope");
  await feed.locator('[data-return-frame="1"]').click();
  await feed.locator("[data-return-zoom]").click();
  assert.equal(await streetPlate.textContent(), "18");
  // SVG groups may retain a bounding box when display is none.
  assert.equal(await feed.locator('[id$="-v_secondpacket"]').evaluate(packet => getComputedStyle(packet).display), "none");
  await shot(page, "walk-return-copy");
  await feed.locator("[data-mark-copy]").click();
  assert.match(await feed.getByRole("status").innerText(), /6:51 PM is the copied exposure/);
  await close(page);

  await hit(page, "goup");
  await room(page, "hallway");
  await hit(page, "leave");
  await room(page, "porch");
  assert.match(await currentLead(page), /survey tag at gate 16/);
  await shot(page, "walk-return-porch");
  if(afterPorch)await afterPorch(page,hit,shot,async (id,dest)=>{await hit(page,id);await room(page,dest);});
  for (const [gate, width] of [[16, 480], [18, 510]]) {
    await hit(page, "returngate" + gate);
    assert.match(await page.locator(".popup-body").last().innerText(), new RegExp(`${width} cm inward`));
    await close(page);
  }
  await hit(page, "mat");
  const docket = page.locator('[data-return-work="dockets"]');
  await setRange(docket, "west", 480);
  await setRange(docket, "east", 960);
  await docket.getByRole("button", { name: /470 \/ 950 cm/ }).click();
  await docket.locator("[data-verify-delivery]").click();
  assert.match(await docket.locator(".work-response").innerText(), /correct width and still be shifted/);
  await docket.getByRole("button", { name: /480 \/ 960 cm/ }).click();
  await shot(page, "walk-return-docket");
  await docket.locator("[data-verify-delivery]").click();

  if (destination === "register") {
    const carrier = page.locator("#v_street-carrier");
    await carrier.waitFor();
    assert.match(await carrier.locator("[data-carrier-stamped-reference]").getAttribute("aria-label"), /98 mm.*1,470 cm.*30 cm east/);
    await hit(page, "carrier-pin");
    assert.equal(await page.evaluate(() => ReturnDelivery.progress()), 2);
    await hit(page, "carrier-scale");
    assert.equal(await carrier.getAttribute("data-scale"), "150");
    await hit(page, "carrier-pin");
    assert.equal(await page.evaluate(() => ReturnDelivery.progress()), 2);
    for (let i = 0; i < 3; i++) await hit(page, "carrier-west");
    assert.equal(await carrier.getAttribute("data-shift"), "-30");
    await shot(page, "walk-return-proof");
    await hit(page, "carrier-pin");
  } else {
    const proof = page.locator('[data-return-work="sleeve"]');
    const tags=await proof.getByRole("img",{name:/Gate \d+ tag\. Punch groups/}).evaluateAll(nodes=>
      nodes.map(node=>node.getAttribute("aria-label").split(": ")[1].match(/\d+/g).map(Number)));
    assert.equal(tags.length,2);
    const sum=tags[0].map((n,i)=>n+tags[1][i]).join(", ");
    await proof.locator("[data-return-flip]").click();
    await proof.getByRole("button",{name:new RegExp("Marks: "+sum+". Smooth ink")}).click();
    await proof.locator("[data-verify-sleeve]").click();
    assert.match(await proof.locator(".work-response").innerText(), /smooth marks are printed/);
    await proof.getByRole("button",{name:new RegExp("Marks: "+sum+". Raised fibres")}).click();
    await shot(page, "walk-return-sleeve");
    await proof.locator("[data-verify-sleeve]").click();
  }
  const file = page.getByRole("button", { name: destination === "register" ? "File the public receipt" : "Take the sealed sleeve" });
  await file.waitFor();
  assert.match(await page.locator(".popup-body").last().innerText(), /Mara Hale/);
  await shot(page, "walk-return-receipt");
  return file;
}

async function finishCustody(page, hit, shot, take, afterSeating) {
  const card = page.locator(".popup-overlay:not(.closing) .popup-body").last();
  const width = Number(await card.locator("[data-custody-width]").getAttribute("data-custody-width"));
  const pins = (await card.locator("[data-custody-pins]").getAttribute("data-custody-pins")).split(",").map(Number);
  const windowSide = pins.map(pin => width - pin).reverse().join(",");
  await take.click();
  assert.match(await currentLead(page), /Dining Room/);
  for (const [id, name] of [["door", "hallway"], ["gokitchen", "kitchen"], ["godining", "diningroom"]]) {
    const arrow = page.locator(`.nav-arrow[data-hs="${id}"]:not([hidden])`);
    if (await arrow.count()) await arrow.click();
    else await hit(page, id);
    await room(page, name);
  }
  await hit(page, "custody-index");
  const rails = await card.locator("[data-custody-option]").evaluateAll(rows => rows.map(row => ({
    name: row.dataset.custodyOption, pins: row.dataset.custodyPins,
  })));
  const matches = rails.filter(rail => rail.pins === windowSide);
  assert.equal(matches.length, 1);
  await shot(page, "walk-custody-index");
  await close(page);

  const drawer = page.locator("#v_custody-drawer");
  for (let i = 0; i < rails.length && await drawer.getAttribute("data-custody-rail") !== matches[0].name; i++) {
    await hit(page, "custody-rail");
  }
  assert.equal(await drawer.getAttribute("data-custody-rail"), matches[0].name);
  await hit(page, "custody-test");
  assert.equal(await drawer.getAttribute("data-custody-phase"), "open");
  await hit(page, "custody-turn");
  assert.equal(await drawer.getAttribute("data-custody-facing"), "window");
  await hit(page, "custody-test");
  assert.equal(await drawer.getAttribute("data-custody-phase"), "seated");
  assert.equal(await page.evaluate(() => ReturnDelivery.progress()), 4);
  await shot(page, "walk-custody-seated");
  await afterSeating?.();
  await hit(page, "custody-close");
  await page.locator('#ending[data-ending="remember"]').waitFor();
}

module.exports = { surveyHandoff, nightRoster, paintedWitness, sluiceEscape, gateNegative, dispatchCage, serviceWing, doorBackplate, deadFeed, delivery, porchRetainer, kitchen, service, receiver, referenceReplay, westRooms, archive, transferTrail, turnFrame, cutFrames, officeReport, splicer, sealDispatch, secondDelivery, finishCustody };
