"use strict";
const assert=require("node:assert/strict");
const {mkdir}=require("node:fs/promises");
const {chromium}=require("playwright-core");
const {readDents}=require("../walk/minute-carrier-route");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";
const output=process.env.HOUSE17_MINUTE_ART||"artifacts/minute-carrier";

async function trial(browser,n,touch){
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:720},
    isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("console",entry=>{if(entry.type()==="error")errors.push(entry.text());});
  await page.addInitScript(()=>window.__QA__=true);
  page.setDefaultTimeout(9500);
  const act=el=>touch?el.tap():el.press("Enter");
  const btn=name=>page.getByRole("button",{name,exact:true});
  const press=name=>act(btn(name));
  const spot=id=>page.locator(`.hotspot[data-hs="${id}"]`);
  const hit=id=>act(spot(id));
  const ready=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const go=async(id,room)=>{await hit(id);await ready(room);};
  const close=async()=>{await press("Close");await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const resume=async room=>{await page.reload();await page.locator("#loader").waitFor({state:"detached"});await press("Continue");await ready(room);};
  const mode=()=>page.evaluate(()=>MinuteCarrier.phase());
  const shot=async file=>{await page.locator(".popup-overlay.closing").last().waitFor({state:"hidden"});await page.screenshot({path:`${output}/${file}.png`});};
  const pick=(row,mask)=>act(page.locator(`[data-minute-pick^="${row},"][data-minute-mask="${mask}"]`));
  try{
    await page.goto(url);await page.locator("#loader").waitFor({state:"detached"});
    await press("Full Survey");
    await page.evaluate(({n,touch})=>{
      for(const [k,v] of Object.entries({master:0,quality:touch?"low":"high",reducedMotion:true,textSize:touch?1.35:1,fog:false,tiredness:false}))Settings.set(k,v);
      State.get().counts.code=String(3600+n);
      for(const flag of ["entered","act2","finalOpen","basementPower","annexProof","dispatchDestination"])State.setFlag(flag);
      State.setFlag("dispatchDestination","register");
      for(let i=0;i<3;i++)State.setFlag("survey-case-splice-"+i);
      State.get().investigation.encounter="restored";State.get().investigation.reel=n===0?1:2;
      State.setRoom("memory");Rooms.render();Game.refreshHUD();
    },{n,touch});
    if(n===0){
      assert.equal(await spot("minute-entry").count(),0);
      await hit("machine");
      const second=page.locator('[data-missing-minute="1"]');
      for(const q of [0,1,2])await act(second.locator(`[data-minute-object="${q}"]`));
      await second.locator('[name="proof0"]').selectOption("2");
      await second.locator('[name="proof1"]').selectOption("0");
      await act(second.getByRole("button",{name:"File this frame"}));
      assert.equal(await page.locator('[data-missing-minute="2"]').count(),0);
      assert.equal(await page.evaluate(()=>{
        for(let i=0;i<10000;i++){
          const {dent,leaders,feet}=MinuteCarrier.edition(i);
          if(new Set(leaders).size!==3||new Set(feet).size!==3||
             leaders.filter(mask=>mask===(15^dent)).length!==1||
             feet.filter(mask=>mask===dent).length!==1)return i;
        }
        return -1;
      }),-1);
    }
    await go("minute-entry","minuterack");
    if(n===0)await shot("stock-rack");
    await hit("minute-frame");
    await hit("minute-rubbing");const {dent,holes}=await readDents(page);
    await act(page.getByText("Read the marks",{exact:true}));
    assert.match(await page.locator(".popup-body details").innerText(),/Pressed:/);
    await close();
    await go("minute-gantry","minutegantry");
    assert.equal(await spot("minute-mouth").count(),0);
    await hit("minute-feed");assert.match(await page.locator("#dialogue-text").innerText(),/backing comb/);
    await hit("minute-comb");await hit("minute-feed");await press("Fit the backing comb");
    await hit("minute-feed");assert.match(await page.locator("#dialogue-text").innerText(),/underside of the knife/);
    await hit("minute-rule");await close();
    await hit("minute-feed");
    await pick(0,holes);
    await act(page.locator("[data-minute-feed]"));
    assert.match(await page.locator(".minute-carriage").getByRole("status").innerText(),/both guides/);
    assert.equal(await mode(),"ready");
    // Open the paper holes over raised pads to prove the guard really drops.
    const wrong=await page.locator(`[data-minute-pick^="1,"]:not([data-minute-mask="${dent}"])`).first().getAttribute("data-minute-mask");
    await pick(1,wrong);await act(page.locator("[data-minute-feed]"));
    assert.equal(await mode(),"jam");
    assert.equal(await page.locator("[data-minute-guard]").count(),1);
    assert.equal(await spot("minute-mouth").count(),0);
    if(n===0)await shot("guard-down");
    await resume("minutegantry");assert.equal(await mode(),"jam");
    await page.evaluate(()=>Rooms.goto("minutemouth"));await ready("minutegantry");
    await go("minute-rack","minuterack");
    if(n===1)await shot("rack-touch");
    await hit("minute-rewind");await press("Back the feed out");
    await go("minute-gantry","minutegantry");await hit("minute-feed");
    assert.equal(await page.locator(`[data-minute-pick^="0,"][data-minute-mask="${holes}"]`).getAttribute("aria-pressed"),"true");
    await pick(1,dent);await act(page.locator("[data-minute-feed]"));
    await go("minute-mouth","minutemouth");
    assert.equal(await spot("minute-shortcut").count(),0);
    if(n===0)await shot("delivery-mouth");
    await hit("minute-file");
    assert.match(await page.getByRole("dialog",{name:"THE INTACT PRINT"}).innerText(),/gate number and the bedroom/);
    await close();await resume("minutemouth");
    await go("minute-shortcut","memory");await hit("machine");
    const master=page.getByRole("dialog",{name:"THE MASTER RECORDING"});
    await master.waitFor();
    assert.equal(await page.evaluate(()=>State.get().investigation.reel),3);
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Uncut Carrier"]>0));
    assert.match(await master.innerText(),/intact proof/);
    if(touch){await press("PLAY: remember it");await page.waitForFunction(()=>ReturnDelivery.active());}
    else{await press("ERASE the evening");await page.locator('#ending[data-ending="erase"]').waitFor();}
    assert.deepEqual(errors,[]);
    console.log(`PASS ${n}: ${touch?"muted 360px touch and dispatch":"keyboard and ERASE"}, complementary teeth, persisted jam, retreat and real print.`);
  }finally{await page.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
 try{await mkdir(output,{recursive:true});
   for(const [i,n] of [0,1,2,3,4,5].entries())await trial(browser,n,i%2===1);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
