/* Pure staged rules for the conservatory’s conflicting sound and shadows. */
"use strict";
const FalseRookery=(()=>{
 const home="conservatory",indoor="rookeryglass",outdoor="rookerygarden",nest="rookeryrecess",key="false-rookery";
 const patterns=[["hum","tick","rest"],["tick","rest","hum"],["hum","rest","tick"],
  ["rest","tick","hum"],["tick","hum","rest"],["rest","hum","tick"]].map(Object.freeze);
 const reverse=a=>a.slice().reverse();
 function edition(s){
   const n=(Number(s)>>>0)%36,branch=n%3,pattern=patterns[Math.floor(n/3)%6],flip=n>=18;
   const marks=flip?reverse(pattern):pattern.slice();
   const other=[marks.slice(1).concat(marks[0]),reverse(marks)];
   return {branch,flip,pattern:pattern.slice(),trails:[0,1,2].map(i=>i===branch?marks:other.shift())};
 }
 function state(seed,v){
   const e=edition(seed),call=v?.call===true,orientation=v?.orientation===true,notch=typeof v?.notch==="boolean"?v.notch:false;
   const viewed=call&&orientation&&notch===e.flip&&v?.viewed===true;
   const trail=viewed&&v?.trail===e.branch?e.branch:null,opened=trail!==null&&v?.opened===true;
   return {e,s:{call,orientation,notch,viewed,trail,opened,receipt:opened&&v?.receipt===true}};
 }
 function link(a,b,enabled,t){
   if(a===indoor&&b===home||a===outdoor&&b===indoor||a===nest&&b===outdoor)return true;
   if(a===home&&b===indoor)return enabled===true;
   if(a===indoor&&b===outdoor)return true;
   return a===outdoor&&b===nest&&t.s.opened;
 }
 const beatLength=Object.freeze({hum:.40,tick:.12,rest:.23});
 function timing(notes){
   let cursor=0;
   const marks=notes.map(note=>{const time=cursor,duration=beatLength[note];cursor+=duration+.1;return {note,time,duration};});
   return {marks,duration:cursor};
 }
 function act(t,id,arg,room){
   const s=t.s;
   const where={strip:indoor,vane:outdoor,turn:indoor,align:indoor,branch:outdoor,file:nest};
   if(room!==undefined&&room!==where[id])return "";
   if(id==="strip"){s.call=true;return "strip";}
   if(id==="vane"){s.orientation=true;return "vane";}
   if(id==="turn"&&!s.viewed){s.notch=!s.notch;return "turn";}
   if(id==="align"&&!s.viewed){
     if(!s.call||!s.orientation)return "need";
     if(s.notch!==t.e.flip)return "misaligned";
     s.viewed=true;return "aligned";
   }
   if(id==="branch"&&!s.viewed)return "unaligned";
   if(id==="branch"&&s.viewed&&!s.opened){
     if(arg!==t.e.branch)return "shadow";
     s.trail=arg;s.opened=true;return "route";
   }
   if(id==="file"&&s.opened){s.receipt=true;return "file";}
   return "";
 }
 return {home,indoor,outdoor,nest,key,edition,state,act,link,timing};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FalseRookery;
