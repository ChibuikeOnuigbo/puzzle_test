"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),U=require("../src/engine/UnheardFloor");
const model=n=>({...U.fresh(),edition:U.edition(n)});
const point=(id,lamp=true)=>{const p=U.point(id);return {...p,room:U.roomAt(null,p.x,p.z),yaw:0,pitch:0,aspect:1.4,lamp};};
const eye=(x,z,y=1.57)=>({x,y,z});
test("each branch fits a body, while closed thresholds, center walls and low lintels stay physical",()=>{
 const s=model(5),e=U.watch();
 assert.equal(U.shift(s,U.start,e.position,"north"),"shift");
 assert.ok(!U.clear(s,point("northDoor"),point("northCover")));
 assert.ok(!U.ray(s,eye(3,-1.86),eye(4.5,-1.86)));
 assert.ok(U.clear(s,point("southDoor"),point("southEnd")));
 assert.ok(U.ray(s,eye(3,1.86),eye(4.5,1.86)));
 assert.equal(U.shift(s,U.start,e.position,"north"),"open");
 assert.ok(U.clear(s,point("northDoor"),point("northCover")));
 assert.ok(!U.clear(s,point("northDoor"),point("northCover"),.23,2.05));
 const v=point("northCover"); v.yaw=0;
 for(let i=0;i<180;i++)U.move(s,v,{forward:1,sprint:true},1);
 assert.equal(v.room,"north");assert.ok(v.z< -1.16);
 assert.ok(U.shelter(s,point("northCover")));
 assert.equal(U.act(s,point("entry"),e.position,"out"),"out");
});
test("shutter swaps preserve all evidence, the entry, and a full alternative route",()=>{
 const s=model(172),north=point("northCover"),south=point("southEnd");
 s.samples=3;
 assert.equal(U.shift(s,U.start,south,"south"),"held");assert.equal(s.closed,null);
 assert.equal(U.shift(s,U.start,north,"south"),"shift");assert.equal(s.closed,"south");
 assert.equal(U.shift(s,U.start,north,"north"),"held");assert.equal(s.closed,"south");
 assert.equal(U.shift(s,north,U.perch,"south"),"ignored");
 assert.equal(U.shift(s,U.start,U.perch,"north"),"shift");assert.equal(s.closed,"north");
 assert.ok(U.clear(s,point("southDoor"),point("southEnd")));
 assert.equal(s.samples,3);
 assert.equal(U.shift(s,U.start,eye(3.65,1.87),"south"),"held","a shoulder at the seam blocks the swap");
});
test("384 editions require actual samples and only one record matches the mounted notch count",()=>{
 for(let n=0;n<384;n++){
   const s=model(n),e=U.watch();
   assert.equal(U.act(s,point("press"),e.position,"file0"),"ignored");
   [0,1,2].forEach(i=>{
     const v=point("pad"+i);
     assert.equal(U.advance(s,e,v,.0).sample,i);
     assert.equal(U.advance(s,e,v,.0).sample,null);
   });
   assert.equal(s.samples,7);
   assert.equal(new Set(s.edition.rhythm).size,3);
   const correct=s.edition.rhythm.indexOf(s.edition.wanted);
   assert.equal(U.act(s,point("press"),e.position,"file"+((correct+1)%3)),"wrong");
   assert.equal(U.act(s,point("press"),e.position,"file"+correct),"filed");
   assert.equal(U.restore(s).filed,true);assert.equal(U.restore({...s,samples:3}).filed,false);
 }
});
test("the keeper freezes when lit, quickens after two seconds and cannot phase through a closed gate",()=>{
 const s=model(5),e=U.watch(),v=point("pad2");
 const aim=()=>{v.yaw=Math.atan2(e.position.x-v.x,e.position.z-v.z);v.pitch=Math.atan2(e.position.y-1.57,Math.hypot(e.position.x-v.x,e.position.z-v.z));};
 aim();const at={...e.position};
 for(let i=0;i<45;i++)assert.ok(U.advance(s,e,v,.02).actor.frozen);
 assert.deepEqual(e.position,at);
 v.lamp=false;v.x=11.75;v.z=1.87;
 for(let i=0;i<38;i++)assert.equal(U.advance(s,e,v,.05).actor.pace,"creep");
 const q=U.advance(s,e,v,.15);
 assert.equal(q.actor.pace,"quickening");
 // Physical routing central wall and jamb constraints are shared with the guardian.
 const target=point("southDoor",false);
 for(let i=0;i<116;i++){
   const r=U.advance(s,e,target,.045);
   assert.ok(U.fit(s,e.position,.23,2.05));
   assert.notEqual(U.roomAt(s,e.position.x,e.position.z),"entry");
   if(r.caught)break;
 }
});
test("the unlatched dresser passage is a separate physical opening after the original record",()=>{
 const s=model(4120),center=U.serviceExit.center,p={x:.72,z:center},o={x:-.9,z:center};
 assert.ok(U.fit(s,p)); assert.ok(!U.fit(s,o)); assert.equal(U.toDresser(s,o),false);
 s.samples=7;s.filed=true;
 assert.ok(U.clear(s,p,o));
 assert.equal(U.toDresser(s,o),true);
 assert.equal(U.crossing(o),false);
 assert.equal(U.toDresser(s,{x:-.9,z:U.serviceExit.Z-.06}),false);
 assert.ok(U.crossing({x:-.91,z:U.passage.center}));
 assert.equal(U.toDresser(s,{x:-.91,z:U.passage.center}),false);
});
