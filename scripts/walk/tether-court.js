"use strict";
const a=require("node:assert/strict");
const mod=(x,m)=>((x%m)+m)%m;
async function visitTether(p,hit,shot=async()=>{}){
 const tap=x=>hit(p,"tether-"+x);
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(x,r)=>{await tap("to-"+x);await wait(r);};
 const have=x=>p.locator('.hotspot[data-hs="tether-'+x+'"]').count();
 await tap("enter");await wait("tethercross");
 await go("upper","tetherupper");
 await tap("teeth");
 const comb=p.locator("[data-tether-comb]"),base=Number(await comb.getAttribute("data-tether-comb"));
 const steps=Number(await comb.getAttribute("data-tether-teeth"));
 if(await have("swivel"))await tap("swivel");
 await go("cross","tethercross");await go("lower","tetherlower");await tap("reverse");
 const way=Number(await comb.getAttribute("data-tether-turn"))?-1:1;
 const first=mod(base+steps*way,3),second=mod(first+1,3);
 await go("fitting","tetherfit");if(await have("jaw"))await tap("jaw");if(await have("join"))await tap("join");
 await go("upper","tetherupper");await tap("shift-"+first);
 a.equal(await p.locator('[data-tether-door="'+first+'"]').getAttribute("data-tether-absent"),"true");
 await go("cross","tethercross");await go("lower","tetherlower");await tap("shift-"+second);
 a.equal(await p.locator('[data-tether-door="'+first+'"]').getAttribute("data-tether-absent"),"false");
 a.equal(await p.locator('[data-tether-door="'+second+'"]').getAttribute("data-tether-absent"),"true");
 await shot(p,"walk-tether-court");
 await go("cross","tethercross");await go("upper","tetherupper");await go("dispatch","tetherdispatch");await tap("proof");
 a.equal(await p.evaluate(()=>TetherRoom.done()),true);
 await go("upper","tetherupper");await go("cross","tethercross");await go("stairs","tetherstairs");await go("home","transomsill");
}
module.exports={visitTether};
