"use strict";
const assert=require("node:assert/strict"),{test}=require("node:test"),
 S=require("../src/engine/ReturnShuntSpace"),M=require("../src/engine/ReturnShunt");
function advance(t,v,key,count=50){for(let i=0;i<count;i++)S.move(t,v,key,.07);return v;}
function aim(v,p){
 const dx=p.x-v.x,dy=p.y-v.eyeY,dz=p.z-v.z;
 return {...v,yaw:Math.atan2(dx,dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))};
}
test("a missing bay closes the same doorway for collision and visibility",()=>{
 for(const n of [0,1]){
  const e=M.edition(n),s=M.initial(S.desk),t={e,s},sign=e.live===S.east?1:-1;
  const v={...S.fresh(S.desk),x:.17,z:.01,yaw:sign*Math.PI/2};
  v.x=sign*1;advance(t,v,{forward:1},20);assert.equal(v.room,e.live);assert.ok(S.fits(s.gone,v.x,v.z));
  const out={...v,x:sign*1};s.gone=e.live;advance(t,out,{forward:1},75);
  assert.ok(sign*out.x<2.62-S.radius+.003);assert.equal(out.room,S.desk);
  const wall=S.geom(s.gone).walls.find(w=>w.x0===sign*2.62&&w.z0<0&&w.z1>0);
  assert.ok(wall);assert.ok(S.ray([sign*1,1,0],[sign*5,1,0],wall));
 }
});
test("a protected jamb counts as its chamber before the player crosses its edge",()=>{
 for(const [sign,room] of [[1,S.east],[-1,S.west]]){
  assert.equal(S.area(null,{x:sign*2.51,z:0}),room);
  assert.equal(S.area(room,{x:sign*2.51,z:0}),S.desk);
 }
});
test("the central levers need a turned view; real wooden cover needs the baffle",()=>{
 const s=M.initial(S.desk),e=M.edition(27);
 const v={...S.fresh(S.desk),x:-.48,z:-.74,aspect:16/9},p=S.points.find(p=>p.id==="trip");
 assert.ok(S.shutView(s,aim(v,p)));assert.equal(S.pick({s,e},aim(v,p)).name,"trip");
 assert.equal(S.shutView(s,{...v,yaw:Math.atan2(2.62-v.x,0-v.z),pitch:.0}),false);
 assert.ok(S.sheltered({...S.fresh(S.cover),x:.28,z:4.91,duck:true}));
 assert.equal(S.sheltered({...S.fresh(S.cover),x:1.21,z:4.91,duck:true}),false);
 assert.equal(S.sheltered({...S.fresh(S.cover),x:.28,z:4.91,duck:false}),false);
 const file=S.points.find(x=>x.id==="file");
 Object.assign(s,{sheet:true,checkedReturn:true,phase:"echo-returned",room:S.cover,gone:null});
 assert.notEqual(S.pick({s,e},aim({...S.fresh(S.cover),x:.52,z:3.85},file))?.name,"file","no reach through the felt");
});
test("sampled high speed and finite jumps cannot tunnel through the shared solids",()=>{
 let r=10621;
 const n=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)>>>20)/4096;
 for(const gone of [null,S.east,S.west])for(let loop=0;loop<100;loop++){
  const s=M.initial(S.desk),v=S.fresh(S.desk);s.gone=gone;
  for(let i=0;i<100;i++){
   S.move({s},v,{turn:(n()-.5)*2.8,forward:(n()-.5)*2,strafe:(n()-.5)*2,sprint:n()>.2},10*n());
   assert.ok(S.fits(gone,v.x,v.z));
   assert.notEqual(v.room,gone||"off");
  }
 }
});
