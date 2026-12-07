"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),L=require("../src/engine/DressingLoft"),F=require("../src/engine/FoldingScreen");
const aim=(a,b)=>({...a,yaw:Math.atan2(b.x-a.x,b.z-a.z),pitch:Math.atan2(b.y-1.57,Math.hypot(b.x-a.x,b.z-a.z))});
test("the two authored room routes and ordinary retreat are reachable in all three screen positions",()=>{
 for(let i=0;i<3;i++){
   const t=L.fresh(4,{slot:i});
   for(const p of Object.values(L.landmarks)){
     a.ok(L.footprint(t,p.x,p.z));
     a.ok(L.path(t,L.initial(),p).length);
     a.ok(L.path(t,p,L.initial()).length);
   }
   for(const p of [L.landmarks.left,L.landmarks.flank])a.ok(L.path(t,p,L.landmarks.pocket).length);
 }
});
test("an obstructed fold preserves the actor, and the visible intermediate screen remains solid",()=>{
 const v=L.landmarks.sill,t=L.fresh(1);
 t.actor.position={x:1.9,y:1.48,z:1.47};
 a.equal(L.act(t,v,"fold-next",null,true),"blocked");a.equal(t.s.slot,0);
 t.actor.position={x:1.8,y:1.48,z:-.7};
 a.equal(L.act(t,v,"fold-next"),"fold");a.equal(t.s.slot,1);
 L.tick(t,{...L.initial(),x:v.x,z:v.z},.073);
 const q=F.at(L.angle(t)),m={x:(q.from.x+q.to.x)/2,z:(q.from.z+q.to.z)/2};
 a.equal(L.footprint(t,m.x,m.z),false);
 a.equal(L.railRay(t,{x:m.x,y:1,z:m.z-.4},{x:m.x,y:1,z:m.z+.4}),false);
});
test("the scene mark tells the actual catch setting, and a bad pull or capture cannot consume Nell's schedule",()=>{
 for(let n=0;n<96;n++){
   const e=L.edition(n),t=L.fresh(n,{slot:0}),v=L.landmarks.pocket;
   a.equal(L.act(t,v,"rail"),"slack");
   a.equal(t.s.kept,false);
   a.equal(e.order[e.slot],e.proof);
   a.equal(e.order.filter(x=>x===e.proof).length,1);
   const next=L.fresh(n,{slot:e.slot});
   a.equal(L.act(next,v,"rail"),"kept");
   a.equal(L.fresh(n,next.s).s.kept,true);
   a.equal(L.act(L.fresh(n),L.initial(),"leave"),"leave");
 }
});
test("a lamp aimed at an unobstructed keeper freezes it, while the screen interrupts the ray",()=>{
 const t=L.fresh(0),a0={...L.initial(),x:1.90,z:-1.01};
 const v=aim(a0,t.actor.position);
 a.equal(L.railRay(t,{x:v.x,y:1.57,z:v.z},t.actor.position),true);
 for(let i=0;i<20;i++)L.tick(t,v,.065);
 a.equal(t.actor.frozen,true);
 a.ok(Math.abs(t.actor.position.z-.02)<.001);
 v.lamp=false;for(let i=0;i<10;i++)L.tick(t,v,.065);
 a.equal(t.actor.frozen,false);
 a.ok(t.actor.position.z<.00);
});

test("a frozen keeper remains a solid obstacle but cannot catch the player simply for getting close",()=>{
 const t=L.fresh(0),v=aim({...L.initial(),x:1.86,z:-.39},t.actor.position);
 a.equal(L.tick(t,v,.07),"");
 a.ok(t.actor.frozen);
 L.move(t,v,{forward:1},.085);
 a.ok(L.dist(v,t.actor.position)>=.31);
 v.lamp=false;
 for(let i=0;i<4;i++)a.equal(L.tick(t,v,.08),"");
 a.equal(L.tick(t,v,.08),"caught");
 a.equal(L.fresh(0,t.s).caught,false);
});
test("a known route works in both authored editions without inspecting the visible tag",()=>{
 for(let n=0;n<12;n++){
   const t=L.fresh(n),v=L.initial();t.watch=true;
   const step=k=>{
     a.ok(L.fixedMove(t,v,k));
     for(let i=0;i<640&&t.walk&&!t.caught;i++)L.fixedStep(t,v,.029);
     a.equal(t.caught,false);a.equal(t.loc,k);a.equal(t.walk,null);
   };
   for(const k of ["left","right","sill"])step(k);
   while(t.s.slot<t.s.e.slot){a.equal(L.act(t,v,"fold-next",null,true),"fold");L.fixedStep(t,v,.05);}
   step("pocket");a.equal(L.act(t,v,"rail"),"kept");a.equal(t.s.seen,false);
   for(const k of ["flank","left","start"])step(k);
 }
});

test("a keeper filling a marked station does not pin the illustrated walk or last exit",()=>{
 const t=L.fresh(1),v={...L.initial(),x:1.59,z:-.94};
 // Cover the exact nominal east landing. The player can progress away
 // from the clearance band and choose a nearby landing in the same aisle.
 t.actor.position={...L.landmarks.right,y:1.48};
 t.watch=true;
 a.ok(L.fixedMove(t,v,"right"));
 for(let i=0;i<160&&t.walk&&!t.caught;i++)L.fixedStep(t,v,.025);
 a.equal(t.caught,false);
 a.equal(t.walk,null);
 a.ok(L.path(t,v,L.landmarks.start).length);
});
