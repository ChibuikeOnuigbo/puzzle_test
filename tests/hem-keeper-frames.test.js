"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/HemKeeperFrames");
test("all eight physical angles keep the current frame when the keeper freezes",()=>{
 for(let angle=0;angle<8;angle++)for(let frame=0;frame<4;frame++){
   const y=angle*Math.PI/4,v={x:Math.sin(y)*3,z:Math.cos(y)*3},
     e={position:{x:0,z:0},facing:0,stride:(frame+.15)/5};
   a.equal(F.index(v,e),angle*4+frame);
   a.equal(F.index(v,{...e,frozen:true}),F.index(v,e));
   a.equal(F.pose(F.index(v,e)).direction,angle);
 }
});
test("step phase cannot spin, wrap out of bounds or advance from elapsed time alone",()=>{
 const v={x:.01,z:1},e={position:{x:0,z:0},facing:0,stride:.64};
 a.equal(F.index(v,e)%4,3);
 a.equal(F.index(v,{...e,clock:120,frozen:true})%4,3);
 a.equal(F.index(v,{...e,stride:Infinity})%4,0);
 a.equal(F.index(v,{...e,stride:-2.1})%4,0);
 a.equal(F.pose(-1).phase,3);
});
