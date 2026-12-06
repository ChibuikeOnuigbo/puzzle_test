"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const R=require("../js/silt-rat-rig");
test("both near and far diagonals plant alternate paws while the shoulders have their own lift",()=>{
 for(let x=0;x<10*R.period;x+=.19){
  const p=R.gait(x,true);
  assert.equal(p.feet.filter(f=>Math.abs(f.ground-f.y)<1e-5).length>=2,true);
  assert.ok(p.feet.every(f=>f.y<=f.ground && f.ground-f.y<=2.95));
  assert.equal(p.feet[0].y===p.feet[3].y,true);
 }
 assert.deepEqual(R.gait(0,false),R.gait(999,false));
});
