"use strict";
const a=require("node:assert/strict");
async function visitEcho(page,hit,shot=async()=>{}){
 const tap=x=>hit(page,"ej-"+x);
 const wait=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(x,r)=>{await tap("to-"+x);await wait(r);};
 const have=x=>page.locator('.hotspot[data-hs="ej-'+x+'"]').count();
 await tap("enter");await wait("ejland");
 await go("rubbing","ejrub");await tap("upper");
 const negative=Number(await page.locator("[data-ej-negative]").getAttribute("data-ej-negative"));
 const reverse=Number(await page.locator("[data-ej-turn]").getAttribute("data-ej-turn"));
 const pivot=reverse?2-negative:negative;
 if(await have("coupler"))await tap("coupler");
 await go("bench","ejbench");await go("service","ejduct");await tap("lower");
 const wear=Number(await page.locator("[data-ej-wear]").getAttribute("data-ej-wear")),rise=(wear-1-pivot+3)%3;
 if(await have("spacer"))await tap("spacer");
 await go("bench","ejbench");if(await have("join"))await tap("join");
 await go("adjuster","ejadjust");await tap("pivot-"+pivot);await tap("rise-"+rise);await tap("settle");
 a.equal(await page.locator("[data-ej-bearing]").getAttribute("data-ej-bearing"),"true");
 await shot(page,"walk-echo-joint");await go("joint","ejwalk");await go("archive","ejarchive");
 if(await have("file"))await tap("file");
 a.equal(await page.evaluate(()=>EchoJointRoom.done()),true);
 if(await page.evaluate(()=>ApertureRoom.pending()))await require("./aperture-ward").visitAperture(page,hit,shot);
 await go("lookout","ejlook");await go("return","ejreturn");await go("landing","ejland");await go("home","wqrecord");
}
module.exports={visitEcho};
