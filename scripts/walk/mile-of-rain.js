"use strict";
const a=require("node:assert/strict");
async function visitRain(p,hit,shot=async()=>{}){
 const tap=id=>hit(p,"rain-"+id);
 const present=id=>p.locator('.hotspot[data-hs="rain-'+id+'"]').count();
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(id,r)=>{await tap(id);await wait(r);};
 const archive=await p.evaluate(()=>State.get().room);
 await go("enter","raingallery");await go("gutter","raingutter");if(await present("float"))await tap("float");await tap("crest");
 const drift=+(await p.locator("[data-rain-drift]").getAttribute("data-rain-drift"));
 await go("gallery","raingallery");await go("workshop","rainworkshop");if(await present("scoop"))await tap("scoop");if(await present("fit"))await tap("fit");
 await go("gallery","raingallery");await go("west","rainwest");await tap("drop");
 const turn=+(await p.locator("[data-rain-turn]").getAttribute("data-rain-turn"));
 const side=drift^turn?"west":"east";
 await go("gallery","raingallery");await tap("look");
 const target=await p.locator("[data-rain-notch]").getAttribute("data-rain-notch");
 let set=false;
 for(let i=1;i<=3;i++){
   await tap("height-"+i);
   if(target===await p.locator("[data-rain-waterline]").getAttribute("data-rain-waterline")){set=true;break;}
 }
 a.ok(set,"the shaped water line physically matches the wet tread");
 await tap("pour-"+side);
 a.equal(await p.locator('[data-rain-supported="'+side+'"]').count(),1);
 await shot(p,"walk-mile-rain");
 await go(side,"rain"+side);await go("basin","rainbasin");await go("archive","rainarchive");await tap("proof");
 a.equal(await p.evaluate(()=>RainRoom.done()),true);
 if(await p.evaluate(()=>TransomRoom.pending()))await require("./transom-watch").visitTransom(p,hit,shot);
 await go("basin","rainbasin");await go(side,"rain"+side);await go("gallery","raingallery");await go("home",archive);
}
module.exports={visitRain};
