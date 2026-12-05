"use strict";
const assert=require("node:assert/strict");
async function visitWeightJunction(page, hit, shot=async()=>{}, after=async()=>{}) {
  const wait=dest=>page.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning(),dest);
  const go=async(id,dest)=>{await hit(page,id);await wait(dest);};
  const close=async()=>{
    await page.getByRole("button",{name:"Close",exact:true}).press("Enter");
    await page.locator(".popup-overlay").waitFor({state:"hidden"});
  };
  const op=id=>page.locator(`[data-weight-op="${id}"]`);
  await go("weight-entry","weightjunction");
  await hit(page,"weight-bench");await op("hook").press("Enter");await close();
  await go("weight-bell","weightbell");await hit(page,"weight-bob");
  await go("weight-return","weightjunction");
  await go("weight-ledger","weightledger");await hit(page,"weight-trace");
  const back=(await page.locator("[data-weight-back]").textContent()).split(", ").reverse().join(", ");
  await close();await go("weight-return","weightjunction");
  await hit(page,"weight-bench");await op("fit").press("Enter");
  const fitted=page.locator("button[data-weight-relief]").filter({has:page.locator("svg")});
  const matches=await fitted.evaluateAll((buttons, expected)=>buttons.filter(b=>b.dataset.weightRelief===expected).map(b=>b.dataset.weightOp),back);
  assert.equal(matches.length,1);
  await op(matches[0]).press("Enter");
  await page.locator(".popup-overlay").waitFor({state:"hidden"});
  await hit(page,"weight-ring");
  await page.waitForFunction(()=>State.flag("weight-junction")?.watcher.room==="weightbell");
  await hit(page,"weight-fold");
  assert.equal(await page.locator('[data-weight-door="missing"]').count(),1);
  await shot(page,"walk-weighing-junction");
  await go("weight-ledger","weightledger");await hit(page,"weight-file");
  assert.equal(await page.evaluate(()=>State.flag("weight-junction").filed),true);
  await go("weight-return","weightjunction");
  if(await page.evaluate(()=>State.flag("weight-junction")?.folded))await hit(page,"weight-fold");
  assert.equal(await page.evaluate(()=>WeightRoom.done()),true);
  if(await page.evaluate(()=>PumpRoom.pending()))await after();
  await go("weight-return","childroom");
}
module.exports={visitWeightJunction};
