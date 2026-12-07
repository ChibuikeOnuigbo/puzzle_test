/* The directions belong to an actual cubical stamp, not three
 * independently entered symbols. Face order is front, right, back,
 * left, top, bottom. Every move is a quarter rotation of all six. */
"use strict";
const CornerDeposition=(()=>{
 const key="corner-deposition-v1",names=Object.freeze(["ring","branch","cross","arch","fork","knot"]);
 const turns=Object.freeze({
   yawLeft:Object.freeze([1,2,3,0,4,5]),
   yawRight:Object.freeze([3,0,1,2,4,5]),
   rollForward:Object.freeze([4,1,5,3,2,0]),
   rollBack:Object.freeze([5,1,4,3,0,2]),
 });
 const identity=Object.freeze(names.map((_,i)=>i));
 const turn=(p,k)=>turns[k]?.map(i=>p[i])??null;
 const encode=p=>p.join(",");
 const all=(()=>{
   const seen=new Map([[encode(identity),identity]]),pending=[identity];
   for(let i=0;i<pending.length;i++)for(const k of Object.keys(turns)){
     const q=turn(pending[i],k),id=encode(q);
     if(!seen.has(id)){const frozen=Object.freeze(q);seen.set(id,frozen);pending.push(frozen);}
   }
   return Object.freeze(pending);
 })();
 const validOrientation=p=>Array.isArray(p)&&p.length===6&&p.every(n=>Number.isInteger(n)&&n>=0&&n<6)&&all.some(v=>encode(v)===encode(p));
 const grooves=Object.freeze(["raised lower edge","rounded inside lip","missing corner notch"]);
 const papers=Object.freeze(["lead","wax","linen"]);
 function edition(seed){
   const n=(Number(seed)>>>0)%72,which=n%24,tag=Math.floor(n/24);
   const truth=all[which],mock=all[(which+10)%24];
   return {impressions:[{front:mock[0],top:mock[4],edge:"paint"},
     {front:truth[0],top:truth[4],edge:"embossed"}],sample:tag,paper:papers[tag]};
 }
 function state(seed,raw={}){
   const e=edition(seed),s={faces:validOrientation(raw?.faces)?raw.faces.slice():identity.slice(),paper:papers.includes(raw?.paper)?raw.paper:null,filed:false,relief:false};
   const expected=e.impressions[1];
   s.relief=raw?.relief===true&&s.faces[0]===expected.front&&s.faces[4]===expected.top&&s.paper===e.paper;
   s.filed=s.relief&&raw?.filed===true;
   return {e,s};
 }
 function operate(s,e,action,value){
   if(s.filed)return "recorded";
   if(Object.hasOwn(turns,action)){s.faces=turn(s.faces,action);s.relief=false;return "turned";}
   if(action==="paper"&&papers.includes(value)){s.paper=value;s.relief=false;return "paper";}
   if(action==="press"){
     const t=e.impressions[1];
     s.relief=s.faces[0]===t.front&&s.faces[4]===t.top&&s.paper===e.paper;
     if(s.relief)return "pressed";
     return s.paper!==e.paper?"paper-mismatch":"edge-mismatch";
   }
   if(action==="keep"){
     if(!s.relief)return "unpressed";
     s.filed=true;return "filed";
   }
   return "idle";
 }
 return Object.freeze({key,names,all,papers,grooves,turn,edition,state,operate});
})();
if(typeof module==="object"&&module.exports)module.exports=CornerDeposition;
