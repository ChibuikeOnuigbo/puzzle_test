"use strict";
const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");
const { positionJaws } = require("../walk/refuge-route");
const url = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = process.env.HOUSE17_REFUGE_ART || "artifacts/refuge";

async function scene(browser, edition, touch, mode="fresh") {
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},
    hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  page.setDefaultTimeout(10000);
  const errors=[];
  page.on("pageerror", error=>errors.push(error.message));
  const click=locator=>touch?locator.tap():locator.press("Enter");
  const button=(name,context=page)=>context.getByRole("button",{name,exact:true});
  const spot=id=>page.locator(`#scene-holder .hotspot[data-hs="${id}"]`);
  const hit=id=>click(spot(id));
  const dialog=title=>page.getByRole("dialog",{name:title,exact:true});
  const close=async()=>{
    await click(button("Close"));
    await page.locator(".popup-overlay").last().waitFor({state:"hidden"});
  };
  const ready=name=>page.waitForFunction(r=>State.get().room===r && !Rooms.transitioning() && !document.querySelector("#fader.on"),name);
  const move=async(id,room)=>{await hit(id);await ready(room);};
  const flag=name=>page.evaluate(k=>State.flag("refuge-"+k),name);
  const clue=()=>page.locator("#dialogue-text").innerText();
  const shot=name=>page.screenshot({path:`${output}/${name}.png`});
  try {
    await page.goto(url);
    await page.locator("#loader").waitFor({state:"hidden"});
    await click(button(mode==="standard"?"Standard Visit":"Full Survey"));
    await page.evaluate(({edition,mode,touch})=>{
      for (const [key,val] of Object.entries({reducedMotion:true,quality:touch?"low":"high",fog:false,tiredness:false,master:0})) Settings.set(key,val);
      for (const flag of ["entered","act2","portraitSorted","vacancyRegister","survey-case-west-0","survey-case-west-1","survey-case-west-2"]) State.setFlag(flag);
      State.get().counts.code=String(4410+edition);
      if (mode==="legacy") delete State.get().flags.refugeRequired;
      State.get().investigation.encounter=mode==="fresh"?"escaped":"restored";
      State.setRoom("westbedroom");
      Rooms.render(); Game.refreshHUD();
    },{edition,mode,touch});
    assert.equal(await spot("refuge-entry").count(),0);
    if (mode==="standard") return;
    if (mode==="legacy") {
      await hit("surveyfolio");
      await page.locator('[data-operator-work="carrier"]').waitFor();
      return;
    }
    await page.evaluate(()=>{Investigation.restored();Rooms.render();Game.refreshHUD();});
    await hit("surveyfolio");
    await dialog("THE EMPTY FOLD").waitFor();
    assert.equal(await page.locator('[data-operator-work="carrier"]').count(),0);
    await close();
    await move("refuge-entry","refugeloft");
    if(edition===0) await shot("loft");
    assert.equal(await spot("refuge-west").count(),1);
    await hit("refuge-yoke");
    await move("refuge-walk","refugewalk");
    assert.equal(await spot("refuge-stair").count(),0);
    await hit("refuge-winch");
    assert.match(await clue(),/padded heel/);
    await hit("refuge-heel");
    await hit("refuge-winch");
    await click(button("Fit the heel"));
    await dialog("THE UNSET YOKE").waitFor();
    await close();
    await hit("refuge-rail");
    const stop=+(await page.locator("[data-refuge-stop]").innerText());
    await close();
    await move("refuge-loft","refugeloft");
    await hit("refuge-canvas");
    const tracing=dialog("THE HANGING TRACING");
    await click(tracing.getByText("Describe the tracing",{exact:true}));
    const description=await tracing.locator("[data-refuge-span]").innerText();
    const loads=description.match(/(\d+) teeth/g).map(s=>parseInt(s,10)+stop);
    assert.equal(loads.length,2);
    await close();
    await move("refuge-walk","refugewalk");
    await hit("refuge-winch");
    await positionJaws(page,loads,touch);
    if(edition===0) await shot("rig");
    await click(button("Test the lift")); // exact but unbraked
    await page.locator("[data-refuge-catcher]").waitFor();
    assert.equal(await flag("snag"),true);
    assert.equal(await flag("lifted"),undefined);
    await page.reload();await click(button("Continue"));await ready("refugewalk");
    assert.equal(await flag("snag"),true);
    await hit("refuge-brake"); // cannot release the load at the wrong end
    assert.match(await clue(),/behind the loft screen/);
    await move("refuge-loft","refugeloft");
    await hit("refuge-screen");
    assert.equal(await flag("snag"),false);
    await move("refuge-walk","refugewalk");
    await hit("refuge-brake");
    await hit("refuge-winch");
    await positionJaws(page,[loads[0]===1?2:loads[0]-1,loads[1]],touch);
    await click(button("Test the lift"));
    assert.equal(await flag("snag"),true); // a wrong alignment still stalls when braked
    await move("refuge-loft","refugeloft");
    await hit("refuge-screen");
    await move("refuge-walk","refugewalk");
    await hit("refuge-brake");
    await hit("refuge-winch");
    assert.equal(await flag("joined"),true);
    await positionJaws(page,loads,touch);
    await click(button("Test the lift"));
    assert.equal(await flag("lifted"),true);
    assert.equal(await spot("refuge-sleeve").count(),1);
    assert.equal(await page.locator("[data-refuge-shutter]").count(),0);
    if(edition===0) {await page.keyboard.press("Enter");await shot("lifted");}
    await hit("refuge-sleeve");
    await dialog("MARA’S CONTACT SLEEVE").waitFor();
    assert.equal(await flag("filed"),true);
    assert.match(await dialog("MARA’S CONTACT SLEEVE").innerText(),/dry tram stairs/);
    await close();
    await move("refuge-stair","westbedroom");
    await hit("surveyfolio");
    await page.locator('[data-operator-work="carrier"]').waitFor();
    await close();
    await click(button("Mission notes"));
    assert.match(await dialog("MISSION NOTES").innerText(),/The Empty Hammocks/);
    await close();
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Empty Hammocks"]>0));
    assert.deepEqual(errors,[]);
    console.log(`PASS: edition ${edition}, jaws ${loads.join("/")}, ${touch?"360px native touch":"keyboard"}; gated folio, snag/restore, sleeve, return`);
  } finally {await page.close();}
}

async function run() {
  mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try {
    for(let i=0;i<6;i++) await scene(browser,i,i%2===1);
    for(const mode of ["standard","legacy"]) await scene(browser,0,false,mode);
    console.log("PASS: Standard and old survey entries unchanged");
  } finally {await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
