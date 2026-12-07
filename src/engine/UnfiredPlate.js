/* There is one original fit, derived from two cast impressions and the
 * physical underside of the plate; no answer stored in the save. */
"use strict";
const UnfiredPlate=(()=>{
 const home="handoff",bay="sootbay",rack="ceramicrack",press="coldrange",rooms=Object.freeze([bay,rack,press]);
 const key="unfired-plate-v1",frozen=xs=>Object.freeze(xs.map(Object.freeze));
 // The positions are around the lip, in clockwise order from the collar's
 // stamped upright seam. Four feet have four distinguishable widths/cuts.
 const feet=frozen([[0,1,2,3],[0,3,1,2],[2,1,0,3]]);
 const plateNames=Object.freeze(["scored clay","pale stoneware","dark glazed"]);
 const legNames=Object.freeze(["round","forked","slotted","square"]);
 const marks=frozen([[0,-1],[1,0],[0,1],[-1,0]]);
 const wedges=Object.freeze([-.21,0,.21]);
 const ints=(n,k)=>Number.isInteger(n)&&n>=0&&n<k;
 const inRange=(n,k)=>ints(n,k)?n:-1;
 const foot=(plate,turn,at)=>feet[plate][(at-turn+4)%4];
 const editions=[];
 for(let plate=0;plate<3;plate++)for(let turn=0;turn<4;turn++){
   const pairs=[];
   for(let a=0;a<3;a++)for(let b=a+1;b<4;b++){
     const A=foot(plate,turn,a),B=foot(plate,turn,b);
     const all=feet.flatMap((_,s)=>[0,1,2,3].map(r=>[s,r]));
     if(all.filter(([x,r])=>foot(x,r,a)===A&&foot(x,r,b)===B).length===1)pairs.push([[a,A],[b,B]]);
   }
   if(!pairs.length)continue;
   const pattern=pairs[(plate+turn)%pairs.length];
   const bias=wedges[(plate+2*turn)%wedges.length];
   const worn=(plate+turn*3+2)%4;
   editions.push(Object.freeze({pattern:frozen(pattern),bias,worn,variant:editions.length}));
 }
 Object.freeze(editions);
 function edition(seed){
   const n=Number(seed);
   return editions[Number.isFinite(n)?((Math.trunc(n)%editions.length)+editions.length)%editions.length:0];
 }
 const axis=["north","east","south","west"];
 const torque=(e,wedge)=>ints(wedge,wedges.length)?e.bias-wedges[wedge]:null;
 function fit(e,s){
   if(!ints(s.plate,feet.length))return {legs:[false,false],level:false,tilt:0,ready:false};
   const legs=e.pattern.map(([at,f])=>foot(s.plate,s.turn,at)===f);
   // Same geometry shown on the model plate and the water bubble. A
   // missing support still leaves the cracked underside unseated.
   const tilt=torque(e,s.wedge),level=tilt!==null&&Math.abs(tilt)<.05;
   return {legs,tilt,level,ready:legs.every(Boolean)&&level};
 }
 function init(e,raw){
   const s={plate:inRange(raw?.plate,feet.length),turn:0,wedge:-1,pressed:false,filed:false,feedback:""};
   if(s.plate>=0){
     if(ints(raw?.turn,4))s.turn=raw.turn;
     s.wedge=inRange(raw?.wedge,wedges.length);
     if(fit(e,s).ready){
       s.pressed=raw?.pressed===true;s.filed=s.pressed&&raw?.filed===true;
     }
   }
   return s;
 }
 function linked(a,b){
   return [[home,bay],[bay,rack],[bay,press]].some(([x,y])=>x===a&&y===b||x===b&&y===a);
 }
 function act(e,s,r,id,n){
   if(s.filed)return null;
   if(id==="take"&&r===rack&&ints(n,feet.length)&&s.plate!==n){
     Object.assign(s,{plate:n,turn:0,wedge:s.wedge,pressed:false,feedback:""});
     return "take";
   }
   if(r!==press)return null;
   if(id==="turn"){
     if(s.plate<0)return "empty";
     s.turn=(s.turn+(n===-1?3:1))%4;s.pressed=false;s.feedback="";return "turn";
   }
   if(id==="wedge"&&ints(n,wedges.length)&&s.wedge!==n){
     s.wedge=n;s.pressed=false;s.feedback="";return "wedge";
   }
   if(id==="press"){
     if(s.pressed)return null;
     const m=fit(e,s);
     if(s.plate<0)return "empty";
     if(!m.legs.every(Boolean)){s.feedback="feet";return "feet";}
     if(!m.level){s.feedback="tilt";return "tilt";}
     s.pressed=true;s.feedback="";return "press";
   }
   if(id==="take-print"&&s.pressed&&fit(e,s).ready){
     s.filed=true;return "filed";
   }
   return null;
 }
 return Object.freeze({home,bay,rack,press,rooms,key,feet,plateNames,legNames,marks,wedges,axis:Object.freeze(axis),editions,edition,foot,fit,init,linked,act});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=UnfiredPlate;
