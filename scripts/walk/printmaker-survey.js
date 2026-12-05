"use strict";
const a=require("node:assert/strict");
async function visitPrintmaker(page,hit,shot=async()=>{}){
 const tap=x=>hit(page,"pm-"+x);
 const wait=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async r=>{await tap("to-"+r);await wait(r==="home"?"absump":"pm"+r);};
 const have=x=>page.locator('.hotspot[data-hs="pm-'+x+'"]').count();
 const close=()=>page.keyboard.press("Escape");
 await tap("enter");await wait("pmstair");
 await go("ledger");await tap("pin");
 const first=await page.locator('[data-pm-clue="pin"] details').textContent();
 const start=["notched square","double arch","split circle"].findIndex(x=>first.includes(x));
 const rev=first.includes("Reverse direction");
 a.ok(start>=0);await close();await go("plate");await tap("drain");
 const second=(await page.locator('[data-pm-clue="drain"] details').textContent()).match(/(\d+) drain cuts? for the upper press\. (\d+) round punch/);
 a.ok(second);await close();if(await have("linen"))await tap("linen");
 await go("gantry");await go("atelier");if(await have("roller"))await tap("roller");
 if(await have("join"))await tap("join");
 if(await have("unjam"))await tap("unjam");
 const banks=["dry","wet","hold"];
 const upper=(start+(rev?-1:1)*Number(second[1])+3)%3,lower=(upper+Number(second[2]))%3;
 for(const [from,stop] of [["gantry",upper],["plate",lower]]){
  await go(from);
  await tap("bench");
  const panel=page.locator("[data-pm-bench]");
  await panel.locator("[data-pm-lamp]").click();
  await panel.locator('[data-pm-bank="'+banks[stop]+'"]').click();
  await panel.waitFor({state:"hidden"});
  await go(banks[stop]);await tap("imprint");
  if(stop!==2)await go("hold");
  await go("gantry");
  if(from==="plate")await go("plate");
 }
 await go("archive");await shot(page,"walk-printmaker-archive");
 if(await have("record"))await tap("record");if(await have("seal"))await tap("seal");
 a.equal(await page.evaluate(()=>PrintmakerRoom.done()),true);
 await go("plate");await go("ledger");await go("stair");await go("home");
}
module.exports={visitPrintmaker};
