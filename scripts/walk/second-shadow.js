"use strict";
const assert=require("node:assert/strict");
const lens=[2,1,3,2],room={home:"nameoffice",front:"shadowlanding",side:"shadowoblique",work:"shadowbench"};
const track=lens.map(n=>Array.from({length:6-n},(_,i)=>i));
const positions=track.reduce((b,p)=>b.flatMap(a=>p.map(n=>[...a,n])),[[]]);
function solve(wanted){
 const isMatch=(x,y)=>x.every((n,i)=>n===y[i]);
 const hits=positions.filter(stops=>{
  const a=[Array(5).fill(0),Array(8).fill(0)];
  for(const [row,first] of stops.entries()){
   for(let k=0;k<lens[row];k++){a[0][first+k]++;a[1][row+first+k]++;}
  }
  return a.every((ns,i)=>isMatch(ns,wanted[i]));
 });
 assert.equal(hits.length,1);return hits[0];
}
async function visitSecondShadow(p,hit,shot=async()=>{},cfg={}){
 const tap=id=>hit(p,"ss-"+id),
  wait=(where)=>p.waitForFunction(where=>State.get().room===where&&!Rooms.transitioning()&&!document.querySelector("#fader.on"),where),
  at=async where=>{await tap("go-"+where);await wait(where);},
  s=(selector)=>p.locator("#scene-holder > svg "+selector);
 const clue=async name=>{
  const screen=s(`[data-shadow-profile="${name}"]`),flip=(await screen.getAttribute("data-shadow-mouth"))==="right";
  const pips=await screen.locator("[data-shadow-pips]").evaluateAll(els=>els.map(el=>Number(el.dataset.shadowPips)));
  return flip?pips.reverse():pips;
 };
 const snap=async name=>shot(p,"walk-second-shadow-"+name);
 await tap("entry");await wait(room.front);
 const front=await clue("square");
 await snap("square");
 await at(room.side);const side=await clue("raked");
 await snap("raked");
 await tap("take");await at(room.front);await at(room.work);
 const wanted=solve([front,side]);
 const layout=()=>s("[data-shadow-row]").evaluateAll(rows=>rows.map(x=>Number(x.dataset.shadowStop)));
 const arrange=async target=>{
  const values=await layout();
  for(const [row,a] of target.entries()){
   const distance=(a-values[row]+track[row].length)%track[row].length;
   for(let i=0;i<distance;i++)await tap("row-"+row);
  }
  assert.deepEqual(await layout(),target);
 };
 if(cfg.wrong){
  await tap("expose");assert.match(await p.locator("#room-feedback").textContent(),/glass/i);
 }
 await tap("fit");
 if(cfg.direct){
   const row=s('[data-hs="ss-row-0"]');
   if(cfg.direct==="mouse"){
     const r=await row.boundingBox(),x=r.x+r.width*.21,y=r.y+r.height*.5,w=r.width*81/416;
     const gesture=async delta=>{
       await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+delta,y,{steps:8});await p.mouse.up();
     };
     await gesture(w*1.10);assert.equal((await layout())[0],1);
     await gesture(-w*1.10);assert.equal((await layout())[0],0);
   }else{
     await row.press("ArrowRight");assert.equal((await layout())[0],1);
     await row.press("ArrowLeft");assert.equal((await layout())[0],0);
   }
 }
 if(cfg.wrong){
  const first=await layout();
  if(first.join()===wanted.join())await tap("row-0");
  await tap("expose");await tap("expose");
  assert.equal(await p.locator('#scene-holder > svg[data-shadow-jammed]').getAttribute("data-shadow-jammed"),"true");
  await snap("overheated");
  await at(room.front);await at(room.work);await tap("dark");
  assert.equal(await p.locator('#scene-holder > svg[data-shadow-jammed]').getAttribute("data-shadow-jammed"),"false");
 }
 await arrange(wanted);await tap("expose");
 assert.equal(await s("[data-shadow-held]").getAttribute("data-shadow-held"),"1");
 if(cfg.resume){
  await p.reload();
  await (cfg.apply??(l=>l.click()))(p.locator("#btn-continue"));await wait(room.work);
  assert.deepEqual(await layout(),wanted);
  assert.equal(await s("[data-shadow-held]").getAttribute("data-shadow-held"),"1");
 }
 await tap("axis");await tap("expose");
 assert.equal(await s("[data-shadow-held]").getAttribute("data-shadow-held"),"3");
 await snap("matched");
 await tap("lift");
 assert.equal(await p.evaluate(()=>State.flag("second-shadow")?.done),true);
 if(cfg.level)await require("./level-table").visitLevelTable(p,hit,shot,cfg.level);
 await at(room.front);await at(room.home);
 return wanted;
}
module.exports={visitSecondShadow,solve};
