"use strict";
const a=require("node:assert/strict"),test=require("node:test"),D=require("../src/preview/vault-doll-art");
test("every moving frame keeps at least one foot planted, with a smaller drag-side lift",()=>{
 const left=[],right=[];
 for(let f=0;f<6;f++){const angle=f*Math.PI/3,l=D.foot(angle,-1),r=D.foot(angle,1);a.ok(Math.min(l.lift,r.lift)<1e-8);left.push(l.lift);right.push(r.lift);}
 a.ok(Math.max(...right)<Math.max(...left));a.deepEqual(["low","medium","high"].map(D.size),[40,56,72]);
});
test("drawing distance advances only with real motion and never catches up after freezing",()=>{
 const p=D.first();
 D.pose(p,{x:0,z:1},{moving:true});D.pose(p,{x:0,z:.93},{moving:true});
 a.equal(p.frame,1);a.equal(D.heading({x:0,z:0},{x:0,z:1},p),0);
 const prev=p.distance;D.pose(p,{x:0,z:.91});a.equal(p.frame,1);a.equal(p.distance,prev);
 D.pose(p,{x:0,z:.89},{moving:true,reduced:true});a.equal(p.frame,0);
 a.ok(p.distance>prev);
 D.pose(p,{x:-2,z:-1},{moving:true});a.equal(p.distance,0);a.equal(p.frame,0);
});
