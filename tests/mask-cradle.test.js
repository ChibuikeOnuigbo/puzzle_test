"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/MaskCradle");
const span=(x,y,z)=>({x,y,z});
test("each face can be fitted only to its physical, asymmetric bracket; wrong hands get their prop back",()=>{
 for(let seed=0;seed<1280;seed++){
  const w=D.fresh(Math.imul(35121,seed)),right=w.e.arrangement.indexOf(w.e.proper),
     j=(right+1)%3,foot=D.pegs[j].foot;
  a.equal(D.acquire(w,j,foot),true);
  a.ok(["edge holds","turn the face"].includes(D.seat(w,D.reach)));
  a.equal(D.returnToPeg(w,j,foot),true);
  a.equal(D.acquire(w,right,D.pegs[right].foot),true);
  for(let k=0;k<w.e.angle;k++){
   a.equal(D.rotate(w,1,D.reach),true);a.equal(D.seat(w,D.reach),"not reached");
   for(let z=0;z<8;z++)D.tick(w,.05);
  }
  a.equal(D.seat(w,D.reach),"seated");
  a.equal(D.claim(w,D.home),false);
  a.equal(D.claim(w,D.reach),true);
  a.deepEqual(D.save(D.fresh(Math.imul(35121,seed),D.save(w))),D.save(w));
 }
});
test("nearest aperture clips the reflected witness properly and preserves vertical alignment",()=>{
 const o=span(0,1.40,2.0),n=span(0,0,-1);
 for(let i=0;i<600;i++){
  const q=span(-.45+i%9*.1,1.32+i%5*.05,.85+i%6*.04),p=span(-.5+i%7*.15,1.46,.5);
  const r=D.opening(p,q,o,n);a.ok(r);a.ok(Math.abs(r.z-o.z)<1e-10);
  const v=D.reflected(D.reflected(q,o,n),o,n);a.ok(Math.hypot(v.x-q.x,v.y-q.y,v.z-q.z)<1e-9);
  a.equal(D.opening(span(9,p.y,p.z),q,o,n),null);
 }
});
test("shadow-sized fixtures are not walk-through; both protected returns and shelf reach remain available",()=>{
 const a0=D.home,b0=D.out;
 a.equal(D.corridor(a0,b0),true);
 a.equal(D.corridor(D.reach,span(1.47,0,1.07)),false);
 for(const p of D.pegs)a.equal(D.corridor(a0,p.foot),true);
 const w=D.fresh(17);
 a.equal(D.exit(w,a0),"apron");a.equal(D.exit(w,b0),"wardrobe");
 a.equal(D.claim(w,D.reach),false);
});
test("the face mesh carries its same two wear marks, shades real depth and has bounded detail tiers",()=>{
 const R=require("../src/engine/MaskRelief");
 for(let i=0;i<3;i++){
  const cold=R.mesh(i,"low"),rich=R.mesh(i,"high"),moved=R.mesh(i,"high",span(4,.85,2),Math.PI/2);
  a.ok(rich.length>cold.length*3&&rich.length<1500);
  const held=R.mesh(i,"heldHigh");
  a.ok(held.length<420,"held finish leaves space for the live reflection");
  a.ok(held.some(f=>f.kind==="reverse")&&held.some(f=>f.kind==="rolled edge"));
  for(const f of rich.filter(f=>f.kind==="plaster"))a.ok(f.palette.length===4&&f.palette.every(c=>c.every(n=>n>=0&&n<=1)));
  const pure=R.pigment(i,.041,.032,1);
  a.deepEqual(pure,R.pigment(i,.041,.032,767),"finish has no cell-index speckle");
  a.ok(Math.max(...pure.map((n,c)=>Math.abs(n-R.pigment(i,.0411,.032)[c])))<.003);
  const front=held.find(f=>f.kind==="plaster"),back=held.find(f=>f.kind==="reverse");
  a.ok(Number.isFinite(front.face[0].z)&&Number.isFinite(back.face[0].z));
  const worn=faces=>faces.filter(f=>f.kind==="flaked brass");
  a.equal(worn(cold).length,6);a.equal(worn(rich).length,6);
  a.equal(worn(moved).length,6);
  for(const [j,r] of worn(rich).entries())for(const [k,p] of r.face.entries()){
   const target=D.posed(span(4,.85,2),Math.PI/2,p),draw=worn(moved)[j].face[k];
   a.ok(Math.hypot(target.x-draw.x,target.y-draw.y,target.z-draw.z)<1e-10);
  }
  const face=rich.flatMap(a=>a.face);
  a.ok(Math.max(...face.map(p=>p.z))>.15);
  a.ok(Math.min(...face.map(p=>p.z))<.04);
 }
});
test("the angled glass shows both real contacts without letting a mark spill past the glass",()=>{
 const R=require("../src/engine/MaskReflection"),V=(x,y,z)=>({x,y,z});
 for(let k=0;k<120;k++){
  const w=D.fresh(k*90321),c=R.check(w,R.eyePoint);
  a.equal(c.length,2);
  for(const mark of c){
    a.ok(mark.seen,JSON.stringify(mark));
    const {x,y,z}=mark.hit,r=R.plane,d=(x-r.x)*R.normal.x+(z-r.z)*R.normal.z;
    a.ok(Math.abs(d)<1e-8);a.ok(Math.abs(y-r.y)<.44);
  }
  a.equal(R.check(w,R.eyePoint,()=>false).some(m=>m.seen),false);
  a.equal(R.check(w,V(-1.5,0,2.7)).some(m=>m.seen),false);
 }
});
test("a crossing relief polygon is clipped even when none of its original corners are inside the glass",()=>{
 const R=require("../src/engine/MaskReflection"),O=R.plane,eye=R.eyePoint;
 const source=(x,y)=>({x:O.x+R.right.x*x+R.normal.x*.87,y:O.y+y,z:O.z+R.right.z*x+R.normal.z*.87});
 const p=R.body(D.fresh(42),eye,[source(-2,-2),source(2,-2),source(2,2),source(-2,2)]);
 a.ok(p.length>=4);
 for(const o of p){
  a.ok(Math.abs(o.along)<=.510000001);
  a.ok(Math.abs(o.near.y-O.y)<=.440000001);
 }
});
test("fixed footpaths and free-step updates cannot shortcut across the visible table",()=>{
 const F=require("../src/engine/MaskFloor"),A=D.home,B=D.out,sizes=[.14,.17,.20,.26];
 for(const r of sizes){
  for(const a0 of F.graph)for(const b of F.graph){
   const route=F.route(a0,b,r);a.ok(route);
   let q=a0;for(const p of route){a.ok(D.corridor(q,p,r));q=p;}
  }
 }
 const v={...D.reach,yaw:0,pitch:0};
 for(let i=0;i<45;i++)F.move(v,{forward:1},.075);
 a.ok(v.z<D.table.z0-.175);
 let w=D.fresh(13);const pre=F.targets(w);
 a.ok(pre.some(t=>t.to==="ghostapron"&&D.exit(w,A)==="apron"));
 a.ok(pre.some(t=>t.to==="scenerydock"&&D.exit(w,B)==="wardrobe"));
});
test("the live route uses one walking click per move and saves only a physically fitted slip",()=>{
 const W=require("../src/engine/MaskWalk");
 for(const seed of [15,34,47,99,863]){
  const w=W.fresh(seed),p=w.view,right=w.core.e.arrangement.indexOf(w.core.e.proper);
  const act=id=>{
   a.ok(W.queue(w,p,id),id);let o={};
   for(let i=0;i<480&&w.job;i++)o=W.advance(w,p,.035);
   a.equal(w.job,null,id);return o;
  };
  const out=W.props(w).filter(d=>d.to);
  a.deepEqual(out.map(q=>q.to).sort(),["ghostapron","scenerydock"]);
  a.equal(W.use(w,p,"take").found,undefined);
  a.equal(act("peg"+right).save,true);
  for(let i=0;i<w.core.e.angle;i++){
    a.equal(act("angle").moving,true);
    for(let j=0;j<12;j++)W.advance(w,p,.05);
  }
  a.equal(act("fit").save,true);
  a.equal(act("take").found,true);
  a.equal(W.fresh(seed,W.save(w)).core.collected,true);
  a.equal(act("wardrobe").to,"scenerydock");
 }
});
test("the cast follows the player's own camera hand until it reaches the cradle",()=>{
 const W=require("../src/engine/MaskWalk"),c=D.fresh(34);
 const start=W.displayPose(c,{...D.home,eyeY:1.53,yaw:0}),moved=W.displayPose(c,{...D.home,x:D.home.x+.3,z:D.home.z+.8,eyeY:1.53,yaw:0});
 a.ok(Math.abs(moved.origin.x-start.origin.x-.3)<1e-8);
 a.ok(Math.abs(moved.origin.z-start.origin.z-.8)<1e-8);
 const at=W.displayPose(c,D.reach);
 a.equal(at.origin.x,D.cradle.x);
 c.fitted=true;
 a.deepEqual(W.displayPose(c,D.home),at);
});

test("the held mask stays clear of the table, racks and walls even in cramped corners",()=>{
 const W=require("../src/engine/MaskWalk"),c=D.fresh(7);
 let kept=0,tucked=0;
 for(let i=0;i<3;i++){
  c.held=i;
  for(let x=-3.30;x<3.35;x+=.19)for(let z=-2.44;z<2.78;z+=.22){
   if(!D.corridor(span(x,0,z),span(x,0,z))||Math.hypot(x-D.reach.x,z-D.reach.z)<.4)continue;
   for(let yaw=0;yaw<6.28;yaw+=.42){
    const p=W.displayPose(c,{x,z,yaw,eyeY:1.53});
    if(!p){tucked++;continue;}
    kept++;a.equal(W.handFits(p.origin,p.yaw),true);
   }
  }
 }
 a.ok(kept>25000&&tucked>5);
});
