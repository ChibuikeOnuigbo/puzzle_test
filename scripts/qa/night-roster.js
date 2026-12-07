"use strict";

const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {nightRoster}=require("../walk/routes");
const url=process.env.HOUSE17_QA_URL||"http://localhost:3000";

async function check(browser,mode,n=0){
  const touch=mode==="new"&&n===5;
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},
    isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  page.setDefaultTimeout(10000);
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const input=el=>touch?el.tap():el.press("Enter");
  const hs=id=>page.locator(`#scene-holder [data-hs="${id}"]`);
  const hit=async(_,id)=>{
    const obj=hs(id);
    if(!touch)return input(obj);
    const point=await obj.evaluate(e=>{
      const b=e.getBoundingClientRect();
      for(const x of [.5,.23,.77])for(const y of [.5,.23,.77]){
        const p=[b.x+b.width*x,b.y+b.height*y];
        if(document.elementFromPoint(...p)===e)return p;
      }
      return null;
    });
    assert.ok(point,"Touchable "+id);return page.touchscreen.tap(...point);
  };
  const ready=room=>page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const go=async(spot,room)=>{await hit(page,spot);await ready(room);};
  const close=async()=>{await page.keyboard.press("Escape");await page.locator(".popup-overlay").last().waitFor({state:"hidden"});};
  const panel=page.locator("[data-roster-work]");
  const btn=id=>input(panel.locator(`[data-roster-act="${id}"]`));
  const reload=async()=>{await page.reload();await input(page.locator("#btn-continue"));await ready("nightroster");await hit(page,"roster-clock");};
  const pos=()=>panel.locator("[data-roster-position]").innerText();
  const filed=()=>page.evaluate(()=>NightRoster.done());
  try{
    await page.goto(url);
    await input(page.locator(mode==="standard"?"#btn-new":"#btn-full-survey"));
    await page.evaluate(({mode,n,touch})=>{
      for(const [k,v] of Object.entries({reducedMotion:true,quality:"low",fog:false,tiredness:false,master:touch?0:.8}))Settings.set(k,v);
      State.get().counts.code=String(1000+n);
      State.setFlag("entered");State.setFlag("act2");State.addItem("studyKey");
      if(mode==="legacy") delete State.get().flags.nightRosterRequired;
      if(mode==="guide"){
        // Exercise the original roster-to-desk contract, not today's
        // later campaign requirements on top of an older checkpoint.
        const retained=new Set(["nightRosterRequired","officeReportRequired","witnessDeskRequired"]);
        for(const key of Object.keys(State.get().flags))
          if(key.endsWith("Required")&&!retained.has(key))delete State.get().flags[key];
        State.get().investigation.encounter="restored";
        for(const f of ["basementPower","basementUnlocked","annexProof","signalReturnComplete","report-letter","report-impression","report-carbon","report-line"])State.setFlag(f);
      }
      State.setRoom(mode==="guide"?"basement":"landing");
      State.save();Rooms.render();Game.refreshHUD();
    },{mode,n,touch});
    if(mode==="guide"){
      await hit(page,"office-line");
      await page.getByRole("dialog",{name:"THE LINE NEEDS A WITNESS"}).waitFor();await close();
      await go("goup","hallway");await go("goup","landing");await go("gostudy","study");
      await nightRoster(page,hit);
      await go("sback","landing");await go("godown","hallway");await go("udoor","basement");
      await hit(page,"office-line");
      await page.getByRole("dialog",{name:"THE WITNESS DESK"}).waitFor();
      assert.deepEqual(errors,[]);return;
    }
    // Fresh Study key must work with all survey and roster records still empty.
    await go("gostudy","study");
    if(mode!=="new"){
      assert.equal(await hs("roster-arch").count(),0);
      assert.deepEqual(errors,[]);return;
    }
    await go("roster-arch","nightroster");
    if(n===0&&process.env.HOUSE17_ROSTER_ROOM){
      await page.evaluate(()=>{Dialogue.clear();document.querySelectorAll(".mission-toast").forEach(el=>el.remove());document.activeElement.blur();});
      await page.screenshot({path:process.env.HOUSE17_ROSTER_ROOM});
    }
    await hit(page,"roster-clock");
    await page.getByRole("dialog",{name:"THE EMPTY PUNCH CRADLE"}).waitFor();await close();
    await hit(page,"roster-card");
    const edge=await page.locator("[data-roster-edge]").innerText();await close();
    await go("roster-back","study");await hit(page,"roster-shoe");await close();await go("roster-arch","nightroster");
    await hit(page,"roster-clock");
    await panel.locator("select").selectOption(edge==="left"?"right":"left");await btn("fit");
    assert.match(await panel.getByRole("status").innerText(),/pinches the split/);
    await panel.locator("select").selectOption(edge);await btn("fit");
    const first=await pos();await btn("move-0");
    assert.match(await panel.getByRole("status").innerText(),/Read the mural first/);
    assert.equal(await pos(),first);
    assert.equal(await panel.locator("[data-roster-faults]").count(),0);
    await close();await hit(page,"roster-mural");await close();await hit(page,"roster-clock");
    await btn("overlay");
    const right=panel.getByRole("button",{name:"Right (east)",exact:true});
    assert.equal(await right.innerText(),"");
    assert.ok(await right.locator("svg").count());
    assert.equal(await page.locator(".popup-overlay:not(.closing) .popup-head h2").evaluate(h=>getComputedStyle(h).clipPath),"inset(50%)");
    const mural=await panel.locator("[data-roster-cell]").allTextContents();
    assert.equal(mural.length,16);
    const step=cell=>{
      const mirror="DCBA"["ABCD".indexOf(cell[0])]+cell[1];
      const m=mural.find(line=>line.startsWith(mirror+":"));
      assert.ok(m);
      const shown=m.match(/hand points (\w+)/)?.[1];
      const i=["up","left","down","right"].indexOf(shown);
      assert.ok(i>=0, mirror+" must be a hand cell");
      return i;
    };
    await btn("move-"+step(first));
    const second=await pos();assert.notEqual(second,first);
    const wrong=(step(second)+1)%4;
    for(let i=0;i<3;i++)await btn("move-"+wrong);
    await panel.locator('[data-roster-act="reset"]').waitFor();
    await reload();
    await panel.locator('[data-roster-act="reset"]').waitFor();
    await btn("reset");assert.equal(await pos(),second);
    await btn("overlay");
    assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth));
    if(touch&&process.env.HOUSE17_ROSTER_BOARD)await page.screenshot({path:process.env.HOUSE17_ROSTER_BOARD});
    const positions=new Set([first]);
    while(!await filed()){
      const cell=await pos();assert.equal(positions.has(cell),false, "the clean route never loops");
      positions.add(cell);await btn("move-"+step(cell));assert.ok(positions.size<16);
    }
    assert.equal(positions.size,n%2?8:6);
    await page.getByRole("dialog",{name:"THE RELIEF ROSTER"}).waitFor();await close();
    assert.ok(await page.evaluate(()=>State.get().chapterMs["The Night Roster"]>0));
    await go("roster-back","study");
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{
    for(let n=0;n<8;n++)await check(browser,"new",n);
    for(const mode of ["standard","legacy","guide"])await check(browser,mode);
    console.log("Night Roster: eight distinct layouts, all card routes, mirror translation, direct Study key, native 360px touch, wrong fit, unread mural, jam/reload with retained punches, Standard/legacy and live office line-to-Witness Desk bridge passed.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
