"use strict";
const {pose,cycle}=require("../src/engine/FlyLoftDragRig"),a=require("node:assert/strict"),test=require("node:test");
test("the limping figure keeps at least one grounded foot and never advances in a frozen frame",()=>{
 for(let i=0;i<1600;i++){
   const d=i*.0199,v=pose(d);a.deepEqual(v,pose(d));a.ok(v.lead.planted||v.drag.planted);
   a.ok(v.lead.x<0&&v.drag.x>0);
   const h=pose(d+.001);
   for(const k of ["lead","drag"])if(v[k].planted&&h[k].planted)a.ok(Math.abs(v[k].z-(.001+h[k].z))<1e-7);
 }
});
test("the dragging side has visibly lower throw and loops smoothly",()=>{
 let drag=0,lead=0;
 for(let i=0;i<1000;i++){
   const v=pose(i*cycle/1000);
   drag=Math.max(drag,v.drag.lift);lead=Math.max(lead,v.lead.lift);
 }
 a.ok(drag<lead*.33);a.ok(lead>.08);
 for(const k of ["lead","drag"])a.ok(Math.abs(pose(cycle-1e-6)[k].z-pose(cycle+1e-6)[k].z)<1e-5);
});
