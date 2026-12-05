/* Original sound investigation. Route data is fictional and uses room units. */
"use strict";
const AbsentCaller=(Director)=>{
 const rooms=["stair","office","vent","booth","switch","sump","echo"];
 const edges=[
  ["stair","office"],["stair","vent"],["office","switch"],["vent","booth"],
  ["booth","switch"],["switch","sump"],["switch","echo"],
 ].map(([from,to])=>({id:from+":"+to,from,to}));
 const itemSpots={reed:"office",lug:"booth",log:"sump"};
 const critical=Object.entries(itemSpots).map(([id,room])=>({id,room}));
 const retreat=new Set(["stair","vent"]);
 const volume={stair:[0,0],office:[1,0],vent:[0,1],booth:[1,1],switch:[2,.5],sump:[3,.6],echo:[2.8,0]};
 const bands=["long","broken","short"];
 const adjacency=Object.fromEntries(rooms.map(r=>[r,edges.flatMap(e=>e.from===r?[e.to]:e.to===r?[e.from]:[])]));
 const fresh=()=>({room:"stair",pardon:100,foil:false,thread:false,assembled:false,latched:false,recorded:false,
   covered:false,exposure:0,strikes:0,blocked:false,missing:false,items:{...itemSpots},
   actor:{at:"switch",next:null,phase:0,age:0,aim:null},restarts:0});
 const norm=(n,m)=>((n%m)+m)%m;
 function edition(token){
   const n=Math.abs(Math.trunc(Number(token)||0));
   const reflected=n%2===1,index=Math.floor(n/3)%3,ridge=Math.floor(n/17)%3;
   const target=norm((reflected?2-index:index)+ridge,3);
   return {reflected,index,ridge,target,band:bands[target]};
 }
 function graph(s,erase=s.missing){
   const model=new Director({rooms,edges,start:"stair",exit:"stair",critical});
   const result=erase?model.tryShift({deleteRooms:["echo"],trigger:"chime"},
     {playerRoom:s.room,itemLocations:s.items,preservedRooms:["office","vent","booth","sump"]}):{ok:true};
   return {model,result};
 }
 function neighbors(s,r){
   if(r==="echo"&&s.missing)return [];
   const links=adjacency[r]||[];
   return s.missing?links.filter(x=>x!=="echo"):links;
 }
 function travel(s,r){
   if(!neighbors(s,s.room).includes(r))return "closed";
   if(r==="sump"&&!s.latched)return "unready";
   s.room=r;s.covered=false;s.exposure=0;return "travel";
 }
 function observe(s,what){
   if(what==="foil"&&s.room==="office")return s.foil=true;
   if(what==="thread"&&s.room==="booth")return s.thread=true;
   return false;
 }
 function take(s,id){
   if(!Object.hasOwn(itemSpots,id)||s.items[id]!==s.room||id==="log"&&!s.latched)return false;
   s.items[id]="inventory";return true;
 }
 function drop(s,id){
   if(s.items[id]!=="inventory"||s.assembled&&id!=="log"||s.recorded&&id==="log")return false;
   s.items[id]=s.room;return true;
 }
 function join(s){
   if(s.room!=="booth"||s.assembled||s.items.reed!=="inventory"||s.items.lug!=="inventory")return false;
   s.items.reed=s.items.lug="booth";s.assembled=true;return true;
 }
 function quiet(s){if(!retreat.has(s.room))return false;s.exposure=0;s.covered=true;s.strikes=0;s.blocked=false;return true;}
 function listen(s,which,token){
   if(!["office","booth"].includes(s.room)||!s.assembled||!s.foil||!s.thread||s.blocked||s.latched||!bands.includes(which))return "unready";
   const looksTrue=which===edition(token).band;
   if(!looksTrue){
    s.pardon=Math.max(0,s.pardon-20);s.strikes++;
    if(s.strikes>=3)s.blocked=true;
   }
   // Correct relay rings in the false room. The stronger wrong reading
   // telegraphs exactly where the caller is coming.
   s.actor.aim=looksTrue&&!s.missing?"echo":s.room;
   return looksTrue?"ring":"wrong";
 }
 function route(s,start,target){
   const queue=[start],seen=new Set(queue),prev=new Map();
   for(const r of queue){
    if(r===target){
     let a=r;
     while(prev.has(a)&&prev.get(a)!==start)a=prev.get(a);
     return a===start?null:a;
    }
    for(const n of neighbors(s,r))if(!seen.has(n)){seen.add(n);prev.set(n,r);queue.push(n);}
   }
   return null;
 }
 function hold(s){
   if(!retreat.has(s.room)||!s.covered||s.actor.at!=="echo"||s.missing)return false;
   if(!graph(s,true).result.ok)return false;
   s.missing=true;return true;
 }
 function restore(s){
   if(!retreat.has(s.room)||!s.covered||!s.missing)return false;
   s.missing=false;return true;
 }
 function seal(s){
   if(s.room!=="switch"||s.actor.at!=="echo"||!s.assembled||!s.foil||!s.thread)return false;
   s.latched=true;return true;
 }
 function tick(s,seconds,active=true){
   if(!active||!Number.isFinite(seconds)||seconds<=0||s.missing&&s.actor.at==="echo")return "still";
   const dt=Math.min(.12,seconds),a=s.actor;a.age+=dt;
   const n=a.next||route(s,a.at,a.aim);
   if(n&&neighbors(s,a.at).includes(n)){
     a.next=n;a.phase=Math.min(1,a.phase+dt*(s.pardon<=0?1.13:.75));
     if(a.phase===1){a.at=n;a.next=null;a.phase=0;}
   }
   if(n&&!neighbors(s,a.at).includes(n)){a.next=null;a.phase=0;}
   if(!n&&a.at===a.aim)a.aim=null;
   if(a.at===s.room&&!s.covered&&!retreat.has(s.room)&&a.at!=="echo"){
     s.exposure+=dt;
     if(s.exposure>=.85){
       s.room="vent";s.covered=true;s.exposure=0;s.restarts++;a.aim="switch";
       return "retreat";
     }
   }else s.exposure=0;
   return "move";
 }
 const record=s=>s.room==="sump"&&s.latched&&s.items.log==="inventory"&&(s.recorded=true);
 function position(s){
   const a=s.actor,from=volume[a.at],to=volume[a.next]??from;
   return {x:from[0]+(to[0]-from[0])*a.phase,z:from[1]+(to[1]-from[1])*a.phase};
 }
 return {rooms,edges,bands,edition,fresh,graph,neighbors,travel,observe,take,drop,join,quiet,listen,hold,restore,seal,tick,record,position};
};
if(typeof module!=="undefined"&&module.exports)module.exports=AbsentCaller(require("./HouseDirector"));
