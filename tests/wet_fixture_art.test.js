"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../js/wet-fixture-art");
test("authored foot contacts project back onto the same pixel and onto the floor",()=>{
 for(const [x,y] of [[454,618],[563,619],[762,619],[873,618]]){
  const foot=M.floorPoint(x,y);a.deepEqual(M.onStage(foot),[x,y]);
  const l={...M.floorPoint(1009,573),y:2.65};
  const shaded=M.floorShadow({...foot,y:.53},l);
  a.equal(shaded.y,0);a.ok(M.onStage(shaded)[1]>y);
 }
});
test("lights directly above a leg cast to its own base; invalid optical input is rejected",()=>{
 const foot=M.floorPoint(762,619);
 a.deepEqual(M.floorShadow({...foot,y:.7},{...foot,y:2.5}),foot);
 a.throws(()=>M.floorPoint(10,400),/below the horizon/);
 a.throws(()=>M.onStage({x:0,y:0,z:0}),/behind the camera/);
 a.throws(()=>M.floorShadow({...foot,y:2},{...foot,y:1}),/Light is not above/);
});
