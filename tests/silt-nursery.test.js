"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),S=require("../src/engine/SiltNursery");
function settle(t){let why="";for(let i=0;i<70&&!why;i++)why=S.tick(t,.044);return why;}
test("readable dry paths have exactly one setting in all twelve placements, with both kinds of failed run recoverable",()=>{
 for(let seed=0;seed<12;seed++){
   let pass=0,wet=0,blind=0;
   const {origin,dry,spindle}=S.edition(seed);a.notEqual(origin,dry);a.notEqual(dry,spindle);
   for(const a1 of S.feeds)for(const b of S.feeds){
     const t=S.session(seed,{a:a1,b});
     a.equal(S.act(t,"take"),"");a.equal(S.act(t,"lift"),"bright");
     a.equal(S.act(t,"cloth"),"cloth");a.equal(S.act(t,"lift"),"start");
     a.equal(S.act(t,"a"),"");a.equal(S.act(t,"take"),"");
     const answer=settle(t);
     if(answer==="wet")wet++;
     if(answer==="blind")blind++;
     if(answer==="open"){pass++;a.equal(S.act(t,"take"),"filed");a.deepEqual(S.restore(t.s,t.e),t.s);}
     else{a.equal(t.s.out,false);a.deepEqual(S.position(t),[S.x[0],S.y[t.e.origin]]);}
   }
   a.deepEqual([pass,wet,blind],[1,6,2]);
 }
});
test("no state of the shutters or rat can lock the return; a partial run is not evidence",()=>{
 const t=S.session(0,{cloth:true});
 a.equal(S.act(t,"lift"),"start");S.tick(t,.04);
 a.equal(S.session(0,t.s).motion,null);a.equal(S.session(0,t.s).s.out,false);
 a.equal(S.linked(S.room,S.home,false),true);a.equal(S.linked(S.home,S.room,false),false);
 a.equal(S.restore({cloth:false,out:true,filed:true},t.e).filed,false);
 a.equal(S.restore({cloth:true,a:0,b:0,out:true,filed:true},t.e).filed,false);
 for(const n of [-5,Infinity,NaN])a.equal(S.tick(t,n),"");
});
