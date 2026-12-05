"use strict";
const a=require("node:assert/strict");
async function visitBlindLanding(page,hit,shot=async()=>{}){
  const room=id=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const go=async(id,r)=>{await hit(page,id);await room(r);};
  if(await page.evaluate(()=>State.get().room==="handoff")){
    await go("hoist-entry","stonehoist");await go("hoist-left","hoistledger");
    await go("br-entry","breathhall");await go("br-register","breathregister");await go("br-quietward","quietward");
  }
  await go("blind-entry","blindlanding");
  await go("blind-left","blindrecessleft");await hit(page,"blind-plate");await go("blind-landing","blindlanding");
  await go("blind-right","blindrecessright");await hit(page,"blind-anchor");await go("blind-landing","blindlanding");
  await hit(page,"blind-down");await hit(page,"blind-fit");
  let correct=false;
  for(let i=0;i<3;i++){
    await hit(page,"blind-pose-"+i);
    const fixed=await page.locator("[data-fixed-pin]").getAttribute("data-fixed-pin");
    const rotating=await page.locator("[data-plate-pin]").getAttribute("data-plate-pin");
    if(fixed===rotating){correct=true;break;}
  }
  a.ok(correct,"one of the three poses matches the fixed bracket");
  await hit(page,"blind-shift");
  const real=page.locator('[data-blind-arch][data-blind-fate="open"]').filter({has:page.locator("[data-contact-shadow]")});
  a.equal(await real.locator('[data-ribbon="drawn"]').count(),1);
  const side=await real.getAttribute("data-blind-arch");
  a.ok(side==="left"||side==="right");
  await shot(page,"walk-blind-arch");
  await go("blind-"+side,"blindrecess"+side);await hit(page,"blind-receipt");
  a.equal(await page.evaluate(()=>BlindRoom.done()),true);
  await go("blind-landing","blindlanding");
  if(await page.evaluate(()=>NellRoom.pending()))await require("./nell-passage").visitNellPassage(page,hit,shot);
  if(await page.evaluate(()=>LintelRoom.pending()))await require("./lintel-survey").visitLintelSurvey(page,hit,shot);
  await go("blind-stair","quietward");
  await go("br-register","breathregister");await go("br-floor","breathhall");await go("br-home","hoistledger");
  await go("hoist-back","stonehoist");await go("hoist-home","handoff");
}
module.exports={visitBlindLanding};
