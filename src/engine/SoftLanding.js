// Loading leaf contact model. Dimensions are in metres.
// A front edge must end above the lower landing lip but not beyond the
// maximum safe drop. The notch secures the joint, not an exit from a room.
"use strict";
const SoftLanding=(()=>{
const marks=Object.freeze([12,20,27]);
const run=2.4,hinge=.9,catchX=1.65,seatingTolerance=.031,walkableLip=.12;
const clamp=n=>Number.isFinite(n)?Math.max(0,Math.min(marks.length-1,Math.trunc(n))):0;
const detent=i=>Math.tan(marks[clamp(i)]*Math.PI/180);
const height=(x,mark)=>hinge-x*detent(mark);
const lip=mark=>height(run,mark);
const oriented=seed=>(Number(seed)>>>0)%2;
const cue=seed=>{
 const wall=oriented(seed);
 return [0,1].map(i=>i===wall?{notch:height(catchX,1),hasWear:true}:{notch:.57,hasWear:false});
};
function test({seed,angle,catchIndex,runnerDown}){
 if(!Number.isInteger(angle)||angle<0||angle>=marks.length||!Number.isInteger(catchIndex)||catchIndex<0||catchIndex>1)return "unset";
 const support=cue(seed)[catchIndex];
 if(Math.abs(height(catchX,angle)-support.notch)>seatingTolerance)return "missed";
 const z=lip(angle);
 if(z<0||z>walkableLip)return "high";
 if(runnerDown!==true)return "slides";
 return "cross";
}
const key="soft-landing",home="servicepassage",bay="softlanding",store="softstore";
const owns=r=>r===bay||r===store;
function restore(raw){
 const angle=Number.isInteger(raw?.angle)&&raw.angle>=0&&raw.angle<marks.length?raw.angle:0;
 const catchIndex=raw?.catchIndex===0||raw?.catchIndex===1?raw.catchIndex:null;
 const cloth=raw?.cloth===true;
 const runnerDown=cloth&&raw?.runnerDown===true;
 const reached=raw?.reached===true;
 return {angle,catchIndex,cloth,runnerDown,reached,filed:reached&&raw?.filed===true};
}
function links(a,b,available,s){
 if(a===store&&b===bay||a===bay&&b===home)return true;
 if(a===home&&b===bay)return available===true;
 return a===bay&&b===store&&s.reached;
}
function act(raw,action,n,seed,room){
 const s=restore(raw);
 if(room===store&&action==="file"&&s.reached){s.filed=true;return {s,result:"filed"};}
 if(room!==bay)return {s,result:""};
 if(action==="cross"){
  const result=s.reached?"cross":test({seed,...s});
  if(result==="cross")s.reached=true;
  return {s,result};
 }
 if(s.reached)return {s,result:""};
 if(action==="unroll"&&s.cloth){s.runnerDown=!s.runnerDown;return {s,result:"rolled"};}
 if(action==="take"&&!s.cloth){s.cloth=true;return {s,result:"took"};}
 if(action==="turn"){s.angle=(s.angle+1)%marks.length;return {s,result:"turned"};}
 if(action==="catch"&&(n===0||n===1)){
  s.catchIndex=s.catchIndex===n?null:n;return {s,result:"fixed"};
 }
 return {s,result:""};
}
return {marks,run,hinge,catchX,detent,height,lip,cue,test,key,home,bay,store,owns,restore,links,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SoftLanding;
