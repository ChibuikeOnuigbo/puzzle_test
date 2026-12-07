"use strict";
const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require("playwright-core");

const base = process.env.HOUSE17_QA_URL || "http://localhost:3000";
const output = process.env.HOUSE17_PLUMBING_CAPTURE;
const attribute = (locator,name) => locator.getAttribute(name);

async function capture(browser,mobile) {
  const page = await browser.newPage({viewport:mobile?{width:360,height:780}:{width:1280,height:800}, isMobile:mobile, hasTouch:mobile});
  page.setDefaultTimeout(8500);
  const errors = [];
  page.on("pageerror", error=>errors.push(error.message));
  const spot = key=>page.locator(`[data-hs="${key}"]`);
  const hit = key=>mobile?spot(key).tap():spot(key).click();
  const render = (room,quality,reducedMotion)=>page.evaluate(({room,quality,reducedMotion})=>{
    Settings.set("quality",quality);Settings.set("reducedMotion",reducedMotion);
    State.setRoom(room);Rooms.render();Dialogue.clear();
  },{room,quality,reducedMotion});
  const sink = page.locator('#v_tap [data-plumbing="kitchen-sink"]');
  const bowl = page.locator("#v_btoilet");
  try {
    await page.goto(base);
    await page.locator("#btn-full-survey").click();
    await render("kitchen","high",false);
    assert.equal(await attribute(sink,"data-water"),"off");
    assert.equal(await sink.locator("#kfixture-steel").count(),1);
    assert.equal(await page.locator("#v_tap").count(),1);
    await hit("tap");
    assert.equal(await attribute(sink,"data-water"),"flowing");
    assert.ok(await sink.locator("[data-plumbing-stream] animate").count()>=2);
    assert.equal(await attribute(spot("tap"),"aria-label"),"Turn off the kitchen tap");
    if(output && !mobile) {
      await page.evaluate(()=>{Dialogue.clear();document.activeElement?.blur();});
      await page.mouse.move(1200,735);
      await page.screenshot({path:`${output}/kitchen-running.png`});
    }
    await hit("tap");
    assert.equal(await attribute(sink,"data-water"),"off");
    assert.equal(await sink.locator("[data-plumbing-stream]").count(),0);
    await render("kitchen","low",true);
    assert.equal(await sink.locator("#kfixture-steel").count(),0);
    await hit("tap");
    assert.equal(await attribute(sink,"data-water"),"flowing");
    assert.equal(await sink.locator("[data-plumbing-stream] animate").count(),0);
    await hit("tap");

    await render("bathroom","high",false);
    assert.equal(await attribute(bowl,"data-prop-state"),"closed");
    assert.equal(await bowl.locator("#bfixture-porcelain").count(),1);
    assert.equal(await page.locator("#v_bstand").count(),1);
    assert.equal(await bowl.locator("[data-toilet-inlet]").count(),1);
    assert.equal(await bowl.locator("[data-toilet-weathering]").count(),1);
    assert.equal(await bowl.locator("[data-flush-mount]").count(),1);
    assert.equal(await bowl.locator("[data-bowl-water]").count(),0);
    assert.equal(await bowl.locator("[data-toilet-pipe] path").count(),4);
    assert.equal(await bowl.locator("[data-toilet-base]").count(),1);
    if(output && !mobile) {
      await page.evaluate(()=>{Dialogue.clear();document.activeElement?.blur();});
      await page.mouse.move(1200,735);
      await page.screenshot({path:`${output}/bathroom-high-lid-closed.png`});
    }
    // Observe the real SVG from the front before it can settle. Replaying its
    // own compositor time samples both ends of the same horizontal hinge.
    await page.evaluate(()=>{
      window.hingeTrace=new Promise(resolve=>{
        document.querySelector('[data-hs="btoilet"]').addEventListener("click",()=>queueMicrotask(()=>{
          const plate=document.querySelector("[data-toilet-lid]");
          const hinge=document.querySelector("[data-lid-hinge]");
          const mounting=document.querySelector("[data-flush-mount]");
          const slab=document.querySelector("[data-seat-slab]");
          const svg=plate.ownerSVGElement, previouslyPaused=svg.animationsPaused();
          const time=svg.getCurrentTime();
          const at=(x,y)=>Object.assign(svg.createSVGPoint(),{x,y});
          const duration=plate.querySelector("animateTransform")?.getSimpleDuration()||.28;
          const phases=[0,.16,.28,.42,.58,.75,.91,1];
          try {
            svg.pauseAnimations();
            const values=phases.map(f=>{
              svg.setCurrentTime(duration*f);
              const m=hinge.getScreenCTM().inverse().multiply(plate.getScreenCTM());
              const ring=at(mounting.cx.baseVal.value,mounting.cy.baseVal.value);
              const inLid=ring.matrixTransform(mounting.getScreenCTM()).matrixTransform(slab.getScreenCTM().inverse());
              return [m.a,m.b,m.c,m.d,m.e,m.f,slab.isPointInFill(inLid)];
            });
            resolve({values,zoom:svg.getScreenCTM().a});
          } finally {
            svg.setCurrentTime(time);
            if(!previouslyPaused)svg.unpauseAnimations();
          }
        }),{once:true});
      });
    });
    if(mobile) await hit("btoilet");
    else await spot("btoilet").press("Enter");
    const {values,zoom}=await page.evaluate(()=>window.hingeTrace);
    assert.ok(zoom>0);
    assert.ok(values[0][3]>.87&&values.at(-1)[3]<-2,"the lid lifts from above the bowl to above both hinge pins");
    assert.ok(values.every(([a,b,c,d,e,f,blocked],i)=>Math.abs(a-1)<.001&&Math.abs(b)+Math.abs(c)+Math.abs(e)+Math.abs(f)<.003&&
      !blocked&&(!i||d<=values[i-1][3]+.001)), "only Y changes; no shear, drift, pivot shift or lever overlap");
    assert.equal(await attribute(bowl,"data-prop-state"),"open");
    assert.equal(await attribute(spot("btoilet"),"aria-label"),"Close the toilet lid");
    // A raised lid must not paint over the mounting point of the live lever.
    await page.waitForFunction(()=>{
      const lid=document.querySelector("[data-seat-slab]");
      const mount=document.querySelector("[data-flush-mount]");
      if(lid.parentElement.transform.animVal.getItem(0).matrix.d>=-2) return false;
      const point=Object.assign(lid.ownerSVGElement.createSVGPoint(),{x:mount.cx.baseVal.value,y:mount.cy.baseVal.value});
      return !lid.isPointInFill(point.matrixTransform(mount.getScreenCTM()).matrixTransform(lid.getScreenCTM().inverse()));
    });
    assert.ok(await bowl.locator("[data-seat-slab]").count()===1);
    assert.equal(await bowl.locator("[data-bowl-interior]").getAttribute("clip-path"),"url(#bfixture-water-clip)");
    assert.equal(await bowl.locator("[data-bowl-water]").getAttribute("rx"),"24");
    if(output && !mobile) {
      await page.evaluate(()=>{Dialogue.clear();document.activeElement?.blur();});
      await page.mouse.move(1200,735);
      await page.screenshot({path:`${output}/bathroom-high-idle.png`});
    }
    // Read actual SVG animVal on its own clock at fixed keyframe times.
    // Wall timers and compositor scheduling can diverge under parallel QA.
    if(!mobile) await page.evaluate(()=>{
      window.fixtureMotionSample=new Promise(resolve=>{
        document.querySelector('[data-hs="bflush"]').addEventListener("click",()=>queueMicrotask(()=>{
          const water=document.querySelector("[data-bowl-water]");
          const lever=document.querySelector("#v_bflush");
          const svg=water.ownerSVGElement;
          const saved=svg.getCurrentTime();
          const alreadyPaused=svg.animationsPaused();
          const widths=[],levers=[];
          try {
            svg.pauseAnimations();
            for(const phase of [.110,.340,1.24,1.71]) {
              svg.setCurrentTime(phase);
              widths.push(water.rx.animVal.value);
              levers.push(lever.transform.animVal.getItem(0).angle);
            }
          } finally {
            svg.setCurrentTime(saved);
            if(!alreadyPaused)svg.unpauseAnimations();
          }
          resolve({widths,levers});
        }),{once:true});
      });
    });
    await hit("bflush");
    assert.equal(await attribute(bowl,"data-flush-state"),"flushing");
    assert.equal(await attribute(bowl.locator("#v_bflush"),"data-lever"),"down");
    assert.ok(await bowl.locator("[data-flush-water] animate").count()>=2);
    if(output && !mobile) {
      await page.evaluate(()=>{Dialogue.clear();document.activeElement?.blur();});
      await page.mouse.move(1200,735);
      await page.screenshot({path:`${output}/bathroom-flushing.png`});
    }
    if(!mobile) {
      const {widths,levers}=await page.evaluate(()=>window.fixtureMotionSample);
      assert.ok(widths[1]>26, `A running tank feeds a surge: ${widths}`);
      assert.ok(widths[2]<11, `The siphon drains the visible water: ${widths}`);
      assert.ok(widths[3]>widths[2]+6, `The inlet restores the waterline: ${widths}`);
      assert.ok(Math.abs(levers[0])>3 && Math.abs(levers[1])<.01, `Momentary lever, stationary mount: ${levers}`);
    }
    await page.waitForFunction(()=>document.querySelector("#v_btoilet")?.dataset.flushState==="idle");
    assert.equal(await attribute(bowl.locator("#v_bflush"),"data-lever"),"up");
    assert.equal(await bowl.locator("[data-flush-water]").count(),0);
    await page.reload();
    await page.locator("#btn-continue").click();
    assert.equal(await attribute(bowl,"data-prop-state"),"open","Seat persists like adjacent room props");
    await render("bathroom","medium",true);
    assert.equal(await bowl.locator("[data-toilet-inlet]").count(),1);
    assert.equal(await bowl.locator("[data-toilet-weathering]").count(),0);
    if(output && !mobile) {
      await page.evaluate(()=>document.activeElement?.blur());
      await page.screenshot({path:`${output}/bathroom-medium-idle.png`});
    }
    await hit("bflush");
    assert.equal(await attribute(bowl,"data-flush-state"),"flushing");
    assert.equal(await bowl.locator("[data-flush-water] animate").count(),0);
    assert.equal(await bowl.locator("[data-flush-water] path").count(),1);
    await hit("btoilet");
    assert.equal(await attribute(bowl,"data-prop-state"),"closed");
    assert.equal(await bowl.locator("[data-flush-water]").count(),0);
    await page.waitForFunction(()=>document.querySelector("#v_btoilet")?.dataset.flushState==="idle");
    // OS preference wins even when the game setting hasn't requested reduced motion.
    await page.emulateMedia({reducedMotion:"reduce"});
    await render("bathroom","low",false);
    await hit("btoilet");
    assert.equal(await bowl.locator("[data-toilet-inlet], [data-toilet-weathering], linearGradient").count(),0);
    assert.equal(await bowl.locator("animateTransform").count(),0);
    await hit("bflush");
    assert.equal(await attribute(bowl,"data-flush-state"),"flushing");
    assert.equal(await bowl.locator("[data-flush-surge], [data-flush-refill], animate").count(),0);
    assert.equal(await bowl.locator("[data-flush-water] path").count(),1);
    if(output && !mobile) {
      await page.evaluate(()=>document.activeElement?.blur());
      await page.mouse.move(1200,735);
      await page.screenshot({path:`${output}/bathroom-low-reduced-flush.png`});
    }
    await page.reload();
    await page.locator("#btn-continue").click();
    assert.equal(await attribute(bowl,"data-flush-state"),"idle","A transient flush is not saved");
    assert.equal(await attribute(bowl,"data-prop-state"),"open","The saved seat is still open after reloading a flush");
    assert.deepEqual(errors,[]);
    console.log(`PASS ${mobile?"360×780 touch":"1280×800 desktop"}: kitchen tap on/off, quality and reduced motion; flush/open/close and seat reload.`);
  } finally { await page.close(); }
}
(async()=>{
  if(output)mkdirSync(output,{recursive:true});
  const browser = await chromium.launch({executablePath:process.env.HOUSE17_CHROMIUM});
  try{ await capture(browser,false);await capture(browser,true); }
  finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
