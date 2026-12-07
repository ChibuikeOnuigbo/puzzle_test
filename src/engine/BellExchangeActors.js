"use strict";
const BellExchangeActors=(AI,graph,frames)=>{
const nodes={
  tower:{x:0,y:0,z:0},bench:{x:-3,y:0,z:0},stairs:{x:0,y:0,z:-3.2},
  "wash-archive":{x:3.2,y:0,z:0},"dry-archive":{x:0,y:0,z:3.2}
};
const bodyHeight=1.16, headHeight=1.55;
const bodyAt=p=>({...p,y:bodyHeight});
const at=(from,to)=>Math.hypot(from.x-to.x,from.z-to.z);
function nodeOf(point){return Object.keys(nodes).find(k=>at(nodes[k],point)<.12);}
function edgeNeighbors(w,r){
  return [...(w?.edges?.values()||[])].reduce((edges,e)=>{
    if(e.from===r)edges.push({room:e.to,attenuation:.67});
    if(!e.oneWay&&e.to===r)edges.push({room:e.from,attenuation:.67});
    return edges;
  },[]);
}
function sight(s,h,e,playerPoint,from,to){
  if(s.room==="bench"&&s.covered||s.room==="stairs"||e.room===s.deleted)return false;
  const a=at(playerPoint,from)<.01?s.room:(nodeOf(from)??e.room);
  const b=at(playerPoint,to)<.01?s.room:nodeOf(to)??e.room;
  if(a===s.room&&b===s.room)return true;
  if(from.y<-.7||to.y<-.7)return false;
  if(!edgeNeighbors(h,a).some(edge=>edge.room===b))return false;
  const atGap=a==="tower"?b:a;
  if(atGap==="bench"||atGap==="stairs")return false;
  // Both archives have a centered, 1.36 m opening; motion off the axis
  // ceases to count as visible through its plaster side pilasters.
  return atGap==="wash-archive"?Math.abs((to.z+from.z)/2)<.68:
    Math.abs((to.x+from.x)/2)<.68;
}
function spawn(s,snapshot){
  const r=Object.hasOwn(nodes,snapshot?.room)?snapshot.room:s.guard;
  const p=snapshot?.position, position=p&&[p.x,p.z].every(Number.isFinite)?p:nodes[r];
  const e=new AI({room:r,position:bodyAt(position),speed:1.8,hearingRadius:14,memorySeconds:6});
  if(snapshot&&Number.isFinite(snapshot.time)&&snapshot.time>=0)e.time=snapshot.time;
  const t=snapshot?.target;
  if(t&&Object.hasOwn(nodes,t.room)&&Number.isFinite(t.expires)&&t.expires>e.time&&t.position&&
    [t.position.x,t.position.y,t.position.z].every(Number.isFinite))e.target={...t,position:bodyAt(t.position)};
  frames.restore(e,snapshot);
  return e;
}
function store(e){return {room:e.room,position:{...e.position},time:e.time,facing:e.facing,stride:e.stride,target:e.target?{...e.target,position:{...e.target.position}}:null};}
function sound(s,e,to,seed){
  const h=graph.director({...s,seen:false},seed);
  if(!s.covered||e.room===s.deleted||!h?.rooms.has(to))return false;
  if(!e.hear({position:bodyAt(nodes[to]),room:to,kind:"spool-knock",loudness:2.5}))return false;
  s.decoyRoom=to;s.decoyArrived=false;s.searchHold=0;
  return true;
}
function tick(s,e,dt,opts={}){
  if(opts.paused||opts.inspecting||e.room===s.deleted)return {held:true,removed:e.room===s.deleted};
  if(s.decoyRoom===e.room&&!s.decoyArrived){
    s.decoyArrived=true;
    s.searchHold=8;
  }
  if(s.room!==e.room&&s.decoyRoom===e.room&&s.searchHold>0){
    s.searchHold=Math.max(0,s.searchHold-Math.max(0,Math.min(.25,Number(dt)||0)));
    s.guard=e.room;
    return {held:true,room:e.room,position:{...e.position},frozen:false,rummaging:true};
  }
  const h=graph.director({...s,seen:false},opts.seed??0), p={...nodes[s.room]};
  const native=opts.position&&[opts.position.x,opts.position.z].every(Number.isFinite);
  if(native){p.x=opts.position.x;p.z=opts.position.z;p.y=Number.isFinite(opts.position.eyeY)?opts.position.eyeY:1.57;}
  else {p.z+=.08;p.y=bodyHeight;}
  const yaw=Number.isFinite(opts.yaw)?opts.yaw:Math.PI/2,pitch=Number.isFinite(opts.pitch)?opts.pitch:0;
  const forward={x:Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:Math.cos(yaw)*Math.cos(pitch)};
  const aspect=native&&Number.isFinite(opts.position.aspect)&&opts.position.aspect>0?opts.position.aspect:1.45;
  const physicalSight=(l,r)=>s.room!=="stairs"&&!(s.room==="bench"&&s.covered)&&opts.see(l,r);
  const cfg={camera:{position:p,forward,near:native ? .08 : .01,fovY:native?2*Math.atan(1/1.48):1.06,aspect},
    player:{position:bodyAt(p),room:s.room},flashlight:{enabled:opts.lamp===true,range:4.8,halfAngle:.44},
    observationPoints:native?(pos=>[{...pos,y:headHeight},{...pos,y:.78}]):undefined,
    neighbors:r=>edgeNeighbors(h,r),positionForRoom:r=>bodyAt(nodes[r]),
    hasLineOfSight:native&&opts.see?physicalSight:(l,r)=>sight(s,h,e,p,l,r),
    nextPosition(q,before,r){
      if(opts.resolveMotion)return opts.resolveMotion(q,before,p);
      const n=nodeOf(q);return {position:q,room:n??r};
    }};
  const prior=e.position,result=e.update(dt,cfg);
  frames.move(e,prior);
  s.guard=e.room;
  if(e.room===s.decoyRoom&&!s.decoyArrived){s.decoyArrived=true;s.searchHold=8;}
  return {held:false,...result};
}
return {spawn,store,sound,tick,nodes};
};
if(typeof module!=="undefined"&&module.exports)module.exports=BellExchangeActors(require("./EntityAI"),require("./BellExchange"),require("./BellKeeperFrames"));
