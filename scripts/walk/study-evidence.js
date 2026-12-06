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
module.exports={read,clock};
