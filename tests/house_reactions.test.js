"use strict";
const {test}=require("node:test");
const a=require("node:assert/strict");
const {model,catalog}=require("../js/house-reactions");
test("Sash gets a full visible warning before closing in the room",()=>{
 const s=catalog.sash,d={since:100,phase:"held"};
 a.equal(model(s,d,17099,true),"held");
 a.equal(model(s,d,17100,true),"warning");
 a.equal(model(s,d,42000,true),"warning");
 const w={...d,phase:"warning",warningAt:42000};
 a.equal(model(s,w,58999,true),"warning");
 a.equal(model(s,w,59000,true),"corrected");
 a.equal(model(s,d,34100,false),"corrected");
});
test("Drawer never shuts on fingers; allowance only after leaving",()=>{
 const s=catalog.drawer,d={since:0,phase:"held"};
 a.equal(model(s,d,10999,true),"held");
 a.equal(model(s,d,11000,true),"warning");
 a.equal(model(s,d,26999,false),"warning");
 a.equal(model(s,d,27000,false),"corrected");
 a.equal(model(s,{...d,phase:"warning",warningAt:11000},90000,true),"warning");
});
test("Only the noncritical front room sash and drawer are writable",()=>{
 a.deepEqual(Object.values(catalog).map(x=>x.flag),["frontSashOpen","bedside-drawer"]);
 a.equal(model(catalog.sash,{},0,true),"idle");
 a.equal(model(catalog.sash,{since:2000},0,true),"idle");
});

test("bathroom only changes off-screen and can return after the player saw the cleaning",()=>{
 const {bathModel:step}=require("../js/house-reactions");
 const start=step(null,2000,"leave");
 a.deepEqual(start,{phase:"untouched",seen:false,awayAt:2000});
 a.deepEqual(step(start,18999,"away"),start);
 a.equal(step(start,99000,"near").phase,"untouched");
 const backEarly=step(start,8000,"arrive");
 a.equal(step(backEarly,99000,"away").phase,"untouched");
 const clean=step(start,19000,"away");
 a.deepEqual(clean,{phase:"cleaned",seen:false,awayAt:null});
 a.deepEqual(step(clean,99000,"away"),clean);
 const observed=step(clean,99000,"arrive");
 a.equal(observed.seen,true);
 const again=step(observed,105000,"leave");
 a.equal(step(again,121999,"arrive").phase,"cleaned");
 const returned=step(again,122000,"arrive");
 a.deepEqual(returned,{phase:"returned",seen:false,awayAt:null});
 a.deepEqual(step(returned,900000,"leave"),returned);
 a.deepEqual(step({phase:"cleand",awayAt:9999},100,"away"),{phase:"untouched",seen:false,awayAt:null});
});
