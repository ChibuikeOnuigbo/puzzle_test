/* Physical witness placements; mutual facts, not a password. */
"use strict";
const WitnessQuarters=(()=>{
const names=["comb","shell","reed"];
const permutations=names.flatMap(a=>names.filter(b=>a!==b).map(b=>[a,b,names.find(c=>c!==a&&c!==b)]));
const normalize=(n,m)=>((n%m)+m)%m;
function edition(seed){
 const raw=Number(seed),n=Number.isFinite(raw)?Math.trunc(raw):0;
 const ordered=permutations[normalize(n,6)],p=[ordered[0],ordered[1]],q=[ordered[1],ordered[2]];
 const face=1+normalize(Math.floor(n/6),6),flip=normalize(Math.floor(n/36),2)===1;
 const reflectiveIndex=idx=>flip?2-idx:idx;
 return {p,q,face,flip,rubbing:names.map((_,i)=>(face>>reflectiveIndex(i))&1)};
}
function satisfies(order,face,e,tags=[true,true,true]){
 const before=([a,b])=>order.indexOf(a)<order.indexOf(b);
 return (!tags[0]||before(e.p))&&(!tags[1]||before(e.q))&&(!tags[2]||e.face===face);
}
const places={
 crossing:["workshop","table","tapestry","pantry"],workshop:["crossing","tapestry","table","recess"],tapestry:["crossing","workshop","pantry"],
 pantry:["crossing","tapestry"],recess:["workshop","table"],table:["crossing","workshop","recess","testimony"],testimony:["table"]
};
const fresh=()=>({room:"crossing",found:[false,false,false],fork:false,ribbon:false,whole:false,order:names.slice(),face:0,picked:null,strikes:0,reviewed:false,latchSeen:false,opened:false,record:false});
function restore(raw,room){
 const f=fresh(),s=raw||{},validOrder=Array.isArray(s.order)&&s.order.length===3&&
   s.order.every(x=>names.includes(x))&&new Set(s.order).size===3;
 return {...f,
   found:[0,1,2].map(i=>s.found?.[i]===true),
   order:validOrder?s.order.slice():f.order,face:Number.isInteger(s.face)&&s.face>=0&&s.face<=7?s.face:0,
   picked:Number.isInteger(s.picked)&&s.picked>=0&&s.picked<=2?s.picked:null,
   strikes:Number.isInteger(s.strikes)?Math.max(0,Math.min(3,s.strikes)):0,
   ...Object.fromEntries(["fork","ribbon","whole","reviewed","latchSeen","opened","record"].map(k=>[k,s[k]===true])),
   room:Object.hasOwn(places,room)?room:"crossing"};
}
function move(s,r){
 if(!places[s.room]?.includes(r)||r==="testimony"&&!s.opened)return false;
 s.room=r;s.picked=null;return true;
}
function action(s,id,n,v){
 if(id==="trace"&&s.room==="tapestry"){s.found[0]=true;return "seen";}
 if(id==="line"&&s.room==="pantry"){s.found[1]=true;return "seen";}
 if(id==="fork"&&s.room==="workshop"){s.fork=true;return "taken";}
 if(id==="ribbon"&&s.room==="pantry"){s.ribbon=true;return "taken";}
 if(id==="join"&&s.room==="workshop"&&s.fork&&s.ribbon){s.whole=true;return "woven";}
 if(id==="prism"&&s.room==="recess"&&s.whole){s.found[2]=true;if(s.strikes>=3)s.latchSeen=true;return "seen";}
 if(id==="recover"&&s.room==="workshop"&&s.latchSeen&&s.strikes>=3){s.strikes=0;s.reviewed=true;s.latchSeen=false;return "reset";}
 if(s.room==="table"&&!s.opened&&id==="swap"&&Array.isArray(v)&&v.length===2&&v.every(i=>Number.isInteger(i)&&i>=0&&i<=2)){
   [s.order[v[0]],s.order[v[1]]]=[s.order[v[1]],s.order[v[0]]];s.picked=null;return "placed";
 }
 if(s.room==="table"&&!s.opened&&id==="pick"&&Number.isInteger(v)&&v>=0&&v<=2){
   if(s.picked===null){s.picked=v;return "picked";}
   if(v===s.picked){s.picked=null;return "released";}
   return action(s,"swap",n,[s.picked,v]);
 }
 if(s.room==="table"&&!s.opened&&id==="flip"&&Number.isInteger(v)&&v>=0&&v<=2){
   const faceIndex=names.indexOf(s.order[v]);s.face^=1<<faceIndex;return "turned";
 }
 if(id==="row"&&s.room==="table"&&Array.isArray(v)&&v.length===3&&v.every(x=>names.includes(x))&&new Set(v).size===3){s.order=v.slice();return "placed";}
 if(id==="face"&&s.room==="table"&&Number.isInteger(v)&&v>=0&&v<=7){s.face=v;return "turned";}
 if(id==="seal"&&s.room==="table"&&!s.opened){
  if(!s.found.every(Boolean)||!s.whole)return "incomplete";
  if(s.strikes>=3)return "held";
  if(!satisfies(s.order,s.face,edition(n))){s.strikes++;return "mismatch";}
  s.opened=true;s.picked=null;return "opened";
 }
 if(id==="proof"&&s.room==="testimony"&&s.opened){s.record=true;return "filed";}
 return "ignored";
}
return {names,edition,permutations,satisfies,fresh,restore,move,action};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WitnessQuarters;
