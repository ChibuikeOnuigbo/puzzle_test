"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),M=require("../src/engine/still-life.js");
test("each observation alone stays ambiguous but the anchored shuffle has exactly one answer",()=>{
 for(let seed=0;seed<1000;seed++){
  const e=M.edition(seed);
  const solutions=keys=>M.props.filter(p=>{
   const out=M.turn(e.start,e.start.indexOf(p),e.dir);
   return keys.every(k=>out[e.clues[k].slot]===e.clues[k].prop);
  });
  a.deepEqual(solutions(M.marks),[e.anchor]);
  for(const clue of M.marks)a.ok(solutions([clue]).length>1);
  a.notDeepEqual(e.free,e.start);
 }
});
test("moving away, fitting both tools, recovery and evidence are independent",()=>{
 const e=M.edition(93);let s=M.fresh(e);
 const doIt=(name,arg)=>{const r=M.apply(e,s,name,arg);s=r.state;return r.notice;};
 const leave=()=>{doIt("travel","corridor");doIt("travel","workshop");};
 a.equal(doIt("impress"),"incomplete");
 for(const part of M.parts)doIt("take",part);
 doIt("join");a.equal(doIt("pin",e.anchor),"idle");
 leave();a.deepEqual(s.scene,e.free);
 for(const clue of M.marks)doIt("inspect",clue);
 for(let i=0;i<3;i++){
  doIt("pin",M.props.find(p=>p!==e.anchor));
  leave();a.equal(doIt("impress"),i===2?"jammed":"wrong");
  a.equal(doIt("inspect","scar"),"look");
  a.equal(s.strikes,i+1);
 }
 const jammed=[...s.scene];leave();a.deepEqual(s.scene,jammed);a.equal(s.jammed,true);
 a.equal(doIt("release"),"released");a.deepEqual(s.parts,M.parts);a.deepEqual(s.seen,M.marks);
 doIt("pin",e.anchor);a.equal(doIt("impress"),"incomplete");
 leave();a.equal(doIt("impress"),"filed");a.equal(s.proved,true);
});
