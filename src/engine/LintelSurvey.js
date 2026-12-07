"use strict";
const LintelSurvey=(AI)=>{
const pos={threshold:{x:-2,y:0,z:0},bay:{x:0,y:0,z:0},hall:{x:2,y:0,z:0},
  recess:{x:0,y:0,z:2},bypass:{x:2,y:0,z:2},plate:{x:4,y:0,z:0}};
function connections(s){
  return [["threshold","bay",.64],["bay","hall",.67],["bay","recess",.29],
    ...(s.fitted?[["hall","bypass",.7]]:[]),...(s.open?[["hall","plate",.57]]:[])];
}
function neighbors(s,r){return connections(s).filter(([a,b])=>a===r||b===r)
  .map(([a,b,attenuation])=>({room:a===r?b:a,attenuation}));}
const entryWindow=.54;
const fresh=()=>({room:"threshold",arrival:0,cap:false,collar:false,wear:false,mark:false,fitted:false,lit:false,watch:false,hidden:false,open:false,proof:false,misses:0});
function edition(seed){const n=Math.abs(Math.trunc(Number(seed)))||0;
  const wear=n%4,slit=Math.floor(n/4)%4;return {wear,slit,setting:(wear-slit+4)%4};}
function agent(saved=null){
  const cfg={position:pos.hall,room:"hall",speed:1.6,hearingRadius:18,memorySeconds:8};
  if(!saved||!Object.hasOwn(pos,saved.room)||![saved.position?.x,saved.position?.y,saved.position?.z].every(Number.isFinite))return new AI(cfg);
  const e=new AI({...cfg,room:saved.room,position:saved.position});
  e.time=Number.isFinite(saved.time)&&saved.time>=0?saved.time:0;
  const t=saved.target;
  if(t&&Object.hasOwn(pos,t.room)&&Number.isFinite(t.expires)&&t.expires>e.time&&
      [t.position?.x,t.position?.y,t.position?.z].every(Number.isFinite))e.target={...t,position:{...t.position}};
  return e;
}
function store(e){return {room:e.room,position:{...e.position},time:e.time,target:e.target?{...e.target,position:{...e.target.position}}:null};}
function point(r){return pos[r];}
function atPoint(p){return Object.keys(pos).find(r=>Math.hypot(pos[r].x-p.x,pos[r].z-p.z)<.12);}
function sense(s,e,seconds){
  const pc=point(s.room), p={...pc,x:pc.x+.03,z:pc.z+.28};
  const forward={x:s.watch?1:-1,y:0,z:0};
  const camera={position:p,forward,fovY:Math.PI/2,aspect:1.6,near:.01};
  const sight=(from,to)=>{
    if(s.hidden)return false;
    if(s.room==="recess"||s.room==="threshold"||e.room==="bypass")return false;
    const sameRoom=e.room===s.room;
    const alongHall=(e.room==="hall"&&s.room==="bay")||(e.room==="bay"&&s.room==="hall");
    if(sameRoom||alongHall)return true;
    const puppetCoordinate=atPoint(from)||atPoint(to);
    return puppetCoordinate===s.room;
  };
  return e.update(seconds,{camera,player:{position:p,room:s.room},flashlight:{enabled:s.lit,range:4.8,halfAngle:.58},
    hasLineOfSight:sight,neighbors:r=>neighbors(s,r),positionForRoom:point,
    nextPosition(p,_before,current){return {position:p,room:atPoint(p)??current};}});
}
function advance(s,e,seconds,{inspecting=false,paused=false}={}){
  if(inspecting||paused||s.room==="threshold")return {held:true,recovered:false};
  const snapshot=sense(s,e,seconds);
  // Let the painted threshold actually appear before nearby contact is
  // evaluated. The watcher still moves, and there is no time added while
  // inspecting, paused, or turning the lamp. A preloaded old save cannot
  // reserve a fresh warning by toggling the gauge.
  const grace=Number.isFinite(s.arrival)?Math.min(entryWindow,Math.max(0,s.arrival)):0;
  const d=Number.isFinite(seconds)?Math.max(0,Math.min(.1,seconds)):0;
  s.arrival=Math.max(0,grace-d);
  if(s.arrival>0)return {held:false,recovered:false,snapshot};
  if(!s.open&&!s.hidden&&!snapshot.frozen&&e.room===s.room&&s.room!=="recess"){
    const player=point(s.room);
    if(Math.hypot(player.x-e.position.x,player.z-e.position.z)<=.64){
      s.room="threshold";s.hidden=false;s.lit=false;s.watch=false;s.arrival=0;
      const recovery=agent();
      Object.assign(e,recovery);
      return {held:false,recovered:true,snapshot};
    }
  }
  return {held:false,recovered:false,snapshot};
}
const legal=(s,r)=>(r!=="hall"||s.open)&&neighbors(s,s.room).some(x=>x.room===r);
function action(s,e,id,value,seed){
  if(id==="travel"){
    if(!legal(s,value))return "closed";
    s.arrival=value==="bay"&&s.room==="recess"?entryWindow:0;
    s.room=value;s.hidden=false;
    if(value==="bay"){s.lit=true;s.watch=true;}
    return "entered";
  }
  if(id==="cap"&&s.room==="bay"){s.cap=true;return "cap";}
  if(id==="collar"&&s.room==="recess"){s.collar=true;return "collar";}
  if(id==="wear"&&s.room==="bay"){s.wear=true;return "wear";}
  if(id==="mark"&&s.room==="recess"){s.mark=true;return "mark";}
  if(id==="hide"&&s.room==="recess"){s.hidden=true;return "hidden";}
  if(id==="fit"&&s.room==="bay"){
    if(s.cap&&s.collar){s.fitted=true;return "fit";}
    return "parts";
  }
  if(id==="lure"&&s.room==="recess"){
    const room="bypass";
    e.hear({position:point(room),room,kind:s.fitted?"fake-knock":"closed-pipe",loudness:3});
    if(s.fitted){s.misses=0;sense(s,e,0);}
    return s.fitted?"carried-knock":"muffled";
  }
  if(id==="lamp"){
    if(value==="dark")s.lit=false;
    else if(value==="away"||value==="watch"){s.watch=value==="watch";s.lit=true;}
    return "lamp";
  }
  if(id==="seal"&&s.room==="bay"){
    if(!s.fitted||!s.mark||!s.wear)return "unready";
    if(s.misses>=3)return "jammed";
    if(e.room!=="bypass")return "watched";
    if(value!==edition(seed).setting){s.misses++;return s.misses>=3?"jammed":"wrong-angle";}
    s.open=true;return "opened";
  }
  if(id==="proof"&&s.room==="plate"&&s.open){s.proof=true;return "filed";}
  return "ignored";
}
return {fresh,edition,neighbors,agent,store,sense,advance,action,legal,pos,entryWindow};
};
if(typeof module!=="undefined")module.exports=LintelSurvey(require("./EntityAI"));
