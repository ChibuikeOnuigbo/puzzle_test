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
