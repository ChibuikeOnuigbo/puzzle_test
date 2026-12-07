"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/EchoJoint"),G=require("../src/engine/EchoJointSpatial");
test("swept sectors refuse occupied figures but leave the stationary landing open",()=>{
 const s={...M.fresh(),joined:true,pivot:0};
 a.equal(G.turn(s,"pivot",2,[{x:2,z:0}]),"occupied");
 a.equal(s.pivot,0);a.equal(G.turn(s,"pivot",2,[{x:-.6,z:1.15}]),"positioned");
 a.equal(G.floor(s,{x:-.6,z:1.15}).space,"landing");
 let p={x:-.44,z:0};for(let i=0;i<27;i++)p=G.walk(s,p,1,0,.8);
 a.ok(p.x<.13);a.equal(p.space,"landing");
});
test("every aligned three-dimensional joint has usable physical clearance at each slope",()=>{
 for(let n=0;n<1000;n++){
   const e=M.plate(n),s={...M.fresh(),secured:true,pivot:e.pivot,rise:e.rise},l=G.layout(s);
   let p={x:-.11*l.ux,z:-.11*l.uz};
   for(let i=0;i<20;i++)p=G.walk(s,p,l.ux,l.uz,.1);
   a.equal(p.space,"archive");a.ok(Math.abs(p.y-l.tip.y)<.001);
 }
});
test("interpolated joint marks move continuously and discrete controls settle on exact supports",()=>{
 for(let n=0;n<1000;n++){
   const q=M.plate(n),state={pivot:q.pivot,rise:q.rise};
   a.deepEqual(M.path(state),q.chain);
   const slide=M.path({pivot:q.pivot===0?.25:q.pivot-.25,rise:q.rise})[1];
   a.ok([slide.x,slide.y,slide.z].every(Number.isFinite));
   a.notDeepEqual(slide,q.chain[1]);
 }
});
