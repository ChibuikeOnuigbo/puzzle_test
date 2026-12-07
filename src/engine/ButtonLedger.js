/* Evidence on the hanging coats, left-to-right order in the original sleeve. */
"use strict";
const ButtonLedger=(()=>{
 const tabs=Object.freeze(["ring","arch","notch"]), permutation=Object.freeze([
   [0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]
 ].map(Object.freeze));
 const fresh=()=>({sleeve:false,placed:false,dials:[0,0,0],filed:false});
 function edition(seed){
   const n=Math.abs(Math.trunc(Number(seed)))||0, order=permutation[n%6],
     buttons=tabs.map((_,i)=>1+((Math.floor(n/6/4**i)+i+Math.floor(n/384))%4));
   return {order,buttons};
 }
 function exact(s,e){return s.placed&&e.order.every((tag,i)=>e.buttons[tag]===s.dials[i]);}
 function normalize(raw,seed){
   const s=fresh(),e=edition(seed);
   s.sleeve=raw?.sleeve===true;s.placed=s.sleeve&&raw?.placed===true;
   if(s.placed&&Array.isArray(raw?.dials)&&raw.dials.length===3)s.dials=raw.dials.map(v=>Number.isInteger(v)&&v>=0&&v<=4?v:0);
   s.filed=raw?.filed===true&&exact(s,e);
   return s;
 }
 function act(s,seed,room,id,i){
   if(s.filed)return "filed";
   if(id==="lift"&&room==="buttonhooks"&&!s.sleeve){s.sleeve=true;return "lifted";}
   if(room!=="buttondesk")return "ignored";
   if(id==="seat"&&s.sleeve&&!s.placed){s.placed=true;return "placed";}
   if(id==="set"&&s.placed&&[0,1,2].includes(i)){s.dials[i]=s.dials[i]%4+1;return "turned";}
   if(id==="pull"&&s.placed){
     if(s.dials.includes(0))return "unset";
     if(!exact(s,edition(seed)))return "mismatch";
     s.filed=true;return "printed";
   }
   return "ignored";
 }
 return {tabs,fresh,edition,normalize,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ButtonLedger;
