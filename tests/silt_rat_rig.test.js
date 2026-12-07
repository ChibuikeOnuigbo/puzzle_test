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
test("the rat follows bends in each direction without full spins or idle movement",()=>{
 let left={side:1,slope:0},right=left;
 for(let i=0;i<9;i++){
  right=R.follow(17,6,right.side,right.slope,true);
  left=R.follow(-17,6,left.side,left.slope,true);
 }
 assert.equal(right.side,1);assert.equal(left.side,-1);
 assert.ok(right.slope>12&&right.slope<24);
 assert.ok(left.slope<-12&&left.slope>-24);
 assert.deepEqual(R.follow(.01,20,left.side,left.slope,true),left);
 assert.deepEqual(R.follow(25,500,left.side,left.slope,false),{side:-1,slope:0});
});
test("a released bead reaches the gutter, stays planted, and fades without using the rat's next pose",()=>{
 const seed=R.release(492,415,1,1);
 assert.equal(seed.ground,419);
 const start=R.bead(seed,0),middle=R.bead(seed,.12),ground=R.bead(seed,.28),later=R.bead(seed,.48);
 assert.ok(start.x>492&&middle.x>start.x&&middle.y>start.y&&!middle.landed);
 assert.equal(ground.landed,true);assert.equal(later.y,419);
 assert.equal(ground.x,later.x);
 assert.ok(later.alpha<ground.alpha&&later.alpha>0);
 assert.equal(R.bead(seed,1).alpha,0);
});
