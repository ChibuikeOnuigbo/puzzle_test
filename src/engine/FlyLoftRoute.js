/* Route solver for two height bands. Same-world route uses the actual foot
 * collider, so the actor cannot target the overhead player via their floor. */
"use strict";
const FlyLoftRoute=(K=>{
const p=(x,y,z,id)=>Object.freeze({x,y,z,id});
const ground=[p(-2.07,0,-3.06,"backstage return"),p(-2.07,0,-2.75,"stairs foot"),
 p(.78,0,-2.75,"understage aisle S"),p(.78,0,1.11,"understage aisle N"),
 p(.78,0,2.88,"loader return"),p(2.34,0,2.36,"east rigger bay"),
 p(-.92,0,-2.755,"left front reach"),p(-.83,0,.98,"left ground bypass"),
 p(2.37,0,-1.87,"east front bay")];
const upperY=K.deck.y,upper=[p(-2.06,upperY,1.51,"stairs head"),
 p(-2.06,upperY,2.56,"left walk"),p(-.23,upperY,2.66,"prompt latch"),
 p(1.98,upperY,1.73,"crank skirt"),p(1.98,upperY,2.66,"far crank"),
 p(.83,upperY,1.65,"stand left of crank cabinet")];
const A=Object.freeze([...ground,...K.steps.map((s,i)=>p(-2.06,s.y,(s.z0+s.z1)*.5,"tread-"+i)),...upper]);
const r=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y),horiz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const reach=({x,y,z})=>({x,y:y+1.53,z});
function connect(a,b,options){
 const d=horiz(a,b);if(d<.004)return Math.abs(b.y-a.y)<.011;
 let here=a;
 for(let i=1,n=Math.ceil(d/.049);i<=n;i++){
   const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n,step=K.land(here,x,z,options);
   if(!step)return false;
   here=step;
 }
 return Math.abs(here.y-b.y)<.016;
}
// Static authored contacts never move. Build their directed, body-sized
// graph once instead of rewalking up to hundreds of floor edges on every
// audio probe. Dynamic actor-to-node and node-to-target links still use
// the full footprint and height check at the current coordinates.
const memo=new Map(),edgeLimit=4.12,memoLimit=10;
function routeGraph(options){
 const {r:width=K.radius,h=K.body,maxStep=.225,drop=.226}=options??{};
 if(![width,h,maxStep,drop].every(Number.isFinite)||width<.07||width>.38||
    h<.64||h>2.04||maxStep<0||maxStep>.225||drop<0||drop>.23)return null;
 const key=[width,h,maxStep,drop].join("/");
 const old=memo.get(key);
 if(old){memo.delete(key);memo.set(key,old);return old;}
 const shape=Object.freeze({r:width,h,maxStep,drop});
 const rows=A.map((from,j)=>A.flatMap((to,k)=>{
   if(k===j)return [];
   const d=r(from,to);
   return d<=edgeLimit&&connect(from,to,shape)?[{k:k+1,d}]:[];
 }));
 const result={rows,shape};
 if(memo.size>=memoLimit)memo.delete(memo.keys().next().value);
 memo.set(key,result);return result;
}
function search(source,target,options){
 if(!source||!target||![source.x,source.y,source.z,target.x,target.y,target.z].every(Number.isFinite))return [];
 const shape=options??{};
 // A direct legal path needn't warm a body-sized graph at all.
 if(connect(source,target,shape))return [target];
 const graph=routeGraph(shape);if(!graph)return [];
 const end=A.length+1,pts=[source,...A,target],open=new Set([0]),done=new Set(),
  costs=new Map([[0,0]]),prev=new Map();
 while(open.size){
   const node=[...open].reduce((a,b)=>costs.get(a)<=costs.get(b)?a:b);
   if(node===end){
     const trail=[];for(let i=end;i>0;i=prev.get(i))trail.unshift(pts[i]);
     return trail;
   }
   open.delete(node);done.add(node);
   const from=pts[node],cache=node===0?null:graph.rows[node-1];
   const relax=(i,d)=>{
    const total=costs.get(node)+d;
    if(total<(costs.get(i)??Infinity)){costs.set(i,total);prev.set(i,node);open.add(i);}
   };
   if(cache){
    for(const {k,d} of cache)if(!done.has(k))relax(k,d);
    const d=r(from,target);
    if(!done.has(end)&&d<=edgeLimit&&connect(from,target,graph.shape))relax(end,d);
   }else for(let i=1;i<end;i++){
    const d=r(from,pts[i]);
    if(d<=edgeLimit&&connect(from,pts[i],graph.shape))relax(i,d);
   }
 }
 return [];
}
function soundTransfer(source,target){
 if(!source||!target)return 0;
 const direct=r(source,target);
 if(!K.occluded(reach(source),reach(target)))return 1/(1+direct*.19);
 const route=search(source,target,{r:.167,h:1.64});
 if(!route.length)return 0;
 let cost=0,here=source;
 for(const v of route){cost+=r(v,here);here=v;}
 const attenuation=Math.abs(source.y-target.y)>1.9?.61:.79;
 return attenuation/(1+cost*.21);
}
const mayHear=(a,b)=>soundTransfer(a,b)>.08;
return Object.freeze({ground,upper,nodes:A,connect,search,mayHear,reach,soundTransfer});
})(typeof module==="object"&&module.exports?require("./FlyLoftFloor"):FlyLoftFloor);
if(typeof module==="object"&&module.exports)module.exports=FlyLoftRoute;
