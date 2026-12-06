"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/FixedLanding");
const settle=t=>{for(let i=0;i<8&&t.flow;i++)F.tick(t,.1);};
test("eight editions have visually distinct marks with one exact physical setting each",()=>{
 let count=0;
 for(let seed=0;seed<8;seed++){
   const t=F.session(seed);let margin=1,answer;
   for(const left of F.taps)for(const right of F.taps)for(const bridge of [false,true]){
     const guess={left,right,bridge},gap=Math.max(...F.reads(guess).map((n,i)=>Math.abs(n-t.e.witness[i])));
     if(F.matching(guess,t.e)){a.equal(answer,undefined);answer=guess;}
     else margin=Math.min(margin,gap);
     count++;
   }
   a.ok(answer);a.ok(margin>.060);a.ok(answer.left&&answer.right);
   a.equal(F.act(t,"release"),"miss");
   for(const id of F.settings)while(t.s[id]!==answer[id]){a.equal(F.act(t,id),"flow");settle(t);}
   a.equal(F.act(t,"release"),"open");a.equal(F.act(t,"record"),"record");a.equal(F.session(seed,t.s).s.filed,true);
 }
 a.equal(count,144);
});
test("changed headers actually affect the circuit and interrupted valves do not save partial motion",()=>{
 const t=F.session(2),initial=F.drawn(t);
 a.equal(F.act(t,"bridge"),"flow");F.tick(t,.11);
 a.equal(t.s.bridge,false);a.notDeepEqual(F.drawn(t),initial);
 a.equal(F.act(t,"release"),"");a.deepEqual(F.session(2,t.s).s,t.s);
 settle(t);const joined=F.drawn(t);
 F.act(t,"left");settle(t);a.notEqual(F.drawn(t)[1],joined[1]);
 a.equal(F.session(2,{left:0,right:0,bridge:true,open:true,filed:true}).s.filed,false);
 a.ok(F.linked(F.room,F.home,false,false));a.ok(F.linked(F.proof,F.room,false,false));
 a.equal(F.linked(F.room,F.proof,true,false),false);
 a.equal(F.linked(F.home,F.room,false,true),false);
});
