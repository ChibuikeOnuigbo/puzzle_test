/* The theatrical door copies use the same protected graph as their timer. */
"use strict";
const ServiceChime=(Director,Pardon)=>{
 const ids=["a","b","c"],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const rooms=["service","linen","stair",...ids.map(i=>"copy-"+i)];
 function start(index,pardon=100,retained=null){
   if(!Number.isInteger(index)||!ids[index])throw new TypeError("Unknown live service threshold");
   const correct=ids[index],fake=ids.filter(x=>x!==correct),edge=i=>"chime-door-"+i;
   const links=ids.map(i=>({id:edge(i),from:"service",to:i===correct?"linen":"copy-"+i}));
   // Leave each copy listed only if it exists and the actual Linen Room
   // remains reachable. The fixed stair never belongs to a shift.
   const d=new Director({rooms,edges:[...links,{id:"safe-stair",from:"service",to:"stair"}],start:"service",exit:"linen"});
   const shift=d.tryShift({deleteRooms:fake.map(i=>"copy-"+i),trigger:"chime"},{playerRoom:"service",preservedRooms:["stair"]});
   if(!shift.ok)throw Error("The chime lost its protected stair");
   const meter=new Pardon({value:pardon});
   const entry=d.startTrap({room:"service",safeDoor:edge(correct),voidDoor:edge(fake[0]),act:1,pardon:meter.value,minimumSeconds:18});
   if(!entry)throw Error("Could not arm the service escape");
   let trap=d.acceptTrap(entry);
   if(retained?.correct===index&&Number.isFinite(retained.remaining)){
      trap={...trap,remaining:clamp(retained.remaining,0,trap.allottedSeconds)};
      if(trap.remaining===0)trap.status="retry";
      else if(retained.retreat===true)trap.status="retreat";
   }
   let closed=trap.status==="retreat"&&retained?.closed===true;
   function time(dt,{paused=false,hidden=false,help=false}={}){
     if(paused||hidden||help||!["escape","retreat"].includes(trap.status)||!Number.isFinite(dt)||dt<=0)return trap;
     trap=d.tickTrap(trap,dt);return trap;
   }
   function choose(i,verified=false){
     if(!Number.isInteger(i)||!ids[i]||trap.status!=="escape")return trap;
     const wanted=edge(ids[i]);
     const selected=ids[i]===correct?trap:{...trap,voidDoor:wanted};
     trap=d.chooseTrapDoor(selected,wanted,{clueFiled:verified});
     if(trap.status==="retry"&&trap.reason==="deleted-void")meter.record("wrongGuess",{id:"service-door"});
     return trap;
   }
   const tells=i=>Number.isInteger(i)&&ids[i]?d.voidTells(edge(ids[i])):[];
   const finish=(closed,reached)=>{trap=d.finishTrap(trap,{doorClosed:closed,reachedCover:reached});return trap;};
   function closeLatch(){
     if(trap.status==="retreat")closed=true;
     return closed;
   }
   const takeCover=()=>finish(closed,true);
   return {time,choose,tells,closeLatch,takeCover,closed:()=>closed,get:()=>trap,pardon:()=>meter.value,
      save:()=>({correct:index,remaining:trap.remaining,retreat:trap.status==="retreat",closed})};
 }
 return {start};
};
if(typeof module!=="undefined"&&module.exports)module.exports=ServiceChime(require("./HouseDirector"),require("./PardonMeter"));
