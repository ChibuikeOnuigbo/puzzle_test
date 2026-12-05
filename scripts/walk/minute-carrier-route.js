"use strict";
const assert=require("node:assert/strict");

async function readDents(page){
  const dent=await page.locator("[data-minute-dents]").getAttribute("data-minute-dents");
  assert.match(dent,/^[01]{4}$/);
  const holes=[...dent].map(bit=>bit==="0"?"1":"0").join("");
  return {dent,holes};
}
async function minuteCarrierRoute(page,shot=async()=>{}){
  const hit=id=>page.locator(`.hotspot[data-hs="${id}"]`).click();
  const click=name=>page.getByRole("button",{name,exact:true}).click();
  const ready=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const go=async(id,room)=>{await hit(id);await ready(room);};
  const close=()=>click("Close");
  await go("minute-entry","minuterack");
  await hit("minute-frame");
  await hit("minute-rubbing");
  const {dent,holes}=await readDents(page);
  await close();
  await go("minute-gantry","minutegantry");
  await hit("minute-comb");
  await hit("minute-rule");
  await close();
  await hit("minute-feed");
  await click("Fit the backing comb");
  await hit("minute-feed");
  await page.locator(`[data-minute-pick^="0,"][data-minute-mask="${holes}"]`).click();
  await page.locator(`[data-minute-pick^="1,"][data-minute-mask="${dent}"]`).click();
  await shot(page,"walk-minute-carriage");
  await click("Feed the carrier");
  await go("minute-mouth","minutemouth");
  await hit("minute-file");
  await page.getByRole("dialog",{name:"THE INTACT PRINT",exact:true}).waitFor();
  await shot(page,"walk-intact-print");
  await close();
  await go("minute-shortcut","memory");
  await hit("machine");
}
module.exports={readDents,minuteCarrierRoute};
