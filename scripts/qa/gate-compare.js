"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

async function check(browser, variant, mode) {
  const phone = mode === "touch";
  const page = await browser.newPage({viewport: phone ? {width:360,height:790} : {width:1280,height:800},
    isMobile:phone, hasTouch:phone, reducedMotion:"reduce"});
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const press = loc => phone ? loc.tap() : mode === "keyboard" ? loc.press("Enter") : loc.click();
  const work = page.locator("[data-gate-compare]");
  const frames = work.locator("[data-gate-print]");
  const keep = work.locator("[data-gate-keep]");
  const ready = room => page.waitForFunction(r => State.get().room === r && !Rooms.transitioning() && !document.querySelector("#fader.on"),room);
  const close = async () => { await page.keyboard.press("Escape"); await page.getByRole("dialog").waitFor({state:"hidden"}); };
  try {
    await page.goto(process.env.HOUSE17_QA_URL);
    await page.locator("#loader").waitFor({state:"hidden"});
    await press(page.locator("#btn-full-survey"));
    await ready("porch");
    await page.evaluate(variant => {
      Settings.set("master",0); Settings.set("reducedMotion",true); Settings.set("quality","low");
      State.get().counts.code = String(1000 + variant);
      State.setFlag("act2"); State.setFlag("entered"); State.setFlag("basementPower");
      State.setRoom("basement"); State.save(); Rooms.render(); Game.refreshHUD();
    }, variant);
    await ready("basement");
    await page.evaluate(() => Survey.work("receiver"));
    await page.getByRole("dialog",{name:/THE RECEIVER NEEDS/}).waitFor();
    assert.equal(await work.count(),0,"prior evidence cannot be bypassed");
    await close();
    await page.evaluate(() => {State.setFlag("cage-filed"); Rooms.render(); Game.refreshHUD();});
    const receiver = page.locator('#scene-holder [data-hs="receiver"]');
    await press(receiver);
    await work.waitFor();
    assert.equal(await page.locator('#scene-holder [data-hs="gate-carrier"]').count(),0);
    assert.ok(await keep.isDisabled());
    const evidence = await work.evaluate(panel => {
      const inspect = el => {
        const {gateHinge,gateDrain} = el.querySelector("[data-gate-hinge]").dataset;
        return {gateHinge,gateDrain,number:el.querySelector("[data-gate-number]")?.textContent};
      };
      return {original:inspect(panel.querySelector("[data-gate-original]")),
        prints:[...panel.querySelectorAll("[data-gate-print]")].map(inspect)};
    });
    assert.equal(evidence.original.number,"17");
    const good = evidence.prints.map(({gateHinge,gateDrain,number},i) =>
      gateHinge === evidence.original.gateHinge && gateDrain === evidence.original.gateDrain && !number ? i : -1).filter(i=>i>=0);
    assert.deepEqual(good,[(variant+1)%4]);
    const sameButVisible = evidence.prints.filter(({gateHinge,gateDrain,number})=>
      gateHinge === evidence.original.gateHinge && gateDrain === evidence.original.gateDrain && number === "17");
    assert.equal(sameButVisible.length,1,"number is needed to reject a plausible decoy");
    const wrong = frames.nth((good[0]+1)%4);
    await press(wrong);
    assert.equal(await wrong.getAttribute("aria-pressed"),"true");
    assert.equal(await page.evaluate(()=>Boolean(State.flag("gate-negative-filed"))),false);
    for (let mistakes = 0; mistakes < 4; mistakes++) {
      await press(keep);
      assert.match(await work.getByRole("status").innerText(),/doesn’t match/);
    }
    assert.ok(await work.evaluate(el=>el.scrollWidth<=el.clientWidth));
    const right = frames.nth(good[0]);
    assert.match(await right.getAttribute("aria-label"),/Hinge aligned, drain aligned, number covered/);
    if (phone && process.env.HOUSE17_GATE_SHOT) {
      await page.screenshot({path:process.env.HOUSE17_GATE_SHOT});
    }
    await press(right); await press(keep);
    await page.getByRole("dialog",{name:"THE STREET REMEMBERS"}).getByText(/never a vacant lot/).waitFor();
    await close();
    await page.reload();
    await page.locator("#loader").waitFor({state:"hidden"});
    await press(page.locator("#btn-continue")); await ready("basement");
    assert.ok(await page.evaluate(()=>State.flag("gate-negative-filed") && State.get().chapterMs["The Gate Negative"] > 0));
    await press(receiver);
    await page.getByRole("dialog").waitFor();
    assert.equal(await work.count(),0);
    assert.deepEqual(errors,[]);
    console.log("PASS gate compare",mode,variant,"visual proof, dependent route, retry, save and viewport fit");
  } finally { await page.close(); }
}
(async () => {
  const browser = await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM, args:["--no-sandbox"]});
  try {
    for (const [v,m] of [[0,"mouse"],[1,"keyboard"],[2,"mouse"],[3,"touch"]]) await check(browser,v,m);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
