"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),L=require("../src/engine/CarriedLantern"),S=require("../src/engine/CoatShadeSpace");
const start={x:0,z:-1.05,eyeY:1.57,pitch:0,yaw:0,aspect:16/9,walkSeconds:1};
test("the wick is projected below and left of the original ray without moving the camera",()=>{
 for(const yaw of [0,1,2.2,5.8])for(const pitch of [-.6,0,.62]){
   const v={...start,pitch,yaw},p=L.pose(v,undefined,true);
   const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
   const d=[p.origin[0]-v.x,p.origin[1]-v.eyeY,p.origin[2]-v.z];
   a.ok(d[0]*cy-d[2]*sy<-.18);
   a.ok(-d[0]*sy*sp+d[1]*cp-d[2]*cy*sp<-.24);
   a.ok(d[0]*sy*cp+d[1]*sp+d[2]*cy*cp>.64);
   a.equal(v.yaw,yaw);
 }
});
test("a nearby cabinet tucks the lantern back and reduced motion holds it still",()=>{
 const v={...start,z:1.57},p=L.pose(v,S.fits,true);
 a.ok(p&&p.scale<1);
 a.ok(S.fits(p.origin[0],p.origin[2]));
 a.deepEqual(L.pose({...v,walkSeconds:63},S.fits,true).origin,p.origin);
 a.notDeepEqual(L.pose({...start,walkSeconds:63},S.fits,false).origin,L.pose(start,S.fits,false).origin);
 for(const [q,lo,hi] of [["low",60,100],["medium",105,145],["high",145,176]]){
   const on=L.mesh(p,q,true,(c,...v)=>{a.ok(c.every(k=>k>=0&&k<=1));a.equal(v.length,4);a.ok(v.flat().every(Number.isFinite));});
   const off=L.mesh(p,q,false,()=>{});
   a.equal(on-off,2);a.ok(on>lo&&on<=hi);
 }
});

test("the modeled pocket torch has clean finish bands and its source at the front face",()=>{
 const v={x:0,z:0,eyeY:1.6,yaw:0,pitch:0,aspect:16/9,walkSeconds:1},p=L.pose(v,()=>true,true,"torch");
 const high=[],low=[];L.torch(p,"high",true,(c,...a)=>high.push({c,a}));L.torch(p,"low",true,(c,...a)=>low.push({c,a}));
 a.ok(high.length>low.length&&high.length<=288);
 const lens=p.apply([0,.017,.147]);a.deepEqual(lens,p.origin);
 a.ok(high.some(v=>v.c[0]>.68&&v.a.some(x=>Math.abs(x[2]-lens[2])<.003)));
 a.equal(L.pose(v,()=>false,true,"torch"),null);
});

test("the torch shell is watertight even from behind or beside the recessed glass",()=>{
 for(const q of ["low","medium","high"]){
  const tree=new Map(),faces=[],world={apply:p=>p};
  const id=a=>a.map(v=>Math.round(v*1e7)).join(",");
  const add=(a,b)=>{const k=[id(a),id(b)].sort().join("|");tree.set(k,(tree.get(k)||0)+1);};
  const count=L.torchShell(world,q,true,(_,a,b,c,d)=>{
   for(const tri of [[a,b,c],[a,c,d]]){
    if(new Set(tri.map(id)).size!==3)continue;
    faces.push(tri);add(tri[0],tri[1]);add(tri[1],tri[2]);add(tri[2],tri[0]);
   }
  });
  a.ok(count>75&&count<=264);
  a.ok(faces.flat().some(v=>Math.abs(v[0])<1e-6&&v[1]===.017&&v[2]===-.132));
  a.ok(faces.flat().some(v=>Math.abs(v[0])<1e-6&&v[1]===.017&&v[2]===.146));
  a.equal([...tree.values()].every(n=>n===2),true,q+" has no open shell edges");
 }
});
