"use strict";
const assert=require("node:assert/strict");
const real=["shunteast","shuntwest"];
async function visitReturnShunt(p,hit,shot=async()=>{}){
 const tap=id=>hit(p,"rs-"+id);
 const wait=r=>p.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async name=>{await tap("go-"+name);await wait(name);};
 const inScene=q=>p.locator("#scene-holder > svg "+q);
 const skin=()=>inScene("[data-shunt-pawn]").evaluate(el=>[el.dataset.shuntPawn,el.dataset.shuntSteps]);
 await tap("entry");await wait("shuntworks");
 const marks={};
 for(const r of real){
  await go(r);
  const tag=inScene("[data-shunt-mark]");
  marks[r]=await tag.count()?await tag.getAttribute("data-shunt-mark"):null;
  await go("shuntworks");
 }
 await go("shuntcover");await tap("wind");await go("shuntworks");
 await tap("face");await tap("trip");
 const absent=await inScene("[data-shunt-missing]").getAttribute("data-shunt-missing"),
   intact=real.find(r=>r!==absent);
 assert.ok(marks[intact]);
 await shot(p,"walk-shunt-still-thread");
 await go("shuntcover");await tap("hide");await tap(marks[intact]);
 await p.waitForFunction(()=>document.querySelector("#room-feedback").textContent.includes("heavy click"));
 await go("shuntworks");const original=await skin();
 await tap("face");await tap("swap");
 assert.equal(await inScene("[data-shunt-missing]").getAttribute("data-shunt-missing"),intact);
 await go(absent);await tap("lift");await go("shuntworks");await tap("return");
 assert.deepEqual(await skin(),original);
 await tap("verify");await go("shuntcover");await tap("file");
 assert.ok(await p.evaluate(()=>State.flag("return-shunt")?.done));
 await shot(p,"walk-shunt-one-runner");
 await go("shuntworks");await go("longrecord");
}
module.exports={visitReturnShunt};
