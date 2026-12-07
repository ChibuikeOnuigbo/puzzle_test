"use strict";
const assert=require("node:assert/strict");
async function visitStoneHoist(page,hit,shot=async()=>{}){
  const room=name=>page.waitForFunction(expected=>State.get().room===expected&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),name);
  const go=async(id,to)=>{await hit(page,id);await room(to);};
  const read=async(id)=>{
    await hit(page,id);
    const n=Number(await page.locator("svg[data-hoist-reading]").getAttribute("data-hoist-reading"));
    await page.getByRole("button",{name:"Close",exact:true}).click();
    await page.locator(".popup-overlay").waitFor({state:"hidden"});
    return n;
  };
  await go("hoist-entry","stonehoist");await shot(page,"walk-hoist-porter");
  await hit(page,"hoist-gauge");
  const floor=await read("hoist-seam");
  await go("hoist-right","hoistapron");await hit(page,"hoist-bob");
  const lip=await read("hoist-underside");await go("hoist-back","stonehoist");
  await hit(page,"hoist-assemble");
  const options=await page.locator("#scene-holder [data-foot]").evaluateAll(items=>items.map(el=>[Number(el.dataset.foot),Number(el.dataset.lip)]));
  const correct=options.map(([f,l],i)=>f===floor&&l>=lip?i:-1).filter(i=>i>=0);
  assert.equal(correct.length,1);
  await hit(page,"hoist-face-"+correct[0]);await hit(page,"hoist-transfer");
  await page.locator('[data-hoist-shifted="true"]').waitFor();
  await shot(page,"walk-hoist-open");
  await go("hoist-left","hoistledger");await hit(page,"hoist-proof");
  assert.equal(await page.evaluate(()=>HoistRoom.done()),true);
  await shot(page,"walk-hoist-ledger");
  if(await page.evaluate(()=>ColdStrokeRoom.open()&&!State.flag("cold-stroke")?.proof))
    await require("./cold-stroke").visitColdStroke(page,hit,shot);
  await go("hoist-back","stonehoist");await go("hoist-home","handoff");
}
module.exports={visitStoneHoist};
