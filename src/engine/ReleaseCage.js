"use strict";
// Fictional specimen hoist: more supporting parts trade rope travel for pull.
// The machine's travel is constrained by a physical landing stop.
const ReleaseCage=(()=>{
 const key="release-cage",parent="cylinderroom",room="releasecage";
 const rope=216,runs=[1,2,3],editions=[{load:1,landing:144},{load:2,landing:97},{load:3,landing:63}];
 const validRatio=r=>Number.isInteger(r)&&runs.includes(r);
 const edition=code=>{
  let n=0;for(const c of String(code??""))n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
  return editions[n%editions.length];
 };
 const capacity=r=>validRatio(r)?r:0;
 const throwHeight=r=>validRatio(r)?rope/r:0;
 const height=(e,r)=>capacity(r)<e.load?0:Math.min(e.landing,throwHeight(r));
 const link=(a,b,enabled)=>(a===parent&&b===room&&enabled===true)||(a===room&&b===parent);
 const safe=(raw,e)=>{
  const ratio=validRatio(raw?.ratio)?raw.ratio:1;
  const held=raw?.held===true&&raw?.wound===true,kept=raw?.kept===true;
  return {ratio,held,wound:held,kept,y:held?height(e,ratio):0};
 };
 function act(s,e,id,v){
  if(s.kept)return "";
  if(id==="route"){
   if(!validRatio(v))return "";
   if(s.wound)return "loaded";
   s.ratio=v;return "reeved";
  }
  if(id==="wind"){
   if(s.held)return "ratchet";
   const y=height(e,s.ratio);
   if(!y)return "heavy";
   s.y=y;s.wound=true;s.held=true;
   return y===e.landing?"docked":"short";
  }
  if(id==="brake"){
   if(!s.held)return "";
   s.held=false;s.wound=false;s.y=0;return "lowered";
  }
  if(id==="tray"){
   if(s.y!==e.landing||!s.held)return "shut";
   s.kept=true;return "kept";
  }
  return "";
 }
 return Object.freeze({key,parent,room,rope,runs,edition,capacity,throwHeight,height,link,safe,act});
})();
if(typeof module==="object"&&module.exports)module.exports=ReleaseCage;
