"use strict";

const test=require("node:test"),a=require("node:assert/strict");
const W=require("../src/preview/hand-ward");
const S=require("../src/preview/spatial");
const eye=(x,z,y=1.54)=>({x,z,y});
const view=(heading,on=true)=>{
 const x=Math.sin(heading),z=Math.cos(heading);
 return {on,right:[z,0,-x],up:[0,1,0],forward:[x,0,z],focal:[1.04,1.55],origin:[.14,-.1,.2]};
};
test("three rooms remain physically connected with either single shutter folded",()=>{
 for(const fold of [-1,0,1]){
   const visits=[[6,16]],coord=(x,z)=>[x*.22,-3.38+z*.22],ids=new Set(["6/16"]);
   a.ok(W.available(...coord(...visits[0]),fold));
   for(let pos=0;pos<visits.length;pos++){
     const [x,z]=visits[pos],o=coord(x,z);
     if(o[0]>11.5)break;
     for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
       const k=`${x+dx}/${z+dz}`,q=coord(x+dx,z+dz);
       if(ids.has(k)||!W.available(...q,fold)||!W.available(...q.map((n,i)=>(o[i]+n)/2),fold))continue;
       visits.push([x+dx,z+dz]);ids.add(k);
     }
   }
   a.ok(visits.some(p=>coord(...p)[0]>11.5),fold);
 }
});
test("a fold cannot take an actor, an uncollected approach or the final path",()=>{
 for(let seed=0;seed<1000;seed++){
   const f=seed%2,p=eye(4.15+seed%17*.027,(f?1:-1)*(1.27+(seed%33)*.035));
   a.equal(W.mayFold(f,[p],-1,-1),false);
   a.equal(W.mayFold(f,[],f,-1),false);
   a.equal(W.mayFold(f,[],-1,f),false);
   a.equal(W.mayFold(f,[eye(11,0)],1-f,1-f),true);
 }
});
test("a live case needs both physical casts, its frame, and the reversal seen across the screen",()=>{
 for(let seed=0;seed<666;seed++){
   const w=new W.Passage({seed});
   a.equal(w.act("near-hand"),false);
   Object.assign(w.p,eye(2.24,-2.59));a.ok(w.act("near-hand"));
   Object.assign(w.p,eye(11.00,2.59));a.ok(w.act("far-hand"));
   Object.assign(w.p,eye(12.08,.12));a.ok(w.act("frame"));
   const valid=[];
   for(const l of [-1,0,1])for(const r of [-1,0,1]){
     w.left=l;w.right=r;
     if(w.pressure.clear)valid.push([l,r]);
   }
   a.deepEqual(valid,[[w.pose[0],W.opposite(w.pose[1])]]);
   [w.left,w.right]=valid[0];
   Object.assign(w.p,eye(12.1,-.96));a.ok(w.act("note"));
   w.step(.03,view(Math.PI/2,false));
   a.equal(w.fold,w.side);
   a.ok(w.suspended,"a creature on the closed route waits for its return");
   const held={...w.enemy};
   for(let i=0;i<300;i++)w.step(.05,view(Math.PI/2,false));
   a.deepEqual(w.enemy,held);
   for(let i=0;i<50;i++)w.step(.05,view(Math.PI/2,false));
   a.equal(w.fold,-1);a.equal(w.suspended,false);a.ok(w.note);
 }
});
test("lit eyes stand still, a dark straight-line path uses a slow start, and rescue preserves the material",()=>{
 const p=new W.Passage(),z=-1.82;
 Object.assign(p.p,eye(4.88,z));p.nearHand=true;
 const x=p.enemy.x;
 for(let i=0;i<30;i++)p.step(.05,view(Math.PI/2));
 a.equal(p.enemy.x,x);a.equal(p.frozen,true);
 for(let i=0;i<20;i++)p.step(.05,view(Math.PI/2,false));
 a.equal(p.enemy.mode,"creeping");
 a.ok(p.enemy.x<x&&p.enemy.x>x-.57);
 for(let i=0;i<26;i++)p.step(.05,view(Math.PI/2,false));
 a.equal(p.enemy.mode,"pursuing");
 for(let i=0;i<40;i++)p.step(.05,view(Math.PI/2,false));
 a.equal(p.caught,1);a.equal(p.nearHand,true);
 a.equal(p.p.x,W.spawn.x);
 const ray=eye(6.42,2.1),target=eye(6.42,-2.1);
 a.equal(p.visible(ray,target),false,"the sculpted center partition is actual cover");
 const mover=eye(4.06,0);
 for(let i=0;i<20;i++)S.slide(mover,.18,0,(x,z)=>p.walkable(x,z));
 a.ok(mover.x<4.27-S.actorRadius+.013);
});

test("a standing watcher is solid, while a return waits for a player's body to clear",()=>{
  for(const seed of [0,1]){
    const p=new W.Passage({seed}),{x,z}=p.enemy,min=S.actorRadius+S.watcherRadius;
    Object.assign(p.p,eye(x-.78,z));
    p.frozen=true;
    for(let i=0;i<30;i++)S.slide(p.p,.05,0,(a,b)=>p.walkable(a,b));
    a.ok(p.p.x<=x-min+1e-6,"holding the beam cannot let the player walk through the body");
    a.equal(p.caught,0);
    p.fold=p.side;p.suspended=true;p.restoreAt=p.clock+.08;
    a.ok(p.walkable(x,z),"a missing watcher has no invisible collision");
    Object.assign(p.p,eye(x-.21,z));
    for(let i=0;i<24;i++)p.step(.017,view(Math.PI/2,false));
    a.ok(p.suspended,"an expired fold must not restore the body into the player");
    a.equal(p.caught,0,"restoration cannot cause a one-frame capture");
    Object.assign(p.p,eye(x-.48,z));
    p.step(.017,view(Math.PI/2,false));
    a.ok(p.suspended,"return clearance leaves a small margin beyond capture range");
    Object.assign(p.p,eye(x-.84,z));
    p.step(.017,view(Math.PI/2));
    a.equal(p.fold,-1);a.equal(p.suspended,false);
    a.equal(p.caught,0);a.equal(p.walkable(x,z),false);
  }
});
