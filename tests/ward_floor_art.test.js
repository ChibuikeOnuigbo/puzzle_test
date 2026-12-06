"use strict";
const test=require("node:test"),a=require("node:assert/strict");
const W=require("../js/ward-floor-art");
test("only reachable quality-tier floor traces appear, with no floating vertices",()=>{
  for(const [q,n] of [["high",52],["medium",22],["low",8]]){
    for(const crossed of [false,true]){
      const pts=[];
      const count=W.draw((c,...p)=>{a.ok(c.every(v=>v>0&&v<1));pts.push(...p);},q,crossed);
      a.equal(count,n*(crossed?2:1));a.equal(pts.length,4*count);
      a.ok(pts.every(([x,y,z])=>Math.abs(x)>.95&&Math.abs(x)<2.70&&y>0&&y<.04&&z>.2&&z<3.65));
      a.equal(pts.some(([, ,z])=>z>2.94),crossed);
    }
  }
});
