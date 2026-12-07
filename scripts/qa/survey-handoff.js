"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {surveyHandoff}=require("../walk/routes");

async function run(browser,n,mode="fresh"){
  const touch=n===5;
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},
    isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",err=>errors.push(err.message));
  const input=el=>touch?el.tap():el.press("Enter");
  const hs=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
  const hit=async(p,id)=>{
    if(!touch)return input(hs(id));
    const point=await hs(id).evaluate(el=>{
      const b=el.getBoundingClientRect();
      for(const x of [.5,.2,.8])for(const y of [.5,.25,.75]){
        const pos=[b.x+b.width*x,b.y+b.height*y];
        if(document.elementFromPoint(...pos)===el)return pos;
      }
      return null;
    });
    assert.ok(point,"Visible touch target "+id);
    await page.touchscreen.tap(...point);
  };
  const ready=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const travel=async(id,dest)=>{await hit(page,id);await ready(dest);};
  const dialog=name=>page.getByRole("dialog",{name,exact:true});
  const close=async()=>{await input(page.getByRole("button",{name:"Close",exact:true}).last()); await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const work=page.locator("[data-handoff-work]");
  const btn=id=>input(work.locator(`[data-handoff-act="${id}"]`));
  const status=()=>work.getByRole("status").innerText();
  try{
    await page.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
    await input(page.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await page.evaluate(({n,mode,touch})=>{
      for(const [k,v] of Object.entries({reducedMotion:true,quality:touch?"low":"high",fog:false,tiredness:false,master:0}))Settings.set(k,v);
      State.get().counts.code=String(1020+n);
      State.get().investigation.encounter="restored";
      // Scope the seeded office-line checkpoint to the handoff-and-
      // attendance era. Newer requirements are covered on the full route.
      const retained=new Set(["nightRosterRequired","officeReportRequired","witnessDeskRequired"]);
      if(mode!=="legacy")retained.add("surveyHandoffRequired");
      if(mode==="fresh")retained.add("officeGalleryRequired");
      for(const key of Object.keys(State.get().flags))
        if(key.endsWith("Required")&&!retained.has(key))delete State.get().flags[key];
      for(const f of ["entered","act2","studyUnlocked","basementUnlocked","basementPower","annexProof","signalReturnComplete","report-letter","report-impression","report-carbon","report-line","roster-filed"])State.setFlag(f);
      if(n%2===1)State.setFlag("wing-pressure-foil");
      State.setRoom("basement");State.save();Rooms.render();Game.refreshHUD();
    },{n,mode,touch});
    if(mode==="standard"){
      assert.equal(await page.evaluate(()=>SurveyHandoff.available()),false);
      assert.equal(await hs("handoff-lift-return").count(),0);return;
    }
    await hit(page,"office-line");
    if(mode==="legacy"){
      await dialog("THE WITNESS DESK").waitFor();
      assert.equal(await page.evaluate(()=>SurveyHandoff.available()),false);
      return;
    }
    await dialog("THE UNSIGNED PARCEL").waitFor();await close();
    if(mode==="guide"){
      await surveyHandoff(page,hit);
      await dialog("THE WITNESS DESK").waitFor();
      return;
    }
    await travel("goup","hallway");await travel("goup","landing");await travel("gostudy","study");await travel("roster-arch","nightroster");
    await travel("handoff-entry","handoff");
    if(n===0&&process.env.HOUSE17_HANDOFF_SHOT){
      await page.evaluate(()=>{Dialogue.clear();document.querySelectorAll(".mission-toast").forEach(el=>el.remove());document.activeElement.blur();});
      await page.screenshot({path:process.env.HOUSE17_HANDOFF_SHOT});
    }
    assert.equal(await hs("handoff-down").count(),0);
    assert.equal(await page.locator('#v_handoff-down [data-door-leaf] [data-door-mounted]').count(),1);
    await hit(page,"handoff-press");await dialog("THE EMPTY TRANSFER LIFT").waitFor();await close();
    await hit(page,"handoff-carrier");await close();await hit(page,"handoff-tape");await close();
    await hit(page,"handoff-press");
    const tape=work.locator("[data-handoff-tape-face]");
    assert.equal(await work.locator("select").count(),0);
    assert.equal(await tape.getAttribute("data-handoff-tape-face"),"felt");
    await btn("fit");
    assert.match(await status(),/leaves no pressure/);
    await btn("turn-tape");assert.equal(await tape.getAttribute("data-handoff-tape-face"),"wax");
    if(n===0&&process.env.HOUSE17_HANDOFF_TAPE)await page.screenshot({path:process.env.HOUSE17_HANDOFF_TAPE,animations:"disabled"});
    await close();
    if(n===0){
      await page.reload();await input(page.locator("#btn-continue"));await ready("handoff");
    }
    await hit(page,"handoff-press");assert.equal(await tape.getAttribute("data-handoff-tape-face"),"wax");
    assert.ok(await work.locator(".transfer-tape-work button").evaluateAll(buttons=>buttons.every(b=>b.getBoundingClientRect().height>=44)));
    await btn("fit");
    await btn("slot-0");await btn("send");assert.match(await status(),/original rubbing/);await close();

    await hit(page,"handoff-rubbing");
    const clue=page.locator("[data-handoff-source]");
    const source=await clue.getAttribute("data-handoff-source");
    const target=source.split(",").map(n=>2-Number(n)).join(",");
    const rubbing=dialog("THE ORIGINAL WRAPPER RUBBING");
    assert.equal(await rubbing.locator("details").getAttribute("open"),null);
    assert.equal(await rubbing.locator(".popup-head h2").evaluate(h=>getComputedStyle(h).clipPath),"inset(50%)");
    await input(rubbing.locator("summary"));
    assert.match(await rubbing.innerText(),n%2?/Ash Annex foil/:/signed wrapper/);
    await close();await hit(page,"handoff-press");
    const tray=work.getByRole("button",{name:"Middle parcel",exact:true});
    assert.equal(await tray.innerText(),"");
    assert.ok(await tray.locator("svg").count());
    const impression=()=>work.locator("[data-handoff-impression]").getAttribute("data-handoff-impression");
    const accepted=[];
    for(let i=0;i<3;i++){await btn("slot-"+i);if(await impression()===target)accepted.push(i);}
    assert.deepEqual(accepted,[n%3]);
    await btn("slot-"+accepted[0]);await btn("flip");
    assert.equal(await impression(),source);
    await btn("send");assert.match(await status(),/face down/);
    assert.equal(await page.evaluate(()=>State.flag("handoff-faults")),undefined);
    const wrong=(accepted[0]+1)%3;await btn("slot-"+wrong);
    await btn("send");assert.match(await status(),/unfamiliar hand/);
    await btn("send");assert.match(await status(),/reaches through/);
    await btn("send");await dialog("THE LIFT IS HELD").waitFor();
    await page.reload();await input(page.locator("#btn-continue"));await ready("handoff");
    assert.equal(await page.evaluate(()=>State.flag("handoff-faults")),3);
    await hit(page,"handoff-press");await dialog("THE LIFT IS HELD").waitFor();await close();
    await hit(page,"handoff-weight");
    assert.equal(await page.evaluate(()=>State.flag("handoff-faults")),0);
    await hit(page,"handoff-press");await btn("slot-"+accepted[0]);await btn("send");
    await dialog("THE UNSIGNED HANDOFF").waitFor();await close();
    assert.equal(await page.evaluate(()=>SurveyHandoff.done()),true);
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Transfer Landing"]>0));
    assert.equal(await page.locator('#v_handoff-down [data-door-mounted]').count(),0,"The closed leaf’s plaque must not float over the open stair");
    await travel("handoff-down","basement");await hit(page,"office-line");await dialog("ATTENDANCE").waitFor();await close();
    await travel("handoff-lift-return","handoff");
    // This regression ends at attendance. The adjacent optional archive
    // has its own independent browser trials.
    await require("../walk/office-gallery").visitOfficeGallery(page,hit,undefined,{includeArchive:false});
    await travel("handoff-down","basement");await hit(page,"office-line");await dialog("THE WITNESS DESK").waitFor();await close();
    await page.reload();await input(page.locator("#btn-continue"));await ready("basement");
    await travel("handoff-lift-return","handoff");await travel("handoff-back","nightroster");
  }finally{await page.close();assert.deepEqual(errors,[]);}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{
    if(process.argv.includes("--touch-only"))await run(browser,5);
    else if(process.argv.includes("--migration-only"))
      for(const m of ["guide","standard","legacy"])await run(browser,0,m);
    else{
      for(let n=0;n<6;n++)await run(browser,n);
      for(const m of ["guide","standard","legacy"])await run(browser,0,m);
    }
    console.log("Transfer Landing: six wrapper layouts, keyboard and native 360px touch, mandatory parts, reflection, optional foil, three-strike reload/recovery, physical gate mounting, two-way shortcut, Witness Desk, guide, Standard and legacy passed.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
