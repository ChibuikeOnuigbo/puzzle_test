"use strict";
const test=require("node:test"),a=require("node:assert/strict"),R=require("../src/engine/FlyLoftRoute"),F=require("../src/engine/FlyLoftFloor");
const distance=(x,y)=>Math.hypot(x.x-y.x,x.y-y.y,x.z-y.z);
function prior(source,target,shape){
 if(R.connect(source,target,shape))return [target];
 const ps=[source,...R.nodes,target],end=ps.length-1,open=new Set([0]),settled=new Set(),
  costs=new Map([[0,0]]),prev=new Map();
 while(open.size){
   const k=[...open].reduce((a,b)=>costs.get(a)<=costs.get(b)?a:b);
   if(k===end){const path=[];for(let i=end;i>0;i=prev.get(i))path.unshift(ps[i]);return path;}
   settled.add(k);open.delete(k);
   for(let i=1;i<ps.length;i++){
    if(settled.has(i)||distance(ps[k],ps[i])>4.12||!R.connect(ps[k],ps[i],shape))continue;
    const d=costs.get(k)+distance(ps[k],ps[i]);
    if(d<(costs.get(i)??Infinity)){costs.set(i,d);prev.set(i,k);open.add(i);}
   }
 }
 return [];
}
test("cached paths equal the original swept links in either direction and at varied heights",()=>{
 for(const dimensions of [{r:.172,h:1.7},{r:.167,h:1.64},{r:.21,h:1.84},{r:.145,h:1.54},undefined]){
   for(let n=0;n<8;n++){
    const a0=R.ground[n%R.ground.length],b0=R.upper[(n*9+4)%R.upper.length];
    const x={x:a0.x+n*.006,y:a0.y,z:a0.z+n*.005},
     y={x:b0.x-n*.008,y:b0.y,z:b0.z-n*.004};
    a.deepEqual(R.search(x,y,dimensions),prior(x,y,dimensions));
    a.deepEqual(R.search(y,x,dimensions),prior(y,x,dimensions));
   }
 }
});
test("different body sizes and changed endpoints never reuse the wrong clearance",()=>{
 const origin=R.ground[4],lo={x:.91,y:F.deck.y,z:2.18},nearBrace={x:1.94,y:F.deck.y,z:2.56};
 for(let i=0;i<13;i++){
   const shape={r:.135+i*.006,h:1.64};
   a.deepEqual(R.search(origin,lo,shape),prior(origin,lo,shape));
 }
 for(const target of [lo,nearBrace]){
   const shape={r:.166,h:1.64};
   const got=R.search(origin,target,shape);a.equal(got.at(-1),target);
 }
 a.deepEqual(R.search(origin,{x:Infinity,y:0,z:0}),[]);
});
