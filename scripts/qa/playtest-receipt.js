"use strict";

const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { chromium } = require("playwright-core");

async function lateChapters(browser){
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>{
    let now=1550000000000;Date.now=()=>now;window.advanceChapterClock=ms=>{now+=ms;};
  });
  const stages=[
    ["study","wing-sightbreak","The Ash Return",1950],
    ["study","wing-listening","The Listening Vault",2200],
    ["warmrecess","warm-etta-rail","Etta’s Service Rail",2600],
    ["warmvestibule","warm-ward","The Hand Signal Ward",3100],
  ];
  try{
    await page.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
    await page.locator("#loader").waitFor({state:"hidden"});
    await page.locator("#btn-full-survey").press("Enter");
    await page.waitForFunction(()=>!Rooms.transitioning());
    await page.evaluate(()=>{
      for(const flag of ["entered","annexProof","signalRunComplete","signalReturnComplete",
        "wing-pressure-foil","wing-erased-census","etta-rail-impression"])State.setFlag(flag);
      State.setFlag(WarmCopy.key,{witness:"yard",intake:"slat"});
      Settings.set("master",0);Settings.set("quality","low");Settings.set("reducedMotion",true);
    });
    for(const [room,spot,name,ms] of stages){
      await page.evaluate(room=>{State.setRoom(room);Rooms.render();Game.refreshHUD();},room);
      await page.locator('#scene-holder [data-hs="'+spot+'"]').press("Enter");
      await page.waitForFunction(()=>CampaignWing.isOpen()&&!CampaignWing.clockPaused());
      assert.equal(await page.evaluate(()=>CampaignWing.chapter()),name);
      const inner=page.frameLocator(".campaign-wing-shell iframe");
      await page.evaluate(ms=>window.advanceChapterClock(ms),ms);
      await inner.locator("#open-help").click();
      await page.waitForFunction(()=>CampaignWing.clockPaused());
      const before=await page.evaluate(()=>{State.logTime();return State.get().playMs;});
      await page.evaluate(()=>window.advanceChapterClock(5000));
      assert.equal(await page.evaluate(()=>{State.logTime();return State.get().playMs;}),before);
      await inner.locator("#close-help").click();
      await page.waitForFunction(()=>!CampaignWing.clockPaused());
      await page.locator("[data-wing-back]").click();
      await page.waitForFunction(()=>!CampaignWing.isOpen());
      assert.equal(await page.evaluate(name=>State.get().chapterMs[name],name),ms);
    }
    const total=stages.reduce((sum,stage)=>sum+stage[3],0);
    await page.reload();
    await page.locator("#btn-continue").press("Enter");
    await page.waitForFunction(()=>!Rooms.transitioning()&&State.get().room==="warmvestibule");
    await page.evaluate(()=>Game.ending("erase"));
    await page.locator(".ending-timing summary").click();
    const wait=page.waitForEvent("download");
    await page.getByRole("button",{name:"Download timing receipt"}).click();
    const receipt=await wait;
    const data=JSON.parse(await readFile(await receipt.path(),"utf8"));
    assert.equal(data.foregroundMilliseconds,total);
    assert.deepEqual(data.chapterMilliseconds,Object.fromEntries(stages.map(([, ,name,ms])=>[name,ms])));
    assert.deepEqual(errors,[]);
    console.log("PASS: Ash Return, Listening Vault, Etta and Hand Ward clocks stay separate through real visit, pause, reload and receipt export.");
  }finally{await page.close();}
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.HOUSE17_CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(() => {
      let time = 1500000000000;
      Date.now = () => time;
      window.addTestingTime = ms => { time += ms; };
      window.setTestingVisibility = hidden => {
        Object.defineProperty(document, "hidden", { value: hidden, configurable: true });
        document.dispatchEvent(new Event("visibilitychange"));
      };
    });
    const addTime = ms => page.evaluate(ms => window.addTestingTime(ms), ms);
    const visible = value => page.evaluate(value => window.setTestingVisibility(!value), value);
    const elapsed = () => page.evaluate(() => {
      State.logTime();
      return State.get().playMs;
    });
    const hit = id => page.locator(`.hotspot[data-hs="${id}"]`).click();
    const room = id => page.waitForFunction(id => document.getElementById("stage").dataset.room === id &&
      !document.querySelector("#fader.on"), id);

    await page.goto(process.env.HOUSE17_QA_URL || "http://localhost:3000");
    await page.locator("#btn-new").click();
    await addTime(1250);
    await visible(false);
    assert.equal(await elapsed(), 1250);
    await addTime(5100);
    await visible(true);
    assert.equal(await elapsed(), 1250);

    await addTime(750);
    await page.locator("#btn-menu").click();
    await addTime(4000);
    assert.equal(await elapsed(), 2000);
    await page.getByRole("button", { name: "Resume", exact: true }).click();
    await hit("pot2");
    await hit("door");
    await room("hallway");
    await hit("gokitchen");
    await room("kitchen");
    await addTime(1375);
    await page.reload();
    await page.locator("#btn-continue").click();
    await room("kitchen");
    assert.equal(await elapsed(), 3375);

    await addTime(625);
    await page.evaluate(() => Game.ending("erase"));
    await addTime(6000);
    assert.equal(await elapsed(), 4000);
    await page.reload();
    await page.locator("#btn-continue").click();
    await page.locator(".ending-timing summary").click();
    const downloadEvent = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download timing receipt" }).click();
    const receipt = await downloadEvent;
    assert.equal(receipt.suggestedFilename(), "house-17-playtest.json");
    const data = JSON.parse(await readFile(await receipt.path(), "utf8"));
    assert.deepEqual(data, {
      format: 1,
      mode: "standard-visit",
      ending: "erase",
      destination: null,
      foregroundMilliseconds: 4000,
      chapterMilliseconds: { "The Delivery": 2000, "Four in the Frame": 2000 },
      hintsUsed: 0,
      discoveries: 0,
      checksFiled: { survey: 0, demonstration: 0, referenceReplay: 0, transfers: 0, report: 0, closing: 0 },
    });
    assert.deepEqual(errors, []);
    console.log("PASS: pre-hide time, paused and hidden exclusions, refresh, ending reload, and downloaded timing receipt.");
    await page.close();
    await lateChapters(browser);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
