"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { serviceWing } = require("../walk/routes");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const stops = ["I","II","III","IV"];

async function test(browser, mode, variant=0) {
  const mobile = mode === "new" && variant === 2;
  const page = await browser.newPage({ viewport: mobile ? {width:360,height:800} : {width:1280,height:800},
    isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce" });
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on("pageerror", error=>errors.push(error.message));
  const act = el => mobile ? el.tap() : el.press("Enter");
  const hit = async (tab, id) => {
    const el = tab.locator(`#scene-holder .hotspot[data-hs="${id}"]`);
    if (!mobile) return act(el);
    const p = await el.evaluate(el => {
      const b=el.getBoundingClientRect();
      for (const x of [.5,.23,.77]) for (const y of [.5,.23,.77]) {
        const a=[b.x+b.width*x,b.y+b.height*y];
        if (document.elementFromPoint(...a)===el) return a;
      }
      return null;
    });
    if (p) await tab.touchscreen.tap(...p); else await act(el);
  };
  const ready = room => page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const travel = async (id, room) => { await hit(page,id); await ready(room); };
  const close = () => page.keyboard.press("Escape");
  const press = page.locator("[data-cage-press]");
  const button = sel => act(press.locator(sel));
  const beam = () => button("[data-cage-beam]");
  const wheel = () => button('[data-cage-wheel="1"]');
  const look = () => page.getByRole("dialog",{name:"THE DISPATCH PRESS FRAME"});
  try {
    await page.goto(url);
    await act(page.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await page.evaluate(({mode,variant,mobile})=>{
      for(const [key,value] of Object.entries({reducedMotion:true,quality:"low",fog:false,tiredness:false,master:mobile?0:.8})) Settings.set(key,value);
      if (mode==="legacy") delete State.get().flags.dispatchCageRequired;
      if (mode!=="guide") State.setFlag("service-wing-filed");
      State.get().counts.code=String(1000+variant);
      State.setFlag("act2"); State.setFlag("entered"); State.addItem("ironKey");
      State.setRoom(mode==="guide"?"hallway":"linenroom");
      State.save(); Rooms.render(); Game.refreshHUD();
    },{mode,variant,mobile});
    if (mode==="guide") {
      await serviceWing(page,hit);
      await travel("udoor","basement");
      assert.equal(await page.evaluate(()=>DispatchCage.done()),true);
      assert.deepEqual(errors,[]); return;
    }
    if (mode==="legacy" || mode==="standard") {
      assert.equal(await page.locator('[data-hs="cage-entry"]').count(),0);
      for (const [id,room] of [["service","servicepassage"],["dining","diningroom"],["dback","kitchen"],["goback","hallway"],["udoor","basement"]]) await travel(id,room);
      return;
    }
    await travel("cage-entry","dispatchcage");
    await hit(page,"cage-press");
    await page.getByRole("dialog",{name:"THE EMPTY PRESS"}).waitFor();
    await close();
    assert.equal(await page.locator('[data-hs="cage-hall"]').count(),0);
    await hit(page,"cage-frame"); await look().waitFor(); await close();
    await hit(page,"cage-carbon");
    const edge = await page.locator("[data-carbon-edge]").innerText();
    await close();
    await hit(page,"cage-press");
    const select = press.locator('select[name="cage-edge"]');
    await select.selectOption(edge==="left"?"right":"left"); await button("[data-cage-fit]");
    assert.match(await press.getByRole("status").innerText(),/covers the carbon/);
    await select.selectOption(edge); await button("[data-cage-fit]");
    assert.match(await press.locator("[data-cage-distance]").innerText(),/far grille/);
    await beam(); await wheel();
    assert.match(await press.locator("[data-cage-distance]").innerText(),/first floor seam/);
    await beam();
    assert.equal(await press.locator("[data-cage-wheel]").count(),0);
    assert.match(await press.locator("[data-cage-distance]").innerText(),/first floor seam/);
    await beam(); await wheel();
    assert.equal(await press.locator("[data-cage-stop]").innerText(),stops[(variant+2)%4]);
    await button("[data-cage-file]");
    await press.locator("[data-cage-recover]").waitFor();
    assert.equal(await page.evaluate(()=>DispatchCage.done()),false,"cannot make the right press with the watcher at the bench");
    await page.reload(); await act(page.locator("#btn-continue")); await ready("dispatchcage");
    await hit(page,"cage-press");
    await button("[data-cage-recover]");
    await beam(); assert.equal(await press.locator("[data-cage-stop]").innerText(),stops[(variant+2)%4]);
    assert.equal(await press.evaluate(el=>el.scrollWidth<=el.clientWidth),true);
    await wheel(); await button("[data-cage-file]");
    assert.match(await press.getByRole("status").innerText(),/ink breaks/);
    assert.equal(await page.evaluate(()=>DispatchCage.done()),false);
    await beam(); await button("[data-cage-chain]");
    assert.match(await press.locator("[data-cage-distance]").innerText(),/far grille/);
    await beam(); await button('[data-cage-wheel="-1"]');
    await button("[data-cage-file]");
    const receipt=page.getByRole("dialog",{name:"THE FIRST DISPATCH"});
    await receipt.getByText("printed address is 17",{exact:false}).waitFor();
    await close();
    if (mobile && process.env.HOUSE17_CAGE_SHOT) await page.screenshot({path:process.env.HOUSE17_CAGE_SHOT});
    await travel("cage-hall","hallway");
    await travel("cage-shortcut","dispatchcage");
    await travel("cage-linen","linenroom");
    await travel("cage-entry","dispatchcage");
    await travel("cage-hall","hallway");
    await travel("udoor","basement");
    assert.equal(await page.evaluate(()=>!!State.flag("basementUnlocked")),true);
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Dispatch Cage"]>0));
    assert.deepEqual(errors,[]);
  } finally { await page.close(); }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{
    for(let i=0;i<4;i++) await test(browser,"new",i);
    for(const mode of ["legacy","standard","guide"]) await test(browser,mode);
    console.log("Dispatch Cage: 4 variants, mutable press, observer freeze, catch/reload/retry, wrong trace, 360px touch, both reciprocal exits, Standard/legacy and integrated service wing pass.");
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
