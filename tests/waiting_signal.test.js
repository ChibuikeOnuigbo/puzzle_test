"use strict";
const {test}=require("node:test"), a=require("node:assert/strict"), M=require("../src/engine/WaitingSignal");
test("1,000 street editions respect the waiting side and give actors a safe audible route",()=>{
 for(let i=0;i<1000;i++){
   const shelter=M.blocked(i), empty=1-shelter;
   for(const left of [false,true])for(const right of [false,true]){
     const input={gates:[left,right]};
     const got=M.step(input,i,M.desk,"ring");
     if(input.gates[shelter]){a.equal(got.event,"warning");a.equal(got.s.actor,null);}
     else if(input.gates[empty]){a.equal(got.s.actor,empty);a.equal(got.event,"lure");}
     else {a.equal(got.event,"muffled");a.equal(got.s.actor,null);}
     a.equal(M.linked(M.awning,M.street,true,got.s),false);
     const passed=M.step(got.s,i,M.awning,"cross");
     a.equal(M.linked(M.awning,M.street,true,passed.s),got.event==="lure");
     a.equal(M.linked(M.awning,M.home,true,passed.s),true);
     a.equal(M.linked(M.street,M.awning,true,passed.s),true);
     a.equal(M.linked(M.desk,M.awning,true,passed.s),true);
     a.equal(M.linked(M.home,M.awning,false,passed.s),false);
   }
 }
});
test("the actor can be recalled before, never during or after visiting the witness",()=>{
 const seed=4, empty=1-M.blocked(seed);
 let s=M.step({},seed,M.desk,empty).s;
 s=M.step(s,seed,M.desk,"ring").s;
 const undo=M.step(M.step(s,seed,M.desk,1-empty).s,seed,M.desk,"ring").s;
 a.equal(undo.actor,null);
 a.equal(M.step(undo,seed,M.awning,"cross").event,"guard");
 const safe=M.step(s,seed,M.awning,"cross").s;
 a.equal(safe.crossed,true);
 a.deepEqual(M.step(safe,seed,M.desk,1-empty).s,safe);
 const end=M.step(safe,seed,M.street,"witness").s;
 a.equal(end.met,true);
 a.deepEqual(M.step(end,seed,M.desk,"ring").s,end);
});
