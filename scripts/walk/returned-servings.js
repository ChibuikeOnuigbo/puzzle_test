"use strict";
const a=require("node:assert/strict");
async function returnedServings(page,hit,shot=async()=>{},options={}){
 const tap=key=>hit(page,"returns-"+key);
 const ready=key=>page.waitForFunction(id=>State.get().room===id&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),key);
 const go=async(key,room)=>{await tap(key);await ready(room);};
 const state=()=>page.evaluate(()=>State.flag(ReturnedServings.key)||{});
 const clues=()=>page.locator("#scene-holder>svg [data-serving-study]").evaluateAll(v=>v.map(e=>[+e.dataset.servingStudy,+e.dataset.servingGreaseDirection]));
 await go("entry","returnservingfront");
 const near=await clues();a.deepEqual(near.map(r=>r[0]),[0,2]);
 await shot(page,"walk-servings-near-shelf");
 await go("to-returnservingrail","returnservingrail");
 if(options.wrong){
   await tap("roll-1");a.equal((await state()).station,0);
   a.match((await page.locator("#scene-holder>svg").getAttribute("data-serving-snag"))??"",/1|3/);
 }
 await go("to-returnservingback","returnservingback");
 const far=await clues();a.deepEqual(far.map(r=>r[0]),[1]);
 await shot(page,"walk-servings-far-shelf");
 if(options.reload){
   await options.reload("returnservingback");a.equal((await state()).seen,3);
 }
 await go("to-returnservingrail","returnservingrail");
 const target=Object.fromEntries([...near,...far]);
 const mark=i=>page.locator(`#scene-holder>svg [data-serving-tray="${i}"]`).getAttribute("data-serving-angle");
 async function set(i,n){
   for(let k=0;k<4;k++){if(Number(await mark(i))===n)return;await tap("turn-"+i);}
   throw Error("Could not turn tray "+i);
 }
 for(const i of [0,1,2])await set(i,target[i]);
 if(options.wrong){
   await tap("roll-1");a.equal((await state()).station,1);
   await tap("roll--1");a.equal((await state()).station,0);
 }
 await tap("roll-1");a.equal((await state()).station,1);
 await shot(page,"walk-servings-on-the-rail");
 await tap("roll-1");a.equal((await state()).station,2);
 if(options.wrong){
   const different=(target[1]+1)%4;
   await set(1,different);await tap("keep");a.equal((await state()).filed,false);
   await set(1,target[1]);
 }
 await shot(page,"walk-servings-at-the-rack");
 await tap("keep");
 a.ok(await page.evaluate(()=>ReturnedServingsRoom.receipt()&&State.get().chapterMs["Three Servings Returned"]>0));
 await go("to-returnservingfront","returnservingfront");
 await go("to-stockpantry","stockpantry");
}
module.exports={returnedServings};
