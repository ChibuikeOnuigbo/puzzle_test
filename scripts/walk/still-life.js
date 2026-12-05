"use strict";
const a=require("node:assert/strict");
function rotate(row,dir,anchor=""){
 const slots=row.flatMap((p,i)=>p===anchor?[]:[i]),out=row.slice();
 slots.forEach((i,n)=>{out[slots[(n+dir+slots.length)%slots.length]]=row[i];});
 return out;
}
async function visitStillLife(page,hit,shot){
 const go=async(id,r)=>{await hit(page,id);await page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning(),r);};
 const clues=[],note=async key=>{
  await hit(page,"still-"+key);
  const m=/(?:cradle )([1-4]) bears a (.+) imprint/.exec(await page.locator(".still-proof").getAttribute("aria-label"));a.ok(m);
  clues.push([+m[1]-1,m[2].replace(/ /g,"-")]);await page.keyboard.press("Escape");
 };
 // The archive guide has just filed the pressure foil. The Workshop remains
 // optional for players; the traced Full Survey route deliberately includes it.
 await go("pressure-exit","officegallery");await note("scar");await hit(page,"still-collar");
 await go("pressure-entry","impressionarchive");await note("paper");await hit(page,"still-wedge");
 const view=page.locator("#scene-holder > svg #v_still-table"),row=()=>view.getAttribute("data-scene").then(x=>x.split(","));
 await go("still-entry","stillworkshop");const start=await row();
 const reset=async()=>{await go("still-exit","impressionarchive");await go("still-entry","stillworkshop");};
 await reset();const moved=await row(),direction=[-1,1].filter(d=>rotate(start,d).join()===moved.join());
 a.equal(direction.length,1);
 const choose=start.filter(p=>clues.every(([i,v])=>rotate(start,direction[0],p)[i]===v));
 a.equal(choose.length,1);
 await hit(page,"still-grip");await hit(page,"still-slot-"+moved.indexOf(choose[0]));await reset();
 await shot(page,"walk-still-life-anchored");await hit(page,"still-proof");await hit(page,"still-receipt");
 await page.getByRole("heading",{name:"The inspector's second impression"}).waitFor();await page.keyboard.press("Escape");
 await go("still-exit","impressionarchive");
}
module.exports={visitStillLife,rotate};
