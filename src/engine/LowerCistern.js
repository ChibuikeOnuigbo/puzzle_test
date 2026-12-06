/* Coupled vessels with a fixed reservoir, drain and exactly conserved transfers. */
"use strict";
const LowerCistern=(()=>{
 const room="lowercistern",home="dryingservice";
 const choices=[[3,5,4],[4,7,5],[5,8,7],[3,7,5],[5,9,3]];
 const ops=["fill-a","fill-b","drain-a","drain-b","pour-ab","pour-ba"];
 function edition(seed){
   const n=Number(seed)>>>0,[a,b,target]=choices[(n>>>1)%choices.length];
   return {a,b,target,mirror:!!(n&1)};
 }
 function restored(raw,e){
   const a=Number.isInteger(raw?.a)&&raw.a>=0&&raw.a<=e.a?raw.a:0,
     b=Number.isInteger(raw?.b)&&raw.b>=0&&raw.b<=e.b?raw.b:0;
   return {a,b,filed:raw?.filed===true&&a===0&&b===e.target};
 }
 const ready=(s,e)=>s.a===0&&s.b===e.target;
 const linked=(a,b,enabled)=>a===room&&b===home||a===home&&b===room&&enabled===true;
 const session=(seed,raw)=>{const e=edition(seed);return {e,state:restored(raw,e),flow:null};};
 function next(s,e,id){
   let a=s.a,b=s.b,amount;
   switch(id){
     case "fill-a":a=e.a;break;
     case "fill-b":b=e.b;break;
     case "drain-a":a=0;break;
     case "drain-b":b=0;break;
     case "pour-ab":amount=Math.min(a,e.b-b);a-=amount;b+=amount;break;
     case "pour-ba":amount=Math.min(b,e.a-a);b-=amount;a+=amount;break;
     default:return null;
   }
   return a===s.a&&b===s.b?null:{a,b,filed:false};
 }
 function act(t,id){
   const s=t.state;
   if(t.flow||s.filed)return "";
   if(id==="take"&&ready(s,t.e)){s.filed=true;return "filed";}
   const target=next(s,t.e,id);
   if(!target)return "";
   const n=Math.max(Math.abs(target.a-s.a),Math.abs(target.b-s.b));
   t.flow={id,start:{...s},target,time:0,length:.24+n*.050};
   return "flow";
 }
 function drawn(t){
   const f=t.flow;
   if(!f)return [t.state.a,t.state.b];
   const p=f.time/f.length;
   return [f.start.a+(f.target.a-f.start.a)*p,f.start.b+(f.target.b-f.start.b)*p];
 }
 function tick(t,seconds){
   if(!t.flow||!Number.isFinite(seconds)||seconds<=0)return "";
   t.flow.time=Math.min(t.flow.length,t.flow.time+Math.min(.1,seconds));
   if(t.flow.time+1e-9<t.flow.length)return "";
   t.state=t.flow.target;t.flow=null;
   return ready(t.state,t.e)?"ready":"settled";
 }
 return {room,home,ops,choices,edition,restored,ready,linked,session,next,act,drawn,tick};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=LowerCistern;
