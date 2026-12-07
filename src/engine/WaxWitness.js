"use strict";
// The carrier spacing and stylus geometry are independent. Each wrong
// fit yields a specific material response without damaging the original.
const WaxWitness=(()=>{
 const key="wax-witness",parent="returnbench",room="cylinderroom",steps=[11,18,25],N=8;
 const allowed=(n,from,to)=>Number.isInteger(n)&&n>=from&&n<=to;
 function edition(seed){
  let h=0x9e3779b9;
  for(const c of String(seed??""))h=Math.imul(h^c.charCodeAt(0),2246822519)>>>0;
  h=Math.imul(h^(h>>>15),3266489917)>>>0;
  const feed=h%3,tip=(h>>>8)%2,start=(h>>>21)%N;
  const pattern=Array.from({length:N},(_,i)=>{
   const index=(i+N-start)%N;
   return index===1?1:index===3?3:index===6?2:0;
  });
  const blanks=pattern.flatMap((p,i)=>!p?[i]:[]),added=blanks[(h>>>12)%blanks.length];
  const copy=pattern.map((p,i)=>i===added?2:p);
  return {feed,tip,pitch:steps[feed],pattern,copy,added};
 }
 function safe(raw,source=false){
  const heard=source&&raw?.heard===true,finished=heard&&raw?.finished===true;
  return {seated:source&&raw?.seated===true,feed:allowed(raw?.feed,0,2)?raw.feed:0,tip:raw?.tip===1?1:0,
   heard,finished};
 }
 const link=(a,b,enabled)=>a===parent&&b===room?enabled===true:a===room&&b===parent;
 function use(s,e,id,i,source){
  if(id==="thread"&&source&&!s.finished){s.seated=!s.seated;return s.seated?"seat":"lift";}
  if(!s.finished){
   if(id==="gear"&&allowed(i,0,2)){s.feed=i;return "gear";}
   if(id==="tip"){s.tip=1-s.tip;return "tip";}
  }
  if(id==="play"){
   if(!source)return "absent";
   if(!s.seated)return "empty";
   if(s.feed!==e.feed)return "walks";
   if(s.tip!==e.tip)return "brush";
   s.heard=true;return "clean";
  }
  if(id==="cut"&&s.heard&&!s.finished&&allowed(i,0,N-1)){
   if(i!==e.added)return "real";
   s.finished=true;return "kept";
  }
  return "";
 }
 return Object.freeze({key,parent,room,N,steps,edition,safe,link,use});
})();
if(typeof module==="object"&&module.exports)module.exports=WaxWitness;
