"use strict";
// Testable gameplay draft; not installed in the live room graph.
const BlindLanding=(HouseDirector)=>{
const rooms=["stair","landing","left","right"],ways=["left","right"];
const e=(id,from,to)=>({id,from,to});
const fresh=()=>({plate:false,anchor:false,fitted:false,pose:null,observed:[],selected:null,filed:false});
function edition(seed){
  const n=Math.abs(Math.trunc(Number(seed)))||0;
  const anchor=n%3, notch=Math.floor(n/3)%3;
  return {anchor,notch,correct:(anchor-notch+3)%3,missing:ways[Math.floor(n/9)%2]};
}
function footprint(seed,rotation){
  const d=edition(seed);
  if(![0,1,2].includes(rotation))return null;
  const carried=(d.notch+rotation)%3;
  return {anchor:d.anchor,carried,overlap:carried===d.anchor};
}
function graph(s,seed,playerRoom="landing",itemLocations={},duringShift=false){
  const m=new HouseDirector({rooms,start:"stair",exit:"stair",
    critical:[{id:"plate",room:"left"},{id:"anchor",room:"right"}],
    edges:[e("home","stair","landing"),e("left-arch","landing","left"),e("right-arch","landing","right")]});
  if(s.selected){
    const collected=[s.plate?"plate":null,s.anchor?"anchor":null].filter(Boolean);
    const state={playerRoom,collected,itemLocations,visibleDoors:duringShift?s.observed:[]};
    const shift=m.tryShift({deleteRooms:[edition(seed).missing],trigger:"lookAway"},state);
    if(!shift.ok)return null;
  }
  return m;
}
function tells(s,seed,side){
  if(!s.selected||!ways.includes(side))return null;
  const snapshot=graph(s,seed);
  if(!snapshot)return null;
  const falseArch=snapshot.voids.has(side+"-arch");
  return {draft:!falseArch,localShadow:!falseArch};
}
function apply(s,seed,room,id,value){
  if(s.filed)return "ignored";
  if(room==="left"&&id==="plate"&&!s.selected){s.plate=true;return "plate";}
  if(room==="right"&&id==="anchor"&&!s.selected){s.anchor=true;return "anchor";}
  if(room==="landing"){
    if(id==="fit"&&s.plate){s.fitted=true;return "fitted";}
    if(id==="look"&&!s.selected&&Array.isArray(value)){s.observed=value.filter(x=>["left-arch","right-arch"].includes(x));return "observed";}
    if(id==="turn"&&s.fitted&&!s.selected&&[0,1,2].includes(value)){s.pose=value;return "turned";}
    if(id==="shift"&&!s.selected){
      if(!s.fitted||!s.anchor||s.pose===null)return "unready";
      if(!footprint(seed,s.pose)?.overlap)return "misaligned";
      if(!graph({...s,selected:true},seed,room,{},true))return "still-observed";
      s.selected=true;return "shifted";
    }
    if(id==="walk"&&ways.includes(value))return !graph(s,seed,room)?.reachable(room).has(value)?"missing":value;
  }
  if(id==="receipt"&&s.selected&&ways.includes(room)&&room!==edition(seed).missing){s.filed=true;return "filed";}
  return "ignored";
}
return {fresh,edition,footprint,graph,tells,apply};
};
if(typeof module!=="undefined")module.exports=BlindLanding(require("./HouseDirector"));
