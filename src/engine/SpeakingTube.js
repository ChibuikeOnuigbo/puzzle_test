"use strict";
/* A pulse along each tube follows its length and reflects at its physical end.
   Gameplay time is deliberately stretched so the reed movement can be read. */
const SpeakingTube=(()=>{
 const key="speaking-tube",parent="cargoalcove",room="tubeloft",end="tubeend";
 const rows=Object.freeze([
  Object.freeze([{span:2,sealed:true},{span:2,sealed:false},{span:5,sealed:true}]),
  Object.freeze([{span:3,sealed:false},{span:6,sealed:false},{span:6,sealed:true}])
 ]);
 const clone=a=>a.map(v=>({...v}));
 const owns=id=>id===room||id===end;
 const rotate=(lot,n)=>lot.slice(n).concat(lot.slice(0,n));
 function edition(seed){
  const n=Math.abs(Number.parseInt(seed,10)||0)%100000;
  const returnPipe=[n%3,Math.floor(n/3)%3];
  const routes=rows.map((r,i)=>rotate(clone(r),Math.floor(n/(9*3**i))%3));
  const reference=rows.map((r,i)=>({...r[returnPipe[i]]}));
  const initial=routes.map((r,i)=>(r.findIndex(p=>p.span===reference[i].span&&p.sealed===reference[i].sealed)+1)%3);
  return {routes,reference,initial};
 }
 const valid=i=>Number.isInteger(i)&&i>=0&&i<3;
 function reflect(line){
  return {after:line.span*96,up:line.sealed};
 }
 const signals=pair=>pair.map(reflect);
 const read=(state,e)=>signals(e.routes.map((r,i)=>r[state.valves[i]]));
 const match=(left,right)=>left.length===right.length&&left.every((pulse,i)=>pulse.after===right[i].after&&pulse.up===right[i].up);
 const tuned=(s,e)=>match(read(s,e),signals(e.reference));
 function state(raw,e){
  const s={valves:e.initial.map((p,i)=>valid(raw?.valves?.[i])?raw.valves[i]:p),collected:raw?.collected===true,cone:raw?.collected===true&&raw?.cone===true,latched:false,kept:false};
  s.latched=s.cone&&tuned(s,e)&&raw?.latched===true;s.kept=s.latched&&raw?.kept===true;return s;
 }
 function act(s,e,id){
  if(id==="take"&&!s.collected){s.collected=true;return "lift";}
  if(id==="cone"&&s.collected&&!s.cone){s.cone=true;return "seated";}
  if(id==="local")return "reference";
  if(id==="send"){
   if(!s.cone)return "diffuse";
   if(!tuned(s,e))return "test";
   s.latched=true;return "release";
  }
  if(id==="order"&&s.latched&&!s.kept){s.kept=true;return "kept";}
  if(s.latched)return "";
  const i=id==="first"?0:id==="second"?1:-1;
  if(i>=0){s.valves[i]=(s.valves[i]+1)%3;return "turn";}
  return "";
 }
 const linked=(a,b,on)=>a===parent&&b===room?on===true:a===room&&(b===parent||b===end)||a===end&&b===room;
 return Object.freeze({key,parent,room,end,edition,reflect,signals,read,match,tuned,state,act,owns,linked});
})();
if(typeof module==="object"&&module.exports)module.exports=SpeakingTube;
