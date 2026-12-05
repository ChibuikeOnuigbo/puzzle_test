"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/TransomSpatial");
test("a physical screen both reflects the lantern decision and blocks real movement and sight",()=>{
 const s={screen:1,joined:true};
 const p={x:1.4,z:0,area:"center"};
 for(let n=0;n<60;n++)m.walk(s,p,1,0,.25);
 a.equal(p.area,"center");a.equal(m.see(s,[1.4,0],[3.7,0]),false);
 a.equal(m.slide(s,2,[1.39,0],[2.25,.17]),"occupied");a.equal(s.screen,1);
 a.equal(m.slide(s,2,[1.39,0],[3.6,0]),"moved");
 a.equal(m.see(s,[1.4,0],[3.7,0]),true);
 for(let n=0;n<16;n++)m.walk(s,p,1,0,.1);
 a.equal(p.area,"screen-room");
});
test("neither a panel movement nor an oversized time step bypasses the protected physical sill",()=>{
 const s={screen:2,joined:true};
 for(let n=0;n<300;n++){
  const pos={x:3.2,z:0,area:"screen-room"};
  const angle=n/300*Math.PI;
  for(let i=0;i<24;i++)m.walk(s,pos,Math.sin(angle),Math.cos(angle),.7);
  a.notEqual(pos.area,"sill");a.ok(m.safe(s,[pos.x,pos.z]));
 }
 s.opened=true;
 const view={x:4.3,z:-.5,area:"screen-room"};
 for(let i=0;i<13;i++)m.walk(s,view,1,0,.1);
 a.equal(view.area,"sill");
});
test("the clue ray, physical screen, and picture at actual room coordinates share the same sightline",()=>{
 const rules=require("../src/engine/TransomWatch");
 for(let n=0;n<180;n++)for(let hood=0;hood<3;hood++)for(let screen=0;screen<3;screen++){
  const s={hood,screen};
  const b=m.beam(s,n);
  a.equal(b.illuminatesSill&&b.castsDecoyShadow,rules.authentic(s,n));
  a.ok(m.floor(s,b.sill[0],b.sill[2]));
  a.ok(m.floor(s,b.painted[0],b.painted[2]));
 }
});
test("the center track leaves the protected physical detour reachable",()=>{
 const s={screen:1,joined:true},p={x:1.1,z:0,area:"center"};
 const steps=(dx,dz,n)=>{for(let i=0;i<n;i++)m.walk(s,p,dx,dz,.1);};
 steps(0,-1,11);a.equal(p.area,"annex");
 steps(1,0,8);a.equal(p.area,"annex");
 steps(0,1,6);a.equal(p.area,"screen-room");
});

test("the drag follows the player's perspective from either approach and never wraps",()=>{
 a.equal(m.adjacentStop(1,1,Math.PI/2),2);
 a.equal(m.adjacentStop(1,1,-Math.PI/2),0);
 a.equal(m.adjacentStop(2,1,Math.PI/2),2);
 a.equal(m.adjacentStop(0,-1,Math.PI/2),0);
});
