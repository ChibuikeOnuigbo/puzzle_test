"use strict";
const a=require("node:assert/strict");
async function visitBreathRegister(page,hit,shot=async()=>{}){
  const room=id=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const go=async(id,r)=>{await hit(page,id);await room(r);};
  await go("hoist-entry","stonehoist");await go("hoist-left","hoistledger");await go("br-entry","breathhall");
  await hit(page,"br-mouth");await hit(page,"br-feeder");
  await go("br-ward","breathward");await hit(page,"br-reed");await hit(page,"br-trace");
  const name=(await page.getByRole("img",{name:/Return shaped like a/}).getAttribute("aria-label")).split(" ").at(-1);
  await page.getByRole("button",{name:"Close",exact:true}).click();
  await page.locator(".popup-overlay").waitFor({state:"hidden"});
  await go("br-floor","breathhall");await hit(page,"br-join");
  await go("br-register","breathregister");
  let selected=false;
  for(let i=0;i<2&&!selected;i++){
    await hit(page,"br-turn-"+i);
    for(let p=0;p<4;p++){
      await hit(page,"br-pulse-"+p);
      const clue=await page.locator("#scene-holder [data-feeder-trace]").locator("../..").locator("title").textContent();
      if(!clue.includes("Feeder stays still")||!clue.includes("moves after")||!clue.includes("leaves a "+name))continue;
      selected=true;break;
    }
  }
  a.ok(selected,"the ward trace matches one delayed pulse with a still feeder");
  await shot(page,"walk-breath-chart");await hit(page,"br-seal");
  await go("br-quietward","quietward");await hit(page,"br-proof");
  a.equal(await page.evaluate(()=>BreathRoom.done()),true);
  await shot(page,"walk-breath-leaf");
  if(await page.evaluate(()=>BlindRoom.pending()))return;
  await go("br-register","breathregister");await go("br-floor","breathhall");await go("br-home","hoistledger");
  await go("hoist-back","stonehoist");await go("hoist-home","handoff");
}
module.exports={visitBreathRegister};
