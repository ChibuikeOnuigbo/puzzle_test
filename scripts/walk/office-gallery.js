"use strict";
const assert = require("node:assert/strict");
async function visitOfficeGallery(page, hit, shot = async () => {}, {includeArchive=true}={}) {
  const room = name => page.waitForFunction(expected =>
    document.getElementById("stage").dataset.room === expected && !Rooms.transitioning() && !document.querySelector("#fader.on"), name);
  await hit(page, "office-gallery"); await room("officegallery");
  for (let faze=0;faze<2;faze++) {
    await hit(page,"gallery-visor");
    const bench=page.locator(".office-gallery-bench");
    const click=op=>bench.locator(`[data-gallery-action="${op}"]`).click();
    if (!faze) {
      for (const id of ["part0","part1","join"]) if (await bench.locator(`[data-gallery-action="${id}"]`).count()) await click(id);
    }
    const target=await bench.locator("[data-gallery-return]").getAttribute("data-gallery-return");
    await click(target); await click("test");
    const safe=page.locator('#scene-holder .hotspot[data-hs^="gallery-lane"][aria-label$="shadow"]');
    assert.equal(await safe.count(),1);
    await shot(page,`walk-office-light-${faze}`);
    await hit(page,await safe.getAttribute("data-hs"));
    await page.locator(`#scene-holder [data-gallery-position="${faze+1}"]`).waitFor();
  }
  await hit(page,"gallery-roller");
  await page.locator('[data-gallery-filed="true"]').waitFor();
  await shot(page,"walk-office-attendance");
  if(await page.evaluate(()=>FootstepWitnessRoom.open()&&!State.flag("footstep-witness")?.filed))
    await require("./footstep-witness").visitFootstepWitness(page,hit,shot);
  if(await page.evaluate(()=>typeof CornerDepositionRoom!=="undefined"&&CornerDepositionRoom.pending()))
    await require("./corner-deposition").visitCornerDeposition(page,hit,shot,{dryStair:true});
  if(includeArchive&&await page.evaluate(()=>PressureArchive.available())) await require("./pressure-archive").visitPressureArchive(page,hit,shot);
  else {await hit(page,"gallery-back");await room("handoff");}
}
module.exports = { visitOfficeGallery };
