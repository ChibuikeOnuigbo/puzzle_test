/* The Listening Vault. One authored hall, two kinds of attention. */
"use strict";
const ListeningRoom=((S,A,Actor)=>{
 const {solid}=S;
 const bounds=Object.freeze({left:.1,right:14.65,near:-3.45,far:3.45,ceiling:3.20});
 const colors={stone:"wall",lintel:"metal",rail:"brass",relief:"metal"};
 const col=(x0,z0,x1,z1,y=3.2,material=colors.stone)=>solid(material,x0,0,z0,x1,y,z1);
 // The mesh and step logic read the same footprint. No audible seam
 // can extend beyond what appears to be cloth or iron.
 const surface=Object.freeze({
   rug:Object.freeze({x0:3.41,x1:10.61,z0:bounds.near,z1:-.80}),
   grille:Object.freeze({x0:3.42,x1:10.61,z0:.82,z1:bounds.far}),
 });
 const contains=(q,x,z)=>x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1;
 const floorMaterial=(x,z)=>contains(surface.rug,x,z)?"rug":contains(surface.grille,x,z)?"grille":"stone";
 const finishPlates=Object.freeze([
   solid("brass",4.516,1.25,-.46,4.55,1.60,-.17),
   solid("metal",4.516,1.25,.17,4.55,1.60,.46)
 ]);
 const walls=Object.freeze([
   col(4.55,-.77,9.65,.80),...finishPlates,
   col(5.91,-3.45,6.33,-2.95,2.64),
   col(8.50,2.76,8.91,3.45,2.6),
   ...[3.42,10.61].map(x=>solid("brass",x-.062,1.88,bounds.near,x+.062,2.16,bounds.far)),
   col(3.07,3.04,3.23,3.43,1.58,"metal"),
   solid("brass",3.08,1.40,2.96,3.23,1.54,3.22),
   solid("metal",13.94,.20,-1.67,14.58,1.71,-.58),
   solid("metal",13.94,.20,.58,14.58,1.71,1.67),
   col(14.19,-1.50,14.58,-.78,.24,"floor"),
   col(14.19,.78,14.58,1.50,.24,"floor"),
 ]);
 const spawn=Object.freeze({x:1.37,y:1.54,z:0,yaw:Math.PI/2,pitch:0});
 const eye=Object.freeze({x:6.67,z:-1.40,y:1.22,mode:"still"});
 const ear=Object.freeze({x:7.39,z:1.69,y:1.3});
 const echo=Object.freeze({x:7.55,y:1.30,z:2.66});
 const latch=Object.freeze({id:"rattle",x:3.15,z:2.92,y:1.48,r:.36,label:"Pull the braided bell cord"});
 const mark=(id,z,label)=>Object.freeze({id,x:13.91,z,y:1.38,r:.46,label});
 const original=mark("raised",-1.13,"Lift the raised pressure record");
 const facsimile=mark("flat",1.13,"Compare the flat training copy");
 const back=Object.freeze({id:"study",x:.23,y:1.42,z:0,r:.65,label:"Return to the Study"});
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const actorClearance=S.actorRadius+S.watcherRadius, pairClearance=2*S.watcherRadius;
 // Static contact and body contact are separate: even an immobile, lit
 // statue still occupies space. Older overlaps can move apart, not deeper.
 function keepsClear(next,from,body,clearance){
   const after=dist(next,body);
   return after>=clearance||after>dist(from,body)+1e-7;
 }
 const sameFloor=(a)=>a.x>=3.54&&a.x<=10.48;
 const carpet=(x,z)=>floorMaterial(x,z)==="rug";
 const conductive=(x,z)=>floorMaterial(x,z)==="grille";
 function walkable(x,z,r=S.actorRadius,actor=false){
   return Number.isFinite(x)&&Number.isFinite(z)&&x>bounds.left+r&&x<bounds.right-r&&z>bounds.near+r&&z<bounds.far-r
    &&(!actor||x>=3.42+.062+r&&x<=10.61-.062-r)
    &&!walls.some(w=>(actor?w.y0<=2.04:w.y0<1.82)&&S.overlaps(w,x,z,r));
 }
 function visible(a,b){return !walls.some(w=>S.rayHits(w,a,b));}
 function reachable(a,b,r){
   const n=Math.ceil(dist(a,b)/.068);
   for(let i=1;i<n;i++)if(!walkable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,r,true))return false;
   return true;
 }
 function toward(e,p,side){
   const r=S.watcherRadius;
   if(reachable(e,p,r))return p;
   const nodes=side<0?[[5.3,-2.08],[6.52,-2.26],[8.85,-2.1]]:[[6.37,1.47],[7.72,2.61],[8.31,2.25],[9.15,1.53]];
   // Recompute against physical wall faces. Waypoints never carry an actor through a prop.
   const paths=nodes.map(([x,z])=>({x,z,y:e.y})).filter(q=>dist(e,q)>.16&&reachable(e,q,r)&&reachable(q,p,r));
   return paths.sort((a,b)=>dist(e,a)+dist(a,p)-dist(e,b)-dist(b,p))[0]||e;
 }
 class Vault{
   constructor({cue}={}){
     this.cue=cue||(()=>{});
     this.p={...spawn};this.enemy={...eye};this.ear={...ear,mode:"idle"};
     this.layout={rooms:new Set(["vault"])};
     this.parts=new Set(["frame","print"]);this.panel=false;this.hidden=false;this.clock=0;
     this.caught=0;this.won=false;this.listeningProof=false;this.frozen=false;this.unseen=0;
     this.lastSeen=null;this.ring=0;this.hum=0;this.impact=0;this.grace=0;this.stride=0;
     this.listener=this.newListener();
   }
   get remaining(){return 0;}
   room(){return "vault";}
   newListener(){return new Actor({position:ear,room:"vault",perception:"sound-only",speed:1.24,memorySeconds:6});}
   walkable(x,z){
     return walkable(x,z)&&[this.enemy,this.ear].every(a=>keepsClear({x,z},this.p,a,actorClearance));
   }
   visible(a,b){return visible(a,b);}
   targets(){
     if(this.won)return [];
     return [latch,back,...(this.listeningProof?[]:[original,facsimile])];
   }
   act(id){
     const p=this.p,m=this.targets().find(x=>x.id===id);
     if(!m||dist(p,m)>1.15||!visible(p,m))return false;
     if(id==="study"){this.won=true;return true;}
     if(id==="rattle"){
       if(this.ring>.42)return false;
       this.ring=6.20;this.hum=0;
       this.cue("The pipe carries the brass rattle across the grating.","census-chime");
       return true;
     }
     if(id==="flat"){
       this.cue("Flat ink. No pressure ever reached the other side.","none");
       return true;
     }
     this.listeningProof=true;
     this.cue("Six worker stamps. The seventh impression is the unattended bell. Leave by the far arch.","reveal");
     return true;
   }
   move(dt,speed){
     const p=this.p;
     if(!Number.isFinite(speed)||speed<=0||!conductive(p.x,p.z))return;
     this.stride+=speed*dt;
     if(this.stride<.64)return;
     this.stride%=.64;
     this.impact=.32;
     this.listener.hear({position:{...p,y:this.ear.y},kind:"grating",loudness:speed>2.6?.91:.57});
     return true;
   }
   step(dt,view){
     if(!Number.isFinite(dt)||dt<=0||this.won)return;
     dt=clamp(dt,0,.06);this.clock+=dt;const p=this.p,e=this.enemy;
     if((p.x>14.26||p.x<.48)&&Math.abs(p.z)<.53){this.won=true;return;}
     this.impact=Math.max(0,this.impact-dt);this.ring=Math.max(0,this.ring-dt);
     this.hum-=dt;
     if(this.ring>0&&this.hum<=0){
       this.hum=.45;
       this.listener.hear({position:echo,kind:"bell",loudness:2.3});
     }
     const canMove=(from,x,z,other)=>walkable(x,z,S.watcherRadius,true)
       &&keepsClear({x,z},from,p,actorClearance)&&keepsClear({x,z},from,other,pairClearance);
     const sound=this.listener.update(dt,{positionForRoom:()=>echo,
       waypoint:(a,b)=>toward(a,{...b,y:a.y},1),
       nextPosition:(q,from)=>{
         const next={...from};
         if(!S.slide(next,q.x-from.x,q.z-from.z,(x,z)=>canMove(next,x,z,e)))return false;
         return {...q,x:next.x,z:next.z};
       }});
     Object.assign(this.ear,sound.position,{mode:sound.target?"searching":"still"});
     this.frozen=A.observed(p,e,view,visible);
     if(this.frozen)this.unseen=0;
     const seen=sameFloor(p)&&visible(e,p)&&this.clock>=this.grace;
     if(seen)this.lastSeen={x:p.x,z:p.z,y:e.y};
     if(!this.frozen){
       this.unseen=seen||this.lastSeen?this.unseen+dt:0;
       const target=toward(e,this.lastSeen||eye,-1),d=dist(e,target);
       e.mode=this.unseen>2?"pursuing":this.unseen?"creeping":"still";
       const speed=.57+1.25*clamp((this.unseen-2)/1.15,0,1);
       if(d>.04){
         const scale=Math.min(1,dt*speed/d);
         S.slide(e,(target.x-e.x)*scale,(target.z-e.z)*scale,(x,z)=>canMove(e,x,z,this.ear));
       }
     }else e.mode="frozen";
     if(sameFloor(p)&&this.clock>=this.grace&&(this.frozen?[this.ear]:[e,this.ear]).some(a=>dist(a,p)<.44&&visible(a,p))){
       ++this.caught;this.grace=this.clock+1.45;this.ring=0;this.impact=0;this.stride=0;this.unseen=0;this.frozen=false;this.lastSeen=null;
       Object.assign(p,spawn);Object.assign(e,eye);Object.assign(this.ear,ear);
       this.listener=this.newListener();
       this.cue("Back below the low beam. The record hasn't changed.","slam");
     }
   }
 }
 return {Vault,bounds,walls,surface,floorMaterial,finishPlates,carpet,conductive,echo,latch,original,facsimile,back,spawn,walkable,visible};
})(typeof module!=="undefined"&&module.exports?require("./spatial"):PreviewSpatial,
   typeof module!=="undefined"&&module.exports?require("./ash-return"):AshReturn,
   typeof module!=="undefined"&&module.exports?require("../engine/EntityAI"):EntityAI);
if(typeof module!=="undefined"&&module.exports)module.exports=ListeningRoom;
