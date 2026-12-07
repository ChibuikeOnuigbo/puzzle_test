/* Four crimped feet carry a pressure pattern, not a combination. */
"use strict";
const TurnedPlace=(()=>{
 const feet=Object.freeze(["round","square","split"]);
 const place="turnedplace";
 const items=Object.freeze(["Maple stool","Iron stool","Walnut stool"]);
 const seated=(pair,turn)=>turn?[...pair].reverse():pair;
 function edition(seed){
   const n=Number(seed)>>>0,correct=n%3,turn=(Math.floor(n/3)%2)===1;
   const front=[0,1,2].map(i=>(i+Math.floor(n/6))%3);
   const pad=[front[0],front[1],front[1],front[2]];
   const plates=[null,null,null];
   plates[correct]=seated(pad,turn);
   plates[(correct+1)%3]=seated([pad[0],pad[1],pad[2],pad[0]],turn);
   plates[(correct+2)%3]=seated([pad[2],pad[1],pad[2],pad[3]],!turn);
   return Object.freeze({pad:Object.freeze(pad),plates:Object.freeze(plates.map(p=>Object.freeze(p)))});
 }
 const fits=(e,id,turn)=>!!e.plates[id]&&seated(e.plates[id],turn).every((f,i)=>f===e.pad[i]);
 const fresh=()=>({held:-1,turn:false,placed:false,filed:false});
 function restore(raw,e){
   const s=fresh();
   if(!Number.isInteger(raw?.held)||!items[raw.held])return s;
   s.held=raw.held;s.turn=raw.turn===true;
   s.placed=raw.placed===true&&fits(e,s.held,s.turn);
   s.filed=s.placed&&raw.filed===true;
   return s;
 }
 function act(s,e,room,kind,id){
   if(room!==place||s.filed)return "ignored";
   if(kind==="take"&&!s.placed&&Number.isInteger(id)&&items[id]){
     if(s.held===id)return "ignored";
     s.held=id;s.turn=false;return "take";
   }
   if(kind==="turn"&&s.held>=0&&!s.placed){s.turn=!s.turn;return "turn";}
   if(kind==="fit"&&s.held>=0&&!s.placed){
     if(!fits(e,s.held,s.turn))return "rock";
     s.placed=true;return "seat";
   }
   if(kind==="record"&&s.placed){s.filed=true;return "record";}
   return "ignored";
 }
 return Object.freeze({feet,items,place,seated,edition,fits,fresh,restore,act});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=TurnedPlace;
