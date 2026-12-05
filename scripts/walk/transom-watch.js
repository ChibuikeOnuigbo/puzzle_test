"use strict";
const a=require("node:assert/strict");
async function visitTransom(page,hit,shot=async()=>{}){
 const tap=id=>hit(page,"transom-"+id);
 const ready=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(id,r)=>{await tap("to-"+id);await ready(r);};
 const have=id=>page.locator('.hotspot[data-hs="transom-'+id+'"]').count();
 const trace=async()=>Number(await page.locator("[data-transom-trace]").getAttribute("data-transom-trace"));
 await tap("enter");await ready("transomcross");
 await go("hood-room","transomglass");
 if(await have("hood"))await tap("hood");await tap("profile");const target=await trace();
 await go("annex","transomdrapes");
 if(await have("cord"))await tap("cord");await tap("shade");const decoy=await trace();
 a.notEqual(target,decoy);
 await go("screen-room","transombench");
 if(await have("join"))await tap("join");
 await tap("aim-"+target);await tap("screen-"+decoy);
 const view=page.locator("[data-transom-room='screen-room']");
 a.equal(await view.getAttribute("data-transom-shadow"),"1");
 a.equal(await view.getAttribute("data-transom-lit"),"1");
 await tap("inspect");await shot(page,"walk-transom-watch");
 await go("sill","transomsill");if(await have("proof"))await tap("proof");
 a.equal(await page.evaluate(()=>TransomRoom.done()),true);
 if(await page.evaluate(()=>TetherRoom.pending()))await require("./tether-court").visitTether(page,hit,shot);
 await go("screen-room","transombench");await go("annex","transomdrapes");await go("center","transomcross");await go("home","rainarchive");
}
module.exports={visitTransom};
