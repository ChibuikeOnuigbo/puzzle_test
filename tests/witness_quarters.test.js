"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/WitnessQuarters");
test("each of the three original evidence statements is necessary in 1,000 editions",()=>{
 for(let i=0;i<1000;i++){
   const e=M.edition(String(i)),sol=flags=>M.permutations.flatMap(order=>Array.from({length:8},(_,face)=>({order,face}))).filter(x=>M.satisfies(x.order,x.face,e,flags));
   a.equal(sol([true,true,true]).length,1);
   for(let j=0;j<3;j++)a.ok(sol([0,1,2].map(k=>k!==j)).length>=2);
   a.ok(e.rubbing.includes(0)&&e.rubbing.includes(1));
 }
});
test("the original clue routes can be investigated in either order; a jam never closes a return",()=>{
 for(const flip of [false,true]){
   const s=M.fresh(),n=421,e=M.edition(n),act=(id,v)=>M.action(s,id,n,v);
   if(flip){a.ok(M.move(s,"pantry"));act("ribbon");act("line");a.ok(M.move(s,"tapestry"));act("trace");}
   else{a.ok(M.move(s,"tapestry"));act("trace");a.ok(M.move(s,"pantry"));act("ribbon");act("line");}
   a.ok(M.move(s,"crossing"));a.ok(M.move(s,"workshop"));act("fork");act("join");a.ok(M.move(s,"recess"));act("prism");a.ok(M.move(s,"table"));
   for(let p=0;p<3;p++)a.equal(act("seal"),"mismatch");
   a.equal(act("seal"),"held");a.ok(M.move(s,"recess"));act("prism");a.ok(M.move(s,"workshop"));a.equal(act("recover"),"reset");
   a.ok(M.move(s,"table"));const order=M.permutations.find(x=>M.satisfies(x,e.face,e));
   act("row",order);act("face",e.face);a.equal(act("seal"),"opened");
   a.ok(M.move(s,"testimony"));a.equal(act("proof"),"filed");a.ok(M.move(s,"table"));a.ok(M.move(s,"crossing"));
 }
});
test("moving a physical card preserves its face and the same result by drag or two taps",()=>{
 const s=M.fresh(),t=M.fresh(),n=421;
 M.move(s,"table");M.move(t,"table");
 const a1=(x,v)=>M.action(s,x,n,v),a2=(x,v)=>M.action(t,x,n,v);
 a.equal(a1("flip",0),"turned");a.equal(a2("flip",0),"turned");
 a.equal(a1("pick",0),"picked");a.equal(a1("pick",2),"placed");
 a.equal(a2("swap",[0,2]),"placed");
 a.deepEqual(t,s);a.equal(s.face,1);a.equal(s.order[2],"comb");
 a.equal(a1("flip",2),"turned");a.equal(s.face,0);
 a.equal(a1("seal"),"incomplete");a.ok(!M.move(s,"testimony"));
});
test("partial or malformed older data cannot skip the independent evidence requirements",()=>{
 const s=M.restore({order:["comb","comb","bogus"],found:[],face:99,strikes:100,whole:true},"table");
 a.deepEqual(s.order,M.names);a.deepEqual(s.found,[false,false,false]);a.equal(s.face,0);
 a.equal(s.strikes,3);a.equal(M.action(s,"seal",421),"incomplete");a.ok(!M.move(s,"testimony"));
});
