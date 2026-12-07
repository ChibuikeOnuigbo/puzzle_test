"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),S=require("../src/engine/FoldingScreen");
test("the same screen blocks a floor step and a sight ray without blocking the other guide",()=>{
 const p=S.pose(0),m={x:1.66,z:.97};
 a.ok(p.thickness>.1);
 a.equal(S.touches(0,m),true);a.equal(S.touches(2,m),false);
 a.equal(S.line(0,{x:1.5,z:.4},{x:1.5,z:1.4}),true);
 a.equal(S.line(0,{x:2.7,z:.4},{x:2.7,z:1.4}),false);
 a.equal(S.line(0,{x:1.5,z:1.02},{x:2.7,z:1.02}),true);
});
test("swept collision refuses to move over either body in the doorway, without making it irreversible",()=>{
 const from=S.pose(0).from;
 for(let i=0;i<1000;i++){
   const angle=.04+(i*37%977)/977*(Math.PI*.39-.08),r=.28+i%349/349*.93;
   const inSweep={x:from.x+r*Math.cos(angle),z:from.z+r*Math.sin(angle),radius:.18};
   const safe={x:-1.9,z:0,radius:.18};
   a.equal(S.canFold(0,1,[safe,inSweep]),false);
   a.equal(S.canFold(1,0,[inSweep,safe]),false);
 }
 a.equal(S.canFold(0,1,[{x:-1,z:-1,radius:.18}]),true);
 a.equal(S.canFold(1,0,[]),true);
 a.equal(S.canFold(0,2,[]),false);
});
