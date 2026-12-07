"use strict";
const assert=require("node:assert/strict"),{test}=require("node:test"),D=require("../src/engine/ReleaseCage");
test("each load has exactly one rope rig that lifts it to the physical landing",()=>{
 const outcomes=new Set();
 for(let i=0;i<1000;i++){
  const e=D.edition(i),good=D.runs.filter(r=>D.height(e,r)===e.landing);
  assert.equal(good.length,1);outcomes.add(good[0]);assert.ok(D.capacity(good[0])>=e.load);
  assert.ok(D.throwHeight(good[0])>=e.landing);assert.equal(good[0],e.load);
 }
 assert.equal(outcomes.size,3);
});
test("wrong winding is reversible, the loaded rope is protected and output only releases at the landing",()=>{
 const e=D.edition("1"),s=D.safe({},e);
 assert.equal(e.load,2);
 assert.equal(D.act(s,e,"tray"),"shut");
 assert.equal(D.act(s,e,"wind"),"heavy");assert.equal(s.y,0);
 assert.equal(D.act(s,e,"route",3),"reeved");assert.equal(D.act(s,e,"wind"),"short");
 assert.equal(s.y,72);assert.equal(D.act(s,e,"route",2),"loaded");assert.equal(D.act(s,e,"tray"),"shut");
 assert.equal(D.act(s,e,"brake"),"lowered");assert.equal(s.y,0);
 assert.equal(D.act(s,e,"route",2),"reeved");assert.equal(D.act(s,e,"wind"),"docked");
 assert.equal(D.act(s,e,"tray"),"kept");assert.equal(D.act(s,e,"tray"),"");assert.deepEqual(D.safe(s,e),s);
});
test("missing and malformed saves stay docked at a safe lower position, and the player never needs the cage to leave",()=>{
 const e=D.edition("1");
 assert.deepEqual(D.safe({ratio:-9,held:1,wound:true,y:190,kept:"true"},e),{ratio:1,held:false,wound:false,kept:false,y:0});
 assert.equal(D.link(D.parent,D.room,true),true);assert.equal(D.link(D.parent,D.room,false),false);
 assert.equal(D.link(D.room,D.parent,false),true);assert.equal(D.link(D.room,"porch",true),false);
});
