/* The portable tether exchanges authored missing bays as one guarded move. */
"use strict";
const TetherCourt=HouseDirector=>{
const bays=["retort","stacks","trolley"];
const rooms=["cross","upper","lower","fitting","dispatch","stairs",...bays];
const edges=[
 ["cross","stairs"],["cross","upper"],["cross","lower"],["upper","fitting"],
 ["lower","fitting"],["upper","dispatch"], ...bays.flatMap(bay=>[["lower",bay],["upper",bay]])
].map(([from,to])=>({id:from+":"+to,from,to,requires:from==="upper"&&to==="dispatch"?["witness"]:[]}));
const critical=[{id:"jaw",room:"fitting"},{id:"swivel",room:"upper"},{id:"witness",room:"dispatch"}];
const bench=["upper","lower"];
const walk=["retort","lower","stacks","lower","trolley","lower"];
const patrolNodes={
 retort:{x:3.4,z:1.4},lower:{x:1.7,z:.12},stacks:{x:3.4,z:.05},trolley:{x:3.4,z:-1.3}
};
const halfBeat=1.42;
const tools=["jaw","swivel"];
const fresh=()=>({room:"cross",missing:null,tethers:false,teeth:false,reverseFace:false,fault:0,held:false,
 next:0,note:false,covered:false,recoverySeconds:0,ordinaryLoad:0,tray:[],items:{jaw:"fitting",swivel:"upper",witness:"dispatch"},
 actor:{room:"retort",position:{...patrolNodes.retort},intent:"follow-cart",clock:0,index:0,phase:0}});
function layout(n){
 const norm=(x,m)=>((x%m)+m)%m,raw=Number(n),i=Number.isFinite(raw)?Math.trunc(raw):0;
 const teeth=1+Math.floor(norm(i,18)/6),reverse=norm(i,2)===1,base=norm(Math.floor(i/2),3);
 return {teeth,reverse,base,path:[bays[norm(base+(reverse?-1:1)*teeth,3)],bays[norm(base+(reverse?-1:1)*teeth+1,3)]]};
}
const isBay=r=>bays.includes(r);
function graph(s,missing=s.missing){
 const d=new HouseDirector({rooms,edges,start:"cross",exit:"stairs",critical});
 if(!missing)return {d,result:{ok:true}};
 const result=d.tryShift({deleteRooms:[missing],trigger:"chime"},{playerRoom:s.room,itemLocations:s.items,
    solved:s.next===2?["witness"]:[],preservedRooms:["cross","fitting","upper","lower"]});
 return {d,result};
}
function step(s,r){
 if(!rooms.includes(r))return false;
 const {d,result}=graph(s);
 if(!result.ok||!d.rooms.has(r))return false;
 const flags=s.next===2?["witness"]:[];
 if(![...d.edges.values()].some(e=>(e.from===s.room&&e.to===r||e.to===s.room&&e.from===r)&&e.requires.every(req=>flags.includes(req))))return false;
 s.room=r;s.covered=false;return true;
}
function take(s,id){
 if(s.items[id]!==s.room)return false;
 if(s.ordinaryLoad+Object.values(s.items).filter(v=>v==="inventory").length>=6)return false;
 s.items[id]="inventory";return true;
}
function park(s){
 if(s.room!=="fitting"||s.ordinaryLoad<=0||s.tray.length>=2)return false;
 s.ordinaryLoad--;s.tray.push("parked");return true;
}
function unpark(s){
 if(s.room!=="fitting"||!s.tray.length||s.ordinaryLoad+Object.values(s.items).filter(v=>v==="inventory").length>=6)return false;
 s.ordinaryLoad++;s.tray.pop();return true;
}
function drop(s,id){
 if(s.items[id]!=="inventory"||s.tethers&&tools.includes(id))return false;
 s.items[id]=s.room;return true;
}
function inspect(s,side){
 if(side==="upper"&&s.room==="upper")return s.teeth=true;
 if(side==="lower"&&s.room==="lower")return s.reverseFace=true;
 return false;
}
function assemble(s){
 if(s.room!=="fitting"||s.items.jaw!=="inventory"||s.items.swivel!=="inventory")return false;
 s.tethers=true;
 s.items.jaw=s.items.swivel="fitting"; // assembled on protected lanyard, not a loose slot
 return true;
}
function change(s,bay,n){
 if(!isBay(bay)||!s.tethers||!s.teeth||!s.reverseFace||!bench.includes(s.room)||s.held)return "unready";
 if(s.missing===bay)return "unchanged";
 const {result}=graph(s,bay);
 if(!result.ok)return result.reason;
 s.missing=bay;s.recoverySeconds=0;
 if(s.next<2&&s.room===bench[s.next]&&bay===layout(n).path[s.next]){
   s.next++;s.fault=0;return "indexed";
 }
 if(s.next===2)return "shifted";
 s.fault++;s.held=s.fault>=3;
 if(s.actor.room!==s.missing)s.actor.intent="listen-for-tether";
 return s.held?"jammed":"offset";
}
function cover(s){
 if(!bench.includes(s.room))return false;
 s.covered=true;s.held=false;s.fault=0;
 if(s.actor.room!==s.missing)s.actor.intent="follow-cart";
 return true;
}
function restore(s){
 if(!bench.includes(s.room))return false;
 s.missing=null;s.recoverySeconds=0;return true;
}
function tickHouse(s,seconds,{paused=false,inspecting=false,active=true}={}){
 if(paused||inspecting||!active||!Number.isFinite(seconds)||seconds<=0)return false;
 tickActor(s,seconds);
 if(!s.missing||!s.covered||!bench.includes(s.room))return false;
 s.recoverySeconds+=seconds;
 return s.recoverySeconds>=17&&restore(s);
}
function tickActor(s,seconds,{paused=false}={}){
 const a=s.actor;
 if(paused||a.room===s.missing||!Number.isFinite(seconds)||seconds<=0)return a.clock;
 a.clock+=seconds;
 return a.clock;
}
function patrol(s,seconds,{paused=false}={}){
 const a=s.actor;
 if(paused||a.room===s.missing||!Number.isFinite(seconds)||seconds<=0)return a;
 // Stage motion cap is independent of elapsed active time. No teleport on a stalled frame.
 const dt=Math.min(.12,seconds), from=patrolNodes[a.room];
 if(a.room==="lower"&&a.phase<.32&&a.intent==="listen-for-tether"&&s.room==="lower"&&!s.covered&&s.next<2){
   a.position={...from};a.phase=0;return a;
 }
 let targetIndex=a.index;
 for(let i=1;i<=walk.length;i++){
   const j=(a.index+i)%walk.length,room=walk[j];
   if(room!==a.room&&room!==s.missing){targetIndex=j;break;}
 }
 const target=walk[targetIndex],to=patrolNodes[target];
 if(!from||!to||target===a.room)return a;
 if(a.phase>0&&a.target!==target){
   // A destination may vanish while the watcher is still on the source side.
   // Return the search to the thing it can actually touch rather than crossing a void.
   a.phase=0;a.position={...from};
 }
 a.target=target;
 if(a.intent==="listen-for-tether"&&s.room==="lower"&&s.covered)a.intent="follow-cart";
 a.phase=Math.min(1,a.phase+dt/halfBeat*(a.intent==="listen-for-tether"?1.6:1));
 a.position={x:from.x+(to.x-from.x)*a.phase,z:from.z+(to.z-from.z)*a.phase};
 if(a.phase===1){a.room=target;a.index=targetIndex;a.phase=0;}
 return a;
}
function risk(s){
 return s.room==="lower"&&!s.covered&&s.actor.room==="lower"&&s.actor.room!==s.missing&&
   s.fault>0&&s.actor.intent==="listen-for-tether"&&s.next<2&&s.actor.phase<.32;
}
return {bays,rooms,layout,fresh,graph,step,take,drop,park,unpark,inspect,assemble,change,cover,restore,tickActor,tickHouse,patrol,risk};
};
if(typeof module!=="undefined"&&module.exports)module.exports=TetherCourt(require("./HouseDirector"));
