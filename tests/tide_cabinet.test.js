"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/TideCabinet");
test("both visible wear plates are necessary across 1,500 deterministic editions",()=>{
 const layouts=new Set();
 for(let seed=-430;seed<1070;seed++){
   const b=M.edition(seed);layouts.add(JSON.stringify(b.holes));
   const winning=M.candidates(b.holes);
   a.equal(winning.length,1);a.deepEqual(winning[0],b.target);
   a.ok(M.candidates(b.holes,0).length>1);
   a.ok(M.candidates(b.holes,1).length>1);
   a.equal(M.testRun(b,b.target.tilt).ok,true);
 }
 a.ok(layouts.size>=20);
 a.equal(M.candidates(M.fallback.holes).length,1);
});
test("a real launch needs both parts and can jam, unload, and solve without losing either",()=>{
 const s=M.fresh(),seed=4120,bench="tidecabinet",gallery="tidegallery",act=(room,id,n)=>M.act(s,seed,room,id,n).type;
 a.equal(act(bench,"release"),"ignored");
 a.equal(act(bench,"bead"),"ignored");
 a.equal(act(gallery,"bead"),"bead");a.equal(act(bench,"seat"),"ignored");
 a.equal(act(bench,"cup"),"cup");a.equal(act(bench,"seat"),"seated");
 a.equal(act(bench,"flip",-1),"ignored");
 const miss=M.testRun(M.edition(seed),s.tilt);a.equal(miss.ok,false);a.ok(miss.bad>=0);
 for(const expected of ["miss","miss","jam","ignored"])a.equal(act(bench,"release"),expected);
 a.ok(s.bead&&s.cup&&s.seated);
 a.equal(act(bench,"clear"),"clear");
 for(const [i,d] of M.edition(seed).target.tilt.entries())if(d!==s.tilt[i])a.equal(act(bench,"flip",i),"flip");
 a.equal(act(bench,"release"),"filed");
 a.equal(act(bench,"release"),"ignored");
 a.deepEqual(M.restore(s,seed),s);
 a.equal(M.restore({...s,cup:false},seed).filed,false);
 a.equal(M.restore({...s,tilt:[1,2]},seed).filed,false);
});
