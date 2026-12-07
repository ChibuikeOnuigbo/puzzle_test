"use strict";
const a=require("node:assert/strict");
async function visitStoneStayed(page,hit,shot=async()=>{},{beforeWash=async()=>{},afterWash=async()=>{},clip=false}={}){
 const at=r=>page.waitForFunction(r=>State.get().room===r&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(id,r)=>{await hit(id);await at(r);};
 const flag=()=>page.evaluate(()=>State.flag("stone-stayed"));
 async function checkDoors(count){
  const frames=await page.locator("#scene-holder > svg #layer-mid > [data-wall-frame] [data-door-width]:not([data-doorway-projection] *)")
   .evaluateAll(els=>els.map(el=>+el.dataset.doorWidth / +el.dataset.doorHeight));
  a.equal(frames.length,count,"measure actual clear openings, not outer casing");
  for(const ratio of frames)a.ok(ratio>=.36&&ratio<=.79,"actual clear door width/height: "+ratio);
 }
 await go("ss-entry","stonecutaway");await checkDoors(2);
 await shot("walk-stone-cutaway");
 await go("ss-forward","stonebond");await checkDoors(1);
 const rules=await page.evaluate(()=>StoneStayed.edition(State.get().counts.code));
 const model=page.locator("#scene-holder > svg");
 await hit("ss-pin");a.equal((await flag()).pin,false);
 for(const slot of [0,1]){
  const id=rules.pockets[slot];
  if(slot===0){
   const other=rules.tiles.find(t=>!rules.pockets.includes(t.id)).id;
   await hit("ss-tile-"+other);await hit("ss-fit-"+slot);
   a.equal(await model.locator('[data-ss-seat="seated"]').count(),0);
  }
  await hit("ss-tile-"+id);
  if(rules.tiles[id].notch!==rules.notches[slot]){
   await hit("ss-fit-"+slot);a.equal((await flag()).seated[slot],null);
   await hit("ss-flip");
  }
  await hit("ss-fit-"+slot);a.equal((await flag()).seated[slot],id);
 }
 await beforeWash();
 await hit("ss-pin");await hit("ss-water");await shot("walk-stone-wash");
 await afterWash();
 const wet=await model.locator('[data-ss-wet="true"]').getAttribute("id");
 const wrong=Number(wet.slice(-1));
 a.equal(wrong,1-rules.side);
 await hit("ss-follow-"+wrong);a.equal((await flag()).dry,false);
 await hit("ss-follow-"+(wrong^1));await checkDoors(2);
 await go("ss-out","dryrefuge");await checkDoors(1);
 const finish=page.getByRole("dialog",{name:"THE REFUGE NAMES"});
 await hit("ss-proof");await finish.waitFor();
 if(clip)await finish.getByRole("button",{name:"Add passage to notebook"}).click();
 await page.keyboard.press("Escape");await finish.waitFor({state:"hidden"});
 a.equal((await flag()).proof,true);
 await shot("walk-stone-refuge");
 await go("ss-back","stonebond");await go("ss-back","stonecutaway");await go("ss-back","chalkstore");
}
module.exports={visitStoneStayed};
