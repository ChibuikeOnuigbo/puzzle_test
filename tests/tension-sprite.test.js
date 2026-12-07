"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),P=require("../js/tension-sprite");
test("all 32 facing and gait frames keep eight bent legs on a single rig",()=>{
 for(let face=0;face<8;face++)for(let stride=0;stride<4;stride++){
   const pose=P.pose(face,stride,3);a.equal(pose.legs.length,8);
   for(const [i,L] of pose.legs.entries()){
     if(i)a.ok(L.depth<=pose.legs[i-1].depth);
     for(const [x,y,depth]of L.points)a.ok(x>2&&x<94&&y>5&&y<90&&Number.isFinite(depth));
   }
   a.ok(pose.drop[1]>pose.mouth[1]);a.ok(Math.abs(pose.body[0]-48)<10);
 }
 a.ok(P.pose(0).face>.95);a.equal(P.pose(4).face,0);
});
test("reduced motion keeps view direction but does not advance gait or droplet",()=>{
 const a1={position:{x:0,z:0},heading:Math.PI,moving:true,step:28};
 a.ok(P.index({x:1,z:0},a1)>=8);
 a.ok(P.index({x:1,z:0},a1,true)<8);
 a.notEqual(P.index({x:1,z:0},a1,true),P.index({x:-1,z:0},a1,true));
});
