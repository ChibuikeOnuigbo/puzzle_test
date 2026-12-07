"use strict";
const a=require("node:assert/strict"),test=require("node:test"),L=require("../src/engine/LouverLoft");
function set(s,r){
  a.ok(L.adjust(s,"face",r.face));a.ok(L.adjust(s,"rack",r.rack));
  for(const peg of r.sockets){a.ok(L.adjust(s,"socket",peg));a.ok(L.stamp(s));}
}
function ready(){
  const s=L.fresh();
  a.ok(L.go(s,"rack"));a.ok(L.take(s,"casing"));a.ok(L.go(s,"entry"));
  a.ok(L.go(s,"catwalk"));a.ok(L.take(s,"shutter"));a.ok(L.go(s,"entry"));
  a.ok(L.go(s,"witness"));a.ok(L.read(s));a.ok(L.go(s,"bench"));a.ok(L.join(s));
  return s;
}
test("999 daylight editions have one fair solution; witness and forbidden gutter are both necessary",()=>{
  const sample=new Set();
  for(let seed=0;seed<999;seed++){
    const e=L.edition(seed),rows=L.candidates(e.pattern),matched=rows.filter(r=>L.matches(r,e.marks));
    a.equal(matched.length,1);a.deepEqual(matched[0],e.solution);
    a.ok(rows.filter(r=>L.pulsesMatch(r,e.marks)).length>1);
    a.ok(!L.matches({exposures:[...e.solution.exposures].reverse()},e.marks));
    sample.add(JSON.stringify([e.pattern,e.marks]));
  }
  a.ok(sample.size>=80);
});
test("proof cannot be reached from the plank until two pulls are committed; recovery keeps the actual tools",()=>{
  const seed=84,s=ready(),r=L.edition(seed).solution;
  a.equal(L.go(s,"proof"),false);a.equal(L.commit(s,seed),"unready");
  set(s,r);a.ok(L.adjust(s,"face",1-r.face));a.equal(L.commit(s,seed),"unready");
  for(const outcome of ["echo","echo","jammed"]){
    set(s,{...r,sockets:[...r.sockets].reverse()});a.equal(L.commit(s,seed),outcome);
  }
  const saved=JSON.parse(JSON.stringify(s));
  a.equal(L.adjust(saved,"rack",0),false);a.ok(L.go(saved,"recess"));a.ok(L.release(saved));
  a.deepEqual(saved.items,{casing:"fitted",shutter:"fitted"});
  a.ok(L.go(saved,"bench"));set(saved,r);a.equal(L.commit(saved,seed),"open");
  a.ok(L.go(saved,"proof"));a.ok(L.collect(saved));a.equal(L.collect(saved),false);
  a.ok(L.go(saved,"bench"));a.ok(L.go(saved,"recess"));a.ok(L.go(saved,"entry"));
});
