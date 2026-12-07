"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/SeatRope");
const point=(x,z)=>({x,z});
const choices=Array.from({length:10},(_,i)=>i);
function prepared(seed){const s=D.prototype(seed);a.equal(D.act(s,point(.45,-1.23),"lamp"),"lit");
 a.equal(D.act(s,D.reel,"spool"),"spool");return s;}
function clip(s,a0){return D.act(s,D.frame[a0>>1].aisle,"lash",a0);}
test("every edition projects actual seeable, nonoverlapping marks which select exactly one physical solution",()=>{
 const editions=new Set();
 for(let seed=0;seed<80;seed++){
  const s=prepared(seed),under=D.frame.map(c=>D.gobo(s,c.id));
  const want=under.flatMap((v,i)=>v.kind==="painted"?[]:[i*2+v.cut]);
  a.equal(want.length,3);a.deepEqual(want,s.e.slots);editions.add(want.join(","));
  for(const [q,o] of under.entries())if(o.kind!=="painted"){
   a.equal(o.parts.length,o.cut+1);
   for(const x of o.parts)for(const v of x.where){
    a.ok(Math.abs(v.x-D.frame[q].center.x)<.16)&&a.ok(v.z>1.19&&v.z<1.37);
    a.equal(v.y,.012);
    const zBack=D.frame[q].chair[3],yBack=D.frame[q].chair[4];
    const cross=(zBack-D.lamp.z)/(v.z-D.lamp.z);
    a.ok(D.lamp.y+cross*(v.y-D.lamp.y)>yBack+.09,"the real ray clears the seat back");
    a.ok(v.z>zBack+.1,"the floor mark faces the fixed camera");
    for(const plate of [x.a,x.b])a.ok(plate.y>1.60&&plate.y<2.01,"cut bounded by its cast housing");
   }
  }
  let solutions=0;
  for(const x of choices)for(const y of choices)for(const z of choices){
   if((x>>1)>=(y>>1)||(y>>1)>=(z>>1))continue;
   const s=prepared(seed);
   for(const i of [x,y,z])a.equal(clip(s,i),"hook");
   if(D.act(s,D.latch,"test")==="aligned"){solutions++;a.equal(D.act(s,D.latch,"take"),"taken");}
   else {
    a.equal(D.act(s,D.latch,"take"),"unavailable");
    a.equal(D.act(s,D.latch,"relax"),"released");
    a.equal(clip(s,x),"unhook");
    a.equal(s.links.length,0);
   }
  }
  a.equal(solutions,1);
 }
 a.equal(editions.size,80);
});
test("the cord stays bound to real attachment points with different slack, independent of graphics",()=>{
 const s=prepared(19);
 for(const i of s.e.slots)clip(s,i);
 const before=D.cord(s),start=s.e.slots.map(D.socket);
 a.deepEqual(before[0][0],D.feed);a.deepEqual(before[0].at(-1),start[0]);
 a.ok(before[0][4].y<.99);
 a.equal(D.act(s,D.latch,"test"),"aligned");
 const taut=D.cord(s);a.equal(taut[3].at(-1).x,D.latch.x);
 a.ok(taut[0][4].y>before[0][4].y);
 for(const part of taut)for(const v of part)a.ok(v.z>=1.4);
});
test("no one-use result, no out-of-reach use and no return locked by missing evidence",()=>{
 for(const prior of [null,{kept:true},{kept:false,links:[-1,2,8],attached:true}]){
  const s=D.prototype(-8,prior);
  a.equal(D.act(s,D.home,"exit"),"apron");
  a.equal(D.act(s,D.out,"exit"),"gallery");
  a.notEqual(D.act(s,D.latch,"take"),"taken");
  a.notEqual(D.act(s,D.home,"spool"),"spool");
  a.notEqual(D.act(s,D.out,"lash",0),"hook");
 }
 const points=[D.home,point(-3.18,1.51),point(-3.18,2.30),point(-2.51,2.30),point(-1.99,2.32)];
 for(let i=1;i<points.length;i++)a.ok(D.footway(points[i-1],points[i]));
 a.ok(D.footway(point(-1.99,2.32),point(2.35,2.28)));
 a.equal(D.footway(point(-.98,2.31),point(-.98,-.15)),false);
});
test("both actual exits have a collision-free path even when the cord is taut",()=>{
 const W=require("../src/engine/SeatRopeWalk"),end={x:2.87,y:0,z:2.48};
 for(let j=0;j<80;j++){
  const s=prepared(j);
  for(const k of s.e.slots)a.equal(clip(s,k),"hook");
  a.equal(D.act(s,end,"test"),"aligned");
  for(const goal of [D.home,D.out]){
   const best=W.shortest(s,end,goal);
   a.ok(best,j+":"+goal.x);
   let at=end;for(const b of best){a.ok(D.footway(at,b,.18,s));at=b;}
  }
 }
});
test("saving and returning preserves the visible solve without requiring new input",()=>{
 const s=prepared(23),end={x:2.87,z:2.48};for(const i of s.e.slots)clip(s,i);
 a.equal(D.act(s,end,"test"),"aligned");a.equal(D.act(s,end,"take"),"taken");
 const fresh=D.prototype(23,JSON.parse(JSON.stringify(D.snapshot(s))));
 a.ok(fresh.lit&&fresh.spool&&fresh.attached&&fresh.kept);a.equal(fresh.jammed,false);
 a.deepEqual(D.cord(fresh),D.cord(s));
});
test("the original meshes keep finite depth and different tier costs on the same geometry",()=>{
 const art=require("../src/engine/SeatRopeArt"),s=prepared(4);
 for(const i of s.e.slots)clip(s,i);
 a.equal(D.act(s,D.latch,"test"),"aligned");
 const count=q=>{let n=0;const types=new Set();art.shell(s,(ink,coords,t)=>{
  n++;types.add(t);a.ok(ink.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
  a.equal(coords.length,4);
  for(const p of coords)a.ok([p.x,p.y,p.z].every(Number.isFinite));
 },q);a.ok(types.has("real projection"));a.ok(types.has("door lever"));return n;};
 a.ok(count("high")>count("medium"));
 a.ok(count("medium")>count("low"));
 let dynamic=0;art.rig(s,(c,p)=>{dynamic++;a.equal(p.length,4);});
 a.ok(dynamic<96&&dynamic>=72);
});
test("the native reticle resolves both rings at each aisle and the planted lever",()=>{
 const W=require("../src/engine/SeatRopeWalk"),s=prepared(3);
 const aim=(at,to)=>{
   const d={x:to.x-at.x,y:to.y-1.55,z:to.z-at.z};
   return {...at,eyeY:1.55,yaw:Math.atan2(d.x,d.z),pitch:Math.atan2(d.y,Math.hypot(d.x,d.z))};
 };
 for(const c of D.frame)for(const [j,u] of c.eyelets.entries()){
  const actual=W.aim(s,aim(c.aisle,u));
  a.equal(actual?.id,"ring"+(c.id*2+j));
  a.match(actual.label,/the.*-cut ring/);
 }
 for(const id of ["lamp","in","out","pull"]){
  const hit=W.objects(s).find(x=>x.id===id);
  a.equal(W.aim(s,aim(hit.foot,hit.p))?.id,id);
 }
});
test("the outer passage has a player's shoulder-width margin beside its drawer",()=>{
 const W=require("../src/engine/SeatRopeWalk");
 for(const shade of [-.04,0,.04]){
  const x=3.31+shade,s=prepared(4);
  for(const i of s.e.slots)clip(s,i);
  a.equal(D.act(s,D.latch,"test"),"aligned");
  a.ok(D.footway({x,z:2.52},{x,z:-1.10},.18,s));
  const out=W.objects(s).find(o=>o.id==="out");
  a.equal(W.aim(s,{x,y:0,z:out.p.z,yaw:Math.PI/2,pitch:0,eyeY:1.55})?.id,"out");
 }
});
