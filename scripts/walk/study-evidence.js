"use strict";
// The guided route decodes the same hand angles and stamp drawn in the
// public photographs. It does not read State or open the optional transcript.
const assert=require("node:assert/strict");
function clock({minute,hour}){
 const parse=x=>{
   const match=String(x).match(/^rotate\((-?\d+(?:\.\d+)?)\)$/);
   assert.ok(match,"clock hand must actually be drawn at a known angle");
   return Number(match[1]);
 };
 const dial=parse(minute)/6,m=parse(hour)*2;
 assert.equal(m%60,dial,"hour shaft and minute hand show the same time");
 return m;
}
async function read(dialog){
 const figures=await dialog.evaluate(node=>{
   const proof=node.querySelector("[data-study-framed]"),comp=node.querySelector("[data-study-comparison]");
   const legend=root=>Array.from(root?.querySelectorAll("[data-study-face]")||[],group=>({
     id:group.dataset.studyFace,
     minute:group.querySelector('[data-study-hand="minute"]').getAttribute("transform"),
     hour:group.querySelector('[data-study-hand="hour"]').getAttribute("transform")
   }));
   return {faces:legend(proof),comparison:legend(comp),symbol:proof?.querySelector("[data-study-stamp]")?.dataset.studyStamp};
 });
 assert.equal(figures.faces.length,1);assert.match(figures.symbol,/^(sun|star|moon)$/);
 const face=figures.faces[0],proof={clock:face.id,minute:clock(face)%60,symbol:figures.symbol};
 let comparison=null;
 if(figures.comparison.length){
   assert.equal(figures.comparison.length,2);
   const [a,b]=figures.comparison;
   assert.equal(a.id,"office");assert.match(b.id,/^[ABC]$/);
   comparison={clock:b.id,delta:clock(a)-clock(b)};
 }
 return {proof,comparison};
}
// Match the three drawn frames to the stamps on the wall photographs.
async function contactOrder(page){
 const scene=page.locator("#scene-holder>svg");
 const strip=await scene.locator("#v_study-contact [data-study-strip-frame]")
   .evaluateAll(frames=>frames.map(g=>g.dataset.studyStripFrame));
 if(!strip.length)return null;
 assert.equal(new Set(strip).size,3,"three distinct scenes on the physical strip");
 const marks=await scene.locator('[data-study-print]').evaluateAll(prints=>
   Object.fromEntries(prints.map(g=>[g.dataset.studyPrint,g.parentElement.querySelector("[data-study-stamp]").dataset.studyStamp])));
 const result=strip.map(id=>marks[id]);
 assert.equal(new Set(result).size,3,"each matching room print has a distinct mark");
 return result;
}
module.exports={read,clock,contactOrder};
