"use strict";
const assert=require("node:assert/strict");
const {mkdirSync}=require("node:fs");
const {chromium}=require("playwright-core");
const {readRails}=require("../walk/blank-track-route");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const output=process.env.HOUSE17_BLANK_ART||"artifacts/blank-track";

async function scenario(browser, n, touch, mode="fresh") {
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},
    hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  page.setDefaultTimeout(10000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  const act=el=>touch?el.tap():el.press("Enter");
  const btn=name=>page.getByRole("button",{name,exact:true});
  const hit=id=>act(page.locator(`#scene-holder .hotspot[data-hs="${id}"]`));
  const count=id=>page.locator(`#scene-holder .hotspot[data-hs="${id}"]`).count();
  const dlg=name=>page.getByRole("dialog",{name,exact:true});
  const ready=room=>page.waitForFunction(r=>State.get().room===r && !Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const move=async(id,room)=>{await hit(id);await ready(room);};
  const close=async()=>{await act(btn("Close"));await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const claim=k=>page.evaluate(key=>State.flag("blank-track-"+key),k);
  const shot=name=>page.screenshot({path:`${output}/${name}.png`});
  const select=(row,index)=>act(page.locator(`[data-blank-pick="${row},${index}"]`));
  const commit=()=>act(btn("Throw the points"));
  const caught=page.locator("[data-blank-catch]");
  try {
    await page.goto(url);
    await page.locator("#loader").waitFor({state:"hidden"});
    await act(btn(mode==="standard"?"Standard Visit":"Full Survey"));
    await page.evaluate(({n,mode,touch})=>{
      for(const [key,value] of Object.entries({quality:touch?"low":"high",reducedMotion:true,fog:false,tiredness:false,master:0})) Settings.set(key,value);
      State.get().counts.code=String(3600+n);
      State.setFlag("entered");
      State.setFlag("basementPower");
      if(mode==="legacy") delete State.get().flags.blankTrackRequired;
      State.setRoom("projection");Rooms.render();Game.refreshHUD();
    },{n,touch,mode});
    assert.equal(await count("track-entry"),0);
    await page.evaluate(()=>{State.setFlag("annexProof");Rooms.render();});
    assert.equal(await count("track-entry"),0);
    await page.evaluate(()=>{State.setFlag("signalRunComplete");Rooms.render();});
    if(mode!=="fresh") {
      assert.equal(await count("track-entry"),0);
      await hit("returncircuit");await page.locator(".signal-run").waitFor();
      return;
    }
    await hit("returncircuit");
    assert.match(await dlg("THE RETURN CIRCUIT").innerText(),/Loading Bay/);
    assert.equal(await page.locator(".signal-run").count(),0);
    await close();
    await move("track-entry","trackload");
    if(n===0) await shot("loading");
    await hit("track-blank");
    await move("track-points","trackpoints");
    await hit("track-bridge");
    assert.match(await page.locator("#dialogue-text").innerText(),/under the lamp/);
    await hit("track-throw");
    assert.match(await page.locator("#dialogue-text").innerText(),/spring mask/);
    await hit("track-mask");
    await hit("track-throw");
    await act(btn("Fit the spring mask"));
    await dlg("THE UNTRACED POINTS").waitFor();
    await close();
    await hit("track-far"); const far=await readRails(page,"far",act); await close();
    await move("track-load","trackload");
    await hit("track-near"); const near=await readRails(page,"near",act); await close();
    const rails=near.map(p=>far[p]);
    const lamp=rails.indexOf(1), cold=rails.indexOf(0), scrap=rails.indexOf(2);
    assert.ok(lamp!==cold && scrap!==lamp && cold!==scrap);
    await move("track-points","trackpoints");
    await hit("track-throw");
    await select(0,lamp); await select(1,lamp);await commit();
    assert.match(await dlg("THE MANUAL POINTS").getByRole("status").innerText(),/separate tracks/);
    await select(0,scrap);await select(1,cold);await commit();
    await caught.waitFor();
    assert.equal(await claim("caught"),true);
    assert.equal(await page.locator("[data-track-figure]").getAttribute("data-track-figure"),"blocking");
    assert.match(await page.locator("#dialogue-text").innerText(),/scrap stop/);
    if(n===0){await page.keyboard.press("Enter"); await shot("caught");}
    await page.reload();await act(btn("Continue"));await ready("trackpoints");
    assert.equal(await claim("caught"),true);
    await hit("track-bridge");
    assert.match(await page.locator("#dialogue-text").innerText(),/Loading Bay crank/);
    await move("track-load","trackload");
    await hit("track-crank");
    assert.equal(await claim("caught"),false);
    await move("track-points","trackpoints");
    await hit("track-throw");
    const choice=page.locator(`[data-blank-pick="1,${cold}"]`);
    assert.equal(await choice.getAttribute("aria-pressed"),"true");
    await select(0,lamp);await commit();
    assert.equal(await page.locator("[data-track-figure]").getAttribute("data-track-figure"),"tracking-blank");
    await move("track-bridge","trackreceive");
    assert.equal(await count("track-service"),0);
    if(n===0) await shot("cold-tray");
    await hit("track-file");
    assert.match(await dlg("THE COLD TRAY").innerText(),/moving human outline still printed as VACANT/);
    await close();
    assert.equal(await claim("filed"),true);
    await move("track-service","projection");
    await act(btn("Mission notes"));
    assert.match(await dlg("MISSION NOTES").innerText(),/The Blank Track/);
    await close();
    await hit("returncircuit");
    await page.locator(".signal-run").waitFor();
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Blank Track"]>0));
    assert.deepEqual(errors,[]);
    console.log(`PASS ${n}: dummy ${lamp}, original ${cold}, ${touch?"360px native touch":"keyboard"}, blocked path, reverse, reload, return circuit`);
  } finally {await page.close();}
}
async function run() {
  mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try {
    for(const [i,n] of [0,1,3,5,7,10].entries()) await scenario(browser,n,i%2===1);
    for(const mode of ["standard","legacy"]) await scenario(browser,0,false,mode);
    console.log("PASS original booth in Standard and previously begun Full Survey");
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
