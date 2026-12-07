"use strict";
const assert=require("node:assert/strict");
async function visitWaiting(page,hit,shot,travel){
 await travel("signal-entry","signalawning");
 // Report the witness's actual rendered gesture, not the saved edition.
 const side=Number(await page.locator("[data-signal-shelter]").getAttribute("data-signal-shelter"));
 assert.ok(side===0||side===1);
 await travel("signal-desk","signalbooth");
 await hit(page,"signal-shutter-"+(1-side));
 await hit(page,"signal-strike");
 await travel("signal-back","signalawning");
 const actor=await page.locator("[data-signal-actor]").getAttribute("data-signal-actor");
 assert.equal(actor,side===0?"right":"left");
 await travel("signal-cross","signalstreet");
 await hit(page,"signal-witness");await shot(page,"walk-waiting-signal");
 await travel("signal-return","signalawning");await travel("signal-home","porch");
}
module.exports={visitWaiting};
