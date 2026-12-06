/* Deduction across raking light and the original glass, with reversible wipes. */
"use strict";
const Underpaint=(()=>{
 const names=Object.freeze(["Lantern","Jug","Shears","Book"]);
 const fresh=()=>({rag:false,lamp:false,glass:false,trace:-1,wipes:0,filed:false});
 function edition(seed){
   const n=Number(seed)>>>0,list=[0,1,2,3],pose=[];
   let base=n%24;
   for(let i=4;i>0;i--){pose.push(list.splice(base%i,1)[0]);base=Math.floor(base/i);}
   const falseId=(Math.floor(n/24)%4),rest=[0,1,2,3].filter(k=>k!==falseId);
   const shiny=Object.freeze([falseId,rest[Math.floor(n/96)%3]]);
   const missing=Object.freeze([falseId,rest[(Math.floor(n/96)+1+Math.floor(n/288)%2)%3]]);
   return Object.freeze({falseId,pose:Object.freeze(pose),back:Object.freeze(pose.slice().reverse()),shiny,missing});
 }
 function restore(raw,e){
   const s=fresh();
   s.rag=raw?.rag===true;s.lamp=raw?.lamp===true;s.glass=raw?.glass===true;
   s.trace=raw?.trace===e.falseId&&s.rag&&s.glass?raw.trace:-1;
   s.wipes=s.trace>=0&&Number.isInteger(raw?.wipes)?Math.max(0,Math.min(2,raw.wipes)):0;
   s.filed=s.wipes===2&&raw?.filed===true;
   return s;
 }
 function act(s,e,r,key,n){
   if(r==="underpaintglass"){
     if(key==="glass"&&!s.glass){s.glass=true;return "glass";}
     if(key==="rag"&&!s.rag){s.rag=true;return "rag";}
     return "ignored";
   }
   if(r!=="underpaintstudio")return "ignored";
   if(key==="lamp"){s.lamp=!s.lamp;return s.lamp?"light":"dark";}
   if(s.filed||key!=="wash"||!Number.isInteger(n)||!names[n])return "ignored";
   if(!s.rag)return "dry";
   if(!s.glass)return "unbacked";
   if(!s.lamp)return "noedge";
   if(n!==e.falseId)return "set";
   s.trace=n;s.wipes++;
   if(s.wipes===2){s.filed=true;return "filed";}
   return "wipe";
 }
 return Object.freeze({names,edition,fresh,restore,act});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=Underpaint;
