"use strict";
const BlindPassage=(()=>{
 const key="blind-passage",source="stitchtable",room="behindreturns",receiver="northclock";
 const safe=(raw,stamp=false)=>{
  const open=stamp&&raw?.open===true,swing=open&&raw?.swing===true;
  return {open,swing,witness:swing&&raw?.witness===true};
 };
 const owns=r=>r===room;
 function link(a,b,s,on){
  if(a===source&&b===room)return Boolean(on&&s.open);
  if(a===room&&b===source)return true;
  if(a===room&&b===receiver||a===receiver&&b===room)return Boolean(on&&s.swing);
  return false;
 }
 function act(s,id,stamp=false){
  if(id==="open"&&stamp&&!s.open){s.open=true;return "panel";}
  if(id==="fold"&&s.open&&!s.swing){s.swing=true;return "swing";}
  if(id==="witness"&&s.swing&&!s.witness){s.witness=true;return "witness";}
  return "";
 }
 return Object.freeze({key,source,room,receiver,safe,owns,link,act});
})();
if(typeof module==="object"&&module.exports)module.exports=BlindPassage;
