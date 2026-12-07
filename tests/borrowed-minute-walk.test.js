"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),B=require("../src/engine/BorrowedMinute"),W=require("../src/engine/BorrowedMinuteWalk");
function line(v,x,z,s){
 const yaw=Math.atan2(x-v.x,z-v.z),count=Math.ceil(Math.hypot(x-v.x,z-v.z)/(.033*B.speed))+1;
 for(let i=0;i<count&&Math.hypot(x-v.x,z-v.z)>.012;i++){
   v.yaw=yaw;const dt=Math.min(.033,Math.hypot(x-v.x,z-v.z)/B.speed);
   W.move(s,v,{forward:1},dt);a.ok(W.fit(v.x,v.z));B.tick(s,dt,v);
 }
}
function use(s,id){
 const f=W.fittings(s).find(f=>f.name===id);a.ok(W.can(s,s.p,f),id);
 s.at=f.node;return B.action(s,id);
}
test("a walking body can't cross the real relay case, screen, walls or squeeze a full turn through the pocket",()=>{
 const s=B.session(4120),v=W.entry();
 line(v,0,3,s);a.ok(v.z<-.055&&v.z>-.14);
 a.ok(!W.fit(0,1.25));a.ok(!W.fit(.53,1.25));a.ok(W.fit(.70,1.25));
 a.ok(!W.fit(3.38,1.1));a.ok(W.fit(-2.56,-1.44));a.ok(!W.fit(-2.01,-1.44));
});
test("timed free walking uses both actual plates and the same saved witness",()=>{
 for(const seed of [4120,4121]){
   const s=B.session(seed),v=W.entry();s.p={x:v.x,z:v.z};
   const x=B.node(s.e.echo).x;
   line(v,-2.25,-.47,s);line(v,-2.25,1.36,s);
   a.equal(use(s,"takefoil"),"foil");
   line(v,-2.25,-.47,s);line(v,0,-.47,s);
   a.equal(use(s,"record"),"recording");
   line(v,x,-.47,s);line(v,x,2.5,s);
   for(let t=0;t<2.4;t+=.06)B.tick(s,.06,v);
   a.equal(use(s,"seal"),"sealed");
   line(v,x,-.47,s);line(v,0,-.47,s);
   a.equal(use(s,"play"),"playing");
   line(v,-x,-.47,s);line(v,-x,2.5,s);
   for(let t=0;t<1.0;t+=.038)B.tick(s,.038,v);
   a.equal(s.open,true);a.ok(s.ghost);
   line(v,-x,3.71,s);line(v,0,3.71,s);
   a.equal(use(s,"witness"),"witness");
   a.equal(B.session(seed,s.saved).open,true);
 }
});

test("the slit shows the print but its metal and lower panels remain opaque",()=>{
 const ray=(z,y)=>W.clear({x:-2.25,z,y},{x:2.25,z,y});
 a.equal(ray(2.50,1.57),true);
 a.equal(ray(2.435,1.57),false);
 a.equal(ray(2.50,.89),false);
 a.equal(ray(1.95,1.57),false);
 a.equal(W.fit(0,2.50),false);
});
