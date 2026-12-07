"use strict";
const assert=require("node:assert/strict");
async function visitFootstepWitness(page,hit,shot=async()=>{}){
 const go=async(id,dest)=>{
  await hit(page,id);
  await page.waitForFunction(expected=>State.get().room===expected&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),dest);
 };
 await go("fw-entry","footstepfloor");
 for(let i=0;i<2;i++){
  const firm=page.locator('#scene-holder > svg #hotspots .hotspot[data-hs^="fw-step"][aria-label$="board with screws"]');
  assert.equal(await firm.count(),1,"the current reach has exactly one intact tread");
  await hit(page,await firm.getAttribute("data-hs"));
 }
 await hit(page,"fw-hold");
 await shot(page,"walk-freight-witness");
 await go("fw-window","footstepwindow");
 await hit(page,"fw-release");
 await go("fw-cross","footstepstore");
 await hit(page,"fw-file");
 await page.getByRole("dialog",{name:"NELL’S SECOND PAIR"}).waitFor();
 await page.keyboard.press("Escape");
 await page.getByRole("dialog",{name:"NELL’S SECOND PAIR"}).waitFor({state:"hidden"});
 await go("fw-back","footstepwindow");await go("fw-back","footstepfloor");await go("fw-back","officegallery");
}
module.exports={visitFootstepWitness};
