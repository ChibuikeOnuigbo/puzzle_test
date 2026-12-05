"use strict";
const assert=require("node:assert/strict");
const orderOptions=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const names=["reference","statements","letter"];
function assemble(stops,obs){
 const matches=[];
 for(const order of orderOptions)for(let mask=0;mask<8;mask++){
  let a=stops[0],ok=true;
  for(let i=0;i<3;i++){
   const ends=obs[names[order[i]]],face=mask&(1<<i)?[ends[1],ends[0]]:ends;
   if(face[0]!==a){ok=false;break;}a=face[1];
  }
  if(ok&&a===stops[1])matches.push({order,mask});
 }
 assert.equal(matches.length,1);
 return matches[0];
}
async function visitPressureArchive(page,hit,shot=async()=>{}){
 const seen={};
 const ready=room=>page.waitForFunction(room=>State.get().room===room&&!Rooms.transitioning(),room);
 const go=async(id,room)=>{await hit(page,id);await ready(room);};
 const close=()=>page.keyboard.press("Escape");
 async function get(k){
  await hit(page,"pressure-"+k);
  const view=await page.locator(".pressure-impression-art").getAttribute("aria-label");
  const m=/Left edge: (\w+)\. Right edge: (\w+)/.exec(view);assert.ok(m);
  seen[k]=m.slice(1);await close();
 }
 await get("letter");
 await go("gallery-back","handoff");await get("statements");
 await go("handoff-back","nightroster");await get("reference");
 await go("handoff-entry","handoff");await go("office-gallery","officegallery");
 await go("pressure-entry","impressionarchive");
 await shot(page,"walk-archive-copy-store");
 await hit(page,"pressure-index");
 const m=/first (\w+); last (\w+)/.exec(await page.locator(".pressure-impression-art").getAttribute("aria-label"));assert.ok(m);await close();
 await hit(page,"pressure-foil");await hit(page,"pressure-shoe");await hit(page,"pressure-press");
 const b=page.locator(".pressure-paper");const act=(op,v="")=>b.locator(`[data-pressure-action="${op}"][data-pressure-value="${v}"]`).click();
 for(const p of ["foil","shoe"])await act("fit",p);
 const {order,mask}=assemble(m.slice(1),seen);
 for(const i of order)await act("place",names[i]);
 for(const [j,i] of order.entries())if(mask&(1<<j))await act("flip",names[i]);
 await act("lamp");await act("clamp");await act("press");
 assert.equal(await page.evaluate(()=>PressureArchive.done()),true);
 await shot(page,"walk-archive-porter-impression");await close();
 await require("./still-life").visitStillLife(page,hit,shot);
 await go("pressure-exit","officegallery");await go("gallery-back","handoff");
}
module.exports={visitPressureArchive};
