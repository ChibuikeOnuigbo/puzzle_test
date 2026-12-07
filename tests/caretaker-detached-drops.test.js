"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const D=require("../src/engine/UsherDrops"),W=require("../src/engine/Countervoice"),A=require("../js/countervoice-actor");
function emitter(x,z,travel=0){return A.emitter({position:{x,z},room:W.room,yaw:0,phase:travel});}
test("the caretaker emits from its posed mask, and released drops stay in the aisle",()=>{
 const s=D.fresh(),src=emitter(.3,3.12,.2);
 for(let j=0;j<10;j++)D.step(s,.03,src,null,W.clearDrop);
 const first=D.view(s,"high").air[0];a.ok(first.y>1.47&&first.y<1.60);
 a.ok(first.z-src.position.z>.18&&first.z-src.position.z<.24);
 for(let j=0;j<4;j++)D.step(s,.03,emitter(-1.9,3.1),null,W.clearDrop);
 const later=D.view(s,"high").air.find(d=>d.serial===first.serial);
 a.ok(later.y<first.y&&Math.abs(later.x-first.x)<.05);
 for(let j=0;j<17;j++)D.step(s,.03,null,null,W.clearDrop);
 const g=D.view(s,"high").ground.find(d=>d.serial===first.serial);
 a.ok(g&&g.y===.018&&Math.abs(g.x-first.x)<.07);
});
test("the screen clips falling effect before it becomes a floor print",()=>{
 const s=D.fresh();for(let j=0;j<50;j++)D.step(s,.03,emitter(1.35,2.39),null,W.clearDrop);
 a.equal(D.view(s,"high").ground.length,0);
});
