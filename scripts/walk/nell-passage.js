"use strict";
const assert=require("node:assert/strict");
async function visitNellPassage(page,hit,shot=async()=>{}){
  const tap=id=>hit(page,"np-"+id);
  const room=r=>page.waitForFunction(value=>State.get().room===value&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
  const go=async r=>{await tap("go-"+r);await room(r);};
  await tap("enter");await room("nellstair");
  await go("nellcover");await tap("frame");await go("nellstair");
  await go("nellwork");await tap("film");await tap("mount");await tap("trace");
  const label=id=>page.locator('#hotspots [data-hs="np-'+id+'"]').getAttribute("aria-label");
  if((await label("trace")).includes("Release face."))await tap("turn");
  await tap("trace");
  const lengthWords=text=>(text.match(/short|medium|long/g)||[]).join(",");
  const model=lengthWords(await label("trace"));
  await shot(page,"walk-nell-lift");
  assert.equal(model.split(",").length,3);
  await go("nellstair");
  const record={};
  for(const r of ["nellwest","nelleast"]){
    await go(r);
    record[r]=lengthWords(await label("sill"));
    await tap("sill");await go("nellstair");
  }
  const [witness,copy]=Object.keys(record).sort((a,b)=>Number(record[b]===model)-Number(record[a]===model));
  assert.equal(record[witness],model);assert.notEqual(record[copy],model);
  await go(witness);await tap("speak");await tap("screen");await go("nellstair");
  await tap("board");await tap("select-"+copy);await tap("fold");
  assert.equal(await page.locator("[data-nell-void]").getAttribute("data-nell-void"),copy);
  await shot(page,"walk-nell-missing");
  await go(witness);await tap("escort");await go("nellstair");await go("nellwork");await tap("file");
  assert.equal(await page.evaluate(()=>NellRoom.done()),true);
  await go("nellstair");await go("blindlanding");
}
module.exports={visitNellPassage};
