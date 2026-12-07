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
function search(source,target,options){
 if(!source||!target)return [];
 if(connect(source,target,options))return [target];
 const ps=[source,...A,target],end=ps.length-1,open=new Set([0]),settled=new Set(),
  costs=new Map([[0,0]]),prev=new Map();
 while(open.size){
   const k=[...open].reduce((b,i)=>costs.get(b)<=costs.get(i)?b:i);
   if(k===end){
     const trail=[];for(let i=end;i>0;i=prev.get(i))trail.unshift(ps[i]);
     return trail;
   }
   settled.add(k);open.delete(k);
   for(let i=1;i<ps.length;i++){
     if(settled.has(i)||r(ps[k],ps[i])>4.12||!connect(ps[k],ps[i],options))continue;
     const d=costs.get(k)+r(ps[k],ps[i]);
     if(d<(costs.get(i)??Infinity)){costs.set(i,d);prev.set(i,k);open.add(i);}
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
