/* Simulation adapter: real actor sight and motion from the transom geometry. */
"use strict";
const TransomActors=(EntityAI,Rules,Spatial)=>{
 const anchors={
   center:{x:1.4,y:1.17,z:0},"hood-room":{x:-3.35,y:1.17,z:-.55},annex:{x:-.4,y:1.17,z:-2.7},
   "screen-room":{x:3.67,y:1.17,z:0},sill:{x:6.7,y:1.17,z:-.55},letter:{x:7.1,y:1.17,z:-3.1}
 };
 const passages={
   "center/hood-room":[-2.63,-.55],"hood-room/center":[-1.82,-.55],
   "center/screen-room":[2.64,0],"screen-room/center":[1.84,0],
   "center/annex":[.55,-2.42],"annex/center":[.55,-1.55],
   "hood-room/annex":[-3.64,-2.37],"annex/hood-room":[-3.64,-1.64],
   "screen-room/annex":[3.44,-2.85],"annex/screen-room":[3.44,-1.68],
   "screen-room/sill":[6.06,-.49],"sill/screen-room":[5.26,-.49],
   "sill/letter":[7.05,-1.8],"letter/sill":[7.05,-1],
   "annex/letter":[4.38,-3.18],"letter/annex":[3.62,-3.18]
 };
 const point=p=>[p.x,p.z],rayPoint=p=>[p.x,p.y,p.z];
 const roomAt=(s,p)=>Spatial.floor(s,p.x,p.z);
 function adjacent(s,r){
   return Object.keys(anchors).filter(to=>Rules.linked({...s,room:r},to)).map(room=>({room,attenuation:.68}));
 }
 function begin(room="screen-room"){
   return new EntityAI({room,position:{...anchors[room]},speed:1.45,memorySeconds:7,hearingRadius:16,
     unseenPace:{creep:.34,delay:2,ramp:.65}});
 }
 function run(s,e,p,dt){
   if(p.paused||p.inspecting)return {held:true,room:e.room,position:{...e.position}};
   const eye={x:p.x,y:1.57,z:p.z},chest={...eye,y:1.17};
   const room=roomAt(s,eye)||p.room;
   const yaw=Number.isFinite(p.yaw)?p.yaw:0,pitch=Number.isFinite(p.pitch)?p.pitch:0;
   const camera={position:eye,forward:{x:Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:Math.cos(yaw)*Math.cos(pitch)},
     fovY:2*Math.atan(1/1.48),aspect:p.aspect||16/9,near:.01};
   return e.update(dt,{camera,player:{position:chest,room},flashlight:{enabled:p.lit===true,range:4.1,halfAngle:.47},
     neighbors:r=>adjacent(s,r),positionForRoom(r,from){
       const p=passages[from+"/"+r];return p?{x:p[0],y:1.17,z:p[1]}:anchors[r];
     },
     waypoint(from,to){
       const p=Spatial.waypoint(s,point(from),point(to));
       return {x:p[0],y:to.y,z:p[1]};
     },
     hasLineOfSight:(a,b)=>(a===eye||!p.covered)&&Spatial.seeHeight(s,rayPoint(a),rayPoint(b)),
     nextPosition(q,old,r){
       if(!Spatial.safe(s,point(q)))return false;
       if(p.solid&&!Spatial.separates(point(q),point(p),point(old)))return false;
       return {position:q,room:roomAt(s,q)||r};
     }});
 }
 return {begin,run,anchors,adjacent};
};
if(typeof module!=="undefined"&&module.exports)module.exports=TransomActors(require("./EntityAI"),require("./TransomWatch"),require("./TransomSpatial"));
