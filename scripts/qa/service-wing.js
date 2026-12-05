"use strict";
const assert = require("node:assert/strict");
const { performance } = require("node:perf_hooks");
const { chromium } = require("playwright-core");
const { serviceWing } = require("../walk/routes");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";

async function trial(browser, mode, variant=0) {
  const mobile = mode === "fresh" && variant === 2;
  const page = await browser.newPage({ viewport: mobile ? { width:360,height:800 } : { width:1280,height:800 },
    isMobile: mobile, hasTouch: mobile, reducedMotion:"reduce" });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const act = el => mobile ? el.tap() : el.press("Enter");
  const hit = async (tab, id) => {
    const el = tab.locator(`#scene-holder .hotspot[data-hs="${id}"]`);
    if (!mobile) return act(el);
    const p = await el.evaluate(e => {
      const r=e.getBoundingClientRect();
      for (const x of [.5,.2,.8]) for (const y of [.5,.2,.8]) {
        const p=[r.x+r.width*x,r.y+r.height*y];
        if (document.elementFromPoint(...p) === e) return p;
      }
      return null;
    });
    if (p) await tab.touchscreen.tap(...p);
    else await act(el);
  };
  const ready = room => page.waitForFunction(room => State.get().room === room && !Rooms.transitioning() && !document.querySelector("#fader.on"), room);
  const goto = async (id,r) => { await hit(page,id); await ready(r); };
  const close = () => page.keyboard.press("Escape");
  const open = id => hit(page,id);
  const chime = () => act(page.getByRole("button",{name:"Ring the service chime",exact:true}));
  const routes = page.locator("[data-service-routes]");
  try {
    await page.goto(url);
    await act(page.locator(mode === "standard" ? "#btn-new" : "#btn-full-survey"));
    await page.evaluate(()=>State.setFlag("serviceChimePhysicalRequired",false));
    await page.evaluate(({mode,variant,mobile}) => {
      for (const [key,value] of Object.entries({ reducedMotion:true, quality:"low", fog:false, tiredness:false, master:mobile?0:.8 })) Settings.set(key,value);
      if (mode === "legacy") delete State.get().flags.serviceWingRequired;
      delete State.get().flags.dispatchCageRequired; // Isolate the previously added service route.
      State.get().counts.code=String(1000+variant);
      State.setFlag("act2"); State.setFlag("entered"); State.addItem("ironKey"); State.setRoom("hallway");
      State.save(); Rooms.render(); Game.refreshHUD();
    },{mode,variant,mobile});
    if (mode === "guide") {
      const start = performance.now();
      await serviceWing(page,hit);
      await goto("udoor","basement");
      return (performance.now()-start)/1000;
    }
    if (mode !== "fresh") { await goto("udoor","basement"); return; }
    await goto("udoor","basement");
    assert.equal(await page.evaluate(() => State.hasItem("ironKey")),false);
    assert.equal(await page.evaluate(() => ServiceWing.pending()),true);
    await goto("goup","hallway");
    for (const [id, r] of [["gokitchen","kitchen"],["godining","diningroom"],["serviceentry","servicepassage"]]) await goto(id,r);
    await open("service-proof");
    await page.getByText("Two shallow slots.",{exact:false}).waitFor();
    await close();
    await open("trolley");
    await page.getByRole("dialog",{name:"UNDER THE TROLLEY"}).waitFor();
    await close();
    await goto("linen","linenroom");
    assert.equal(await page.locator('[data-hs="service-receipt"]').count(),0);
    await open("iron");
    await page.getByRole("dialog",{name:"BENEATH THE IRON"}).waitFor();
    await close();
    await goto("service","servicepassage");
    await open("service-proof");
    const orient = page.locator("[data-service-join]");
    const turn = () => act(orient.locator("[data-turn-mask]"));
    const fit = () => act(orient.locator("[data-fit-mask]"));
    if (!variant) await turn();
    await fit();
    await orient.getByRole("status").getByText("At least one",{exact:false}).waitFor();
    const remaining = variant || 3;
    for (let i=0; i<remaining; i++) await turn();
    await fit(); await chime();
    const realIndex = attempt => (3-(variant+attempt)%3)%3;
    const select = i => act(routes.locator(`[data-service-door="${i}"]`));
    const look = () => act(routes.locator("[data-service-sill]"));
    const listen = () => act(routes.locator("[data-service-knock]"));
    const cross = () => act(routes.locator("[data-service-cross]"));
    await select(realIndex(0)); await cross();
    await routes.getByRole("status").getByText("Check both",{exact:false}).waitFor();
    await select((realIndex(0)+1)%3); await look(); await listen(); await cross();
    await page.locator("[data-service-void]").waitFor();
    if (mobile && process.env.HOUSE17_SERVICE_SHOT) await page.screenshot({path:process.env.HOUSE17_SERVICE_SHOT});
    await page.reload();
    await act(page.locator("#btn-continue"));
    await ready("servicepassage"); await open("service-proof");
    await act(page.locator("[data-service-retreat]")); await chime();
    assert.equal(await routes.evaluate(el=>el.scrollWidth<=el.clientWidth),true);
    const theoryWear = await routes.locator("[data-card-wear]").textContent(), theoryKnock = await routes.locator("[data-card-knock]").textContent();
    for (let i=0; i<3; i++) {
      await select(i); await look(); await listen();
      const evidence=await routes.locator("[data-service-evidence]").innerText();
      assert.equal(evidence.includes(theoryWear+" side")&&evidence.includes(theoryKnock),i===realIndex(1));
    }
    await select(realIndex(1)); await cross();
    const latch=routes.locator("[data-service-close-latch]");
    if(await latch.isVisible()){
      await act(latch);await act(routes.locator("[data-service-take-cover]"));
    }
    await ready("linenroom");
    await open("service-receipt");
    await page.getByRole("dialog",{name:"MARA’S SERVICE RECEIPT"}).waitFor();
    await close();
    for (const [id, r] of [["service","servicepassage"],["dining","diningroom"],["dback","kitchen"],["goback","hallway"],["udoor","basement"]]) await goto(id,r);
    assert.equal(await page.evaluate(() => !!State.flag("basementUnlocked")),true);
    assert.equal(await page.evaluate(() => State.hasItem("ironKey")),false);
    assert.ok(await page.evaluate(() => State.get().chapterMs["A Door That Breathes"] > 0));
    assert.deepEqual(errors,[]);
  } finally { await page.close(); }
}

(async () => {
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",headless:true,args:["--no-sandbox"]});
  try {
    for (let i=0;i<4;i++) await trial(browser,"fresh",i);
    for (const mode of ["standard","legacy"]) await trial(browser,mode);
    const seconds=await trial(browser,"guide");
    console.log(`Service wing: all four assemblies, real routing, missing evidence, void reload/retry, muted 360px touch, Standard/legacy, and fresh guided path pass. Known-solution checkpoint run: ${seconds.toFixed(3)}s (not first-play timing).`);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
