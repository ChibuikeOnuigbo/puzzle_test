"use strict";
const assert=require("node:assert/strict");

async function readCradle(page){
  const clue=page.locator("[data-stock-cradle]");
  const dock=Number(await clue.getAttribute("data-stock-cradle"));
  const direction=(await clue.getAttribute("data-stock-reverse"))==="1"?-1:1;
  assert.ok(dock>=0&&dock<4);
  return {dock,direction};
}
async function getOrder(page,cradle){
  const value=await page.locator("[data-stock-mounted]").getAttribute("data-stock-mounted");
  assert.match(value,/^[0-3]{4}$/);
  assert.equal(new Set(value).size,4);
  return [0,1,2,3].map(i=>Number(value[(cradle.dock+cradle.direction*i+4)%4]));
}
async function align(page,cradle,click=element=>element.click()){
  const flip=page.locator("[data-stock-flip]");
  if((await flip.getAttribute("aria-pressed"))!=="true")await click(flip);
  const plate=page.locator("[data-stock-clip]");
  for(let i=0;i<4;i++){
    if(Number(await plate.getAttribute("data-stock-clip"))===cradle.dock)return getOrder(page,cradle);
    await click(page.locator("[data-stock-rotate]"));
  }
  throw Error("Could not seat the pressed back at the catch");
}
async function washReceiptRoute(page,shot=async()=>{}){
  const hit=id=>page.locator(`.hotspot[data-hs="${id}"]`).click();
  const click=name=>page.getByRole("button",{name,exact:true}).click();
  const ready=id=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),id);
  const go=async(id,idRoom)=>{await hit(id);await ready(idRoom);};
  const close=()=>click("Close");
  await go("stock-entry","stockpantry");
  await hit("stock-clip");
  await hit("stock-ledger");await close();
  await go("stock-wash","stockwash");
  await hit("stock-paper");
  await hit("stock-cradle");
  const cradle=await readCradle(page);await close();
  await hit("stock-carrier");await click("Clip the wet carbon into its carrier");
  await hit("stock-carrier");
  const sequence=await align(page,cradle);
  for(const i of sequence)await page.locator(`[data-stock-seal="${i}"]`).click();
  await shot(page,"walk-washhouse-receipt");
  await page.locator("[data-stock-test]").click();
  await go("stock-pantry","stockpantry");
  if(await page.evaluate(()=>ReturnedServingsRoom.pending())){
    await require("./returned-servings").returnedServings(page,(_p,id)=>hit(id),shot);
  }
  await go("stock-kitchen","kitchen");
}
module.exports={readCradle,getOrder,align,washReceiptRoute};
