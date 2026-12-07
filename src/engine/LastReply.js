/* Isolate a live speaking tube with a reversible muffler experiment. */
"use strict";
const LastReply=(()=>{
 const room="lastreply";
 const names=Object.freeze(["Braid","Hook","Feather"]);
 const fresh=()=>({line:0,capped:false,heard:0,press:false,filed:false});
 function edition(seed){
   const v=Number(seed)>>>0,live=v%3,repeat=(live+1+Math.floor(v/3)%2)%3;
   const reply=Object.freeze(Math.floor(v/6)%2?[2,1,1]:[1,1,2]);
   const drip=Object.freeze(Math.floor(v/12)%2?[2,2,1]:[1,2,2]);
   return Object.freeze({live,repeat,reply,drip});
 }
 const bit=(line,capped)=>1<<(line*2+Number(capped));
 const sampled=(s,line,capped)=>Boolean(s.heard&bit(line,capped));
 const silence=Object.freeze([]);
 const trace=(e,line,capped)=>line===e.live&&capped?silence:line===e.live||line===e.repeat?e.reply:e.drip;
 const ready=(s,e)=>s.line===e.live&&!s.capped&&sampled(s,s.line,true)&&sampled(s,s.line,false);
 function restore(raw,e){
   const s=fresh();
   s.line=Number.isInteger(raw?.line)&&names[raw.line]?raw.line:0;
   s.capped=raw?.capped===true;
   s.heard=Number.isInteger(raw?.heard)&&raw.heard>=0&&raw.heard<=63?raw.heard:0;
   s.press=raw?.press===true&&ready(s,e);
   s.filed=s.press&&raw.filed===true;
   return s;
 }
 function act(s,e,r,kind,line){
   if(r!==room||s.filed)return "ignore";
   if(kind==="line"&&!s.press&&Number.isInteger(line)&&names[line]){
     s.line=line;return "line";
   }
   if(kind==="pad"&&!s.press){s.capped=!s.capped;return "pad";}
   if(kind==="hear"&&!s.press){s.heard|=bit(s.line,s.capped);return "hear";}
   if(kind==="press"&&!s.press){
     if(s.capped)return "capped";
     if(!sampled(s,s.line,false)||!sampled(s,s.line,true))return "untested";
     if(!ready(s,e))return "paper";
     s.press=true;return "pressed";
   }
   if(kind==="take"&&s.press){s.filed=true;return "filed";}
   return "ignore";
 }
 return Object.freeze({room,names,fresh,edition,sampled,trace,ready,restore,act});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=LastReply;
