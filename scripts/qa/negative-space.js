"use strict";
const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");
const { recorderFlow, knock } = require("./recorder-flow");
const { archive } = require("../walk/routes");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const path = "artifacts/negative-space";

async function test(browser, mode) {
  const mobile = mode === "touch", legacy = mode === "legacy" || mode === "standard";
  const page = await browser.newPage({ viewport: mobile ? { width: 360, height: 800 } : { width: 1280, height: 800 },
    isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
  const only = (tab, id) => tab.locator(`.hotspot[data-hs="${id}"]`);
  const act = el => mobile ? el.tap() : el.press("Enter");
  const hit = async (tab, id) => {
    const spot = only(tab,id);
    if (!mobile) return act(spot);
    await spot.waitFor();
    const point = await spot.evaluate(element => {
      const rect = element.getBoundingClientRect();
      for (const x of [.5,.2,.8]) for (const y of [.5,.2,.8]) {
        const at = [rect.x + rect.width*x, rect.y + rect.height*y];
        if (document.elementFromPoint(...at) === element) return at;
      }
      return null;
    });
    if (point) await tab.touchscreen.tap(...point);
    else await spot.tap();
  };
  const ready = room => page.waitForFunction(room => State.get().room === room && !Rooms.transitioning() && !document.querySelector("#fader.on"), room);
  const shot = async (tab, name) => {
    if (name === "walk-negative-space") await tab.screenshot({ path: `${path}/${mode}.png` });
  };
  const reload = async () => {
    await page.reload();
    await act(page.locator("#btn-continue"));
    await ready("landing");
  };
  page.on("dialog", dialog => dialog.dismiss());
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await page.addInitScript(() => { window.__QA__ = true; });
    await page.goto(url);
    await act(page.locator(mode === "standard" ? "#btn-new" : "#btn-full-survey"));
    await page.evaluate(({ mode, legacy }) => {
      Settings.set("reducedMotion", true);
      delete State.get().flags.borrowedWallRequired; // verify pre-finder saved routes
      Settings.set("fog", false);
      for (const f of ["act2", "studyUnlocked", "basementUnlocked", "basementPower", "sawCBed"]) State.setFlag(f);
      if (mode === "chapter") {
        // Prepare the already-finished prior chapters; recorder verification and
        // every chase/archive/return step are then played through browser inputs.
        State.setFlag("demonstrationRequired", false);
        State.setFlag("counterfoilRequired", false);
        State.setFlag("referenceReplayRequired", false);
        for (const file of ["reference","west"]) {
          for (const i of [0,1,2]) State.setFlag(`survey-case-${file}-${i}`);
        }
        for (const f of ["portraitSorted","vacancyRegister","service-wing-filed","cage-filed","gate-negative-filed","sluice-escaped"]) State.setFlag(f);
        State.setRoom("basement");
      } else {
        if (legacy) State.setFlag("negativeSpaceRequired", false);
        for (const f of ["roomDeleted_child", "skyFiled", "survey-case-archive-0", "survey-case-archive-1", "survey-case-archive-2"]) State.setFlag(f);
        State.get().investigation.encounter = "escaped";
        State.setRoom("landing");
      }
      Rooms.render();
    }, { mode, legacy });
    if (mode === "chapter") {
      await recorderFlow(page, hit, shot, ready, { walk: { beforeDeletion: async () => {}, archiveBench: () => archive(page, hit, shot) } });
      assert.equal(await page.evaluate(() => State.flag("negative-space-filed")), true);
    } else {
      await hit(page,"chwall");
      const rubbing = page.locator("[data-negative-space]");
      if (!legacy) {
        assert.equal(await rubbing.locator("[data-pin-jamb]").count(), 0);
        assert.match(await rubbing.getByRole("status").innerText(), /unpinned fixtures/);
        assert.equal(await page.locator(".knock-btn").count(), 0);
        await page.keyboard.press("Escape");
        for (const [id, room] of [["godown","hallway"],["gokitchen","kitchen"],["godining","diningroom"]]) {
          await hit(page,id); await ready(room);
        }
        await hit(page,"shelves");
        await page.getByText("A painted door can be filed anywhere.", { exact: false }).waitFor();
        await page.keyboard.press("Escape");
        await hit(page,"serviceentry"); await ready("servicepassage");
        await hit(page,"linen"); await ready("linenroom");
        await hit(page,"cloth");
        await page.getByText("buttonholes show as uninked slits", { exact: false }).waitFor();
        await page.keyboard.press("Escape");
        await hit(page,"backlanding"); await ready("gallery");
        await hit(page,"gback"); await ready("landing");
        await reload();
        await hit(page,"chwall");
        assert.equal(await rubbing.evaluate(el => el.scrollWidth <= el.clientWidth), true);
        assert.match(await rubbing.innerText(), /blind impression keeps the holes/);
        const pin = rubbing.locator("[data-pin-jamb]");
        await rubbing.locator('[name="jamb"]').selectOption("left");
        await rubbing.locator('[name="break"]').selectOption("right");
        await act(pin);
        assert.match(await rubbing.getByRole("status").innerText(), /Check the blind impression/);
        assert.equal(await page.locator(".knock-btn").count(), 0);
        await act(rubbing.getByRole("button",{name:"Blind impression"}));
        assert.equal(await rubbing.getByRole("button",{name:"Blind impression"}).getAttribute("aria-pressed"),"true");
        await shot(page,"walk-negative-space");
        await act(pin);
        // Pinning survives closing before the original room-return knock.
        await reload();
        assert.equal(await page.evaluate(() => State.flag("negative-space-filed")), true);
        assert.equal(await page.evaluate(() => State.flag("roomDeleted_child")), true);
        await hit(page,"chwall");
      }
      assert.equal(await page.locator(".knock-btn").count() > 0,true);
      await knock(page);
      await page.locator('.hotspot[data-hs="gochild"]').waitFor();
    }
    assert.equal(await page.evaluate(() => Investigation.ready()),true);
    assert.deepEqual(errors,[]);
  } finally {await page.close();}
}

(async()=>{
  mkdirSync(path,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try {
    for (const mode of ["touch","legacy","standard","chapter"]) { await test(browser,mode); console.log("Negative Space passed",mode); }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
