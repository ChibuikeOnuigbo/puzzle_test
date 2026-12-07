"use strict";
const assert=require("node:assert/strict");
async function visitCorkWalk(page,hit,shot=async()=>{}) {
  const go=async(id,to)=>{await hit(page,id);await page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning(),to);};
  await go("cork-entry","corkbench");await hit(page,"cork-shoe");
  await go("cork-run","corkwalk");await hit(page,"cork-lining");
  await go("cork-back","corkbench");await hit(page,"cork-fit");
  await hit(page,"cork-guide");
  const masks=await page.locator("[data-cork-wet]").evaluateAll(el=>el.map(x=>Number(x.dataset.corkWet)));
  assert.equal(masks.length,2,"both physical guides remain visible after the press");
  assert.equal(await page.locator(".popup-overlay:visible").count(),0);
  await go("cork-run","corkwalk");
  for(const mask of masks) {
    assert.equal(Number(await page.locator("#scene-holder [data-cork-wet]").getAttribute("data-cork-wet")),mask);
    const candidates=await page.locator("#scene-holder [data-cork-studs]").evaluateAll(el=>el.map(x=>Number(x.dataset.corkStuds)));
    const good=candidates.findIndex(m=>(m&mask)===0);
    assert.ok(good>=0);
    await hit(page,"cork-tread-"+good);
  }
  await hit(page,"cork-proof");
  await shot(page,"walk-cork-ledger");
  await go("cork-back","corkbench");await go("cork-home","study");
  assert.equal(await page.evaluate(()=>CorkRoom.done()),true);
}
module.exports={visitCorkWalk};
