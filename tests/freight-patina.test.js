"use strict";
const test=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/FreightPatina");
const ref={axis:"x",a:-.95,b:.94,lo:.14,hi:2,fixed:-.95};
test("freight veneer stays in the actual cabinet face and uses softly interpolated known grain",()=>{
 const collect=(axis,tier,mirror=false)=>{const v=[];const count=F.paint({...ref,axis,mirror},tier,[.3,.4,.45],(p,c)=>v.push({p,c}));a.equal(v.length,count);return v;};
 const x=collect("x","high"),z=collect("z","medium"),repeat=collect("x","high"),reverse=collect("x","high",true);
 a.equal(x.length,160);a.equal(z.length,60);a.equal(collect("x","low").length,0);a.deepEqual(repeat,x);a.notDeepEqual(reverse,x);
 for(const [axis,list] of [[0,x],[2,z]])for(const {p,c} of list){
  for(const pos of p){
   a.equal(pos[axis],ref.fixed);a.ok(pos[1]>=ref.lo&&pos[1]<=ref.hi);
   a.ok(pos[axis===0?2:0]>=ref.a-.00001&&pos[axis===0?2:0]<=ref.b+.00001);
  }
  for(const c0 of c)for(const n of c0)a.ok(n>.23&&n<.55);
  for(let k=0;k<4;k++)a.ok(Math.abs(c[k][0]-c[(k+1)%4][0])<.045);
 }
});
