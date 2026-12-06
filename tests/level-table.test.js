"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const L=require("../src/engine/LevelTable");
function solve(e,seed=L.read(e,{seen:3})){
 const queue=[{s:seed,steps:[]}],known=new Set();
 while(queue.length){
  const {s,steps}=queue.shift(),key=s.at+":"+s.stamp;
  if(known.has(key))continue;known.add(key);
  for(let d=0;d<4;d++){
    const copy={...s},ev=L.act(e,copy,L.bench,"roll",d);
    if(ev?.kind==="caught")return [...steps,d];
    if(ev?.pts)queue.push({s:copy,steps:[...steps,d]});
  }
 }
 return null;
}
test("all 216 editions require connected rolls, a matching rib and a unique catch",()=>{
 const cases=new Set();
 for(let n=0;n<216;n++){
  const e=L.edition(n);cases.add([e.index,e.flip,e.ink,e.source].join(":"));
  const s=L.read(e),route=solve(e);
  assert.ok(route?.length>=5&&route.length<=12);
  assert.equal(L.visit(s,L.impression),true);assert.equal(L.visit(s,L.vest),true);
  for(const d of route){
    const start=s.at,res=L.act(e,s,L.bench,"roll",d);
    assert.equal(start,res.pts[0]);
    for(const v of res.pts){assert.ok(!e.blocks.includes(v));assert.ok(v>=0&&v<L.W*L.H);}
  }
  assert.equal(s.at,e.basins[e.source]);assert.equal(s.stamp,e.ink);
  assert.equal(L.act(e,s,L.bench,"keep").kind,"file");assert.equal(L.read(e,s).filed,true);
  const withWrongE={...e,source:1-e.source},decoy=L.read(withWrongE,{seen:3});
  for(const d of solve(withWrongE))L.act(e,decoy,L.bench,"roll",d);
  assert.equal(decoy.caught,false);assert.equal(decoy.at,e.start);assert.equal(decoy.stamp,-1);
 }
 assert.equal(cases.size,216);
});
test("wash at any stop, keep never works without both rooms",()=>{
 const e=L.edition(7),s=L.read(e,{seen:1,stamp:99,at:-1,caught:true,filed:true});
 assert.equal(s.stamp,-1);assert.equal(s.at,e.start);assert.equal(s.caught,false);
 for(const d of solve(e))L.act(e,s,L.bench,"roll",d);
 assert.equal(L.act(e,s,L.bench,"keep"),null);
 assert.equal(L.act(e,s,L.bench,"wash").kind,"wash");
 assert.deepEqual(s,{at:e.start,seen:1,stamp:-1,caught:false,filed:false});
 assert.ok(L.linked(L.vest,L.home)&&L.linked(L.bench,L.vest));assert.equal(L.linked(L.bench,L.home),false);
});
module.exports={solve};
