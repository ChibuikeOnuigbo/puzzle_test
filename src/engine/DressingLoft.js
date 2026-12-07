/* Two ways around a wardrobe. The screen, camera, acoustic cue and keeper
 * use measured world geometry; the ordinary return is never a puzzle gate. */
"use strict";
const DressingLoft=((F,O,AI)=>{
 const V=(x,y,z)=>Object.freeze({x,y,z});
 const home="glasssiding",room="dressingloft",key="dressing-loft";
 const bounds=Object.freeze({x0:-2.85,x1:2.85,z0:-3.18,z1:3.23});
 const solid=(x0,x1,z0,z1,height)=>Object.freeze({x0,x1,z0,z1,height});
 const wardrobe=solid(-.29,.29,-1.29,1.16,2.48);
 const cabinet=solid(1.50,2.49,2.70,3.13,1.27);
 const crate=solid(-2.62,-1.98,.34,1.13,.87);
 const bench=solid(-2.60,-1.86,-.32,.21,.78);
 const alcovePost=solid(-.67,-.53,-3.18,-2.11,2.47);
 const alcoveReturn=solid(-1.48,-.53,-2.21,-2.07,2.47);
 const boxes=Object.freeze([wardrobe,cabinet,crate,bench,alcovePost,alcoveReturn]);
 const playerRadius=.181,actorRadius=.193,eye=1.57,maxY=2.70;
 const clearance=.011;
 const start=V(-1.84,eye,-2.46),perch=V(1.86,1.48,.02);
 const prop=(id,x,y,z,label,aim=.097,range=1.54)=>Object.freeze({id,x,y,z,label,aim,range});
 const hinge=prop("fold",.93,1.24,.97,"Move the folding screen",.18,1.51);
 const backward=prop("fold-prev",.81,1.14,.78,"Pull the shorter brass catch",.12,1.44);
 const forward=prop("fold-next",1.101,1.14,.77,"Pull the longer brass catch",.12,1.44);
 const isFold=o=>o===hinge||o===forward||o===backward;
 const hardRay=(a,b)=>!boxes.some(g=>O.hitBox(a,b,asBox(g)));
 const rail=prop("rail",1.79,1.26,2.68,"Examine Nell’s folded schedule",.15,1.30);
 const witness=prop("tag",-1.41,1.32,.38,"Read the seamed fitting tag",.16,1.25);
 const leave=prop("leave",-1.87,1.14,-3.145,"Return to the Glass Siding",.20,1.58);
 const stage=prop("stage",-1.76,1.24,3.166,"Go through to the Scenery Dock",.36,1.61);
 const stageApproach=V(-1.76,eye,2.54);
 const left=V(-1.45,eye,.015),flank=V(-.85,eye,2.24),right=V(1.80,eye,-.82);
 const pocket=V(1.90,eye,2.42),sill=V(1.66,eye,.44);
 const landmarks=Object.freeze({start,left,flank,right,pocket,sill});
 const approaches=Object.freeze({
   right:[right,V(2.27,eye,-1.04),V(1.47,eye,-1.63)],
   sill:[sill,V(1.89,eye,.39),V(1.61,eye,.30)],
   pocket:[pocket,V(2.13,eye,2.39),V(1.65,eye,2.52)]
 });
 const marks=Object.freeze(["circle","slit","fork"]);
 const nodes=Object.freeze([start,left,flank,right,pocket,sill,V(-.76,eye,-1.72),
  V(.74,eye,-1.68),V(.53,eye,2.0),V(.48,eye,2.56),V(2.55,eye,1.58),
  V(2.57,eye,2.48),V(.48,eye,1.49),V(1.57,eye,1.86),V(2.56,eye,.58)]);
 const own=x=>x===room;
 const number=x=>Number.isFinite(x)?x:0;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,number(x)));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const mix=(a,b,f)=>V(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,a.z+(b.z-a.z)*f);
 const asBox=(g,r=0)=>({x:[g.x0-r,g.x1+r],y:[-.01,g.height+r],z:[g.z0-r,g.z1+r]});
 const flat=(a,y=eye)=>V(a.x,y,a.z);
 const roomInside=(x,z,r=0)=>x>=bounds.x0+r&&x<=bounds.x1-r&&z>=bounds.z0+r&&z<=bounds.z1-r;
 function edition(code){
   const i=Number(code)>>>0;
   const slot=(i%2)+1,order=Array.from({length:3},(_,k)=>marks[(k+(i>>>1)%3)%3]);
   return Object.freeze({slot,order:Object.freeze(order),proof:order[slot]});
 }
 function restore(seed,raw={}){
   const e=edition(seed),slot=Number.isInteger(raw?.slot)&&raw.slot>=0&&raw.slot<3?raw.slot:0;
   return {slot,kept:raw?.kept===true,seen:raw?.seen===true,e};
 }
 function fresh(seed,raw){
   const s=restore(seed,raw),actor=new AI({position:perch,room,speed:2.09,hearingRadius:11,memorySeconds:4.3,
     unseenPace:{delay:2,ramp:1.06,creep:.20}});
   actor.facing=.22;actor.stride=0;
   return {s,actor,turn:null,clock:0,threat:false,caught:false,covered:true,watch:false,noise:0,route:null,routeAt:-1,loc:"start",walk:null};
 }
 const angle=t=>t.turn?t.turn.angle:F.stops[t.s.slot];
 function railRay(t,a,b,buffer=0){
   if(boxes.some(g=>O.hitBox(a,b,asBox(g,buffer))))return false;
   if(Math.min(a.y,b.y)>2.02+buffer)return true;
   return !F.lineAngle(angle(t),a,b,buffer);
 }
 function footprint(t,x,z,r=playerRadius,motion=true){
   if(!roomInside(x,z,r+clearance))return false;
   const close=g=>x>=g.x0-r&&x<=g.x1+r&&z>=g.z0-r&&z<=g.z1+r;
   if(boxes.some(close))return false;
   if([witness,backward,forward].some(k=>Math.hypot(x-k.x,z-(k.z+.024))<r+.041))return false;
   const k={x,z};
   if(F.touchesAngle(angle(t),k,r))return false;
   // No movement into the rest of the hinge's reserved sweep. This
   // keeps predicted safe motion true throughout the visible animation.
   if(motion&&t.turn&&!F.canFold(t.turn.from,t.turn.to,[{x,z,radius:r}]))return false;
   return true;
 }
 function lineWalk(t,a,b,r){
   const avoid=r===playerRadius&&!t.s.kept,body=t.actor.position;
   const minStart=Math.min(.383,dist(a,body));
   const valid=(x,z,min)=>footprint(t,x,z,r)&&(!avoid||Math.hypot(x-body.x,z-body.z)>=min);
   if(!valid(b.x,b.z,.383))return false;
   const N=Math.ceil(dist(a,b)/.078);
   for(let k=1;k<N;k++){const f=k/N;if(!valid(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f,Math.min(.383,minStart+.025*f)))return false;}
   return true;
 }
 function path(t,a,b,r=playerRadius){
   if(lineWalk(t,a,b,r))return [b];
   const group=[a,...nodes.filter(k=>footprint(t,k.x,k.z,r)),b],goal=group.length-1,open=[0];
   const seen=new Set([0]),edges=new Map();
   for(let i=0;i<open.length;i++){
     const j=open[i];
     for(const k of Array.from(group.keys()).filter(n=>!seen.has(n)).sort((u,v)=>dist(group[u],b)-dist(group[v],b))){
       if(!lineWalk(t,group[j],group[k],r))continue;
       edges.set(k,j);seen.add(k);open.push(k);
       if(k===goal){const result=[];for(let n=k;n!==0;n=edges.get(n))result.unshift(group[n]);return result;}
     }
   }
   return [];
 }
 const inCover=v=>v.z<-2.24&&v.x<-.82;
 const initial=()=>({x:start.x,z:start.z,yaw:.115,pitch:0,eyeY:eye,aspect:16/9,room,lamp:true});
 function move(t,v,input,seconds){
   const dt=clamp(seconds,0,.085);
   v.yaw=(v.yaw+number(input.turn))%(Math.PI*2);
   v.pitch=clamp(v.pitch+number(input.pitch),-1.15,.93);
   const u=clamp(input.forward,-1,1),w=clamp(input.strafe,-1,1);
   const speed=dt*(input.sprint?3.39:2.04)/Math.max(1,Math.hypot(u,w));
   const dx=(Math.sin(v.yaw)*u+Math.cos(v.yaw)*w)*speed,dz=(Math.cos(v.yaw)*u-Math.sin(v.yaw)*w)*speed;
   const clear=(x,z)=>footprint(t,x,z)&&(t.s.kept||dist({x,z},t.actor.position)>=.325);
   const N=Math.ceil(Math.hypot(dx,dz)/.032)||1;
   for(let n=0;n<N;n++){if(clear(v.x+dx/N,v.z))v.x+=dx/N;if(clear(v.x,v.z+dz/N))v.z+=dz/N;}
   if(Math.abs(u)+Math.abs(w)>.03)t.noise=Math.max(t.noise,input.sprint?1.6:.69);
 }
 function begin(t,v,to,immediate=false){
   if(t.turn||!F.canFold(t.s.slot,to,[{x:v.x,z:v.z,radius:playerRadius},
      ...(!t.s.kept?[{x:t.actor.position.x,z:t.actor.position.z,radius:actorRadius}]:[])]))return false;
   const from=t.s.slot;t.s.slot=to;
   if(!immediate)t.turn={from,to,angle:F.stops[from],passed:0};
   t.noise=Math.max(t.noise,1.35);t.routeAt=-1;return true;
 }
 const direction=(v)=>V(Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch));
 function aiWaypoint(t,from,to){
   if(!t.route||t.clock>=t.routeAt||dist(t.route.dest,to)>.42){
     t.route={dest:{...to},points:path(t,flat(from),flat(to),actorRadius)};
     t.routeAt=t.clock+.21;
   }
   const points=t.route.points;
   while(points.length>1&&dist(points[0],from)<.13)points.shift();
   return points.length?flat(points[0],from.y):null;
 }
 function tick(t,v,seconds){
   const dt=clamp(seconds,0,.085);t.clock+=dt;
   if(t.turn){
     const a=t.turn;a.passed=Math.min(.43,a.passed+dt);
     const u=a.passed/.43,f=u*u*(3-2*u);
     a.angle=F.stops[a.from]+(F.stops[a.to]-F.stops[a.from])*f;
     if(a.passed>=.43)t.turn=null;
   }
   t.covered=inCover(v);
   if(t.s.kept||t.caught){t.threat=false;return "";}
   const a=t.actor,old=a.position,p=flat(v),d=direction(v);
   if(t.covered){a.target=null;t.noise=0;}else if(t.noise>0){
     const front=railRay(t,p,old)?1:.63;
     a.hear({position:p,room,loudness:t.noise*front,kind:"floorboards"});
     t.noise=0;
   }
   const s=a.update(dt,{camera:{position:p,forward:d,aspect:v.aspect||16/9,fovY:2*Math.atan(1/1.48)},
     flashlight:{enabled:v.lamp===true,range:6.6,halfAngle:.49},player:{position:p,room},
     hasLineOfSight:(from,to)=>!(t.covered&&from===a.position)&&railRay(t,from,to),
     waypoint:(from,to)=>aiWaypoint(t,from,to),
     nextPosition:p=>footprint(t,p.x,p.z,actorRadius)&&!inCover(p)?p:false});
   const delta=dist(old,s.position);
   if(delta>.0001){a.stride+=delta;a.facing=Math.atan2(s.position.x-old.x,s.position.z-old.z);}
   t.threat=!t.covered&&!!a.target&&!s.frozen;
   if(!t.covered&&!s.frozen&&a.unseenSeconds>=.39&&dist(v,s.position)<.57&&railRay(t,flat(v,1.38),s.position)){
     t.caught=true;return "caught";
   }
   return "";
 }
 function reach(t,v,o){
   const p=flat(v),d=direction(v),r=O.minus(o,p),aim=O.dot(r,d);
   return aim>.02&&aim<=o.range&&O.norm(r)**2-aim**2<=o.aim**2&&
     (isFold(o)?hardRay(p,o):railRay(t,p,o));
 }
 function pick(t,v){
   return [leave,...(t.s.kept?[stage]:[]),witness,...(t.s.slot>0?[backward]:[]),...(t.s.slot<2?[forward]:[]),...(!t.s.kept?[rail]:[])].filter(o=>reach(t,v,o)).sort((a,b)=>dist(v,a)-dist(v,b))[0]||null;
 }
 function act(t,v,id,arg,instant=false){
   if(t.caught)return "";
   const control={tag:witness,fold:hinge,"fold-prev":backward,"fold-next":forward,rail,leave}[id];if(!control)return "";
   const sameDist=O.norm(O.minus(control,flat(v)));
   if(sameDist>control.range+.12||(isFold(control)?!hardRay(flat(v),control):!railRay(t,flat(v),control)))return "";
   if(id==="tag"){t.s.seen=true;return "tag";}
   if(isFold(control)){
     const target=id==="fold-next"?t.s.slot+1:id==="fold-prev"?t.s.slot-1:arg;
     return begin(t,v,target,instant)?"fold":"blocked";
   }
   if(id==="leave")return "leave";
   if(t.s.kept||t.turn)return "";
   if(t.s.slot!==t.s.e.slot)return "slack";
   t.s.kept=true;t.threat=false;return "kept";
 }
 function walkRoute(t,v,dest){
   for(const q of approaches[dest]||[landmarks[dest]]){
     const way=path(t,flat(v),q);if(way.length)return way;
   }
   return [];
 }
 function fixedMove(t,v,dest){
   if(!landmarks[dest]||t.caught)return false;
   const way=walkRoute(t,v,dest);if(!way.length)return false;
   t.walk={dest,way,stuck:0};return true;
 }
 function fixedStep(t,v,seconds){
   const dt=clamp(seconds,0,.085);
   if(t.walk?.way.length){
     const q=t.walk.way[0],d=dist(v,q),turn=Math.atan2(q.x-v.x,q.z-v.z);
     v.yaw=t.watch?Math.atan2(t.actor.position.x-v.x,t.actor.position.z-v.z):turn;
     if(d<.045){t.walk.way.shift();if(!t.walk.way.length){t.loc=t.walk.dest;t.walk=null;}}
     else {
       const phi=turn-v.yaw;
       move(t,v,{forward:Math.cos(phi),strafe:Math.sin(phi)},Math.min(dt,d/2.04));
       if(d-dist(v,q)<.001&&dt>.005){
         t.walk.stuck+=dt;
         if(t.walk.stuck>.17){
           const retry=walkRoute(t,v,t.walk.dest);
           if(retry.length&&dist(retry[0],q)>.051){t.walk.way=retry;t.walk.stuck=0;}
           else if(t.walk.stuck>.62){
             // An approach is optional. When the keeper plugs all ways to
             // it, return control with no stuck walking or unavailable exit.
             t.loc=Object.keys(landmarks).reduce((x,y)=>dist(v,landmarks[x])<=dist(v,landmarks[y])?x:y);
             t.walk=null;
             tick(t,v,dt);
             return t.caught?"caught":"blocked-route";
           }
         }
       }else t.walk.stuck=0;
     }
   }
   if(t.watch)v.yaw=Math.atan2(t.actor.position.x-v.x,t.actor.position.z-v.z);
   return tick(t,v,dt);
 }
 return Object.freeze({home,room,key,own,bounds,boxes,wardrobe,cabinet,hinge,backward,forward,rail,witness,leave,stage,stageApproach,landmarks,marks,maxY,eye,
   edition,restore,fresh,initial,angle,footprint,railRay,path,move,pick,act,tick,fixedMove,fixedStep,inCover,dist,direction,playerRadius});
})(typeof module==="object"&&module.exports?require("./FoldingScreen"):FoldingScreen,
   typeof module==="object"&&module.exports?require("./GlassOptics"):GlassOptics,
   typeof module==="object"&&module.exports?require("./EntityAI"):EntityAI);
if(typeof module==="object"&&module.exports)module.exports=DressingLoft;
