"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/TideCabinet"),S=require("../src/engine/TideCabinetSpatial");
const target=id=>S.fittings.find(f=>f.name===id);
const aim=(x,z,q)=>{
  const yaw=Math.atan2(q.x-x,q.z-z),pitch=Math.atan2(q.y-1.57,Math.hypot(q.x-x,q.z-z));
  return {x,z,yaw,pitch,room:S.floor({},x,z)};
};
test("the rendered threshold admits a body on its center; near edges and solid walls do not",()=>{
 const s=M.fresh();
 let v=aim(3.16,1.10,{x:5.32,z:1.1,y:1.57});
 for(let i=0;i<120;i++)S.move(s,v,{forward:1},.05);
 a.equal(v.room,"tidecabinet");a.ok(v.x<8.14-.15&&v.x>7.94);
 for(const z of [-1.8,-.5,.45,1.74,1.9]){
   assertJamb(z);
 }
 function assertJamb(z){
   const v=aim(3.29,z,{x:7,z,y:1.57});
   for(let i=0;i<140;i++)S.move(s,v,{forward:1},.075);
   a.ok(v.x<4,"body does not walk through the lintel frame: "+z);
 }
 const from={x:3.36,y:1.57,z:1.03},to={x:4.55,y:1.57,z:1.03};
 a.ok(S.visible(s,from,to));
 a.ok(!S.visible(s,{...from,y:2.42},{...to,y:2.42}));
 a.ok(!S.visible(s,{...from,z:-.15},{...to,z:-.15}));
});
test("all cabinet controls are in actual reachable areas and do not pick through a wall",()=>{
 const s=M.fresh();
 function check(id,x,z){const q=target(id),v=aim(x,z,q);a.ok(S.fits(s,x,z));a.equal(S.pick(s,v)?.name,id);}
 check("bead",3.32,-.77);check("cup",4.72,-.91);
 s.bead=s.cup=true;check("seat",6.14,-.88);
 s.seated=true;
 for(let n=0;n<6;n++)check("flip-"+n,6.91,-.78);
 check("release",7.55,-.82);s.misses=3;check("clear",7.55,-.82);
 const v=aim(3.7,-1.3,target("cup"));
 a.notEqual(S.pick({...s,cup:false},v)?.name,"cup");
 a.deepEqual(S.resume(s,"tidecabinet",v).x,5.22);
 check("exit",1.12,1.05);
});

test("the evidence opens a physical return passage with stable jamb clearance on both sides",()=>{
 const U=require("../src/engine/UnheardFloor");
 const c=S.passage,q=U.passage;
 a.ok(Math.abs((c.Z-c.z)-(q.Z-q.z))<1e-9);
 a.ok(!S.fits({},8.55,c.center));
 a.ok(!S.visible({}, {x:7.88,y:1.6,z:c.center},{x:8.38,y:1.6,z:c.center}));
 a.ok(S.visible({filed:true},{x:7.88,y:1.6,z:c.center},{x:8.38,y:1.6,z:c.center}));
 a.ok(S.fits({filed:true},8.55,c.center));
 a.ok(!S.fits({filed:true},8.55,c.z+.03));
 a.ok(!S.fits({filed:true},8.55,c.Z-.09));
 a.equal(S.crossing({filed:true},{x:c.commit-.01,z:c.center}),false);
 a.equal(S.crossing({filed:true},{x:c.commit+.01,z:c.center}),true);
 a.equal(S.crossing({}, {x:c.commit+.01,z:c.center}),false);
 a.ok(U.fit({}, {x:-.39,z:q.center}));
 a.ok(!U.fit({}, {x:-.39,z:q.z+.09}));
 a.equal(U.crossing({x:q.commit+.04,z:q.center}),false);
 a.equal(U.crossing({x:q.commit-.04,z:q.center}),true);
});
