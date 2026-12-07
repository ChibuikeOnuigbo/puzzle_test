"use strict";
const t=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/CoatShade");
const stages=[M.home,...M.rooms];
const fits=(e,opts=M.clampVariants)=>opts.filter(x=>M.condition(e,x).ready);
t("four physical conditions independently disambiguate every ward fitting",()=>{
 a.equal(M.installations.length,14);
 const keys=new Set;
 for(const e of M.installations){
  const f=fits(e);
  a.equal(f.length,1);
  keys.add(JSON.stringify(f[0]));
  a.ok(M.clampVariants.filter(h=>M.condition(e,h).blocked.every(Boolean)).length>1,
    "the cable eye is necessary, not a decorative button");
  for(let i=0;i<3;i++)a.ok(M.clampVariants.filter(h=>{
    const u=M.condition(e,h);
    return u.free&&u.blocked.every((b,j)=>j===i||b);
  }).length>1,"each original light slit independently matters");
 }
 a.equal(keys.size,14);
 a.equal(new Set(M.installations.map(e=>JSON.stringify(e))).size,14);
});
t("all exits stay reciprocal and never depend on spending a coat or solving",()=>{
 for(const k of stages)for(const b of stages)a.equal(M.linked(k,b),M.linked(b,k));
 for(const k of [M.home,M.glass,M.rail])a.ok(M.linked(M.rack,k));
 a.ok(!M.linked(M.home,M.rail)&&!M.linked(M.glass,M.rail)&&!M.linked(M.rack,M.rack));
});
t("real failure and malformed Continue preserve safe recovery but cannot forge the original",()=>{
 for(let k=0;k<1000;k++){
  const e=M.edition(k),s=M.init(e,null),answer=fits(e)[0];
  a.equal(M.act(e,s,M.rack,"collect"),null);
  a.equal(M.act(e,s,M.rail,"collect"),null);
  a.equal(M.act(e,s,M.rail,"hang",answer.stop),"coat-first");
  const wrong=M.clampVariants.find(x=>M.condition(e,x).free&&!M.condition(e,x).ready);
  a.equal(M.act(e,s,M.rack,"take",wrong.coat),"take");
  a.equal(M.act(e,s,M.rail,"hang",wrong.stop),"hang");
  if(wrong.reverse)a.equal(M.act(e,s,M.rail,"flip"),"flip");
  a.equal(M.act(e,s,M.rail,"release"),"seen");
  a.equal(M.act(e,s,M.rail,"collect"),null);
  a.equal(M.init(e,{...s,latch:true,filed:true}).filed,false);
  const continued=M.init(e,s);
  a.deepEqual(continued,s);
  if(continued.coat!==answer.coat)a.equal(M.act(e,continued,M.rack,"take",answer.coat),"take");
  if(continued.stop!==answer.stop)a.equal(M.act(e,continued,M.rail,"hang",answer.stop),"hang");
  if(continued.reverse!==answer.reverse)a.equal(M.act(e,continued,M.rail,"flip"),"flip");
  a.equal(M.act(e,continued,M.rail,"release"),"release");
  a.equal(M.init(e,continued).latch,true);
  a.equal(M.act(e,continued,M.rail,"collect"),"collect");
  a.equal(M.init(e,continued).filed,true);
  a.equal(M.act(e,continued,M.rail,"flip"),null);
 }
});
