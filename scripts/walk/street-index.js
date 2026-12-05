"use strict";
const a=require("node:assert/strict");
async function visitStreetIndex(tab,hit,shot){
 const act=id=>hit(tab,id);
 const go=async(id,room)=>{
  await act(id);
  await tab.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),room,{polling:75});
 };
 const close=async()=>{
  const overlays=tab.locator(".popup-overlay:not(.closing)");
  await overlays.last().getByRole("button",{name:"Close",exact:true}).click();
  await overlays.last().waitFor({state:"hidden"});
 };
 await act("index-fork");await tab.getByRole("heading",{name:"THE SPLIT BRASS FORK"}).waitFor();await close();
 await go("index-entry","streetindex");
 a.equal(await tab.locator("[data-panel-crack]").count(),1);
 await act("index-tool");await tab.getByRole("heading",{name:"THE PRESSURE SKIN"}).waitFor();await close();
 const work=tab.locator("[data-street-index]");
 const control=id=>work.locator('[data-index-act="'+id+'"]').click();
 const trace=work.locator("[data-index-trace]");
 await act("index-press");await work.locator("select").selectOption("lip");
 await control("fit");await control("before");
 const old=(await trace.getAttribute("data-index-trace")).split(",").map(Number);
 a.equal(old.filter(Boolean).length,1);await close();
 await go("index-back","handoff");await act("index-chime");
 await go("index-entry","streetindex");a.equal(await tab.locator("[data-panel-crack]").count(),0);
 await act("index-press");await control("after");await work.locator("summary").click();
 const [original,updated]=await trace.evaluateAll(s=>s.map(el=>el.getAttribute("data-index-trace")));
 a.equal(original,old.join(","));
 const changes=updated.split(",").map((n,i)=>[Number(n)-old[i],i]).filter(x=>x[0]>0).sort((x,y)=>y[0]-x[0]);
 a.deepEqual(changes.map(x=>x[0]),[3,1]);
 for(const [,i] of changes)await control("site-"+i);
 await control("send");
 a.match(await work.getByRole("status").innerText(),/drawer/);
 await close();await act("index-ledger");
 await tab.getByRole("heading",{name:"A NOTE IN THE INDEX DRAWER"}).waitFor();await close();
 await act("index-press");
 for(const [,i] of changes)await control("site-"+i);
 await control("send");
 await tab.getByRole("heading",{name:"THE STREET COPY"}).waitFor();
 await shot(tab,"walk-street-index");
 await close();
 a.ok(await tab.evaluate(()=>State.flag("street-index-filed")));
 await go("index-back","handoff");
}
module.exports={visitStreetIndex};
