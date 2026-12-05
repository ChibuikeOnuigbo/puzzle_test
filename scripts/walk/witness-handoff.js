"use strict";
const assert=require("node:assert/strict");
async function visitHandoff(page,hit,shot=async()=>{}){
  const tap=id=>hit(page,"wh-"+id);
  const pane=i=>page.locator('[data-handoff-pane="'+i+'"]');
  const vane=i=>pane(i).locator("[data-handoff-vane]").getAttribute("data-handoff-vane");
  const hotspot=id=>page.locator('#hotspots [data-hs="wh-'+id+'"]');
  const wait=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
  const go=async r=>{await tap("go-"+r);await wait(r);};
  await tap("enter");await wait("whjunction");
  await go("whcover");await tap("jaw");await go("whjunction");await go("whshop");
  await tap("paper");await tap("join");await go("whjunction");
  const previous=[await vane(0),await vane(1)];
  await tap("test");
  const changes=[];
  for(let i=0;i<2;i++)if(await vane(i)!==previous[i])changes.push(i);
  assert.equal(changes.length,1);
  const live=changes[0];
  const depth=await pane(live).locator("[data-handoff-groove]").getAttribute("data-handoff-groove");
  await tap("pane"+live);await tap("pane"+(1-live));await tap("print"+(1-live));
  await shot(page,"walk-handoff-stair-view");
  await go("whshop");
  const paper=(await hotspot("flip").getAttribute("aria-label")).split("Glass face: ")[1];
  assert.ok(paper);
  await tap("flip");
  const turned=(await hotspot("flip").getAttribute("aria-label")).split("Track face: ")[1];
  assert.ok(turned&&turned!==paper);
  await go("whjunction");
  const railHit=[];
  for(const r of ["whwest","wheast"]){
    await go(r);await tap("sill");
    if((await hotspot("sill").getAttribute("aria-label")).endsWith(turned))railHit.push(r);
    await go("whjunction");
  }
  assert.equal(railHit.length,1);
  const route=railHit[0];
  await tap("fork-"+route);await tap("shoe-"+depth);await tap("send");
  await go(route);await tap("file");await shot(page,"walk-handoff-slip");
  assert.equal(await page.evaluate(()=>HandoffRoom.done()),true);
  await go("whjunction");await go("wqrecord");
}
module.exports={visitHandoff};
