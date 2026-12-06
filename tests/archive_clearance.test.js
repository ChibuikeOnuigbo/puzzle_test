"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),M=require("../src/engine/ArchiveClearance");
const act=(s,n,i,v)=>M.operate(s,n,i,v),push=(s,i)=>act(s,"slide",i);
test("the under-bed brace catches a tall tool and records only the genuine low contact",()=>{
 const s=M.fresh();
 a.equal(act(s,"stamp"),"bare");
 for(const bad of [54,55,38.5,-1,NaN]){
   const r=act(s,"height",0,bad);
   a.equal(r,bad===54?"adjusted":"invalid");
 }
 a.equal(push(s,0),"caught");
 a.deepEqual(s.at,[0,0]);
 act(s,"height",0,37);a.equal(push(s,0),"slid");a.equal(push(s,0),"loose");
 a.equal(act(s,"stamp"),"bare");
 act(s,"height",0,38);a.equal(s.at[0],0);
 a.equal(push(s,0),"slid");a.equal(push(s,0),"contact");
 a.equal(act(s,"stamp"),"no-felt");
});
test("the real spacer requires the 33 cm sled and moving it withdraws any recorded contact",()=>{
 const s=M.fresh();act(s,"height",0,38);push(s,0);push(s,0);
 act(s,"height",1,38);push(s,1);push(s,1);a.equal(M.ready(s,1),false);
 a.equal(act(s,"felt"),"fitted");a.equal(push(s,1),"slid");a.equal(push(s,1),"caught");
 act(s,"height",1,33);push(s,1);a.equal(push(s,1),"contact");a.equal(act(s,"stamp"),"done");
 a.equal(act(s,"felt"),"removed");a.equal(s.at[1],0);a.equal(act(s,"stamp"),"no-felt");
});
