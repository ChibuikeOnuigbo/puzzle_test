"use strict";
const ClaimOptics=(()=>{
const props=Object.freeze(["coat","satchel","umbrella"]);
const evidence=Object.freeze(["direct","glass","plate"]);
const parts=Object.freeze(["filter","mount"]);
const orderings=props.flatMap(a=>props.filter(b=>b!==a).map(b=>[a,b,props.find(c=>c!==a&&c!==b)]));
const wrap=(n,m)=>((n%m)+m)%m;
function edition(seed){
 const n=Number.isSafeInteger(seed)?seed:0, missing=wrap(n,4);
 const lineup=[...orderings[wrap(Math.trunc(n/4),6)]];
 const [first,second,third]=lineup;
 lineup.splice(missing,0,null);
 // The rear image is viewed through the glass from the opposite face:
 // front direction is recovered by reflecting the rear photo, not by swapping objects.
 return {missing,direct:[first,second],glass:[third,second],lineup};
}
function fresh(){return {observed:[],taken:[],fitted:[],slots:[null,null,null,null],faults:0,jammed:false,filed:false};}
function clean(raw={}){
 const s=fresh(),slotSet=new Set();
 if(!raw||typeof raw!=="object")return s;
 s.observed=evidence.filter(id=>Array.isArray(raw.observed)&&raw.observed.includes(id));
 s.taken=parts.filter(id=>Array.isArray(raw.taken)&&raw.taken.includes(id));
 s.fitted=s.taken.filter(id=>Array.isArray(raw.fitted)&&raw.fitted.includes(id));
 s.slots=s.slots.map((_,i)=>{const p=raw.slots?.[i];if(!props.includes(p)||slotSet.has(p))return null;slotSet.add(p);return p;});
 s.faults=Math.min(3,Math.max(0,Number.isSafeInteger(raw.faults)?raw.faults:0));
 s.jammed=s.faults===3;s.filed=raw.filed===true;
 return s;
}
function matches(e,slots,usable=evidence){
 if(slots.length!==4||!props.every(p=>slots.includes(p))||slots.filter(p=>p===null).length!==1)return false;
 const pos=p=>slots.indexOf(p);
 return (!usable.includes("plate")||slots[e.missing]===null)&&
  (!usable.includes("direct")||pos(e.direct[0])<pos(e.direct[1]))&&
  (!usable.includes("glass")||pos(e.glass[1])<pos(e.glass[0]));
}
function reduce(e,raw,verb,arg){
 const s=clean(raw),result=notice=>({state:s,notice});
 if(s.filed)return result("kept");
 if(verb==="observe"&&evidence.includes(arg)){
   if(!s.observed.includes(arg))s.observed.push(arg);return result("observed");
 }
 if(verb==="take"&&parts.includes(arg)){
   if(!s.taken.includes(arg))s.taken.push(arg);return result("taken");
 }
 if(verb==="release"){s.jammed=false;s.faults=0;return result("released");}
 if(s.jammed)return result("jammed");
 if(verb==="fit"&&s.taken.includes(arg)){
   if(!s.fitted.includes(arg))s.fitted.push(arg);return result("fitted");
 }
 if(verb==="unhang"&&Number.isInteger(arg)&&arg>=0&&arg<4){s.slots[arg]=null;return result("set");}
 if(verb==="hang"&&Number.isInteger(arg?.hook)&&arg.hook>=0&&arg.hook<4&&props.includes(arg.prop)){
   s.slots=s.slots.map(p=>p===arg.prop?null:p);s.slots[arg.hook]=arg.prop;return result("set");
 }
 if(verb==="expose"){
   if(s.observed.length!==3||s.fitted.length!==2||!props.every(p=>s.slots.includes(p)))return result("incomplete");
   if(matches(e,s.slots)){s.filed=true;return result("filed");}
   s.jammed=++s.faults===3;return result(s.jammed?"jammed":"wrong");
 }
 return result("idle");
}
return {fresh,clean,edition,reduce,matches,props,evidence,parts};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ClaimOptics;
