"use strict";
const a=require("node:assert/strict"),{test}=require("node:test");
const C=require("../src/preview/cinder-court"),S=require("../src/preview/spatial");
const {Court,beam,targets:T}=C;
const at=(p,x,z)=>Object.assign(p.p,{x,z,y:1.54});
function route(p,points){
  for(const [x,z] of points){
    const origin={...p.p},n=Math.ceil(Math.hypot(x-origin.x,z-origin.z)/.06)||1;
    for(let i=1;i<=n;i++){
      const to=[origin.x+(x-origin.x)*i/n,origin.z+(z-origin.z)*i/n];
      a.ok(p.walkable(...to),"blocked walk at "+JSON.stringify(to));
    }
    at(p,x,z);
  }
}
const first=[[2.5,-2.42],[2.57,-1.61],[4.83,-1.84],[5.25,-1.53]];
const bench=[[6.97,-1.65],[7.09,-1.88],[8.12,-2.01]];
const final=[[9.22,-2.06],[10.36,-2.06],[12.76,-1.89],[12.79,-.72],[13.52,-.72]];

test("only a physically clear matching relief lifts the shutter in each of 18 editions",()=>{
 for(let seed=0;seed<18;seed++){
  for(let aim=0;aim<3;aim++)for(let mask=0;mask<3;mask++){
   const b=beam(aim,mask), x=b.end.x;
   a.equal(b.clear,aim===mask);
   a.equal(x,b.clear?C.rayEnds[aim].x:C.masks[mask][0].x0);
  }
  const p=new Court({seed});
  a.ok(!p.act("record")&&!p.act("transfer"));
  route(p,first.slice(0,1));a.ok(p.act("stamp"));
  route(p,first.slice(1));a.ok(p.canAct(T.lamp));
  route(p,bench);
  a.ok(!p.walkable(13.28,-.72));a.equal(p.visible({x:12.88,y:1.5,z:-.72},T.record),false);
  for(let aim=0;aim<3;aim++)for(let mask=0;mask<3;mask++){
   const q=new Court({seed});q.stamp=true;q.mask=mask;q.aim=aim;q.sync();at(q,8.12,-2.01);
   a.equal(q.act("transfer"),aim===mask&&aim===q.e.needle);
  }
  // Use the actual controls from their approach side, not by assigning a solution.
  route(p,[[7.09,-1.88],[6.97,-1.65],[5.25,-1.53]]);
  for(let i=0;i<3&&p.aim!==p.e.needle;i++)a.ok(p.act("lantern"));
  route(p,bench.slice(0,1));
  for(let i=0;i<3&&p.mask!==p.e.needle;i++)a.ok(p.act("mask"));
  route(p,bench.slice(1));a.ok(p.act("transfer"));
  route(p,final);a.ok(p.act("record"));a.ok(p.note);
  route(p,[...final.slice(0,-1).reverse(),...bench.slice(0,-1).reverse(),...first.slice(1).reverse(),[1.04,-2.02],[1.04,-.36]]);
  a.ok(p.act("back"));
 }
});

test("stopping at walls, moving steel and the porter uses the displayed volumes",()=>{
  const p=new Court({seed:1});
  for(const q of C.partition){
    const x=(q.x0+q.x1)/2,z=(q.z0+q.z1)/2;
    a.ok(!p.walkable(x,z));
  }
  a.ok(!S.slide({x:4.03,z:0},.90,0,(x,z)=>p.walkable(x,z)));
  a.ok(!p.walkable(p.enemy.x,p.enemy.z));
  const next=C.masks[2][0];at(p,7.39,next.z1-.025);
  a.equal(p.act("mask"),false,"the approaching shoulder vetoes the shift");
  a.equal(p.mask,1);
});

test("lit gaze freezes the porter, and a lost pursuit never confiscates the stencil",()=>{
  const p=new Court({seed:1});
  p.stamp=true;
  at(p,10.42,2.22);
  const d=Math.atan2(p.enemy.x-p.p.x,p.enemy.z-p.p.z),
    pitch=Math.atan2(p.enemy.y-p.p.y,Math.hypot(p.enemy.x-p.p.x,p.enemy.z-p.p.z)),
    view={on:true,right:[Math.cos(d),0,-Math.sin(d)],forward:[Math.sin(d)*Math.cos(pitch),Math.sin(pitch),Math.cos(d)*Math.cos(pitch)],
      up:[-Math.sin(d)*Math.sin(pitch),Math.cos(pitch),-Math.cos(d)*Math.sin(pitch)],focal:[1,1],origin:[0,0,0]};
  const before={...p.enemy};
  for(let i=0;i<25;i++)p.step(.05,view);
  a.ok(p.frozen);a.equal(p.enemy.x,before.x);a.equal(p.enemy.z,before.z);
  for(let i=0;i<40&&p.caught===0;i++)p.step(.05,{...view,on:false});
  a.equal(p.caught,1);a.ok(p.stamp);a.equal(p.p.x,.94);
});

test("the starting view contains the first stencil even in a narrow portrait lens",()=>{
 const p=new Court(),s=p.p,t=T.stamp;
 const halfWidth=1.55*800/360;
 a.ok(Math.abs(t.z-s.z)*halfWidth<(t.x-s.x)*.84,"the face is not hidden outside a 360px entry view");
 a.ok(p.visible(s,t));
 a.equal(p.act("stamp"),false,"seeing the stencil from entry does not let you take it at a distance");
});

test("the floor runner is a continuous clear approach to the actual north opening",()=>{
 const p=new Court();
 at(p,...C.entranceRun[0]);
 route(p,C.entranceRun.slice(1));
 a.ok(p.p.x>C.partition[0].x1);
 a.equal(p.walkable(4.32,-1.11),false,"nearby masonry remains solid");
});
