"use strict";
const RainLane=(()=>{
 const key="rain-lane",room="rainlane",parent="paintedstreet";
 const labels=["Hoist awning","Left grate","Right grate","Left spillway","Right spillway","Letter recess"];
 const depth=[0,1,1,2,2,3], side=[null,0,1,0,1,null];
 const adjacent=Object.freeze([[1,2],[0,3],[0,4],[1,5],[2,5],[3,4]].map(Object.freeze));
 const index=n=>Number.isInteger(n)&&n>=0&&n<adjacent.length;
 const directed=n=>n===1||n===0;
 const edition=code=>[...String(code??"")].reduce((n,c)=>n^c.charCodeAt(0),0)&1;
 const covered=n=>n===0||n===5;
 function sound(n,wet){
  if(covered(n))return "cover";
  if(side[n]===wet)return "rain";
  return n===1||n===2?"clank":"crack";
 }
 const linked=(a,b,on)=>(a===parent&&b===room&&on===true)||(a===room&&b===parent);
 function restore(raw,seed){
  const lane=directed(raw?.lane)?raw.lane:edition(seed);
  const n=index(raw?.at)?raw.at:0,kept=raw?.kept===true;
  // A corrupt or older save cannot leave the actor on top of the player.
  return {at:n,lane,alert:raw?.alert===1&&!covered(n)&&!kept?1:0,kept};
 }
 function act(s,id,n){
  if(id==="spout"){
   if(s.at!==0)return "";
   s.lane=1-s.lane;s.alert=0;return "turned";
  }
  if(id==="take"){
   if(s.at!==5||s.kept)return "";
   s.kept=true;s.alert=0;return "kept";
  }
  if(id!=="step"||!index(n)||!adjacent[s.at].includes(n))return "";
  const previous=s.at,noise=sound(n,s.lane);
  if(s.kept||covered(n)||noise==="rain"||depth[n]<depth[previous]){
   s.at=n;s.alert=0;return noise==="rain"?"masked":"safe";
  }
  if(s.alert){
   s.at=0;s.alert=0;return "caught";
  }
  s.at=n;s.alert=1;return "heard";
 }
 return Object.freeze({key,room,parent,labels,adjacent,covered,sound,edition,linked,restore,act});
})();
if(typeof module==="object"&&module.exports)module.exports=RainLane;
