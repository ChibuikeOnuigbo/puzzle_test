/* Authored, reversible shunt. The runner's identity/pose outlive a room. */
"use strict";
const ReturnShunt=Director=>{
 const rooms=Object.freeze({home:"longrecord",desk:"shuntworks",east:"shunteast",west:"shuntwest",cover:"shuntcover"});
 const {home,desk,east,west,cover}=rooms,bays=[east,west];
 const connects=Object.freeze([[home,desk],[desk,east],[desk,west],[desk,cover]]);
 const door=id=>({id:"bay-"+id,from:desk,to:id});
 const edges=Object.freeze([{id:"home",from:desk,to:home},...bays.map(door),{id:"cover",from:desk,to:cover}]);
 const signature="seam-runner";
 const savedPawn=()=>({id:signature,room:"duct",steps:0,rest:0});
 const clamp=(v,lo,hi)=>Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):lo;
 const initial=(room=home)=>({room,seen:0,winding:false,panel:false,phase:"survey",gone:null,timer:0,
   target:null,hearFor:0,risk:0,covered:false,runner:savedPawn(),sheet:false,checkedReturn:false,done:false,retreats:0});
 function edition(code){
   const raw=Number(code),n=Number.isFinite(raw)?Math.abs(Math.trunc(raw)):0;
   const lost=bays[n%2],live=bays[1-n%2];
   return {lost,live,tone:Math.floor(n/2)%2===0?"cup":"reed",hold:34+Math.floor(n/4)%3*4};
 }
 function graph(){
   return new Director({rooms:Object.values(rooms),edges,
    start:home,exit:home});
 }
 function activeGraph(s){
   const h=graph();
   if(s.gone)h.tryShift({deleteRooms:[s.gone],trigger:"chime"},{playerRoom:desk,preservedRooms:[cover]});
   return h;
 }
 function linked(s,a,b){return a!==s.gone&&b!==s.gone&&connects.some(([x,y])=>x===a&&y===b||x===b&&y===a);}
 function arrive(s,room){
   if(room!==s.room&&!linked(s,s.room,room))return false;
   if(room!==s.room){s.risk=0;s.covered=false;s.panel=false;}
   s.room=room;
   const i=bays.indexOf(room);if(i!==-1)s.seen|=1<<i;
   return true;
 }
 function missing(s){
   return bays.includes(s.gone)?{room:s.gone,tells:["still-thread","dead-rebound"]}:null;
 }
 function carried(s){return s.sheet?"inventory":null;}
 function shift(s,wanted,{reason="chime"}={}){
   if(!bays.includes(wanted)||wanted===s.gone)return false;
   const h=activeGraph(s),back=s.gone,rest=back?[back]:[];
   const result=h.tryShift({deleteRooms:[wanted],restoreRooms:rest,add:rest.map(door),trigger:reason},
    {playerRoom:s.room,preservedRooms:[desk,cover],solved:[],visibleDoors:s.panel?[]:bays.map(id=>door(id).id)});
   if(result.ok)s.gone=wanted;
   return result.ok;
 }
 function cut(s,e){
   if(s.phase!=="survey"||!s.winding||s.seen!==3||!s.panel)return "unready";
   if(!shift(s,e.lost,{reason:"lookAway"}))return "observed";
   s.phase="missing";s.panel=false;return "lost";
 }
 function release(s,e){
   if(s.phase!=="traded")return false;
   if(!shift(s,e.lost))return false;
   s.phase="echo-returned";s.timer=0;
   s.runner.rest=12;
   // Deliberately retain runner.room and runner.steps from the frozen room.
   s.checkedReturn=false;return true;
 }
 function act(s,room,verb,code){
   if(s.room!==room||s.done)return "ignored";
   const e=edition(code);
   if(room===cover&&verb==="wind"){
     if(s.winding)return "ignored";
     s.winding=true;return "wound";
   }
   if(room===cover&&verb==="hide"){
     s.covered=!s.covered;s.risk=0;
     return s.covered?"hidden":"clear";
   }
   if(room===desk&&verb==="face"){s.panel=!s.panel;return s.panel?"instruments":"doors";}
   if(room===desk&&verb==="trip")return cut(s,e);
   if(room===cover&&(verb==="cup"||verb==="reed")){
     if(s.phase!=="missing"&&s.phase!=="echo-returned")return "unready";
     if(!s.covered)return "keep-low";
     if(s.target||s.runner.room===e.live&&s.runner.rest>.2)return "listening";
     s.target=verb===e.tone?e.live:desk;s.hearFor=2.4;
     return verb===e.tone?"lure":"wrong-ring";
   }
   if(room===desk&&verb==="swap"){
     if((s.phase!=="missing"&&s.phase!=="echo-returned")||s.runner.room!==e.live||s.runner.rest<.35)return "no-weight";
     if(!s.panel)return "observed";
     if(!shift(s,e.live,{reason:"lookAway"}))return "observed";
     s.phase="traded";s.timer=e.hold;s.panel=false;s.checkedReturn=false;return "traded";
   }
   if(room===e.lost&&verb==="lift"){
     if(s.phase!=="traded"||s.sheet)return "ignored";
     s.sheet=true;return "lifted";
   }
   if(room===desk&&verb==="return"){
     if(s.phase!=="traded")return "ignored";
     return release(s,e)?"restored":"leave-bay";
   }
   if(room===desk&&verb==="verify"){
     if(s.panel||s.phase!=="echo-returned"||s.runner.room!==e.live)return "not-on-scale";
     s.checkedReturn=true;return "same-runner";
   }
   if(room===cover&&verb==="file"){
     if(!s.sheet||!s.checkedReturn)return "unready";
     s.done=true;s.risk=0;return "filed";
   }
   return "ignored";
 }
 const visible=s=>!s.done&&s.runner.room!==s.gone&&s.runner.room!=="duct";
 function pulse(s,code,dt,{hidden=false,paused=false,inspecting=false}={}){
   if(s.done||hidden||paused||inspecting||s.room===home||!Number.isFinite(dt)||dt<=0)return "";
   const e=edition(code);
   if(s.phase==="traded"){
     s.timer=Math.max(0,s.timer-dt);
     return s.timer===0&&release(s,e)?"restored":"";
   }
   if(s.target){
     s.hearFor=Math.max(0,s.hearFor-dt);
     if(s.hearFor===0){
       s.runner.room=s.target;s.runner.steps++;s.runner.rest=s.target===e.live?19:4;
       s.target=null;return s.runner.room===e.live?"scale-loaded":"found-desk";
     }
   }
   if(!visible(s))return "";
   const same=s.room===s.runner.room;
   s.runner.rest=Math.max(0,s.runner.rest-dt);
   if(same&&!s.covered){
     s.risk+=dt;
     if(s.risk>=2.6){
       s.retreats++;s.room=cover;s.covered=true;s.panel=false;s.risk=0;
       return "retreat";
     }
   }else s.risk=0;
   if(s.runner.rest===0){
     s.runner.room="duct";s.runner.steps++;return "cleared";
   }
   return "";
 }
 function restore(raw,code,room=home){
   const s=initial(Object.values(rooms).includes(room)?room:home), e=edition(code);
   if(!raw||typeof raw!=="object")return s;
   s.seen=Math.trunc(clamp(raw.seen,0,3));s.winding=raw.winding===true;
   s.covered=s.room===cover&&raw.covered===true;
   s.panel=s.room===desk&&raw.panel===true;
   s.phase=s.winding&&s.seen===3&&["missing","traded","echo-returned"].includes(raw.phase)?raw.phase:"survey";
   s.gone=s.phase==="survey"?null:s.phase==="traded"?e.live:e.lost;
   if(s.room===s.gone)s.room=desk;
   s.timer=s.phase==="traded"?clamp(raw.timer,0,e.hold):0;
   s.sheet=s.phase!=="survey"&&raw.sheet===true;
   s.checkedReturn=s.phase==="echo-returned"&&raw.checkedReturn===true;
   s.done=s.sheet&&s.checkedReturn&&raw.done===true;
   s.retreats=Math.floor(clamp(raw.retreats,0,1e5));
   if(s.phase!=="survey"){
     const r=raw.runner||{};
     s.runner={id:signature,room:s.phase==="traded"?e.live:[desk,e.live,"duct"].includes(r.room)?r.room:"duct",
       steps:Math.floor(clamp(r.steps,0,1e5)),rest:clamp(r.rest,0,19)};
     s.target=s.phase!=="traded"&&[desk,e.live].includes(raw.target)?raw.target:null;
     s.hearFor=s.target?clamp(raw.hearFor,0,2.4):0;
     s.risk=clamp(raw.risk,0,2.59);
   }
   arrive(s,s.room);
   return s;
 }
 return {rooms,connects,edition,initial,restore,arrive,linked,missing,carried,act,pulse,visible};
};
if(typeof module!=="undefined"&&module.exports)module.exports=ReturnShunt(require("./HouseDirector"));
