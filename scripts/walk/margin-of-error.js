"use strict";
const a=require("node:assert/strict");
async function visitMargin(tab,hit,shot){
 const act=id=>hit(tab,id);
 const move=async(id,loc)=>{
  await act(id);
  await tab.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),loc,{polling:60});
 };
 const close=async()=>{
  await tab.getByRole("button",{name:"Close",exact:true}).click();
  await tab.locator(".popup-overlay:not(.closing)").waitFor({state:"hidden"});
 };
 const marks={"Split hook":"split-hook","Paired fork":"paired-fork","Bent ridge":"bent-ridge"};
 const read=async id=>{
  await act(id);
  const details=tab.locator(".popup-overlay:not(.closing) details");
  await details.locator("summary").click();
  const text=await details.innerText();
  const m=marks[text.match(/Stamp: (.+?)\./)?.[1]];
  a.ok(m);await close();
  return {m,right:text.includes("right lip")};
 };
 await move("mo-enter","movest");await move("mo-go-handoff","mohandoff");
 const hold=await read("mo-handoff");await move("mo-go-vestibule","movest");await move("mo-go-foil","mofoil");
 const relay=await read("mo-foil");await move("mo-go-vestibule","movest");await move("mo-go-bench","mobench");
 await act("mo-work");
 const work=tab.locator("[data-margin-bench]"),pick=async(name,value)=>{
  await work.locator(`[data-mo-token="${value}"]`).click();
  await work.locator(`[data-mo-slot="${name}"]`).click();
  a.equal(await work.locator(`[data-mo-slot="${name}"]`).getAttribute("data-placed"),value);
 };
 await work.getByRole("button",{name:"Join clamp and foil"}).click();
 if(relay.right)await work.getByRole("button",{name:"Turn foil"}).click();
 await pick("hold",hold.m);await pick("relay",relay.m);await pick("quench",Object.values(marks).find(x=>x!==hold.m&&x!==relay.m));
 await work.getByRole("button",{name:"Pull the treadle"}).click();
 await move("mo-go-proof","moproof");await act("mo-file");
 a.equal(await tab.evaluate(()=>MarginRoom.done()),true);
 await shot(tab,"walk-margin-original");
 await move("mo-go-bench","mobench");await move("mo-go-vestibule","movest");await move("mo-go-home","dispatchcage");
}
module.exports={visitMargin};
