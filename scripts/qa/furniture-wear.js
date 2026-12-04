"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const {mkdir}=require("node:fs/promises");
const path=require("node:path");

async function check(browser,touch){
  const page=await browser.newPage({viewport:touch?{width:360,height:800}:{width:1280,height:800},
    isMobile:touch,hasTouch:touch,reducedMotion:touch?"reduce":"no-preference"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const input=el=>touch?el.tap():el.press("Enter");
  const hit=async id=>{
    const spot=page.locator(`#scene-holder [data-hs="${id}"]`);
    if(!touch)return input(spot);
    const point=await spot.evaluate(el=>{
      const b=el.getBoundingClientRect();
      for(const x of [.5,.25,.75])for(const y of [.5,.3,.7]){
        const pos=[b.x+b.width*x,b.y+b.height*y];if(document.elementFromPoint(...pos)===el)return pos;
      }
      return null;
    });
    assert.ok(point,id+" remains a native touch target");
    await page.touchscreen.tap(...point);
  };
  const ready=room=>page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room);
  const clear=()=>page.evaluate(()=>Dialogue.clear());
  const now=()=>page.evaluate(()=>{State.logTime();return State.get().playMs;});
  const stored=()=>page.evaluate(()=>State.flag("furniture-gallery-chair"));
  const at=async deadline=>page.clock.fastForward(Math.max(1,deadline-await now()));
  const pose=()=>page.locator("#v_gchair").getAttribute("data-prop-pose");
  const travel=async(id,room)=>{await hit(id);await ready(room);};
  try{
    await page.clock.install();
    await page.goto(process.env.HOUSE17_QA_URL||"http://localhost:3000");
    await page.locator("#loader").waitFor({state:"hidden"});
    await input(page.locator("#btn-new"));
    await page.evaluate(touch=>{
      for(const [k,v] of Object.entries({quality:touch?"low":"high",reducedMotion:touch,fog:false,tiredness:false,master:0}))Settings.set(k,v);
      State.setFlag("entered");State.setFlag("act2");State.setFlag("visitedGallery");
      State.setRoom("gallery");Dialogue.clear();Rooms.render();Game.refreshHUD();
    },touch);
    const out=process.env.HOUSE17_CHAIR_WEAR_SHOTS;
    if(out)await mkdir(out,{recursive:true});
    const shot=async name=>{
      if(out&&!touch){
        await clear();await page.evaluate(()=>document.activeElement.blur());
        await page.screenshot({path:path.join(out,name+".png")});
      }
    };
    await page.clock.fastForward(36000);
    assert.equal(await pose(),"intact");
    assert.equal(await stored(),undefined,"Unseen furniture does not make noise");
    await shot("intact");
    await hit("gchair");await clear();
    const deadline=(await stored()).at;
    assert.ok(deadline-await now()>16000);
    await at(deadline-900);assert.equal(await pose(),"intact");
    await at(deadline+1100);assert.equal(await pose(),"cracked");
    const rail=page.locator("#v_gchair [data-chair-rail]");
    assert.match(await rail.getAttribute("transform"),/rotate/);
    assert.equal(await rail.locator("path").count(),touch?3:4);
    assert.match(await page.evaluate(()=>State.get().speechLog.at(-1)?.text),/rail just split/);
    await shot("cracked");await clear();
    const drop=(await stored()).at;
    await at(drop+1100);assert.equal(await pose(),"fallen");
    assert.equal(await page.locator("#v_gchair [data-chair-fragments] animateTransform").count(),touch?0:1);
    if(!touch)await page.clock.fastForward(400);
    await shot("fallen");await clear();
    await page.clock.fastForward(36000);
    assert.equal(await pose(),"fallen","It cannot visibly repair with the player present");

    await travel("gback","landing");
    let repair=(await stored()).awayUntil;
    assert.ok(repair-await now()>15000);
    await at(repair-1700);
    await travel("gogallery","gallery");
    assert.equal(await pose(),"fallen","A short absence must not repair the chair");
    assert.equal((await stored()).awayUntil,undefined);

    await travel("gback","landing");
    repair=(await stored()).awayUntil;
    await input(page.locator("#btn-menu"));await page.getByRole("dialog",{name:"PAUSED"}).waitFor();
    const pausedTime=await now();
    await page.clock.fastForward(34000);assert.ok(await now()-pausedTime<200);
    assert.equal((await stored()).pose,"fallen");
    await input(page.getByRole("button",{name:"Resume",exact:true}));
    await page.locator(".popup-overlay").last().waitFor({state:"hidden"});
    await page.reload();await page.locator("#loader").waitFor({state:"hidden"});
    await input(page.locator("#btn-continue"));await ready("landing");
    assert.equal((await stored()).awayUntil,repair);
    await at(repair+1100);assert.equal((await stored()).pose,"restored");
    assert.equal((await stored()).notice,"restored");
    await travel("gogallery","gallery");
    assert.equal(await pose(),"restored");
    await hit("gchair");assert.match(await page.evaluate(()=>State.get().speechLog.at(-1)?.text),/whole again/);
    await clear();await page.clock.fastForward(38000);assert.equal(await pose(),"restored");
    const entries=()=>page.evaluate(()=>State.get().chronicle.filter(e=>e.kind==="house"&&e.text.includes("Back Landing chair")).map(e=>e.text));
    assert.deepEqual(await entries(),["The Back Landing chair cracked.","The Back Landing chair collapsed.","The Back Landing chair returned whole."]);
    await shot("restored");
    await travel("gback","landing");
    await travel("gochild","childroom");
    await page.evaluate(()=>{State.get().investigation.encounter="search";State.save();Rooms.render();});
    await hit("bed");await page.getByRole("dialog",{name:"UNDER THE BED"}).waitFor();
    await input(page.getByRole("button",{name:"Hold still"}));await page.waitForFunction(()=>Investigation.encounter()==="clear");
  }finally{await page.close();assert.deepEqual(errors,[]);}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
  try{await check(browser,false);await check(browser,true);console.log("Furniture wear: deterministic 17-second thresholds, visible crack and fall, no repair while watched or paused, short absence, reload, restored dialogue once, mobile/reduced motion and the real bed hiding interaction passed.");}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
