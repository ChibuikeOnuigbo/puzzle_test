"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),D=require("../src/engine/SluiceNativeStage"),
 F=require("../src/engine/SluiceFooting"),L=require("../src/engine/DreamPracticalLight"),Torch=require("../src/engine/CarriedLantern");
const bounds=verts=>Object.fromEntries(["x","y","z"].flatMap(k=>[[k+"0",Math.min(...verts.map(v=>v[k]))],[k+"1",Math.max(...verts.map(v=>v[k]))]]));
const box=g=>Object.fromEntries(["x0","x1","y0","y1","z0","z1"].map(k=>[k,g[k]]));
test("the Sluice lantern blockers match the three opaque rendered solids, not the rails",()=>{
 const all={};D.build(F.edition(1),(c,v,k)=>(all[k]??=[]).push(...v),"high");
 for(const b of D.occluders){
  const label=b.room==="culvert heads"?b.room:"fitted prop "+b.room;
  a.deepEqual(bounds(all[label]),box(b));
  const x=(b.x0+b.x1)/2,y=(b.y0+b.y1)/2;
  a.ok(L.blocked({x,y,z:b.z0-.3},{x,y,z:b.z1+.3},b));
 }
 a.deepEqual(L.solids(D.occluders),D.occluders);a.ok(D.occluders.every(b=>!b.room.includes("rail")));
});
test("the Sluice crossbar shadow moves with the actual rail and cannot block open air underneath",()=>{
 for(const phase of [0,.18,.44,.82,1]){
  const s={latchPose:phase,closed:phase===1},vertices=[];
  D.grille((c,v,k)=>{if(k==="moving crossbar")vertices.push(...v);},s);
  const b=D.shadowCrossbar(s),mid=(b.y0+b.y1)/2;
  a.deepEqual(bounds(vertices),box(b));
  const ray=y=>L.blocked({x:0,y,z:5.50},{x:0,y,z:6.1},b);
  a.equal(ray(mid),true);a.equal(ray(mid-.095),false);a.equal(ray(mid+.095),false);
 }
 a.equal(D.shadowCrossbar({closed:false}).y0,2.25);
 a.ok(D.shadowCrossbar({closed:true}).y0<1.1);
});
test("carried-light fit probes report the actual prop height without altering older 2D predicates",()=>{
 const v={x:0,z:0,eyeY:1.54,yaw:0,pitch:-.5};
 const a3=Torch.pose(v,(_x,_z,y)=>y>1.06,true,"lantern");
 a.ok(a3.scale<1&&a3.origin[1]>1.06);
 a.equal(Torch.pose(v,(x,z)=>Math.abs(x)<=1&&z<1,true,"lantern").scale,1);
});
