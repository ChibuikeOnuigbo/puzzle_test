"use strict";
const test=require("node:test"),a=require("node:assert/strict"),
 F=require("../src/engine/FlyLoftFloor"),R=require("../src/engine/FlyLoftRoute"),AI=require("../src/engine/EntityAI");
const eye=1.53,foot=k=>({x:k.x,y:k.y-eye,z:k.z}),aim=(a,b)=>({x:b.x-a.x,y:b.y-a.y,z:b.z-a.z});
test("the production watcher advances via treads, never through the catwalk above it",()=>{
 const p=R.upper[4],entry=R.ground[4],v=R.reach(p);
 const actor=new AI({position:R.reach(entry),room:"fly-loft",speed:2.12,hearingRadius:35,memorySeconds:7,
   unseenPace:{delay:2,ramp:1.0,creep:.24}});
 const LOS=(a,b)=>!F.occluded(a,b),route=R.search(entry,p,{r:.172,h:1.70});
 let ni=0,walked=false,previous=entry,stoodUnder=true;
 const options={r:.172,h:1.70};
 const adapter={
   player:{position:v,room:"fly-loft"},camera:{position:v,forward:{x:0,y:0,z:1},fovY:1.11,aspect:1.7},flashlight:{enabled:false,range:8,halfAngle:.55},
   hasLineOfSight:LOS,
   waypoint(a){
     const place=foot(a),d=u=>Math.hypot(u.x-place.x,u.z-place.z,u.y-place.y);
     while(ni<route.length-1&&d(route[ni])<.082)ni++;
     return R.reach(route[ni]);
   },
   nextPosition(query,c){
     const keep=foot(c),step=F.move(keep,query.x-c.x,query.z-c.z,options);
     return R.reach(step);
   }
 };
 for(let k=0;k<1800;k++){
   if(k%18===0)actor.hear({position:v,room:"fly-loft",loudness:R.soundTransfer(entry,p),kind:"real overhead footfall"});
   actor.update(.035,adapter);const here=foot(actor.position);
   a.ok(Math.abs(here.y-previous.y)<.227);
   if(here.y>0&&here.y<F.deck.y-.12){
     walked=true;a.ok(here.x<-1.4&&here.z<1.16);
   }
   if(k<33){stoodUnder=stoodUnder&&here.y===0;}
   if(Math.hypot(here.x-p.x,here.y-p.y,here.z-p.z)<.18)break;
   previous=here;
 }
 a.ok(walked&&stoodUnder);
 a.ok(Math.hypot(actor.position.x-v.x,actor.position.y-v.y,actor.position.z-v.z)<.20);
 adapter.camera.forward=aim(v,actor.position);adapter.flashlight.enabled=true;
 actor.update(.035,adapter);a.equal(actor.frozen,true);
});
test("retreating on the opposite level softens the sound instead of faking silent cover",()=>{
 const a0=R.ground[4],b=R.upper[4],same=R.ground[3];
 a.ok(R.soundTransfer(a0,b)>0);
 a.ok(R.soundTransfer(a0,b)<R.soundTransfer(a0,same)*.65);
});
