/* HOUSE 17 — QA screenshot & playtest harness (Playwright).
   Usage: node scripts/qa/shoot.js [scenario]
   Scenarios: menu, porch, playthrough (default: all) */
"use strict";
const { chromium } = require("playwright-core");
const fs = require("fs");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const {createGuidedSource}=require("./guided-source");
const { recorderFlow, runReel } = require("./recorder-flow");
const path = require("path");
const benchmark = process.argv.includes("--benchmark") || process.env.HOUSE17_BENCHMARK === "1";
const sealed = benchmark && process.argv.includes("--sealed");
const witness = benchmark && process.argv.includes("--witness-tape");
const receiving = witness || (benchmark && process.argv.includes("--receiving"));
const lamp = benchmark && process.argv.includes("--last-lamp");
const index = benchmark && process.argv.includes("--street-index");
const ashReturn = benchmark && process.argv.includes("--ash-return");
const ash = benchmark && (ashReturn||process.argv.includes("--ash-annex"));
const erase = benchmark && process.argv.includes("--erase-reel");
const relief = benchmark && process.argv.includes("--relief-clerk");
const ward = benchmark && process.argv.includes("--hand-ward");
const etta = benchmark && (ward||process.argv.includes("--etta-rail"));
const warm = benchmark && (etta||process.argv.includes("--warm-copy"));
const letter = benchmark && process.argv.includes("--undelivered");
const waiting = benchmark && process.argv.includes("--waiting-signal");
const offset = benchmark && (waiting||process.argv.includes("--offset-print"));
const neighbour = benchmark && (offset||process.argv.includes("--neighbour-landing"));
const drying = benchmark && (neighbour || process.argv.includes("--blanket-drop"));
const green = benchmark && (drying || process.argv.includes("--green-sill"));
const chalk = benchmark && (green || process.argv.includes("--chalk-yard"));
if([lamp,sealed,index,ash,erase,relief].filter(Boolean).length>1) throw Error("Benchmark one alternate route at a time");
const destination = sealed ? "sleeve" : "register";
const recording = benchmark || process.env.HOUSE17_WALKTHROUGH === "1";
const routes = recording ? require("../walk/routes") : null;
const { proveCounterfoil } = require("../walk/counterfoil");
const demonstration = recording ? require("../walk/demo-records") : null;

const OUT = path.join(__dirname, "../../artifacts", recording ? "walkthrough-visuals" : "visual-qa");
fs.mkdirSync(OUT, { recursive: true });
const BASE_URL = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const URL=(ash||etta) ? (()=>{const u=new globalThis.URL(BASE_URL);u.searchParams.set("wingQA","1");return u.href;})() : BASE_URL;

let lastStage = "boot";
async function shot(page, name) {
  lastStage = name;
  if (benchmark) { console.log("checked:", name); return; }
  if (!recording || /^(walk-(shift-.+|route-stops|route-carbon|route-key-retainer|loaded-scale|tare-dish|tin-setting|demo-.+|counterfoil-.+|office-.+|hoist-.+|breath-.+|blind-.+|nell-.+|lintel-.+|procession-.+|bell-.+|still-life-anchored|mile-rain|transom-watch|tether-court|long-ward|shunt-.+|witness-quarters|handoff-.+|service-chime-.+|echo-joint|selector|contact-after-return|intake-aligned|intake-(hallway|kitchen|study|ledger)|window-overlay|duplicate-leaf|transfer-(carrier|stair|book|dispatch)|report-(carbon|recording|proof|receipt)|uncropped-strip|trim-frame|whole-print|under-bed|bedroom-caught|signal-lost|two-relays|return-closed|return-lit|return-exit|return-proof|custody-.+)|21d-retriever|25-ending)$/.test(name)) {
    await page.screenshot({ path: path.join(OUT, name + ".png") });
  }
  console.log("shot:", name);
  if (recording) await page.waitForTimeout(name.startsWith("walk-") ? 1700 : 850);
}
async function clickHotspot(page, id) {
  // Some physical objects share the same screen area. Find the visible part of the requested one.
  const el = page.locator(`.hotspot[data-hs="${id}"]`);
  await el.waitFor({ state: "attached", timeout: 5000 });
  if (benchmark) await page.waitForFunction(id => {
    const el = document.querySelector('.hotspot[data-hs="' + id + '"]');
    if (!el || Rooms.transitioning() || document.querySelector("#fader.on")) return false;
    const { left, top, width, height } = el.getBoundingClientRect();
    const fractions = [.5, .25, .75, .1, .9];
    return fractions.some(x => fractions.some(y => document.elementFromPoint(left + width*x, top + height*y) === el));
  }, id);
  const point = await el.evaluate(element => {
    const { left, top, width, height } = element.getBoundingClientRect();
    const fractions = [.5, .25, .75, .1, .9];
    for (const horizontal of fractions) {
      for (const vertical of fractions) {
        const x = left + width * horizontal, y = top + height * vertical;
        if (document.elementFromPoint(x, y) === element) return [x, y];
      }
    }
    return [left + width / 2, top + height / 2];
  });
  await page.mouse.click(...point);
  await page.waitForTimeout(250);
}
async function closeTopPopup(page) {
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);
}
async function keypadEnter(page, code) {
  const collapsed = page.locator(".stock-type:not([open]) summary");
  if (await collapsed.count()) await collapsed.click();
  for (const c of code) await page.click(`.kbtn[data-k="${c}"]`);
  await page.click('.kbtn[data-k="OK"]');
  await page.waitForTimeout(700);
}
async function waitFade(page) { await page.waitForTimeout(700); }

(async () => {
  const source=benchmark?createGuidedSource(path.join(__dirname,"../.."),URL):null;
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  const errors = [];
  const marks = [];
  const capture = benchmark ? {
    mark(chapter) { marks.push({ chapter, wallMs: Math.round(performance.now() - started) }); },
  } : recording ? await require("../walk/capture").create(browser) : null;
  let started = 0;
  const ctx = capture?.context || await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(({ lowMotion, recording, benchmark }) => {
    window.__QA__ = true;
    if (benchmark) window.__WALKTHROUGH__ = true;
    if (recording) {
      localStorage.setItem("house17_settings_v1", JSON.stringify({ tiredness: false, quality: "high", fog: false }));
    } else if (lowMotion && !localStorage.getItem("house17_settings_v1")) {
      localStorage.setItem("house17_settings_v1", JSON.stringify({ reducedMotion: true, quality: "low", fog: false }));
    }
  }, { lowMotion: process.env.HOUSE17_QA_LOW_MOTION === "1", recording, benchmark });
  const page = await ctx.newPage();
  if(source)ctx.on("response",source.observe);
  page.on("pageerror", e => errors.push("PAGEERROR: " + e.message));
  page.on("console", m => { if (m.type() === "error") errors.push("CONSOLE: " + m.text()); });

  if (capture && !benchmark) await capture.start(page);
  await page.goto(URL);
  await page.waitForTimeout(800);
  await shot(page, "01-menu");

  // settings popup + nested popup z-order
  await page.click("#btn-settings");
  await page.waitForTimeout(300);
  await shot(page, "02-settings");
  await page.getByRole("tab",{name:"Keys",exact:true}).click(); await page.waitForTimeout(200);
  await shot(page, "03-settings-page2");
  await page.keyboard.press("Escape"); await page.waitForTimeout(250);

  // new game
  if (benchmark) await page.locator("#btn-full-survey").waitFor({ state: "visible" });
  const runStartedAt=benchmark?new Date().toISOString():null;
  const runId=benchmark?randomUUID():null;
  started = performance.now();
  await page.click(recording ? "#btn-full-survey" : "#btn-new");
  await page.waitForTimeout(900);
  await shot(page, "04-porch");

  // porch: read note, wrong pot, right pot, mat secret, enter
  await clickHotspot(page, "note"); await shot(page, "05-note"); await closeTopPopup(page);
  await clickHotspot(page, "pot0");
  await clickHotspot(page, "pot2"); await page.waitForTimeout(400);
  await shot(page, "06-key-found");
  assert.ok(await page.evaluate(()=>State.hasItem("houseKey")&&!State.flag("survey-case-delivery-0")));
  await clickHotspot(page, "mat"); await shot(page, "07-secret-drawing"); await closeTopPopup(page);
  await clickHotspot(page, "door"); await waitFade(page);
  if (recording) {
    // The complete-survey benchmark still exercises the old optional
    // paperwork, after the player's first entry using the actual key.
    await clickHotspot(page, "leave"); await waitFade(page);
    await clickHotspot(page, "plate");
    await clickHotspot(page, "mat");
    await routes.delivery(page, shot);
    await clickHotspot(page, "door"); await waitFade(page);
  }
  capture?.mark(1);
  await shot(page, "08-hallway");
  if(chalk||sealed){
    const here=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
    const route=async (id,to)=>{await clickHotspot(page,id);await here(to);};
    await route("leave","porch");
    await route("rain-bench-side","rainbench");
    const i=await page.evaluate(()=>Math.abs(Number(State.get().counts.code))%3);
    await clickHotspot(page,"rain-lamp");
    await clickHotspot(page,"rain-tray-"+i);
    await clickHotspot(page,"rain-sill");
    await closeTopPopup(page);
    await shot(page,"walk-rain-bench-sleeve");
    await route("chalk-to-yard","chalkyard");
    await clickHotspot(page,"chalk-lift");
    await clickHotspot(page,"chalk-place-"+i);
    await route("chalk-cross","chalkstore");
    await clickHotspot(page,"chalk-cover");
    await clickHotspot(page,"chalk-card");
    await closeTopPopup(page);
    await shot(page,"walk-chalk-shelter");
    if(sealed)await require("../walk/stone-stayed").visitStoneStayed(page,id=>clickHotspot(page,id),name=>shot(page,name));
    await route("chalk-bank","chalkyard");
    await route("chalk-home","rainbench");
    if(green){
      await route("sill-entry","greensill");
      const before=await page.locator('[data-sill-depth="room"]').getAttribute("data-sill-opening");
      await route("sill-hide","sillalcove");
      await clickHotspot(page,"sill-listen");
      await route("sill-unhide","greensill");
      const after=await page.locator('[data-sill-depth="room"]').getAttribute("data-sill-opening");
      assert.equal(Number(after),1-Number(before));
      await clickHotspot(page,"sill-bolt-"+after);
      await route("sill-cross","sillwitness");
      await clickHotspot(page,"sill-slate");
      await closeTopPopup(page);
      await shot(page,"walk-green-sill-slate");
      if(drying){
        await route("drying-entry","dryinggallery");
        await route("drying-service","dryingservice");
        await clickHotspot(page,"drying-felt");
        await route("drying-quiet","dryingdrop");
        await clickHotspot(page,"drying-send");
        await shot(page,"walk-blanket-drop");
        await route("drying-return","dryingservice");
        await route("drying-back","dryinggallery");
        await route("drying-out","sillwitness");
      }
      await route("sill-return","greensill");
      await route("sill-out","rainbench");
    }
    await route("rain-back","porch");
    await route("door","hallway");
  }

  // edge arrows: fast travel along real graph edges
  await page.click("#nav-right"); await waitFade(page);   // stairs up
  await shot(page, "08b-arrow-landing");
  await page.click("#nav-right"); await waitFade(page);   // back down

  // hallway pokes
  await clickHotspot(page, "photo"); await shot(page, "09-photo"); await closeTopPopup(page);
  await clickHotspot(page, "gclock"); await clickHotspot(page, "gclock"); await closeTopPopup(page);
  await page.waitForTimeout(300);
  // discover the locked study on the landing BEFORE the key exists
  await clickHotspot(page, "goup"); await waitFade(page);
  await clickHotspot(page, "gostudy"); // locked
  await page.waitForTimeout(300);
  await clickHotspot(page, "godown"); await waitFade(page);

  // kitchen
  await clickHotspot(page, "gokitchen"); await waitFade(page);
  await shot(page, "10-kitchen");
  await clickHotspot(page, "list"); await shot(page, "11-list"); await closeTopPopup(page);
  await clickHotspot(page, "fridge"); await page.waitForTimeout(250); // door opens
  await shot(page, "11b-fridge-open");
  await clickHotspot(page, "milk");  // milk only countable while open
  await clickHotspot(page, "stove"); // burner on: flame + glow
  await clickHotspot(page, "tap");   // water on
  await page.waitForTimeout(300);
  await shot(page, "11c-kitchen-toggles-on");
  await clickHotspot(page, "tap");   // water off
  await clickHotspot(page, "stove"); // flame off
  await clickHotspot(page, "fridge"); await page.waitForTimeout(250); // door closes
  await clickHotspot(page, "bread");
  await clickHotspot(page, "bowl");
  await clickHotspot(page, "drawer");
  await clickHotspot(page, "cup");
  assert.ok(await page.evaluate(() => State.get().secrets.includes("teacup")), "The teacup discovery did not register");
  if (recording) await routes.kitchen(page, clickHotspot, shot);

  // dining room: lore wing + arrow return
  await clickHotspot(page, "godining"); await waitFade(page);
  await shot(page, "11d-dining");
  await clickHotspot(page, "dtable");
  if (recording) await routes.service(page, clickHotspot, shot);
  await clickHotspot(page, "dcake");
  await clickHotspot(page, "portrait"); await clickHotspot(page, "portrait"); await page.waitForTimeout(300);
  await shot(page, "11e-dining-portrait");
  await clickHotspot(page, "sideboard"); await page.waitForTimeout(250);
  await clickHotspot(page, "sideboard"); // everything that opens closes
  await clickHotspot(page, "smallchair");
  await clickHotspot(page, "dwin");
  await page.click("#nav-right"); await waitFade(page); // arrow back to kitchen

  await clickHotspot(page, "lockbox"); await page.waitForTimeout(300);
  await shot(page, "12-lockbox");
  if(await page.evaluate(()=>WashReceipt.required())){
    await closeTopPopup(page);
    await require("../walk/wash-receipt-route").washReceiptRoute(page,shot);
  } else {
    // wrong code first (failure path)
    await keypadEnter(page, "1111");
    const boxCode = await page.evaluate(() => State.get().counts.code);
    await keypadEnter(page, boxCode);
  }
  await page.waitForTimeout(400);
  await shot(page, "13-lockbox-open");
  await clickHotspot(page, "lockbox"); // take key
  if (recording && await page.evaluate(()=>WashReceipt.enabled()&&!WashReceipt.required())){
    assert.ok(await page.evaluate(()=>State.hasItem("studyKey")&&!WashReceipt.get("filed")));
    await require("../walk/wash-receipt-route").washReceiptRoute(page,shot);
  }
  await page.waitForTimeout(300);
  await clickHotspot(page, "goback"); await waitFade(page);

  // NEW WING: upstairs corridor, child room, attic (torch required)
  await clickHotspot(page, "goup"); await waitFade(page);
  await shot(page, "13b-landing");
  await clickHotspot(page, "lwin");          // wrong daylight anomaly
  await clickHotspot(page, "ahatch");        // refused: no torch yet
  await clickHotspot(page, "closet");        // opens, reveals torch
  await page.waitForTimeout(300);
  await clickHotspot(page, "torch");         // take torch
  await clickHotspot(page, "flashlight-battery");
  await page.waitForTimeout(300);
  await shot(page, "13c-closet-torch");
  await clickHotspot(page, "gochild"); await waitFade(page);
  await shot(page, "13d-childroom");
  await clickHotspot(page, "cdrawings"); await shot(page, "13e-drawings"); await closeTopPopup(page);
  await clickHotspot(page, "musicbox");      // knock rhythm hint
  await clickHotspot(page, "blocks");
  await clickHotspot(page, "bed");
  await clickHotspot(page, "cbooks");        // completes the fake realization set
  await page.waitForTimeout(400);
  await clickHotspot(page, "cback"); await waitFade(page);
  await clickHotspot(page, "ahatch"); await waitFade(page); // now with torch
  await shot(page, "13f-attic-dark");
  const flashlightSlot = page.locator('button[data-quick-item="torch"]');
  if (await flashlightSlot.getAttribute("aria-pressed") !== "true") {
    await page.keyboard.press(await flashlightSlot.getAttribute("data-quick-slot"));
  }
  await page.keyboard.press("e");
  await page.waitForFunction(() => Flashlight.reading().on);
  await shot(page, "13f2-attic-flashlight");
  await clickHotspot(page, "tally");
  await clickHotspot(page, "fifthchair");
  await clickHotspot(page, "trunk"); await page.waitForTimeout(300);
  await shot(page, "13g-attic-photo"); await closeTopPopup(page);
  if(await page.evaluate(()=>MovingPointRoom.open()&&!State.flag("moving-point")?.filed))
    await require("../walk/moving-point").visitMovingPoint(page,(_page,id)=>clickHotspot(page,id),shot);
  await page.keyboard.press("e");
  await page.waitForFunction(() => !Flashlight.reading().on);
  await clickHotspot(page, "aback"); await waitFade(page);

  // THE BACK LANDING: the left arrow, and the two doors that make no sense
  await page.click("#nav-left"); await waitFade(page);
  await shot(page, "13h-gallery");
  await clickHotspot(page, "gphoto");
  await clickHotspot(page, "gwin");
  await clickHotspot(page, "gcons"); await waitFade(page);
  await shot(page, "13i-conservatory");
  await clickHotspot(page, "gramophone"); await page.waitForTimeout(300);
  await shot(page, "13i2-gramophone"); await closeTopPopup(page);
  if (await page.evaluate(()=>TwoTinesRoom.pending())) await require("../walk/two-tines").twoTines(page,clickHotspot,shot);
  if (await page.evaluate(()=>CreasedAddressRoom.pending())) {
    await clickHotspot(page,"tines-entry");await waitFade(page);
    await clickHotspot(page,"tines-open-ledger");await waitFade(page);
    await require("../walk/creased-address").creasedAddress(page,clickHotspot,shot,{receiving,witness});
    await clickHotspot(page,"tines-close-ledger");await waitFade(page);
    await clickHotspot(page,"tines-back");await waitFade(page);
  }
  const demonstrated = await demonstration?.collectDisc(page, clickHotspot, shot);
  await page.click("#nav-left"); await waitFade(page);   // back to the gallery
  await clickHotspot(page, "gbath"); await waitFade(page);
  await shot(page, "13j-bathroom");
  await clickHotspot(page, "bbath"); await page.waitForTimeout(300);
  await shot(page, "13j2-bath-warm"); await closeTopPopup(page);
  await clickHotspot(page, "bwin"); await page.waitForTimeout(300);
  await closeTopPopup(page);
  if (await page.evaluate(()=>ColdGlassRoom.pending())) await require("../walk/cold-glass").coldGlass(page,clickHotspot,shot);
  await page.click("#nav-left"); await waitFade(page);   // bback: the gallery again
  await page.click("#nav-right"); await waitFade(page);  // gback: the corridor again

  // study: unlocked from the landing, where its door actually is
  await clickHotspot(page, "gostudy"); await waitFade(page); // the matching key opens and enters in one action
  await shot(page, "14-study");
  const correctedPhotos = [];
  const contact = await require("../walk/study-evidence").contactOrder(page);
  if (contact) await shot(page, "14b-study-contact-strip");
  for (const id of contact ? [] : ["photoA", "photoB", "photoC"]) {
    await clickHotspot(page, id);
    if (recording) {
      const dialog = page.getByRole("dialog", { name: /^PHOTOGRAPH/ });
      const {proof,comparison}=await require("../walk/study-evidence").read(dialog);
      correctedPhotos.push(proof);
      if(comparison){
        const subject=correctedPhotos.find(photo=>photo.clock===comparison.clock);
        assert.ok(subject,"The guided sequence photographed the adjusted clock before reading the mount");
        subject.minute+=comparison.delta;
      }
    }
    await closeTopPopup(page);
  }
  await clickHotspot(page, "tape"); await shot(page, "15-tape"); await closeTopPopup(page);
  if (demonstration) {
    await demonstration.restoreLeader(page, clickHotspot, shot, demonstrated.ticks);
    if (benchmark) capture.mark("The Counterfoil entered");
    await proveCounterfoil(page, clickHotspot, shot);
    if (benchmark) capture.mark("The Counterfoil filed");
  }
  await clickHotspot(page, "oldphoto"); await closeTopPopup(page);
  await clickHotspot(page, "notebook"); await page.waitForTimeout(300);
  await shot(page, "16-dial");
  const order = contact || (recording ? correctedPhotos.sort((a, b) => a.minute - b.minute).map(photo => photo.symbol)
    : ["sun", "star", "moon"]);
  for (const [i, symbol] of order.entries()) {
    const steps = ["sun", "star", "moon"].indexOf(symbol);
    for (let n = 0; n < steps; n++) await page.click(`button[data-d="${i}"][data-dir="1"]`);
  }
  await page.click("#tryOpen"); await page.waitForTimeout(400);
  await shot(page, "17-notebook-open"); await closeTopPopup(page);
  await page.waitForTimeout(600);

  // Optional Entry 17: choose to stow the note and see what the house does with it.
  await clickHotspot(page, "satchel"); await page.waitForTimeout(400);
  await shot(page, "17b-loose-page");
  await page.locator("[data-stow-note]").click();
  await clickHotspot(page, "sback"); await waitFade(page);   // transition 1
  await clickHotspot(page, "godown"); await waitFade(page);  // transition 2: page eaten
  await page.waitForTimeout(500);
  await page.click("#btn-inventory"); await page.waitForTimeout(400);
  await shot(page, "17c-satchel-stain"); await closeTopPopup(page);
  // pen from the dining sideboard
  await clickHotspot(page, "gokitchen"); await waitFade(page);
  await clickHotspot(page, "godining"); await waitFade(page);
  await clickHotspot(page, "sideboard"); await page.waitForTimeout(300);
  await shot(page, "17d-pen-drawer");
  await clickHotspot(page, "pen"); await page.waitForTimeout(250);
  await clickHotspot(page, "sideboard"); // close it again
  await page.click("#nav-right"); await waitFade(page);      // arrow to kitchen
  await clickHotspot(page, "goback"); await waitFade(page);
  // paper from the child's room drawing stack
  await clickHotspot(page, "goup"); await waitFade(page);
  await clickHotspot(page, "gochild"); await waitFade(page);
  await clickHotspot(page, "cdrawings"); await page.waitForTimeout(300);
  await clickHotspot(page, "cback"); await waitFade(page);
  await clickHotspot(page, "godown"); await waitFade(page);
  // rewrite from memory inside the satchel view
  await page.click("#btn-inventory"); await page.waitForTimeout(400);
  await page.click("#rewriteBtn"); await page.waitForTimeout(500);
  await shot(page, "17e-rewritten"); await closeTopPopup(page);

  await shot(page, "18-hallway-act2");

  // the mirror's one way ledger: look, look, crack, shatter
  await clickHotspot(page, "mirror"); await clickHotspot(page, "mirror");
  await clickHotspot(page, "mirror"); await page.waitForTimeout(300); // cracks
  await shot(page, "18b-mirror-cracked");
  await clickHotspot(page, "mirror"); await page.waitForTimeout(300); // opens
  await shot(page, "18c-mirror-open");

  // the house repairs the glass, but only while the player is elsewhere
  const mcad = await page.evaluate(() => MirrorReturn.cadence);
  if (mcad !== 17000) errors.push("MirrorReturn cadence wrong: " + mcad);
  const inHall = await page.evaluate(() => MirrorReturn.attempt());
  if (inHall) errors.push("MirrorReturn: returned while the player was still in the hallway");
  await clickHotspot(page, "gokitchen"); await waitFade(page); // leave the hallway
  const cameBack = await page.evaluate(() => MirrorReturn.attempt());
  if (!cameBack) errors.push("MirrorReturn: did not return while the player was away");
  const mflags = await page.evaluate(() => ({
    shattered: State.flag("mirrorShattered"), cracked: State.flag("mirrorCracked"),
    returned: State.flag("mirrorReturned"), healed: State.flag("mirrorHealed"),
  }));
  if (!mflags.returned || !mflags.healed || mflags.cracked || mflags.shattered) errors.push("MirrorReturn flags wrong: " + JSON.stringify(mflags));
  await clickHotspot(page, "goback"); await waitFade(page); // come back: the surprise fires
  await page.waitForTimeout(500);
  await shot(page, "18d-mirror-returned");

  // basement
  if (recording) await routes.serviceWing(page, clickHotspot, shot, benchmark ? require("../walk/margin-of-error").visitMargin : undefined);
  await clickHotspot(page, "udoor");
  await page.waitForFunction(() => State.get().room === "basement" && !document.querySelector("#fader.on"));
  await shot(page, "19-basement-dark");
  capture?.mark(2);
  if (recording) await routes.deadFeed(page, clickHotspot, shot);
  else { await clickHotspot(page, "breaker"); await waitFade(page); }
  await shot(page, "20-basement-on");
  await recorderFlow(page, clickHotspot, shot, room => page.waitForFunction(value => State.get().room === value && !document.querySelector("#fader.on"), room), {
    walk: capture && {
      async beforeDeletion() {
        await routes.receiver(page, clickHotspot, shot, lamp ? require("../walk/last-lamp").visitLastLamp : undefined);
        capture.mark(3);
        await routes.westRooms(page, clickHotspot, shot);
        if(relief){
          capture.mark("Lantern, repair and relief branch");
          await require("../walk/relief-clerk").visitReliefClerk(page,clickHotspot,shot);
        }
        capture.mark(4);
      },
      archiveBench: () => routes.archive(page, clickHotspot, shot),
      async transferTrail() {
        capture.mark(5);
        await routes.transferTrail(page, clickHotspot, shot, undefined, neighbour ? async travel=>{
          await travel("neighbour-entry","neighbourlanding");
          // Follow the visible conduit all the way to the shutter, not the seed or solution table.
          const path=await page.locator("[data-neighbour-route]").getAttribute("d");
          const wire=/^M(461|601) 335/.exec(path);
          assert.ok(wire,"See one mechanical line leading to the shutter");
          await travel("neighbour-refuge","neighbourrefuge");
          await clickHotspot(page,"neighbour-latch");
          await travel("neighbour-landing","neighbourlanding");
          await clickHotspot(page,"neighbour-"+(wire[1]==="461"?0:1));
          await clickHotspot(page,"neighbour-pull");
          await page.locator("[data-neighbour-shutter=up]").waitFor();
          await travel("neighbour-refuge","neighbourrefuge");
          await clickHotspot(page,"neighbour-meet");
          await shot(page,"walk-neighbour-rescued");
          await travel("neighbour-landing","neighbourlanding");
          await travel("neighbour-out","westbedroom");
        } : undefined);
      },
    },
  });
  if (recording) {
    capture.mark(6);
    const afterFold = ash||warm ? async (...args)=>{
      if(ash)await require("../walk/ash-annex").visitAshAnnex(...args,ashReturn);
      if(warm)await require("../walk/warm-and-letter").visitWarm(...args,etta?require("../walk/etta-rail").visitEtta:undefined,ward?require("../walk/hand-ward").visitWard:undefined);
    } : undefined;
    await routes.cutFrames(page, clickHotspot, shot, afterFold,
      offset ? require("../walk/offset-print-route").visitOffset : undefined);
    capture.mark(7);
    await routes.officeReport(page, clickHotspot, shot, undefined, index ? require("../walk/street-index").visitStreetIndex : undefined);
  }
  await clickHotspot(page, "mon5"); await closeTopPopup(page);
  if (recording) await routes.doorBackplate(page, clickHotspot, shot);
  else { await clickHotspot(page, "keypad"); await keypadEnter(page, "817"); }
  await page.waitForTimeout(300);
  await clickHotspot(page, "mdoor"); await page.waitForTimeout(300);
  await shot(page, "22-knock");
  await page.click('.knock-btn[data-t="short"]');
  await page.click('.knock-btn[data-t="short"]');
  await page.click('.knock-btn[data-t="long"]');
  await page.waitForTimeout(1000); await waitFade(page);
  capture?.mark(8);
  await shot(page, "23-memory");

  // memory + secret check + ending
  await clickHotspot(page, "figure");
  const discoveries = await page.evaluate(() => ({ expected: Object.keys(SECRETS).sort(), found: [...State.get().secrets].sort() }));
  assert.deepEqual(discoveries.found, discoveries.expected);
  if (recording) {
    await clickHotspot(page, "drawings");
    await clickHotspot(page, "smallcam");
  }
  await clickHotspot(page, "machine"); await page.waitForTimeout(300);
  await shot(page, "24a-reel");
  await runReel(page, shot);
  let dispatchSave;
  if (recording) {
    await routes.splicer(page, clickHotspot, shot, benchmark ? undefined : async () => { dispatchSave = await ctx.storageState(); }, destination);
    await clickHotspot(page, "machine");
  }
  await shot(page, "24-choice");
  if(erase)await page.getByRole("button",{name:"ERASE the evening",exact:true}).click();
  else await page.click(".popup-foot .btn.primary");
  if (recording && !erase) {
    capture.mark(9);
    const receipt = await routes.secondDelivery(page, clickHotspot, shot, destination,
      waiting||letter ? async (...args)=>{
        if(waiting)await require("../walk/waiting-signal-route").visitWaiting(...args);
        if(letter)await require("../walk/warm-and-letter").visitUndelivered(...args);
      } : undefined);
    if (sealed) await routes.finishCustody(page, clickHotspot, shot, receipt);
    else await receipt.click();
  }
  const ending = erase ? "erase" : "remember";
  if (benchmark) await page.locator(`#ending[data-ending="${ending}"]`).waitFor({ state: "visible" });
  else await page.waitForTimeout(900);
  const finished = performance.now();
  const runCompletedAt=benchmark?new Date().toISOString():null;
  assert.equal(await page.locator("#ending").getAttribute("data-ending"), ending);
  assert.match(await page.locator("#ending").innerText(), erase ? /THE EVENING, LOST/ : /EPILOGUE/);
  await shot(page, "25-ending");
  if (recording) {
    assert.match(await page.locator("#ending").innerText(), /Survey cases filed · 21 of 21/);
    assert.match(await page.locator("#ending").innerText(), /Demonstration checks filed · 4 of 4/);
    assert.match(await page.locator("#ending").innerText(), /Second-pass checks filed · 4 of 4/);
    assert.match(await page.locator("#ending").innerText(), /Transfer checks filed · 5 of 5/);
    assert.match(await page.locator("#ending").innerText(), /Report checks filed · 5 of 5/);
    assert.ok(await page.evaluate(()=>!!QuietCircuitRoom.receipt()),"New Full Survey must file the actual keeper witness tag");
    assert.ok(await page.evaluate(()=>!!FalseRookeryRoom.receipt()),"New Full Survey must file the original rookery seam ruling");
    assert.ok(await page.evaluate(()=>!!NameSidingRoom.receipt()),"New Full Survey must file the actual three-name strip");
    const closingChecks = erase ? 0 : sealed ? 5 : 3;
    if(erase){
      assert.match(await page.locator("[data-dispatch-receipt]").innerText(),/dispatch stays in its slot/);
      assert.match(await page.locator("#ending").innerText(),/never made it out of the room/);
      assert.equal(await page.locator("[data-return-receipt], [data-street-frame]").count(),0);
      assert.equal(await page.evaluate(()=>ReturnDelivery.progress()),0);
    }else{
      assert.ok((await page.locator("#ending").innerText()).includes(`Closing checks filed · ${closingChecks} of ${closingChecks}`));
      assert.match(await page.locator("[data-dispatch-receipt]").innerText(), sealed ? /address held for review/ : /has accepted number 17/);
      assert.match(await page.locator("[data-return-receipt]").innerText(), sealed ? /window archive/ : /Mara Hale’s signature/);
      assert.equal(await page.locator('[data-street-frame] svg [id$="-v_numplate"] text').textContent(), sealed ? "—" : "17");
    }
    const lookback=page.locator("#ending .ending-lookback");
    await lookback.locator("summary").click();
    const after=lookback.locator("[data-ending-evidence] svg");
    assert.equal(await after.getAttribute("data-street-world"),erase?"empty":sealed?"sealed":"numbered");
    await lookback.locator('[data-street-view="close"]').click();
    assert.match(await lookback.locator("figcaption").innerText(),erase?/no door/:sealed?/plate is blank/:/brass 17/);
    assert.deepEqual(errors, []);
    if (benchmark) {
      const result = await page.evaluate(() => {
        const state = State.get();
        const text = selector => document.querySelector(selector)?.innerText.trim() || "";
        return {
          activeMs: Math.round(state.playMs),
          heldStool: State.flag("held-stool")?.helped===true,
          stoneStayed:State.flag("stone-stayed")?.proof===true,
          movingPoint: State.flag("moving-point")?.filed===true,
          coldStroke: State.flag("cold-stroke")?.proof===true,
          footstepWitness: State.flag("footstep-witness")?.filed===true,
          softLanding: State.flag("soft-landing")?.filed===true,
          chapterMs: Object.fromEntries(Object.entries(state.chapterMs).map(([chapter, ms]) => [chapter, Math.round(ms)])),
          edition: state.counts.code,
          collector: State.flag("collector-run")?.finished || false,
          transferLanding: State.flag("handoff-filed") === true,
          foldedStair: FoldStair.done(),
          uncutCarrier: MinuteCarrier.filed(),
          washReceipt: State.flag("wash-receipt-filed") === true,
          counterfoil: Counterfoil.filed(),
          officeGallery: OfficeGallery.done(),
          pressureArchive: PressureArchive.done(),
          stillLife: State.flag("still-life-workshop")?.proved===true,
          brassReader: State.flag("brass-reader")?.proved===true,
          quietCircuit: !!QuietCircuitRoom.receipt(),
          falseRookery: !!FalseRookeryRoom.receipt(),
          nameSiding: !!NameSidingRoom.receipt(),
          secondShadow: !!SecondShadowRoom.receipt(),
          levelTable: !!LevelTableRoom.receipt(),
          pinPocket: !!PinPocketRoom.receipt(),
          coatShade: !!CoatShadeRoom.receipt(),
          unfiredPlate: !!UnfiredPlateRoom.receipt(),
          shiftDummy: !!ShiftDummyRoom.receipt(),
          orchardRunoff: !!OrchardRunoffRoom.receipt(),
          cornerDeposition: !!CornerDepositionRoom.receipt(),
          witnessLining: !!WitnessLiningRoom.receipt(),
          coldGlass: !!ColdGlassRoom.receipt(),twoTines: !!TwoTinesRoom.receipt(),creasedAddress:!!CreasedAddressRoom.receipt(),receivingTurntable:!!ReceivingTurntableRoom.receipt(),receivingWitnessTape:!!ReceivingWitnessTapeRoom.receipt(),
          returnedServings: !!ReturnedServingsRoom.receipt(),
          dryStairWitness: !!DryStairWitnessRoom.receipt(),
          stoneHoist: HoistRoom.done(),
          breathRegister: BreathRoom.done(),
          blindLanding: BlindRoom.done(),
          lintelSurvey: LintelRoom.done(),
          nellPassage: NellRoom.done(),
          lastProcession: ProcessionRoom.done(),
          bellExchange: BellRoom.done(),
          mileOfRain: RainRoom.done(),
          transomWatch: TransomRoom.done(),
          tetherCourt: TetherRoom.done(),
          claimRoom: ClaimRoom.done(),
          longWard: LongWardRoom.done(),
          returnShunt: State.flag("return-shunt")?.done===true,
          witnessQuarters: WitnessRoom.done(),
          witnessHandoff: HandoffRoom.done(),
          echoJoint: EchoJointRoom.done(),
          apertureWard: ApertureRoom.done(),
          absentCaller: CallerRoom.done(),
          printmakerSurvey: PrintmakerRoom.done(),
          marginOfError: MarginRoom.done(),
          hangingDocket: DocketRoom.done(),
          serviceChime: State.flag("service-wing-chime-cleared") === true,
          hallContact: typeof State.flag("hallContactFiled")==="string",
          physicalServiceChime: State.flag("serviceChimePhysicalRequired")===true&&State.flag("service-wing-crossed")===true&&!State.flag("service-chime-panel-choice"),
          weighingJunction: WeightRoom.done(),
          returnPump: PumpRoom.done(),
          corkWalk: CorkRoom.done(),
          borrowedWall: State.flag("borrowed-installed") === true,
          optionalRainBench: State.flag("rain-bench")?.filed===true,
          optionalChalkYard: State.flag("chalk-yard")?.filed===true,
          optionalGreenSill: State.flag("green-sill")?.filed===true,
          optionalBlanketDrop: DryingPassage.state(State.flag("drying-passage")).passed,
          optionalNeighbourLanding: NeighbourLanding.state(State.flag(NeighbourLanding.key)).met,
          optionalOffsetPrint: OffsetPrint.state(State.flag(OffsetPrint.key)).met,
          optionalHandWard: State.flag("hand-ward-card")===true,
          optionalEttaRail: State.flag("etta-rail-impression")===true,
          optionalWarmCopy: WarmCopy.normalize(State.flag(WarmCopy.key)).witness!==null,
          optionalUndelivered: Undelivered.normalize(State.flag("undeliveredLetter")).paper==="read",
          optionalWaitingSignal: WaitingSignal.state(State.flag(WaitingSignal.key)).met,
          optionalLastLamp: LanternCut.complete(),
          optionalAshAnnex: State.flag("wing-pressure-foil") === true,
          optionalAshReturn: CampaignWing.returnSeal(),
          optionalStreetIndex: State.flag("street-index-filed") === true,
          optionalReliefClerk: State.flag("relief-clerk-v1")?.rescued===true&&State.flag("relief-clerk-v1")?.letter===true,
          semaphoreMargin: LouverRoom.done(),
          repairLetter: RepairRoom.restore(State.flag("repair-joinery-v1")).filed,
          ending: state.ending,
          dispatchReceipt: text("[data-dispatch-receipt]"),
          returnReceipt: text("[data-return-receipt]"),
          streetFrameShown: Boolean(document.querySelector("[data-street-frame]")),
        };
      });
      assert.ok(result.activeMs > 0 && result.heldStool && result.softLanding && result.footstepWitness && result.chapterMs["The Second Pair"]>0 && result.coldStroke && result.chapterMs["A Cold Stroke"]>0 && result.movingPoint && result.chapterMs["A Point That Moved"]>0 && result.collector && result.transferLanding && result.foldedStair && result.uncutCarrier && result.washReceipt && result.borrowedWall && result.counterfoil && result.officeGallery && result.pressureArchive && result.stillLife && result.secondShadow && result.levelTable && result.pinPocket && result.coatShade && result.unfiredPlate && result.shiftDummy && result.brassReader && result.stoneHoist && result.breathRegister && result.blindLanding && result.nellPassage && result.lintelSurvey && result.lastProcession && result.bellExchange && result.mileOfRain && result.transomWatch && result.tetherCourt && result.claimRoom && result.longWard && result.returnShunt && result.witnessQuarters && result.witnessHandoff && result.echoJoint && result.apertureWard && result.absentCaller && result.printmakerSurvey && result.marginOfError && result.hangingDocket && result.serviceChime && result.physicalServiceChime && result.hallContact && result.weighingJunction && result.returnPump && result.corkWalk);
      assert.ok(result.shiftDummy&&result.chapterMs["The Second Shift Dummy"]>0&&result.orchardRunoff&&result.chapterMs["The Orchard Runoff"]>0&&result.cornerDeposition&&result.chapterMs["The Corner That Stayed Dry"]>0&&result.witnessLining&&result.chapterMs["The Witness Lining"]>0&&result.dryStairWitness&&result.chapterMs["Two Witnesses, One Dry Stair"]>0);
      assert.ok(result.creasedAddress&&result.chapterMs["The Creased Address"]>0&&result.twoTines&&result.chapterMs["The Two Tines"]>0&&result.coldGlass&&result.chapterMs["The Cold Glass"]>0);
      if(sealed)assert.ok(result.stoneStayed&&result.chapterMs["The Stone That Stayed"]>0);
      assert.equal(result.receivingTurntable,receiving);
      assert.equal(result.receivingWitnessTape,witness);
      if(witness)assert.ok(result.chapterMs["Mara’s Witness Tape"]>0);
      if(receiving)assert.ok(result.chapterMs["The Receiving Turntable"]>0);
      assert.ok(result.optionalAshAnnex === ash && result.optionalStreetIndex === index && result.optionalLastLamp === lamp);
      assert.equal(result.optionalReliefClerk,relief);
      assert.equal(result.optionalRainBench,chalk||sealed);assert.equal(result.optionalChalkYard,chalk||sealed);
      if(relief)assert.ok(result.semaphoreMargin&&result.repairLetter);
      if(chalk||sealed)assert.ok(result.chapterMs["The Rain Bench"]>0&&result.chapterMs["The Chalk Yard"]>0);
      assert.equal(result.optionalGreenSill,green);
      if(green)assert.ok(result.chapterMs["The Green Sill"]>0);
      assert.equal(result.optionalBlanketDrop,drying);
      if(drying)assert.ok(result.chapterMs["The Blanket Drop"]>0);
      assert.equal(result.optionalNeighbourLanding,neighbour);
      if(neighbour)assert.ok(result.chapterMs["The Neighbour’s Landing"]>0);
      assert.equal(result.optionalOffsetPrint,offset);
      if(offset)assert.ok(result.chapterMs["The Offset Print"]>0);
      assert.equal(result.optionalHandWard,ward);
      if(ward)assert.ok(result.chapterMs["The Hand Signal Ward"]>0);
      assert.equal(result.optionalEttaRail,etta);
      if(etta)assert.ok(result.chapterMs["Etta’s Service Rail"]>0);
      assert.equal(result.optionalWarmCopy,warm);
      if(warm)assert.ok(result.chapterMs["The Warm Copy"]>0);
      assert.equal(result.optionalUndelivered,letter&&!erase);
      assert.equal(result.optionalWaitingSignal,waiting&&!erase);
      if(waiting&&!erase)assert.ok(result.chapterMs["The Waiting Signal"]>0);
      assert.equal(result.optionalAshReturn,ashReturn);
      const sourceProof=await source.finish();
      const data = {
        schemaVersion: 3, routeVariant: sealed ? "sealed-custody" : lamp ? "last-lamp" : index ? "street-index" : ash ? "ash-annex" : erase ? "erase-reel" : relief ? "relief-clerk" : "public-register", runId, startedAt: runStartedAt, completedAt: runCompletedAt,
        mode: "guided browser regression, solutions known",
        purpose: "Reproducible comparison, not first-play duration or a speedrun",
        ...sourceProof,
        elapsedMs: Math.round(finished - started),
        viewport: page.viewportSize(),
        graphics: "high; fog and tiredness disabled",
        path: `Fresh Full Survey to ${erase ? "ERASE" : sealed ? "sealed-custody REMEMBER" : "public REMEMBER"}; includes the walkable Service Chime, the Conservatory’s Two Tines, the Creased Address, the Cold Glass, the optional Margin of Error, the Hanging Docket and its Low Shelf branch, the physical Brass Reader, the Second Shadow, Level Table, Punched Pocket, and Room That Kept Its Coat, the optional CAM 03 physical strip, the Washhouse Receipt, Counterfoil, Collector, Borrowed Wall, Transfer Landing, The Unfired Plate, The Second Shift Dummy, The Orchard Runoff, Watch Gallery, The Corner That Stayed Dry, The Witness Lining, Two Witnesses, One Dry Stair, optional Impression Archive and Still Life Workshop, Stone Hoist, Breath Register, Blind Landing, The Returned Hem, Lintel Survey, Last Procession, Second Bell Exchange, The Mile of Rain, Transom Watch, Tether Court, optional Claim Room, The Long Ward, optional Return Shunt, Witness Quarters, The Second Crossing, The Echo Joint, Aperture Ward, the required Keeper’s Quiet Circuit and False Rookery, optional Absent Caller and Printmaker investigations, Weighing Junction, Return Pump, Cork Walk, Empty Hammocks, Blank Track, Folded Stair, Uncut Carrier${erase ? ", without sending the original" : " and Second Delivery"}${lamp ? ", plus optional Beyond the Last Lamp" : index ? ", plus optional Street Index" : ash ? ", plus optional Ash Annex" : ""}${chalk?", plus the Rain Bench and Chalk Yard":""}${green?", plus the Green Sill and the recovered night slate":""}${drying?", plus the Blanket Drop via the felt-covered service turn":""}${neighbour?", plus the Neighbour’s Landing resident rescue":""}${offset?", plus the Offset Print and the recalled stair":""}${waiting&&!erase?", plus the Waiting Signal street branch":""}${ashReturn?", plus the Ash Return sight-break route":""}${warm?", plus The Warm Copy":""}${etta?", plus Etta’s physical service rail":""}${ward?", plus The Hand Signal Ward":""}${letter&&!erase?", plus The Undelivered":""}${receiving?", plus the optional Receiving Turntable":""}${witness?", plus Mara’s optional Witness Tape":""}`,
        excluded: [...(receiving?[]:["The Receiving Turntable"]), ...(witness?[]:["Mara’s Witness Tape"]), ...(chalk ? [] : ["Rain Bench", "Chalk Yard"]), ...(green ? [] : ["The Green Sill"]), ...(neighbour ? [] : ["The Neighbour’s Landing"]), ...(offset ? [] : ["The Offset Print"]), ...(waiting&&!erase ? [] : ["The Waiting Signal"]), ...(warm ? [] : ["The Warm Copy"]), ...(etta ? [] : ["Etta’s Service Rail"]), ...(ward ? [] : ["The Hand Signal Ward"]), ...(letter&&!erase ? [] : ["The Undelivered"]), ...(drying ? ["Blanket Drop watched approach"] : ["The Blanket Drop"]), ...(ash ? [] : ["Ash Annex"]), ...(ashReturn ? [] : ["The Ash Return"]), ...(index ? [] : ["Street Index"]), ...(relief ? [] : ["Lantern Semaphore", "The Repair Room", "The Relief Clerk"]), ...(lamp ? [] : ["Beyond the Last Lamp"]), ...(erase ? ["public-register ending", "sealed-custody alternate ending", "Second Delivery"] : [sealed ? "public-register ending" : "sealed-custody alternate ending"]), "Mara’s Fixed Landing", "The Blind Interval", "The Third Footfall", "menu setup", "recording delays"],
        includedHarnessWork: "Deliberate error-path checks and waits for normal interaction/animation are included; the optional mirror repair uses its QA trigger" + (ash ? "; Ash Annex uses the QA aiming aid, real movement and a physical foil pickup" : ""),
        checks: { surveyCasesFiled: 21, surveyCasesTotal: 21, closingChecks, browserErrors: errors, chapterCheckpoints: marks },
        ...result,
      };
      const file = process.env.HOUSE17_BENCHMARK_OUTPUT || path.join(OUT, sealed ? "guided-sealed-benchmark.json" : lamp ? "guided-last-lamp.json" : index ? "guided-street-index.json" : ashReturn ? "guided-ash-return.json" : ash ? "guided-ash-annex.json" : erase ? "guided-erase.json" : relief ? "guided-relief-clerk.json" : ward ? "guided-hand-signal-ward.json" : etta ? "guided-etta-service-rail.json" : warm||letter ? "guided-warm-and-letter.json" : waiting ? "guided-waiting-signal.json" : offset ? "guided-offset-print.json" : neighbour ? "guided-neighbour-landing.json" : drying ? "guided-blanket-drop.json" : green ? "guided-green-sill.json" : chalk ? "guided-chalk-yard.json" : "guided-benchmark.json");
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
      console.log("GUIDED COMPLETE:", JSON.stringify(data));
      if (process.env.HOUSE17_BENCHMARK_SCREEN) await page.screenshot({ path: process.env.HOUSE17_BENCHMARK_SCREEN });
      await browser.close();
      return;
    }
    await page.waitForTimeout(2800);
    await capture.finish(page);
    const { recordAlternate } = require("../walk/alternate");
    await recordAlternate(browser, { storageState: dispatchSave, url: URL, hit: clickHotspot, shot });
  }

  // mobile viewport spot-check
  const mp = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await mp.goto(URL); await mp.waitForTimeout(700);
  await mp.screenshot({ path: path.join(OUT, "26-mobile-menu.png") });
  console.log("shot: 26-mobile-menu");

  console.log("\n--- errors captured:", errors.length);
  errors.slice(0, 20).forEach(e => console.log(e));
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error("HARNESS FAIL after " + lastStage + ":", e.stack || e.message); process.exit(2); });
