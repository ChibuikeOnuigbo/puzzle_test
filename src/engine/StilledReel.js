/* The late image on one reel repeats an earlier frame. The room does not. */
"use strict";
const StilledReel=(()=>{
 const choices=Object.freeze([0,1,2]);
 const names=Object.freeze(["ring","tooth","fork"]);
 const slots=Object.freeze(["left","centre","right"]);
 const fresh=()=>({feed:0,late:false,earlySeen:0,lateSeen:0,sample:null,filed:false});
 const bit=i=>1<<i;
 function edition(seed){
   const n=Math.abs(Math.trunc(Number(seed)))||0,stale=n%3;
   const before=choices.map(i=>(Math.floor(n/(3**(i+1)))+i)%3);
   const actual=before.map((old,i)=>(old+1+((Math.floor(n/(81*2**i)))%2))%3);
   return {stale,before,actual,late:actual.map((p,i)=>i===stale?before[i]:p)};
 }
 function visible(s,e){return (s.late?e.late:e.before)[s.feed];}
 function normalize(raw,seed){
   const s=fresh(), e=edition(seed);
   s.feed=choices.includes(raw?.feed)?raw.feed:0;s.late=raw?.late===true;
   for(const k of ["earlySeen","lateSeen"])s[k]=Number.isInteger(raw?.[k])&&raw[k]>=0&&raw[k]<=7?raw[k]:0;
   const a=raw?.sample;
   if(choices.includes(a?.feed)&&e.actual[a.feed]===a.slot)s.sample={feed:a.feed,slot:a.slot};
   s.filed=raw?.filed===true&&evidence(s,e);
   return s;
 }
 function evidence(s,e){
   const k=bit(e.stale);
   return (s.earlySeen&k)!==0&&(s.lateSeen&k)!==0&&
     s.sample?.feed===e.stale&&s.sample.slot===e.actual[e.stale];
 }
 function watch(s){
   const key=s.late?"lateSeen":"earlySeen",before=s[key];
   s[key]|=bit(s.feed);return before!==s[key];
 }
 function act(s,seed,room,id,value){
   if(room==="reelbooth"){
     if(id==="feed"&&choices.includes(value)){s.feed=value;watch(s);return "tuned";}
     if(id==="switch"){s.late=!s.late;watch(s);return "changed";}
     if(id==="print"){
       if(s.filed)return "filed";
       if(!s.sample)return "no-strip";
       const k=bit(s.feed);
       if(!(s.earlySeen&k)||!(s.lateSeen&k))return "both-frames";
       const e=edition(seed);
       if(s.feed!==e.stale||!evidence(s,e))return "mismatch";
       s.filed=true;return "printed";
     }
   }
   if(!s.filed&&room==="reelbay"&&id==="sample"&&choices.includes(value)){
     s.sample={feed:value,slot:edition(seed).actual[value]};return "lifted";
   }
   return "ignored";
 }
 return {choices,names,slots,fresh,edition,normalize,act,watch,visible};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=StilledReel;
