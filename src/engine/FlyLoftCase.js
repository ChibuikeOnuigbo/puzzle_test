/* Nell's cue is a portable stage object, never an ordinary door key.
 * This rule model keeps its recoverable stand separate from knowledge. */
"use strict";
const FlyLoftCase=((F,B)=>{
 const signs=Object.freeze(["copper loop","twin rivets","ribbed ferrule"]);
 const V=(x,y,z,angle=0)=>Object.freeze({x,y,z,angle});
 const lower=V(-2.06,0,-2.73),upperY=F.deck.y,
  rail=Object.freeze([V(.47,upperY,2.135,Math.PI/2),V(.74,upperY,2.135,Math.PI/2),V(.93,upperY,2.135,Math.PI/2)]);
 const note=V(-.14,upperY,2.56),r=Math.PI*2;
 const near=(a,b,h=.65)=>Math.abs(a?.y-b.y)<.19&&Math.hypot(a.x-b.x,a.z-b.z)<=h;
 const rotation=x=>Math.atan2(Math.sin(x),Math.cos(x));
 function edition(seed){
   const n=Number(seed)>>>0,order=Object.freeze(signs.map((_,i)=>signs[(i+(n>>>2)%3)%3])),
      correct=(n&3)%3;
   return {order,correct,mark:order[correct]};
 }
 const moving=(p,raw)=>p&&Number.isFinite(p.angle)?p.angle:raw;
 function restore(seed,raw){
   const e=edition(seed),kept=raw?.kept===true;
   const seated=kept||raw?.seated===true;
   return {e,seated,kept,held:null,noticed:raw?.noticed===true};
 }
 function take(s,v){
   if(s.seated||s.held||!near(v,lower,.51))return "blocked";
   const pose={x:lower.x,y:lower.y,z:lower.z,angle:0};
   const lift={...pose,x:v.x,z:v.z};
   const reached=B.sweep(pose,lift);
   if(!B.clear(pose)||Math.hypot(lift.x-reached.x,lift.z-reached.z)>.005)return "blocked";
   s.held=reached;return "held";
 }
 function carry(s,from,to,turn){
   if(!s.held)return null;
   if(![from?.x,from?.y,from?.z,to?.x,to?.y,to?.z].every(Number.isFinite))return s.held;
   const dx=to.x-from.x,dz=to.z-from.z,pose=s.held;
   const prop={x:pose.x+dx,y:to.y,z:pose.z+dz,angle:(moving(pose,0)+Math.max(-.4,Math.min(.4,Number(turn)||0))+r)%r};
   const decided=B.sweep(pose,prop);
   // Do not push the body past the stalled prop. The adapter can fall back
   // to its prior position or choose a different legal branch.
   if(Math.hypot(prop.x-decided.x,prop.y-decided.y,prop.z-decided.z)>.004||
      Math.abs(rotation(prop.angle-decided.angle))>.018)return pose;
   s.held=decided;return decided;
 }
 function seat(s,v,i){
   if(!s.held||s.seated||!Number.isInteger(i)||!rail[i]||!near(v,rail[i],.62)
      ||!near(s.held,rail[i],.40)||Math.abs(rotation(s.held.angle-rail[i].angle))>.32)return "blocked";
   if(s.e.correct!==i)return "loose";
   s.held=null;s.seated=true;return "seated";
 }
 function read(s,v){
   if(!s.seated||s.kept||!near(v,note,.64))return "blocked";
   s.kept=true;return "kept";
 }
 function release(s){const had=!!s.held;s.held=null;return had;}
 const save=s=>({seated:s.seated,kept:s.kept,noticed:s.noticed});
 return Object.freeze({edition,restore,lower,rail,note,take,carry,seat,read,release,save});
})(typeof module==="object"&&module.exports?require("./FlyLoftFloor"):FlyLoftFloor,
   typeof module==="object"&&module.exports?require("./FlyLoftCueBaton"):FlyLoftCueBaton);
if(typeof module==="object"&&module.exports)module.exports=FlyLoftCase;
