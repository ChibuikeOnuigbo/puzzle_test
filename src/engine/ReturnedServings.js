/* Measured tray silhouettes must fit through two different baffles. */
"use strict";
const ReturnedServings=(()=>{
 const rotations=4,key="returned-servings-v1";
 const trays=Object.freeze([
   Object.freeze({cx:-.34,cz:.05,blade:.22,width:.078}),
   Object.freeze({cx:.02,cz:-.18,blade:.26,width:.092}),
   Object.freeze({cx:.36,cz:.08,blade:.21,width:.076})
 ]);
 // [angle across the track, available half-width, longitudinal heading]
 const gates=Object.freeze([
   Object.freeze({angle:.31,half:.52,heading:0}),
   Object.freeze({angle:-.36,half:.49,heading:2})
 ]);
 const axis=(turn)=>[Math.cos(turn*Math.PI/2),Math.sin(turn*Math.PI/2)];
 function arms(plate,angle){
  const [x,z]=axis(angle),w=plate.width/2;
  return [ [plate.cx+w*z,plate.cz-w*x],
    [plate.cx-w*z,plate.cz+w*x],
    [plate.cx+plate.blade*x-w*z,plate.cz+plate.blade*z+w*x],
    [plate.cx+plate.blade*x+w*z,plate.cz+plate.blade*z-w*x] ];
 }
 function clears(positions,gate){
   const {angle,half,heading}=gates[gate],nx=Math.cos(angle),nz=Math.sin(angle);
   return trays.map((tray,i)=>arms(tray,(positions[i]+heading)%rotations)
      .every(([x,z])=>Math.abs(x*nx+z*nz)<half));
 }
 const isInt=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 function edition(seed){
   const n=Math.abs(Number.parseInt(seed,10)||0);
   const fit=[1+(n%2)*2,(n>>2)%4,1+((n>>1)%2)*2];
   return {start:[2,(n+3)%4,0],fit};
 }
 function initial(e){return {angles:e.start.slice(),station:0,seen:0,marks:0,filed:false};}
 function restore(e,value){
   const v=value??{},angles=Array.isArray(v.angles)&&v.angles.length===3&&v.angles.every(n=>isInt(n,0,3))?v.angles.slice():e.start.slice();
   const station=isInt(v.station,0,2)?v.station:0;
   const seen=isInt(v.seen,0,3)?v.seen:0,marks=isInt(v.marks,0,3)?v.marks:0;
   return {angles,station,seen,marks,filed:v.filed===true&&station===2&&seen===3&&marks===3&&e.fit.every((n,i)=>n===angles[i])};
 }
 function act(s,e,kind,n){
   if(kind==="observe"&&isInt(n,0,1)){s.seen|=1<<n;return "observed";}
   if(kind==="turn"&&isInt(n,0,2)&&!s.filed){
     s.angles[n]=(s.angles[n]+1)%rotations;return "turned";
   }
   if(kind==="roll"&&!s.filed&&(n===-1||n===1)){
     const target=s.station+n;
     if(!isInt(target,0,2))return "end-stop";
     if(!clears(s.angles,Math.min(target,s.station)).every(Boolean))return "snag";
     if(n===1)s.marks|=1<<s.station;
     s.station=target;return "rolled";
   }
   if(kind==="keep"&&s.station===2&&!s.filed){
     if(s.seen!==3||s.marks!==3||!e.fit.every((n,i)=>n===s.angles[i]))return "incomplete";
     s.filed=true;return "filed";
   }
   return "unchanged";
 }
 return Object.freeze({key,trays,gates,arms,clears,edition,initial,restore,act});
})();
if(typeof module==="object"&&module.exports)module.exports=ReturnedServings;
