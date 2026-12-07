// Two people, two sides of a freight shutter. The witness follows across firm
// treads, then holds the floor lever while the player reaches the wall release.
"use strict";
const FootstepWitness=(()=>{
 const key="footstep-witness",home="officegallery",floor="footstepfloor",window="footstepwindow",store="footstepstore";
 const owns=r=>r===floor||r===window||r===store;
 const lane=(row,seed)=>((Number(seed)>>>0)^(row===1?1:0))&1;
 const restore=raw=>{
  const step=Number.isInteger(raw?.step)&&raw.step>=0&&raw.step<=2?raw.step:0;
  const stayed=step===2&&raw?.stayed===true;
  const released=stayed&&raw?.released===true;
  return {step,stayed,released,filed:released&&raw?.filed===true};
 };
 function links(a,b,available,s){
  if(a===floor&&b===home||a===window&&b===floor||a===store&&b===window)return true;
  if(a===home&&b===floor)return available===true;
  if(a===floor&&b===window)return true;
  return a===window&&b===store&&restore(s).released;
 }
 function act(raw,room,op,n,seed){
  const s=restore(raw);
  if(room===floor&&op==="step"&&!s.stayed&&s.step<2&&(n===0||n===1)){
   if(n!==lane(s.step,seed)){s.step=0;return {s,result:"rattle"};}
   s.step++;
   return {s,result:"follow"};
  }
  if(room===floor&&op==="hold"&&s.step===2&&!s.stayed){
   s.stayed=true;
   return {s,result:"hold"};
  }
  if(room===window&&op==="release"&&!s.released){
   if(!s.stayed)return {s,result:"empty"};
   s.released=true;
   return {s,result:"open"};
  }
  if(room===store&&op==="file"&&s.released&&!s.filed){
   s.filed=true;
   return {s,result:"file"};
  }
  return {s,result:""};
 }
 return {key,home,floor,window,store,owns,lane,restore,links,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootstepWitness;
