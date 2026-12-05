"use strict";
const assert=require("node:assert/strict");
async function visitChimeHall(page,hit,shot=async()=>{}){
 const tap=id=>hit(page,"chime-"+id);
 const wait=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const close=()=>page.getByRole("button",{name:"Close",exact:true}).last().click();
 await wait("chimefoyer");
 await tap("card");
 const card=await page.locator("[data-chime-card]").getAttribute("aria-label");
 const m=/Wear at the (left|right) side\. Return tap: (single then pair|pair then single)\./.exec(card);
 assert.ok(m);
 await close();await tap("ring");await wait("chimehall");
 let found=-1;
 for(let i=0;i<3;i++){
   const sill=page.locator('[data-chime-threshold="'+i+'"]');
   const [wear,shadow]=[await sill.getAttribute("data-wear"),await sill.getAttribute("data-shadow")];
   await tap("tap-"+i);const tapMark=page.locator('[data-chime-reply="'+i+'"]');
   const [knock,cord]=[await tapMark.getAttribute("data-knock"),await tapMark.getAttribute("data-cord")];
   assert.equal(shadow==="cast",wear===m[1]);assert.equal(cord==="pulled",knock===m[2]);
   if(wear===m[1]&&knock===m[2]){found=i;break;}
 }
 assert.ok(found>=0);
 await shot(page,"walk-service-chime-thresholds");
 await tap("cross-"+found);await wait("chimelanding");
 await tap("latch");await shot(page,"walk-service-chime-linen-latch");
 await tap("walk");await wait("chimepress");
 await tap("hide");await wait("linenroom");
}
module.exports={visitChimeHall};
