"use strict";
const assert=require("node:assert/strict"),{test}=require("node:test"),{readFileSync}=require("node:fs"),{resolve}=require("node:path"),{runInNewContext}=require("node:vm");
const {clock}=require("../scripts/walk/study-evidence");
const code=readFileSync(resolve(__dirname,"../js/study-photo-art.js"),"utf8");
const A=runInNewContext(code+"\nStudyPhotoArt;");
const hands=x=>[...x.matchAll(/data-study-hand="(hour|minute)"[^>]* transform="([^"]+)"/g)];
const pair=parts=>Object.fromEntries(parts.map(([,id,v])=>[id,v]));
test("the hand angles encode the original photo timings and the stamped ink is unchanged",()=>{
 for(const [id,min,symbol]of [["photoA",17,"sun"],["photoB",23,"star"],["photoC",31,"moon"]]){
  for(const q of ["high","medium","low"]){
   const framed=A.print(id,min,symbol,q,id.at(-1));
   assert.equal(clock(pair(hands(framed))),480+min);
   assert.match(framed,new RegExp(`data-study-stamp="${symbol}"`));
   assert.equal(framed.includes("<image"),q!=="low");
  }
 }
});
test("the two clock faces on the mounting slip never reveal a subject photo time",()=>{
 for(const [letter,delta]of [["A",8],["B",12],["C",-16]]){
  const marks=hands(A.comparison(letter,delta));
  assert.equal(marks.length,4);
  const office=clock(pair(marks.slice(0,2))),calibrated=clock(pair(marks.slice(2)));
  assert.equal(office,480);assert.equal(office-calibrated,delta);
  for(const original of [497,503,511])assert.notEqual(calibrated,original);
 }
});
