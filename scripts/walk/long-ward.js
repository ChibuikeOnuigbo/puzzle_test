"use strict";
const a=require("node:assert/strict");
async function visitLongWard(page,hit,shot=async()=>{}){
 const tap=id=>hit(page,"lw-"+id);
 const wait=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(n,r)=>{await tap("to-"+n);await wait(r);};
 const have=n=>page.locator('.hotspot[data-hs="lw-'+n+'"]').count();
 await tap("enter");await wait("longward");
 await go("east","longrub");await tap("look");if(await have("slat"))await tap("slat");
 const mark=page.locator("[data-lw-inside]"),inside=Number(await mark.getAttribute("data-lw-inside"));
 const n=Number(await mark.getAttribute("data-lw-turn"));
 await go("west","longhinge");await tap("hinge");
 const hand=Number(await page.locator("[data-lw-hand]").getAttribute("data-lw-hand"));
 const target=(inside+n*hand+3)%3;
 await go("linen","longlinen");if(await have("felt"))await tap("felt");
 await go("west","longhinge");await go("press","longbed");if(await have("cradle"))await tap("cradle");
 await tap("slide-"+target);await tap("seat");await shot(page,"walk-long-ward");
 await go("lower","longshadow");await tap("cover");await go("record","longrecord");await tap("proof");
 a.equal(await page.evaluate(()=>LongWardRoom.done()),true);
 if(await page.evaluate(()=>ReturnShuntRoom.enabled()&&!State.flag("return-shunt")?.done))await require("./return-shunt").visitReturnShunt(page,hit,shot);
 if(await page.evaluate(()=>WitnessRoom.pending()))await require("./witness-quarters").visitWitnessQuarters(page,hit,shot);
 await go("lower","longshadow");await go("press","longbed");await go("east","longrub");await go("entry","longward");await go("home","tetherdispatch");
}
module.exports={visitLongWard};
