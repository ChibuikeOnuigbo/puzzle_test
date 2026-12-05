"use strict";
const a=require("node:assert/strict");

// Called on the real porch after climbing out of the Street Below.
async function visitLastLamp(tab,hit,shot){
  const act=(id)=>hit(tab,id);
  const move=async(id,where)=>{
    await act(id);
    await tab.waitForFunction(x=>State.get().room===x&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),
      where,{polling:75,timeout:15000});
  };
  const control=name=>tab.getByRole("button",{name,exact:true});
  const close=async()=>{
    await control("Close").click();
    await tab.locator(".popup-overlay:not(.closing)").waitFor({state:"hidden"});
  };
  await move("lantern-out","lanterncut");
  await act("cut-hood");
  await tab.getByRole("heading",{name:"THE FOLDING HOOD"}).waitFor();
  await close();
  await move("cut-wait","waitingroom");
  await act("cut-slide");
  await tab.getByRole("heading",{name:"THE SMOKED SLIDE"}).waitFor();
  await close();
  await act("cut-lamp");
  await control("Fit hood and slide").click();
  const view=tab.getByRole("dialog",{name:"MARA’S LANTERN"}).getByRole("img");
  const rear=await view.getAttribute("aria-label");
  await control("Turn toward the street").click();
  const front=await view.getAttribute("aria-label");
  a.notEqual(rear,front);
  await close();
  await move("cut-street","lanterncut");
  await act("cut-marks");
  const images=await tab.locator(".lantern-cut-plates [role=img]").evaluateAll(elements=>elements.map(e=>e.getAttribute("aria-label")));
  a.equal(images.length,3);
  a.equal(images.filter(v=>v===front).length,1);
  a.ok(images.includes(rear));
  await close();
  await act("cut-cover");
  await move("cut-cross-"+images.indexOf(front),"tramsteps");
  await shot(tab,"walk-last-lamp");
  await act("cut-tracks");
  await control("Record the tracks").click();
  await tab.locator(".popup-overlay:not(.closing)").waitFor({state:"hidden"});
  a.ok(await tab.evaluate(()=>LanternCut.complete()));
  await move("cut-back","lanterncut");
  await move("cut-porch","porch");
}

module.exports = {visitLastLamp};
