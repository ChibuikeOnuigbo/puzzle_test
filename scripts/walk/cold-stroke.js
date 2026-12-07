"use strict";
async function visitColdStroke(page,hit,shot=async()=>{}){
 const go=async(id,r)=>{await hit(page,id);await page.waitForFunction(dest=>State.get().room===dest&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);};
 await go("cs-entry","engineplates");
 await hit(page,"cs-catch");
 await go("cs-forward","enginecold");
 await hit(page,"cs-valve-1");
 for(let i=0;i<2;i++){
  const side=page.locator('#scene-holder > svg #hotspots [data-hs^="cs-hose"][aria-label$="paper vane lifts"]');
  await hit(page,await side.getAttribute("data-hs"));
  await hit(page,"cs-cycle");
 }
 await shot(page,"walk-cold-stroke");
 await go("cs-cross","enginebay");
 await hit(page,"cs-proof");
 await page.getByRole("dialog",{name:"MARA’S WORKS NOTE"}).waitFor();
 await page.keyboard.press("Escape");
 await page.getByRole("dialog",{name:"MARA’S WORKS NOTE"}).waitFor({state:"hidden"});
 await go("cs-back","enginecold");await go("cs-back","engineplates");await go("cs-back","hoistledger");
}
module.exports={visitColdStroke};
