/* Stage-only stalking. Real furniture and safe landings contain the whole
 * scaled body, while the figure's leg phase follows traveled distance. */
"use strict";
const PitMouther=((F,AI,R)=>{
 const room="prompterpit",P=(x,y,z)=>({x,y,z}),eye=.208,body=.449,
  cradle=Object.freeze(P(1.947,0,2.956)),size=.544,span=.418,tau=2*Math.PI;
 const feet=p=>P(p.x,0,p.z),head=p=>P(p.x,eye,p.z),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const safe=p=>F.exit.some(d=>dist(p,d.foot)<.81);
 const away=p=>F.exit.every(d=>dist(p,d.foot)>.81+body);
 const wakeLine="Something scraped a brass throat behind the board.";
 function fresh(){
  return {a:new AI({position:head(cradle),room,speed:1.68,hearingRadius:9.7,
   memorySeconds:4.7,unseenPace:{delay:2,ramp:1.16,creep:.21}}),live:false,sleep:0,pending:false,
   tick:0,next:-.02,path:null,clock:0,last:null,footTime:-1,face:Math.PI,
   gait:R.fresh(),motion:false,drops:[],fault:false,frozen:false};
 }
 function trigger(t){
  if(t.live)return;
  t.live=true;t.sleep=1.36;t.pending=true;t.fault=false;
 }
 function reset(t){
  const n=fresh();trigger(n);
  n.pending=false;n.sleep=1.85;
  return n;
 }
 function stop(t){t.live=false;t.drops=[];t.fault=false;}
 function lightAt(v,a){
  if(v.watch===true&&v.lamp!==false){
   v.yaw=Math.atan2(a.x-v.x,a.z-v.z);
   v.pitch=Math.atan2(a.y-v.eyeY,Math.hypot(a.x-v.x,a.z-v.z));
  }
  const cp=Math.cos(v.pitch);
  return P(Math.sin(v.yaw)*cp,Math.sin(v.pitch),Math.cos(v.yaw)*cp);
 }
 function hear(t,p,level,kind){
  const a=t.a.position;
  t.a.hear({position:p,room,kind,loudness:level*(F.visible(a,p)?1:.62)});
 }
 function shiftDrops(t,seconds){
  const bodies=[];
  for(const drop of t.drops){
   const age=drop.age+seconds;if(age>.85)continue;
   const h=Math.max(.014,drop.h-3.26*age*age);
   bodies.push({...drop,y:h,age});
  }
  t.drops=bodies;
 }
 function addDrop(t){
  if(t.drops.length>=7)t.drops.shift();
  const p=t.a.position,f=t.face,phase=1.7+.016*Math.sin(t.gait.cycle),
   x=p.x+Math.sin(f)*.30-.014*Math.cos(f)*phase,z=p.z+Math.cos(f)*.30+.014*Math.sin(f)*phase,h=.115;
  const spot=P(x,0,z);
  if(F.floor(spot,.06)&&away(spot))t.drops.push({x,y:h,z,h,age:0});
 }
 function turnToward(a,b,k){
  const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));
  return (a+Math.sign(d)*Math.min(Math.abs(d),k)+tau)%tau;
 }
 function routeEnd(a,to){
  const intended=feet(to);
  if(F.floor(intended,body)&&away(intended))return intended;
  // For a footstep pressed against a wall, pursue the closest body-safe
  // place, not a point inside furniture or a protected threshold.
  const nearby=[];
  for(let j=0;j<8;j++)for(const r of [.17,.36,.55,.72]){
   const k=j*Math.PI/4,x=P(to.x+Math.cos(k)*r,0,to.z+Math.sin(k)*r);
   if(F.floor(x,body)&&away(x))nearby.push(x);
  }
  nearby.sort((x,y)=>dist(x,intended)-dist(y,intended)+.13*(dist(x,a)-dist(y,a)));
  return nearby[0]??a;
 }
 function tick(t,v,dt,volume=0){
  if(!t.live||t.fault)return {};
  if(!Number.isFinite(dt)||dt<0)return {};
  dt=Math.min(.075,dt);t.tick+=dt;t.motion=false;
  const cp=P(v.x,v.eyeY,v.z),d=lightAt(v,t.a.position),protectedPlace=safe(v);
  const cue=t.pending?wakeLine:null;t.pending=false;
  if(protectedPlace){t.a.target=null;t.a.noises=[];t.a.unseenSeconds=0;t.last=null;t.frozen=false;shiftDrops(t,dt);return {cue};}
  if(t.sleep>0){
    t.sleep=Math.max(0,t.sleep-dt);
    if(t.sleep>0)return {cue};
    hear(t,feet(cp),1.22,"opened sheet");
  }
  if(volume>.15)hear(t,cp,.84+volume*.34,"copper taps");
  if(!t.last||dist(v,t.last)>.14){
    if(t.footTime+.36<=t.tick){
     hear(t,P(v.x,.17,v.z),.76,"footstep");t.footTime=t.tick;t.last=feet(v);
    }
  }
  const now=t.a.position,old=feet(now);
  const hit=t.a.update(dt,{camera:{position:cp,forward:d,fovY:1.19,aspect:v.aspect||1.66},
   player:{position:cp,room},flashlight:{enabled:v.lamp!==false,range:6.2,halfAngle:.58},
   hasLineOfSight:F.visible,
   waypoint(a,b){
    const x=feet(a);
    if(t.tick>=t.next){
      t.path=F.path(x,routeEnd(x,b),body);
      t.next=t.tick+.34;
    }
    const p=t.path;
    while(p?.length>1&&dist(x,p[0])<.039&&F.swept(x,p[1],body))p.shift();
    return p?.length?head(p[0]):a;
   },
   nextPosition(a,b){
    const there=feet(a),here=feet(b);
    return away(there)&&F.swept(here,there,body)?head(there):false;
   }
  });
  const location=feet(hit.position),motion=dist(old,location);
  t.frozen=hit.frozen===true;t.motion=motion>.001&&!t.frozen;
  if(!t.frozen){
   shiftDrops(t,dt);
   if(t.motion){
    const next=Math.atan2(location.x-old.x,location.z-old.z),style=hit.pace==="pursuit"?"run":"crawl";
    const g=R.advance(t.gait,{mode:style,distance:motion,seconds:dt});
    t.face=turnToward(t.face,next,dt*5.6);t.gait=g;t.clock+=dt;
    if(t.clock>.45&&(t.face+g.cycle)%1.3<.46){addDrop(t);t.clock=0;}
   }
  }else if(motion>.00001){
   // EntityAI may move during part of its final approach before it enters
   // the beam. Position stops at the first observed point; retain pose.
   t.motion=false;
  }
  if(!t.frozen&&dist(location,v)<.475&&F.visible(cp,hit.position)){
    t.fault=true;return {cue,caught:true};
  }
  return {cue,pursuing:hit.heartbeat===true};
 }
 function actor(t){
  return t.live&&!t.fault?{position:t.a.position,feet:0,facing:t.face,cycle:t.gait.cycle,frozen:t.frozen,
   centroid:feet(t.a.position),room}:null;
 }
 const worldPose=(r,front,yaw)=>{
  const b=R.native(r,{x:0,y:0,z:.51},0);if(!b)return null;
  const f=Math.sin(yaw),c=Math.cos(yaw),draw=p=>P(front.x+(p.x*c+p.z*f)*size,p.y*size,front.z+(-p.x*f+p.z*c)*size);
  return {ribs:b.ribs.map(k=>({p:draw(k.p),r:k.r*size})),
   limbs:b.limbs.map(k=>({hinge:draw(k.hinge),knuckle:draw(k.knuckle),toe:draw(k.toe),planted:k.planted})),
   mouth:draw(b.mouth),bead:draw(b.bead),jaw:b.jaw*size};
 };
 return Object.freeze({fresh,reset,trigger,stop,tick,actor,worldPose,safe,away,body,eye,size,span,cradle});
})(...(typeof module==="object"&&module.exports?[require("./PromptFloor"),require("./EntityAI"),require("./PitMoutherRig")]:[PromptFloor,EntityAI,PitMoutherRig]));
if(typeof module==="object"&&module.exports)module.exports=PitMouther;
