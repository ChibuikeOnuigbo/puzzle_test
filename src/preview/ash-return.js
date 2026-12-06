/* Optional 3D return passage; the first Ash Annex story keeps its original hunt. */
"use strict";
const AshReturnSpace=typeof module!=="undefined"&&module.exports?require("./spatial.js"):PreviewSpatial;
const AshReturn=(()=>{
 const box=Object.freeze({minX:4.95,maxX:5.34,minZ:-1.08,maxZ:1.08,height:2.61});
 const marks=Object.freeze([-1,1].map(side=>Object.freeze({
   id:side<0?"return-north":"return-south",side,x:4.14,z:side*2.27,y:1.37,r:.34,label:"Lift the witness’s return seal"
 })));
 const start=Object.freeze({x:6.66,y:1.54,z:0,yaw:Math.PI/2,pitch:0});
 const watch=Object.freeze({x:8.04,y:1.22,z:0,mode:"search"});
 const edge=1.49;
 // The erased census chamber lives off the north way around the stone.
 // Keep all world-space planes and contact bounds here, including the
 // entrance and the movable folio shutter. Nothing teleports the camera.
 const S=AshReturnSpace,{grid,solid}=S;
 const {minX,maxX,minZ,maxZ,height}=box,trim=.035;
 const stoneParts=Object.freeze([
   solid("plaster",minX,0,minZ,maxX,height,maxZ),
   solid("metal",minX-trim,0,minZ,maxX+trim,.12,maxZ),
   solid("metal",minX-trim,2.45,minZ,maxX+trim,height+.025,maxZ)
 ]);
 const gallery=(()=>{
   const lo=4.43,hi=5.67,head=1.96,z=-grid.wingZ,end=-5.83,right=8.00,h=2.72;
   const gap=[-5.34,-4.02], jamb=5.86;
   const wall=(x0,z0,x1,z1,y0=0,y1=h)=>solid("plaster",x0,y0,z0,x1,y1,z1);
   const seam=[wall(grid.hubX,z,lo,z),wall(hi,z,grid.wingEnd,z)];
   const trim=[
     solid("metal",lo-.075,0,z-.08,lo+.035,head+.10,z+.08),
     solid("metal",hi-.035,0,z-.08,hi+.075,head+.10,z+.08)
   ];
   const frame=solid("brass",lo-.075,head,z-.08,hi+.075,head+.12,z+.08);
   // Avoid intersecting the old dado with the walk-through opening.
   const dado=[[grid.dadoStart,lo-.075],[hi+.075,grid.wingEnd]].map(([a,b])=>
      solid("cobalt",a,grid.dadoBottom,grid.dadoOuter,b,grid.dadoTop,grid.dadoInner));
   const walls=[
     wall(lo,end,lo+.09,z-.002),wall(lo,end,right,end+.09),
     wall(hi,z-.09,right,z-.009),wall(right-.09,end,right,z),
     wall(jamb-.09,end,jamb+.09,gap[0]),wall(jamb-.09,gap[1],jamb+.09,z-.09),
     wall(jamb-.09,gap[0],jamb+.09,gap[1],2.11,h)
   ];
   const shutter=solid("metal",jamb-.075,0,gap[0],jamb+.075,2.11,gap[1]);
   const raised=solid("metal",jamb-.075,2.11,gap[0],jamb+.075,h-.02,gap[1]);
   const bellBack=solid("brass",lo+.087,1.09,-4.78,lo+.21,1.62,-4.32);
   const bellHandle=solid("brass",lo+.20,1.23,-4.65,lo+.31,1.48,-4.45);
   const plate=solid("metal",right-.18,1.05,-5.34,right-.087,1.92,-4.09);
   const bell={id:"census-bell",x:lo+.32,z:-4.55,y:1.36,r:.32,label:"Ring the census bell"};
   const record={id:"census-plate",x:right-.19,z:-4.72,y:1.48,r:.46,label:"Read the witness’s erased census plate"};
   const fixed=[...walls,...trim,frame,...dado,bellBack,bellHandle,plate];
   const contains=(x,at,r)=>x>=lo&&x<=right-r&&at>=end+r&&(at<z-r||x<=hi);
   return Object.freeze({lo,hi,head,z,end,right,h,gap:Object.freeze(gap),jamb,
     seam:Object.freeze([...seam,...trim]),trim:Object.freeze(trim),frame,contains,shutter,raised,
     bellHandle,plate,bell:Object.freeze(bell),record:Object.freeze(record),fixed:Object.freeze(fixed)});
 })();
 // Both side recesses have low lintels. The shorter corridor player clears
 // them; the 2.04 m watcher can't enter either lofted beam pocket.
 const refuge=Object.freeze({minX:3.51,maxX:4.72,minZ:1.41,height:1.94});
 const refugeAt=(x)=>x<=refuge.maxX;
 const hypot=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const ease=(lo,hi,x)=>{const s=clamp((x-lo)/(hi-lo),0,1);return s*s*(3-2*s);};
 const inside=(x,z,pad=.14)=>x>box.minX-pad&&x<box.maxX+pad&&z>box.minZ-pad&&z<box.maxZ+pad;
 function clear(a,b,pad=.04){
   const intersects=(base,delta,lo,hi)=>delta?[(lo-base)/delta,(hi-base)/delta]:
     base>lo&&base<hi?[-Infinity,Infinity]:null;
   const tx=intersects(a.x,b.x-a.x,box.minX-pad,box.maxX+pad),
     tz=intersects(a.z,b.z-a.z,box.minZ-pad,box.maxZ+pad);
   return !tx||!tz||Math.max(Math.min(...tx),Math.min(...tz),.001)>=Math.min(Math.max(...tx),Math.max(...tz),.999);
 }
 // CPU visibility follows the render lens, including portrait grip offset,
 // and uses the same falloff polynomial as the flashlight shader.
 function observed(p,e,view,sight=clear){
   if(!view?.on||!sight(p,e))return false;
   const v=[e.x-p.x,e.y-p.y,e.z-p.z],{right,up,forward,focal,origin}=view;
   const d=dot(v,forward);
   if(d<=.08||Math.abs(dot(v,right))*focal[0]>d||Math.abs(dot(v,up))*focal[1]>d)return false;
   const emitter=[e.x-p.x,e.y-p.y,e.z-p.z].map((n,i)=>
     n-right[i]*origin[0]-up[i]*origin[1]-forward[i]*origin[2]);
   const length=Math.hypot(...emitter);
   if(length<.001)return false;
   const alignment=dot(emitter,forward)/length;
   const power=.76*(ease(.928,.968,alignment)*.78+ease(.975,.993,alignment)*.22)*(1-ease(4,7,length));
   return power>=.16;
 }
 function detour(e,target){
   if(clear(e,target,.16))return target;
   const points=[-1,1].map(side=>{
     const source=e.x<(box.minX+box.maxX)/2?box.minX-.20:box.maxX+.20;
     const pivot={x:source,z:side*edge};
     const far={x:source<box.minX?box.maxX+.20:box.minX-.20,z:side*edge};
     const next=hypot(e,pivot)<.065&&clear(e,far,.13)?far:pivot;
     return {next,length:hypot(e,pivot)+hypot(pivot,far)+hypot(far,target)};
   });
   points.sort((a,b)=>a.length-b.length);
   return points[0].next;
 }

 class ReturnPath {
   constructor(Base,{cue,paint}){
     // Adopt the existing renderer's visibility/portal contract, but not
     // its separate bell/deletion puzzle state. No live page state is read.
     this.base=new Base({cue,paint,campaign:true});
     Object.assign(this,this.base);
     this.cue=cue;this.paint=paint;this.returnMode=true;
     this.calibrated=false;this.focus="";this.p={...start};this.enemy={...watch};
     this.parts=new Set(["frame","print"]);this.layout=Base.topology("","east",this.parts);
     this.frozen=false;this.unseen=0;this.side=0;this.returnSeal=false;
     this.won=false;this.caught=0;this.panel=false;this.censusOpen=false;this.censusRead=false;this.hidden=false;
   }
   get remaining(){return 0;}
   get targetRoom(){return "east";}
   room(x,z){return x>3.15?"east":x< -3.15?"west":"hub";}
   floorWalkable(x,z,enemy=false){
     const body=enemy?S.watcherRadius:S.actorRadius;
     if(!Number.isFinite(x)||!Number.isFinite(z)||stoneParts.some(b=>S.overlaps(b,x,z,body)))return false;
     if(enemy)return x>refuge.maxX&&this.base.passageWalkable(x,z,true)
       &&!gallery.trim.some(b=>S.overlaps(b,x,z,S.watcherRadius));
     const r=S.actorRadius;
     if(x<=grid.hubX||z>=grid.dadoInner+S.actorRadius)return this.base.floorWalkable(x,z);
     if(!S.dreamPassage(x,z,r,true,true,false,gallery))return false;
     return !gallery.fixed.some(b=>b.y0<1.84&&S.overlaps(b,x,z,r))
       &&(this.censusOpen||!S.overlaps(gallery.shutter,x,z,r));
   }
   walkable(x,z,enemy=false){
     if(!this.floorWalkable(x,z,enemy))return false;
     const mover=enemy?this.enemy:this.p, obstacle=enemy?this.p:this.enemy;
     const gap=Math.hypot(x-obstacle.x,z-obstacle.z);
     return gap>=S.actorRadius+S.watcherRadius||gap>hypot(mover,obstacle)+1e-7;
   }
   clear(a,b,enemy=false){
     if(!clear(a,b,enemy?.15:.04))return false;
     const n=Math.ceil(hypot(a,b)/.08);
     for(let i=1;i<n;i++)if(!this.floorWalkable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,enemy))return false;
     return true;
   }
   visible(a,b){
     if(stoneParts.some(s=>S.rayHits(s,a,b)))return false;
     if(a.z>=gallery.z+.2&&b.z>=gallery.z+.2)return this.base.visible(a,b);
     return S.dreamVisible(a,b,true,true,false,gallery)
       &&!gallery.fixed.some(s=>S.rayHits(s,a,b))
       &&!S.rayHits(this.censusOpen?gallery.raised:gallery.shutter,a,b)
       &&!S.hubBoxes.some(s=>S.rayHits(s,a,b));
   }
   targets(){
     const here=this.p.z<gallery.z, targets=[];
     if(!this.returnSeal&&this.side&&this.p.x<=4.83)
       targets.push(...marks.filter(m=>m.side===this.side));
     if(here&&!this.censusOpen)targets.push(gallery.bell);
     if(here&&this.censusOpen&&!this.censusRead&&this.p.x>gallery.jamb)targets.push(gallery.record);
     return targets;
   }
   act(id){
     const m=this.targets().find(n=>n.id===id);
     if(!m||this.won||hypot(this.p,m)>1.28||!this.visible(this.p,m))return false;
     if(id===gallery.bell.id){
       this.censusOpen=true;
       this.cue("One ring. A room on the far side of the stone.", "census-chime");
     }else if(id===gallery.record.id){
       this.censusRead=true;
       this.cue("Mara’s census: seven inside. The House recorded six. The seventh was never a guest.", "reveal");
     }else{
       this.returnSeal=true;
       this.cue("The witness’s seal. Take the open arch back to the Study.", "reveal");
     }
     return true;
   }
   step(dt,view){
     if(!dt||this.won)return;
     dt=clamp(dt,0,.06);this.clock+=dt;
     const p=this.p,e=this.enemy;
     const side=Math.sign(p.z);
     if(!this.side&&p.x<5.24&&p.x>4.74&&Math.abs(p.z)>=1.23){
       this.side=side;
       this.cue("Solid stone breaks the beam. Follow the bent brass rail.","echo");
     }
     // The other shoulder is always a valid retreat. Switching at the far
     // end lets either seal remain reachable rather than trapping a turn.
     if(p.x<4.72&&p.x>3.58&&Math.abs(p.z)>1.5)this.side=side;
     if(p.x<2.62&&this.returnSeal){this.won=true;this.cue("You reach the Study with the witness’s seal.","reveal");return;}
     if(refugeAt(p.x)||p.z<gallery.z){e.mode="search";this.frozen=false;this.unseen=0;return;}
     this.frozen=observed(p,e,view,(a,b)=>this.visible(a,b));
     if(this.frozen){this.unseen=0;e.mode="frozen";return;}
     this.unseen+=dt;
     if(!refugeAt(p.x)&&hypot(p,e)<.43&&this.clear(p,e,true)&&this.clock>=(this.grace||0)){
       this.caught++;this.grace=this.clock+1.6;this.side=0;this.unseen=0;this.lastSeen=null;
       Object.assign(p,start);Object.assign(e,watch);this.cue("Back at the landing. No evidence lost.","slam");
       return;
     }
     const see=this.clear(e,p,true)&&this.clock>=(this.grace||0);
     if(see)this.lastSeen={x:p.x,z:p.z};
     const target=detour(e,see?p:(this.lastSeen||{x:7.65,z:0}));
     const dx=target.x-e.x,dz=target.z-e.z,d=Math.hypot(dx,dz);
     const rise=ease(2,3.05,this.unseen),speed=.56+1.50*rise;
     e.mode=rise>.99?"pursuing":rise>0?"quickening":see?"creeping":"search";
     if(d<.018)return;
     const step=Math.min(d,dt*speed);
     const x=e.x+dx/d*step,z=e.z+dz/d*step;
     AshReturnSpace.slide(e,x-e.x,z-e.z,(x,z)=>this.walkable(x,z,true));
   }
 }
 return {ReturnPath,box,stoneParts,gallery,marks,start,watch,inside,clear,observed,detour,refuge,refugeAt};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=AshReturn;
