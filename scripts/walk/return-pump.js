"use strict";
const assert=require("node:assert/strict");
async function visitReturnPump(page,hit) {
  const go=async(id,room)=>{await hit(page,id);await page.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning(),room);};
  const close=async()=>{await page.getByRole("button",{name:"Close",exact:true}).press("Enter");await page.locator(".popup-overlay").waitFor({state:"hidden"});};
  const op=(name,v)=>page.locator(`[data-pump-op="${name}"]${v===undefined?"":`[data-pump-value="${v}"]`}`);
  await go("weight-bell","weightbell");
  await hit(page,"pump-stamp");
  const stamp=await page.locator("[data-pump-feed]").textContent();
  await close();
  await go("weight-return","weightjunction");
  await go("weight-ledger","weightledger");
  await go("pump-entry","returnpump");
  await hit(page,"pump-handle");await hit(page,"pump-gasket");await hit(page,"pump-work");
  const routes=await page.locator("[data-pump-route]").allTextContents();
  const inlet=routes.findIndex(x=>x.startsWith(stamp+" "));
  const head=["low","middle","high"].findIndex(x=>routes[inlet].endsWith(x+"."));
  assert.ok(inlet>=0&&head>=0);
  await op("fit").press("Enter");
  await op("inlet",inlet).press("Enter");
  await op("outlet",head).press("Enter");
  await op("stroke").press("Enter");
  await page.locator(".popup-overlay").waitFor({state:"hidden"});
  await go("pump-cross","weightbell");
  assert.equal(await page.evaluate(()=>PumpRoom.done()),true);
  await go("weight-return","weightjunction");
}
module.exports={visitReturnPump};
