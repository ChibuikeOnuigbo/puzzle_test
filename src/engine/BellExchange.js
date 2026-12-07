"use strict";
const BellExchange=(HouseDirector)=>{
const archives=["wash-archive","dry-archive"];
const floor=["tower","bench","stairs",...archives];
const edge=(id,from,to)=>({id,from,to});
const edges=[edge("work","tower","bench"),edge("protected","tower","stairs"),
  edge("wash-door","tower",archives[0]),edge("dry-door","tower",archives[1])];
const fresh=()=>({room:"tower",deleted:null,chain:false,wax:false,spool:false,leftSeen:false,rightSeen:false,imprint:null,guard:"wash-archive",
  target:null,clock:0,proof:false,seen:true,covered:false,heldItem:"inventory",lostStrike:0,observedTime:0});
function edition(seed){
  const n=Math.abs(Math.trunc(Number(seed)))||0;
  const rotates=!!(n&1), broken=!!(n&2), material=["keyhole","step","rake"][Math.floor(n/4)%3];
  return {rotates,broken,material,proofRoom:archives[+rotates^+broken]};
}
// The filed slip makes the physical Rain route usable. The required
// gallery always has a return, even if the original threshold is swapped.
function rainDoor(s,n){
  if(!s.proof)return null;
  const original=edition(n).proofRoom;
  return s.deleted===original?"stairs":original;
}
function director(s,n,ignoreDeletion=false){
  const h=new HouseDirector({rooms:floor,edges,start:"tower",exit:"stairs",
    critical:[{id:"wax-tool",room:"bench"},{id:"storage-receipt",room:edition(n).proofRoom}]});
  if(!s.deleted||ignoreDeletion)return h;
  const d=h.tryShift({deleteRooms:[s.deleted],trigger:"lookAway"},{playerRoom:s.room,
    collected:s.proof?["storage-receipt"]:[],itemLocations:{["wax-tool"]:s.heldItem},
    preservedRooms:["tower","bench"],visibleDoors:s.seen?["wash-door","dry-door"]:[]});
  return d.ok?h:null;
}
function route(s,to,n){
  const h=director({...s,seen:false},n);
  return !!h&&h.rooms.has(to)&&[...h.edges.values()].some(e=>e.from===s.room&&e.to===to||e.to===s.room&&e.from===to);
}
function keeper(s,to,n){
  if(s.guard===s.deleted)return "dormant";
  const h=director({...s,seen:false},n);
  if(!h?.rooms.has(to)||!h?.reachable(s.guard).has(to))return "sealed";
  s.guard=to;s.target=to;return "moved";
}
function restore(s){
  if(!s.deleted)return false;
  s.deleted=null;s.clock=0;
  return true;
}
function tick(s,seconds,{paused=false,inspecting=false}={}){
  if(!s.deleted||paused||inspecting||s.room!=="bench"||!Number.isFinite(seconds)||seconds<=0)return false;
  s.clock+=seconds;
  if(s.clock+1e-8<17)return false;
  return restore(s);
}
function press(s,id,value,n){
  const clue=edition(n);
  if(id==="step"){
    if(!route(s,value,n))return "closed";
    s.room=value;s.covered=false;s.seen=value==="tower";
    return "arrived";
  }
  if(id==="cover"&&s.room==="bench"){s.covered=true;return "covered";}
  if(id==="look"&&s.room==="tower"){s.seen=!!value;return "observed";}
  if(id==="part"&&s.room==="bench"&&["chain","wax"].includes(value)){s[value]=true;return "taken";}
  if(id==="mark"&&s.room==="tower"&&["left","right"].includes(value)){s[value+"Seen"]=true;return "read";}
  if(id==="splice"&&s.room==="bench"&&s.chain&&s.wax){s.spool=true;s.heldItem="inventory";return "spooled";}
  if(id==="stamp"&&s.room==="bench"&&s.spool&&s.leftSeen&&s.rightSeen){
    s.imprint=value;return "imprinted";
  }
  if(id==="lure"&&s.room==="bench"&&s.covered&&archives.includes(value))return keeper(s,value,n);
  if(id==="restore"&&s.room==="bench"&&s.spool){
    const did=restore(s);s.lostStrike=0;return did?"returned":"cleared";
  }
  if(id==="exchange"&&s.room==="tower"){
    if(!s.spool||!s.imprint)return "tool";
    if(s.seen)return "observed";
    if(s.lostStrike>=3)return "braced";
    if(!archives.includes(value))return "invalid";
    if(s.deleted===value)return "already-missing";
    if(s.imprint!==clue.material){s.lostStrike++;return "mismatch";}
    const newState={...s,deleted:value,clock:0};
    if(!director(newState,n))return "protected-room";
    Object.assign(s,newState);
    return "swapped";
  }
  if(id==="proof"&&s.room===clue.proofRoom){
    if(s.guard===s.room)return "guarded";
    s.proof=true;return "filed";
  }
  return "ignored";
}
return {fresh,edition,rainDoor,director,route,keeper,tick,press};
};
if(typeof module!=="undefined"&&module.exports)module.exports=BellExchange(require("./HouseDirector"));
