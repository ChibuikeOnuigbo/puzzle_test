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
 const view={x:3.2,z:0,area:"screen-room"};
 for(let i=0;i<20;i++)m.walk(s,view,1,0,.1);
 a.equal(view.area,"screen-room");
 a.ok(view.x<3.75,"the first dividing wall stops a straight sprint");
 const reach=(x,z)=>{
  for(let i=0;i<300;i++){
   const dx=x-view.x,dz=z-view.z,n=Math.hypot(dx,dz);
   if(n<.026)break;
   m.walk(s,view,dx/n,dz/n,Math.min(.035,n/4.25),4.25);
  }
  a.ok(Math.hypot(view.x-x,view.z-z)<.04,JSON.stringify(view));
 };
 reach(3.3,1.36);reach(4.55,1.36);reach(4.55,-1.15);
 reach(6.47,-1.15);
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

test("a real partition interrupts gaze, but it does not make the watcher phase through it",()=>{
 const s={screen:2,joined:true,opened:true},from=[3.67,0],behind=[4.50,0];
 a.equal(m.see(s,from,behind),false);
 a.equal(m.see(s,[3.65,1.45],[4.55,1.45]),true);
 for(const w of m.partitions)a.equal(m.safe(s,[(w.x0+w.x1)/2,(w.z0+w.z1)/2]),false);
 const waypoint=m.waypoint(s,from,behind);
 a.notDeepEqual(waypoint,behind);
 a.ok(waypoint[1]>.95,"the watcher routes around the same north end");
 a.ok(m.safe(s,waypoint));
});
test("the walker cannot push through a frozen watcher, and old overlaps can separate",()=>{
 const s={screen:2,opened:true},blocker=[3.69,.06],view={x:3,z:.68,area:"screen-room"};
 const from={...view},dx=blocker[0]-view.x,dz=blocker[1]-view.z;
 for(let i=0;i<65;i++)m.walk(s,view,dx,dz,.05,3.6,blocker);
 a.ok(Math.hypot(view.x-blocker[0],view.z-blocker[1])>=m.clearance);
 const at={...view};
 for(let i=0;i<10;i++)m.walk(s,view,-dx,-dz,.044,1.82,blocker);
 a.ok(Math.hypot(view.x-at.x,view.z-at.z)>.48);
 const old={x:3.69,z:.06,area:"screen-room"};
 m.walk(s,old,-1,0,.1,1.8,blocker);
 a.ok(old.x<3.61);
 a.ok(m.bodyOccludes(from,{x:3.50,z:.68},[1,0,0],1.5));
 a.equal(m.bodyOccludes(from,{x:3.5,z:1.6},[1,0,0],1.5),false);
});
