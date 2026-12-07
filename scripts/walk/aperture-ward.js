"use strict";
const a=require("node:assert/strict");
async function visitAperture(page,hit,shot=async()=>{}){
 const tap=x=>hit(page,"ap-"+x);
 const wait=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(x,r)=>{await tap("to-"+x);await wait(r);};
 const have=x=>page.locator('.hotspot[data-hs="ap-'+x+'"]').count();
 const close=()=>page.keyboard.press("Escape");
 await tap("enter");await wait("apland");
 await go("store","apstore");
 if(await have("wedge"))await tap("wedge");
 await go("landing","apland");await go("inspection","apinspect");
 await tap("card");
 const face=page.locator("[data-ap-face]");
 const mirrored=await face.getAttribute("data-ap-face")==="mirror";
 const marks=[...(await face.locator("svg").getAttribute("aria-label")).matchAll(/row (\d), column (\d)/g)]
   .map(m=>[Number(m[2])-1,Number(m[1])-1]);
 a.equal(marks.length,3);
 await close();await go("landingwell","apwell");if(await have("shoe"))await tap("shoe");
 await tap("carrier");
 const quarters=Number(await page.locator("[data-ap-clocking]").getAttribute("data-ap-clocking"));
 await close();if(await have("rest"))await tap("rest");
 await go("gantry","apgantry");
 if(await have("join"))await tap("join");
 if(await have("bench")){
   await tap("bench");
   const ui=page.locator("[data-ap-bench]");
   // Reset any loaded partial layout with the same controls a player has.
   for(let i=0;i<3;i++){
     await ui.locator('[data-ap-pin="'+i+'"]').click();
     if(await ui.locator("[data-ap-lift]").isEnabled())await ui.locator("[data-ap-lift]").click();
   }
   for(const [i,cell] of marks.entries()){
     let [x,y]=cell.map(n=>n-2);
     for(let k=0;k<quarters;k++)[x,y]=[y,-x];
     if(mirrored)x=-x;
     await ui.locator('[data-ap-pin="'+i+'"]').click();
     await ui.locator('[data-ap-cell="'+(x+2+5*(y+2))+'"]').click();
   }
   await ui.locator("[data-ap-show]").click();
   await ui.waitFor({state:"hidden"});
 }
 await shot(page,"walk-aperture-gantry");
 await go("recess","aprecess");await go("record","aprecord");
 if(await have("file"))await tap("file");
 a.equal(await page.evaluate(()=>ApertureRoom.done()),true);
 if(await page.evaluate(()=>CallerRoom.enabled()&&!CallerRoom.done()))await require("./absent-caller").visitCaller(page,hit,shot);
 await go("recess","aprecess");await go("gantry","apgantry");
 await go("landing","apland");await go("home","ejarchive");
}
module.exports={visitAperture};
