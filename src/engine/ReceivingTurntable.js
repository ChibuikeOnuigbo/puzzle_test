/* Receiving annex prototype: an exposed hinged dock, not a lock code.
 * The permanent retreat and the player's safety do not depend on puzzle state. */
"use strict";
const ReceivingTurntable=(()=>{
 const key="receiving-turntable-v1",service="receivinggallery",cradle="receivingplatform",alcove="receivingalcove",home="creasedstock";
 const stops=Object.freeze([0,2*Math.PI/3,4*Math.PI/3]);
 const rims=Object.freeze(["fork","flat","round"]);
 const edges=Object.freeze([service,cradle,alcove,home]);
 const duration=.64,radius=2.107,margin=.19;
 const finite=(n,fallback)=>Number.isFinite(n)?n:fallback;
 const index=(n,m)=>((Math.trunc(finite(n,0))%m)+m)%m;
 const pickStop=n=>Number.isInteger(n)&&n>=0&&n<3;
 const pinForm=n=>rims.includes(n);
 const fresh=()=>({stop:0,spare:null,docked:false,room:service,proof:false,chock:false,resume:null});
 function pattern(seed){
   const n=index(Number(seed),6),trueStop=Math.floor(n/2),trueRim=rims[(trueStop+(n%2?1:2))%3];
   // The wearing on the stationary tread and the coupler profile are two
   // independent pieces of evidence. Another bay shares one clue, never both.
   const sockets=stops.map((angle,i)=>Object.freeze({
     angle,footprint:(i===trueStop||i===(trueStop+1)%3)?"split-wear":"paired-wear",
     rim:i===trueStop||i===(trueStop+2)%3?trueRim:rims[(rims.indexOf(trueRim)+1)%3]
   }));
   return Object.freeze({sockets:Object.freeze(sockets),trueStop,trueRim});
 }
 const atCenter=(v)=>!v||!Number.isFinite(v.x+v.z)||Math.hypot(v.x,v.z)<radius+margin;
 const clear=(s,v)=>s.room===service&&!atCenter(v);
 function pose(s){
   if(!s.resume)return stops[s.stop];
   const {sign,t}=s.resume,j=finite(t,0)/duration;
   return stops[s.stop]+sign*stops[1]*(.5-.5*Math.cos(Math.PI*j));
 }
 function step(s,dt){
   if(!s.resume||!Number.isFinite(dt)||dt<=0)return false;
   s.resume.t=Math.min(duration,s.resume.t+Math.min(dt,.120));
   if(s.resume.t<duration)return false;
   s.stop=index(s.stop+s.resume.sign,3);s.resume=null;return true;
 }
 function linked(e,s,a,b){
   if(a===b)return false;
   if((a===home&&b===service)||(a===service&&b===home))return true;
   if(s.resume||!s.docked||!s.chock)return false;
   if((a===service&&b===cradle)||(a===cradle&&b===service))return true;
   return s.stop===e.trueStop&&((a===cradle&&b===alcove)||(a===alcove&&b===cradle));
 }
 function act(e,s,verb,arg,v){
   if(verb==="walk"&&linked(e,s,s.room,arg)){s.room=arg;return "walked";}
   if(verb==="note"){
     if(s.room!==alcove||s.proof)return "unavailable";
     s.proof=true;return "recovered";
   }
   if(s.room!==service||s.resume)return "clear-the-cradle";
   if(!clear(s,v))return "out-of-the-sweep";
   if(verb==="undock"){
     s.docked=false;s.chock=false;return "free";
   }
   if(verb==="select"&&!s.docked&&pinForm(arg)){s.spare=arg;return "picked";}
   if(verb==="turn"){
     if(s.docked||s.chock)return "release-first";
     if(arg!==1&&arg!==-1)return "unavailable";
     s.resume={sign:arg,t:0};return "turning";
   }
   if(verb==="dock"){
     if(s.spare!==e.sockets[s.stop].rim)return "does-not-seat";
     s.docked=true;s.chock=true;return "seated";
   }
   return "unavailable";
 }
 function restore(e,raw){
   const s=fresh();
   if(!raw||typeof raw!=="object")return s;
   if(pickStop(raw.stop))s.stop=raw.stop;
   s.spare=pinForm(raw.spare)?raw.spare:null;
   s.docked=raw.docked===true&&s.spare===e.sockets[s.stop].rim;
   s.chock=s.docked;s.proof=raw.proof===true;
   // Cancel a torn save mid-turn back to its still-available source. If an
   // impossible save sets an occupied annex without a dock, return to gallery.
   if(raw.room===home||raw.room===service||
      (raw.room===cradle&&s.docked)||
      (raw.room===alcove&&s.docked&&s.stop===e.trueStop))s.room=raw.room;
   return s;
 }
 return Object.freeze({key,service,home,alcove,cradle,edges,stops,rims,duration,radius,margin,pattern,fresh,pose,step,linked,act,restore});
})();
if(typeof module==="object"&&module.exports)module.exports=ReceivingTurntable;
