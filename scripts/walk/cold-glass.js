"use strict";
const a=require("node:assert/strict"),M=require("../../src/engine/ColdGlass");
async function coldGlass(page,hit,shot=async()=>{},{recovery=false,mid=null}={}){
 const tap=k=>hit(page,"coldglass-"+k);
 const state=()=>page.evaluate(()=>State.flag(ColdGlass.key)??{});
 const ready=r=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),r);
 const go=async(k,r)=>{await tap(k);await ready(r);};
 await go("entry","coldglassbay");
 await go("to-prep","coldglassprep");
 const proof=await page.locator("#scene-holder>svg").evaluate(svg=>{
  const read=(ctx,key)=>[...ctx.querySelectorAll("[data-cold-"+key+"]")].map(n=>+n.getAttribute("data-cold-"+key));
  return {guide:read(svg,"seat-trace"),tools:[...svg.querySelectorAll("[data-cold-piece]")].map(el=>read(el,"tool-foot")),
    feed:+svg.querySelector("[data-cold-indicator]").dataset.coldIndicator};
 });
 a.ok(proof.guide.length>=3&&proof.guide.length<=4);
 let best;
 for(const [i,p] of proof.tools.entries())for(let o=0;o<4;o++)for(const f of [false,true]){
  const cand=M.shape(p,o,f);
  if(cand.length===proof.guide.length&&cand.every((x,j)=>x===proof.guide[j])&&!best)best=[i,o,f];
 }
 a.ok(best);
 await shot(page,"walk-cold-glass-notches");
 await tap("piece-"+best[0]);
 await go("to-bay","coldglassbay");
 await tap("cloth");
 if(best[2])await tap("flip");
 if(recovery){
  await tap("offset-"+((best[1]+1)%4));await tap("seat");
  a.equal((await state()).seated,false);
 }
 await tap("offset-"+best[1]);await tap("seat");
 a.equal((await state()).seated,true);
 if(recovery){
  await tap("feed-"+(1-proof.feed));await tap("turn");
  await tap("wipe-2");a.equal((await state()).clear,0);
  await tap("remove");a.equal((await state()).seated,false);
  a.equal((await state()).piece,best[0]);await tap("seat");
  await tap("turn");
 }
 await tap("feed-"+proof.feed);
 const readDry=()=>page.locator("#scene-holder>svg [data-cold-film]").evaluateAll(v=>v.findIndex(n=>n.dataset.coldFilm==="protected"));
 await shot(page,"walk-cold-glass-fog");
 const first=await readDry();a.ok(first>=0);
 await tap("turn");const second=await readDry();a.equal(second,7-first);
 await tap("wipe-"+second);
 a.equal((await state()).clear,2);
 if(mid){await mid();a.equal((await state()).clear,2);}
 await tap("turn");await tap("wipe-"+first);
 a.equal((await state()).clear,3);
 await shot(page,"walk-cold-glass-both");
 await tap("keep");
 a.ok(await page.evaluate(()=>ColdGlassRoom.receipt()&&State.get().chapterMs["The Cold Glass"]>0));
 await go("back","bathroom");
}
module.exports={coldGlass};
