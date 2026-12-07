"use strict";

const assert = require("node:assert/strict");
const { currentLead } = require("./current-lead");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");
const { officeReport } = require("../walk/routes");

const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = "artifacts/office-report";
const editions = [
  { code: "3123", across: 3, down: -2, reel: "B", beats: "1,3,1,3" },
  { code: "3124", across: -2, down: 2, reel: "C", beats: "3,1,1,3", mobile: true, savedLetter: true },
  { code: "3125", across: 1, down: 3, reel: "A", beats: "1,1,3,1" },
];

async function fixture(browser, { code, mobile = false, savedLetter = false, legacy = false, recordVideo = false, narrow = false }) {
  const viewport = mobile ? { width: narrow ? 360 : 390, height: 844 } : { width: 1280, height: 800 };
  const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce",
    ...(recordVideo ? { recordVideo: { dir: output, size: viewport } } : {}) });
  await context.addInitScript(() => { window.__QA__ = true; });
  const page = await context.newPage();
  page.setDefaultTimeout(9500);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url);
  await page.locator("#btn-full-survey").click();
  await page.evaluate(({ code, savedLetter, legacy }) => {
    Settings.set("reducedMotion", true);
    Settings.set("quality", "low");
    Settings.set("fog", false);
    for (const flag of ["entered", "act2", "visitedUp", "visitedKitchen", "studyUnlocked", "childRestored",
      "basementPower", "basementUnlocked", "keypadSolved", "annexProof", "signalRunComplete", "signalReturnComplete", "operator-order"]) {
      State.setFlag(flag);
    }
    for (let i = 0; i < 3; i++) State.setFlag("survey-case-cut-" + i);
    if (savedLetter) State.setFlag("tookLetter");
    State.get().counts.code = code;
    State.get().investigation.encounter = "restored";
    if (legacy) {
      delete State.get().flags.nightRosterRequired;
      delete State.get().flags.officeReportRequired;
      delete State.get().flags.witnessDeskRequired;
    }
    State.setRoom("basement");
    Rooms.render();
    Game.refreshHUD();
  }, { code, savedLetter, legacy });
  const hit = async (tab, id) => {
    const arrow = tab.locator(`.nav-arrow[data-hs="${id}"]:not([hidden])`);
    const hotspot = await arrow.count() ? arrow : tab.locator(`.hotspot[data-hs="${id}"]`);
    if (mobile) await hotspot.tap();
    else await hotspot.click();
  };
  const ready = expected => page.waitForFunction(room =>
    document.getElementById("stage").dataset.room === room && !document.querySelector("#fader.on"), expected);
  const resume = async expected => {
    await page.reload();
    await page.locator("#btn-continue").click();
    await ready(expected);
  };
  return { context, page, hit, ready, resume, errors };
}

async function testEdition(browser, { code, mobile, savedLetter, ...expected }, index) {
  const { context, page, hit, ready, resume, errors } = await fixture(browser, { code, mobile, savedLetter });
  try {
    await hit(page, "mdoor");
    assert.match(await page.locator('[data-survey-file="cut"]').innerText(), /Reconstruct Mara’s unsent report/);
    await page.locator(".popup-close").click();
    const inScene = new Map([
      ["walk-cork-ledger","corkwalk"],["walk-office-light-0","officegallery"],
      ["walk-office-light-1","officegallery"],["walk-office-attendance","officegallery"],
      ["walk-hoist-porter","stonehoist"],["walk-hoist-open","stonehoist"],["walk-hoist-ledger","hoistledger"],
      ["walk-breath-chart","breathregister"],["walk-breath-leaf","quietward"],
      ["walk-blind-arch","blindlanding"],["walk-lintel-attendant","lintelbay"],["walk-lintel-alignment","lintelbay"],["walk-procession-rail","processiongallery"],["walk-bell-absence","belltower"],["walk-mile-rain","raingallery"],["walk-transom-watch","transombench"],["walk-tether-court","tetherlower"],["walk-long-ward","longbed"],["walk-witness-quarters","wqtable"],["walk-echo-joint","ejadjust"],["walk-aperture-gantry","apgantry"],["walk-absent-caller","absump"],["walk-printmaker-archive","pmarchive"],
    ]);
    const shot = async (tab, name) => {
      // These checkpoints are the physical rooms after operating a fixture,
      // not popup dialogs. Keep asserting modal bounds everywhere else.
      const expectedRoom=inScene.get(name);
      const panel = expectedRoom
        ? await tab.locator("#scene-holder > svg").boundingBox()
        : await tab.locator(".popup-overlay:not(.closing) .popup-panel").last().boundingBox();
      if (expectedRoom) assert.equal(await tab.locator("#stage").getAttribute("data-room"),expectedRoom);
      const viewport = tab.viewportSize();
      assert.ok(panel && panel.x >= -1 && panel.x + panel.width <= viewport.width + 1);
      assert.ok(panel.y >= -1 && panel.y + panel.height <= viewport.height + 1);
      if (index < 2) await tab.screenshot({ path: `${output}/${index}-${name}.png` });
    };
    const outcome = await officeReport(page, hit, shot, async expectedRoom => {
      await resume(expectedRoom);
      assert.equal(await page.evaluate(() => OfficeReport.checks()), 2);
      await page.getByRole("button", { name: "Mission notes" }).click();
      assert.match(await page.locator(".mission-book").innerText(), /2 of 5 checks filed/);
      await page.locator(".popup-close").click();
    });
    assert.deepEqual(outcome, expected);
    await resume("basement");
    assert.equal(await page.evaluate(() => OfficeReport.checks()), 5);
    assert.ok(await page.evaluate(() => State.get().chapterMs["The Unsent Report"] > 0));
    await hit(page, "office-line");
    assert.match(await page.locator(".popup-body").innerText(), /File relay carried that proof/);
    await page.locator(".popup-close").click();
    await hit(page, "mdoor");
    for (const beat of ["short", "short", "long"]) await page.locator(`.knock-btn[data-t="${beat}"]`).click();
    await ready("memory");
    assert.deepEqual(errors, []);
    console.log(`PASS: report edition ${index + 1}, unique carbon alignment and reel, proof failures, saved report and sealed door (${mobile ? "touch" : "desktop"})`);
  } finally {
    await context.close();
  }
}

async function transport(browser) {
  const { context, page, hit, errors } = await fixture(browser, { code: "3123" });
  try {
    await page.evaluate(() => {
      for (const flag of ["report-letter", "report-impression", "report-carbon"]) State.setFlag(flag);
      window.reportPulses = [];
      const original = AudioM.reportPulse;
      AudioM.reportPulse = units => { window.reportPulses.push(units); original(units); };
    });
    await hit(page, "office-line");
    await page.locator("[data-report-play]").click();
    await page.waitForFunction(() => window.reportPulses.length > 0);
    await page.locator('[data-report-reel="B"]').click();
    assert.equal(await page.locator("[data-line-beats]").getAttribute("data-line-beats"), "");
    assert.equal(await page.evaluate(() => State.flag("report-read-A")), undefined);
    await page.locator("[data-report-play]").click();
    await page.getByRole("button", { name: "Play line", exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => window.reportPulses.slice(-4)), [1, 3, 1, 3]);
    assert.equal(await page.locator("[data-line-beats]").getAttribute("data-line-beats"), "1,3,1,3");
    assert.equal(await page.evaluate(() => State.flag("report-read-A")), undefined);
    assert.deepEqual(errors, []);
    console.log("PASS: changing reels cancels the interrupted playback and the visual strip matches the sound");
  } finally {
    await context.close();
  }
}

async function legacy(browser) {
  const { context, page, hit, resume, errors } = await fixture(browser, { code: "3123", legacy: true });
  try {
    await resume("basement");
    assert.equal(await page.evaluate(() => OfficeReport.checks()), 0);
    await hit(page, "mdoor");
    await page.locator(".knock-btn").first().waitFor();
    assert.deepEqual(errors, []);
    console.log("PASS: an earlier Full Survey save can still open the sealed door");
  } finally {
    await context.close();
  }
}

async function lateEntryRewrite(browser) {
  const { context, page, hit, resume, errors } = await fixture(browser, { code: "3123" });
  try {
    await page.evaluate(() => {
      for (const flag of ["report-letter", "pageEaten", "hasBag"]) State.setFlag(flag);
      State.addItem("pen");
      State.setRoom("childroom");
      Rooms.render();
      Game.refreshHUD();
    });
    await hit(page, "cdrawings");
    await page.getByRole("heading", { name: "THE WITNESS IMPRESSION" }).waitFor();
    assert.equal(await page.evaluate(() => State.hasItem("paper") && State.flag("report-impression")), true);
    await page.keyboard.press("Escape");
    await resume("childroom");
    assert.equal(await page.evaluate(() => OfficeReport.checks()), 2);
    await page.getByRole("button", { name: "Backpack", exact: true }).click();
    await page.getByRole("button", { name: "Rewrite Entry 17", exact: true }).click();
    await page.getByRole("heading", { name: "THE PAGE, REWRITTEN" }).waitFor();
    assert.equal(await page.evaluate(() => State.hasItem("page17")), true);
    assert.deepEqual(errors, []);
    console.log("PASS: restored drawings give the witness impression and Entry 17 paper in one visit, and the rewrite works after Continue");
  } finally {
    await context.close();
  }
}

async function witness(browser, mobile = false) {
  const recordVideo = !!process.env.HOUSE17_CAPTURE_WITNESS && !mobile;
  const { context, page, hit, resume, errors } = await fixture(browser, { code: mobile ? "3124" : "3123", mobile, narrow: mobile, recordVideo });
  const act = target => mobile ? target.tap() : target.press("Enter");
  const board = page.locator('[data-report-work="witness"]');
  const sheet = id => act(board.locator(`[data-witness-sheet="${id}"]`));
  const pin = id => act(board.locator(`[data-witness-row="${id}"]`));
  const submit = () => act(board.locator("[data-witness-file]"));
  const status = () => board.getByRole("status").innerText();
  const close = () => act(page.getByRole("button", { name: "Close", exact: true }).last());
  const hold = () => recordVideo ? page.waitForTimeout(1200) : Promise.resolve();
  try {
    assert.equal(await page.evaluate(() => State.flag("witnessDeskRequired")), true);
    await page.evaluate(() => {
      for (const flag of ["report-letter", "report-impression", "report-carbon", "report-line", "roster-filed"]) State.setFlag(flag);
      State.setFlag("cork-walk",{...CorkWalk.fresh(),parts:3,fit:true,print:true,stage:2,filed:true});
      delete State.get().flags.surveyHandoffRequired; // isolate the existing recorder stage
      Game.refreshHUD();
    });
    assert.match(await currentLead(page), /Witness Desk/);
    await hit(page, "office-line");
    await board.waitFor();
    await submit();
    assert.match(await status(), /Pin one entry/);
    await hold();
    await pin("mask-copy");
    await sheet("desk");
    await pin("desk-11");
    await hold();
    await sheet("street");
    await pin("street-16");
    await submit();
    assert.match(await status(), /does not prove the place/);
    await sheet("carbon");
    await pin("register-original");
    await submit();
    assert.match(await status(), /did not enter the live register/);
    await hold();
    await sheet("street");
    await pin("street-19");
    await submit();
    assert.match(await status(), /do not agree/);
    assert.match(await board.locator('[data-witness-pin="desk"]').innerText(), /8:17:11/);
    await close();
    await resume("basement");
    await hit(page, "office-line");
    await board.waitFor();
    assert.match(await board.locator('[data-witness-pin="carbon"]').innerText(), /Uncut carbon/);
    assert.match(await board.locator('[data-witness-pin="street"]').innerText(), /8:17:19/);
    await sheet("desk");
    await pin("desk-10");
    await submit();
    assert.match(await status(), /do not agree/);
    await pin("desk-13");

    const panel = page.getByRole("dialog", { name: "THE WITNESS DESK" });
    assert.equal(await panel.locator(".popup-body").evaluate(el => el.scrollWidth <= el.clientWidth), true);
    await page.screenshot({ path: `${output}/witness-${mobile ? "portrait" : "desktop"}.png` });
    await hold();
    await submit();
    const receipt = page.getByRole("dialog", { name: "THE TWO STAMPS AGREE" });
    assert.match(await receipt.innerText(), /House 17.*entered the live register/s);
    await hold();
    await act(receipt.getByRole("button", { name: "Reconstruct the filing route" }));
    const proof = page.locator('[data-report-work="route"]');
    await proof.waitFor();
    assert.equal(await page.evaluate(() => State.flag("report-witness")), true);
    assert.equal(await page.evaluate(() => OfficeReport.checks()), 4);
    assert.equal(await page.evaluate(() => State.flag("report-filed")), undefined);
    await close();
    await resume("basement");
    await hit(page, "office-line");
    await proof.waitFor();
    assert.equal(await page.evaluate(() => State.flag("report-witness")), true);
    assert.deepEqual(errors, []);
    console.log(`PASS: Witness Desk ${mobile ? "360px touch" : "keyboard"} pins all three, rejects mismatches, resumes pins, and opens the original proof without filing it`);
  } finally {
    const video = page.video();
    await context.close();
    if (video) await video.saveAs(`${output}/witness-preview.webm`);
  }
}

async function earlierReportSave(browser) {
  const { context, page, hit, resume, errors } = await fixture(browser, { code: "3123" });
  try {
    await page.evaluate(() => {
      for (const flag of ["report-letter", "report-impression", "report-carbon", "report-line", "roster-filed"]) State.setFlag(flag);
      delete State.get().flags.surveyHandoffRequired; // isolate the existing recorder stage
      delete State.get().flags.witnessDeskRequired;
      delete State.get().flags.corkWalkRequired;
      State.save();
    });
    await resume("basement");
    await hit(page, "office-line");
    await page.locator('[data-report-work="route"]').waitFor();
    assert.equal(await page.locator('[data-report-work="witness"]').count(), 0);
    assert.deepEqual(errors, []);
    console.log("PASS: a pre-Witness Full Survey save past the matched line still opens the original proof");
  } finally { await context.close(); }
}

async function keeperReceipt(browser, mobile = false) {
  const { context, page, hit, resume, errors } = await fixture(browser, { code: "3124", mobile, narrow: true });
  try {
    await page.evaluate(() => State.setFlag("report-filed"));
    const receipt = page.locator("[data-keeper-receipt]");
    const claim = page.getByText("Etta saw it slide", { exact: false });
    await hit(page, "office-line");
    assert.match(await page.locator(".popup-body").innerText(), /File relay carried that proof/);
    assert.equal(await receipt.count(), 0);
    await page.locator(".popup-close").click();
    await page.evaluate(() => State.setFlag("keeper-bolt", { filed: true, released: true }));
    await hit(page, "office-line");
    assert.equal(await receipt.count(), 0, "an incomplete old flag cannot create a witness");
    await page.locator(".popup-close").click();
    await page.evaluate(() => {
      const K = KeeperBolt;
      const e = K.edition(State.get().counts.code), state = K.fresh();
      K.act(state, e, K.rear, "see");
      K.act(state, e, K.bench, "rail", e.rail);
      if (e.lip) K.act(state, e, K.bench, "reverse");
      K.act(state, e, K.bench, "draw");
      State.setFlag("keeper-bolt", state);
    });
    await hit(page, "office-line");
    assert.equal(await receipt.count(), 0, "releasing the bolt does not file the loose slip");
    await page.locator(".popup-close").click();
    await page.evaluate(() => {
      const K = KeeperBolt;
      const e = K.edition(State.get().counts.code), state = K.restore(State.flag("keeper-bolt"), e);
      K.act(state, e, K.bench, "take");
      State.setFlag("keeper-bolt", state);
      State.save();
    });
    await resume("basement");
    await hit(page, "office-line");
    const summary = receipt.locator("summary");
    await summary.waitFor();
    assert.equal(await receipt.getAttribute("open"), null);
    assert.equal(await claim.isVisible(), false);
    if (mobile) await summary.tap();
    else { await summary.focus(); await page.keyboard.press("Enter"); }
    assert.equal(await claim.isVisible(), true);
    assert.equal(await receipt.getAttribute("open"), "");
    await page.screenshot({ path: `${output}/etta-witness-${mobile ? "touch" : "desktop"}.png` });
    if (mobile) await summary.tap();
    else await page.keyboard.press("Enter");
    assert.equal(await claim.isVisible(), false);
    await page.locator(".popup-close").click();
    await hit(page, "office-line");
    assert.equal(await receipt.getAttribute("open"), null, "the dispatch stays collapsed on each visit");
    assert.deepEqual(errors, []);
    console.log(`PASS: optional Etta slip requires genuine filing and survives Continue (${mobile ? "touch" : "keyboard"})`);
  } finally { await context.close(); }
}

async function standard(browser) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  try {
    await page.goto(url);
    await page.locator("#btn-new").click();
    assert.equal(await page.evaluate(() => State.flag("witnessDeskRequired")), undefined);
    assert.equal(await page.evaluate(() => OfficeReport.available()), false);
    console.log("PASS: Standard Visit has no Witness Desk or new save-gate flag");
  } finally { await page.close(); }
}

async function main() {
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    await keeperReceipt(browser);
    await keeperReceipt(browser, true);
    if (process.env.HOUSE17_ETTA_ONLY) return;
    await witness(browser);
    await witness(browser, true);
    await earlierReportSave(browser);
    await standard(browser);
    if (process.env.HOUSE17_WITNESS_ONLY) return;
    for (const [index, edition] of editions.entries()) await testEdition(browser, edition, index);
    await transport(browser);
    await legacy(browser);
    await lateEntryRewrite(browser);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
