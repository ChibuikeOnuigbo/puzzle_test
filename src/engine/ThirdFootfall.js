/* Stone carries evidence even when the House removes the surface print. */
"use strict";
const ThirdFootfall=(()=>{
 const home="intervalshelter",room="thirdfootfall",ward="footfallward",key="third-footfall",washDelay=17000;
 const dirs=Object.freeze([0,1,2,3]),marks=Object.freeze(["cracked","missing","scalloped"]);
 const mod=(v,n)=>((v%n)+n)%n;
 const steps=["one","two","three"];
 function edition(seed){
   const n=(Number(seed)>>>0)%36,route=n%3,turn=1+Math.floor(n/3)%3,heel=Math.floor(n/9)%2,limp=Math.floor(n/18)%2;
   const shape=marks[mod(Math.floor(n/3)+route,3)],other=marks[(marks.indexOf(shape)+1)%3];
   const trueTrack={start:heel?"R":"L",gap:limp?"wide":"narrow",shape};
   const decoys=[{...trueTrack,gap:trueTrack.gap==="wide"?"narrow":"wide"},{...trueTrack,shape:other}];
   const paths=steps.map((_,i)=>i===route?trueTrack:decoys.shift());
   return {route,turn,paths,trueTrack};
 }
 function session(seed,v){
   const e=edition(seed),rubbing=v?.rubbing===true,angle=rubbing&&dirs.includes(v?.angle)?v.angle:0;
   const printed=rubbing&&angle===e.turn&&v?.printed===true;
   const crossed=printed&&v?.crossed===true&&v?.trail===steps[e.route];
   return {e,s:{rubbing,angle,lamp:v?.lamp===true,washes:Number.isSafeInteger(v?.washes)?Math.max(0,Math.min(3,v.washes)):0,
     printed,crossed,trail:crossed?steps[e.route]:null,spoken:crossed&&v?.spoken===true}};
 }
 function observeReturn(t,away,now){
   if(!Number.isFinite(away)||!Number.isFinite(now)||away<1||now-away<washDelay||t.s.washes>=3)return false;
   t.s.washes++;return true;
 }
 const visible=t=>!t.s.washes||t.s.lamp;
 function act(t,id,at=room){
   const s=t.s;
   if(at===ward){if(id==="read"&&s.crossed&&!s.spoken){s.spoken=true;return "read";}return "";}
   if(at!==room)return "";
   if(id==="lamp"){s.lamp=!s.lamp;return "lamp";}
   if(id==="rub"){
     if(s.rubbing)return "";
     s.rubbing=true;return "rub";
   }
   if(id==="turn"){if(!s.rubbing||s.printed)return "";s.angle=(s.angle+1)%dirs.length;return "turn";}
   if(id==="press"){
     if(s.printed)return "";
     if(!s.rubbing)return "blank";
     if(s.angle!==t.e.turn)return "pins";
     s.printed=true;return "print";
   }
   if(!steps.includes(id))return "";
   if(!s.printed)return "indistinct";
   if(!visible(t))return "dark";
   if(id!==steps[t.e.route])return "false";
   s.crossed=true;s.trail=id;return "cross";
 }
 function linked(a,b,enabled,t){
   if(a===room&&b===home||a===ward&&b===room)return true;
   if(a===home&&b===room)return enabled===true;
   return a===room&&b===ward&&t.s.crossed;
 }
 return {home,room,ward,key,washDelay,steps,marks,edition,session,act,linked,observeReturn,visible};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ThirdFootfall;
