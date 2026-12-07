/* The same scene positions govern reach in the illustrated and 3D rooms. */
"use strict";
const MaskWalk=(()=>{
 const D=typeof module!=="undefined"&&module.exports?require("./MaskCradle"):MaskCradle;
 const F=typeof module!=="undefined"&&module.exports?require("./MaskFloor"):MaskFloor;
 const key="quiet-mask",room="quietmask",P=(x,y,z)=>({x,y,z}),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),
 initial=()=>({...D.home,eyeY:1.53,yaw:0,pitch:0,lamp:true,room});
 const labels={apron:"Return to the stage",wardrobe:"Take the staff stairs",angle:"Turn the cradle to the right",angleback:"Turn the cradle to the left",
  fit:"Press the face into the bracket",take:"Take Nell’s folded casting slip"};
 const table={angle:P(1.90,1.19,.26),angleback:P(1.02,1.18,.24),fit:P(1.46,1.18,.23),take:P(1.47,1.16,.14)};
 function fresh(seed,raw,origin){return {core:D.fresh(seed,raw),view:origin==="scenerydock"?{...initial(),...D.out}:initial(),job:null};}
 function props(s){
   const out=F.targets(s.core).filter(p=>p.id!=="angle").map(p=>({...p,
     label:p.id.startsWith("peg")?(s.core.held===null?"Lift the hanging face":"Return the face to its hook"):labels[p.id]}));
   if(s.core.held!==null&&!s.core.fitted)
      for(const id of ["angleback","angle","fit"])out.push({id,p:table[id],foot:D.reach,label:labels[id]});
   return out.map(p=>p.id==="take"?{...p,p:table.take}:p);
 }
 function sight(from,to) {
   // Segment against the top of the table: low rays cannot click through
   // oak. Keep the face of the tray itself reachable from its footmark.
   const b=D.table;let lo=0,hi=1;
   for(const [a,min,max] of [["x",b.x0,b.x1],["z",b.z0,b.z1],["y",0,b.height-.015]]){
      const start=from[a],v=to[a]-start;
      if(Math.abs(v)<1e-8){if(start<min||start>max)return true;continue;}
      const u=(min-start)/v,w=(max-start)/v;
      lo=Math.max(lo,Math.min(u,w));hi=Math.min(hi,Math.max(u,w));if(lo>hi)return true;
   }
   return false;
 }
 function pick(s,v){
   const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),cp=Math.cos(v.pitch),sp=Math.sin(v.pitch),eye=P(v.x,v.eyeY,v.z);
   let best=null,score=-1;
   for(const q of props(s)){
      if(dist(v,q.foot)>(q.to ? .69 : .51)||!sight(eye,q.p))continue;
      const d=P(q.p.x-eye.x,q.p.y-eye.y,q.p.z-eye.z),len=Math.hypot(d.x,d.y,d.z);
      const k=(d.x*sy*cp+d.y*sp+d.z*cy*cp)/len,near=q.to ? .92 : .972;
      if(len>1.83||len<=.07||k<near||k<score)continue;
      score=k;best=q;
   }
   return best;
 }
 function use(s,p,id){
  const q=props(s).find(p=>p.id===id);if(!q||dist(p,q.foot)>.58)return {};
  if(q.to)return {to:q.to};
  if(id.startsWith("peg")){
    const i=Number(id.at(-1)),c=s.core,a=c.held===null?D.acquire(c,i,p):D.returnToPeg(c,i,p);
    return a?{save:true,refresh:true}: {say:"The face needs to stay on its own hook."};
  }
  if(id==="angle"||id==="angleback"){
    const started=D.rotate(s.core,id==="angle"?1:-1,p);
    return {moving:started};
  }
  if(id==="fit"){
    const o=D.seat(s.core,p);
    return o==="seated"?{save:true,refresh:true,say:"Both pins went in."}:o==="not reached"?{}:
     {say:"It catches on the brass."};
  }
  if(id==="take"&&D.claim(s.core,p))return {save:true,found:true,refresh:true,say:"Nell’s name is still here."};
  return {};
 }
 function queue(s,p,id){
   if(s.job)return false;
   const q=props(s).find(p=>p.id===id);if(!q)return false;
   const path=F.route(p,q.foot);if(!path)return false;
   s.job={path,id};return true;
 }
 function advance(s,p,dt){
    const active=!!s.core.rotation;
    const redraw=D.tick(s.core,dt),settled=active&&!s.core.rotation;
    if(!s.job)return {moving:redraw,save:settled,refresh:settled};
    const move=s.job.path[0];
    if(!move){const id=s.job.id;s.job=null;return {...use(s,p,id),refresh:true,focus:id};}
    const dx=move.x-p.x,dz=move.z-p.z,k=Math.hypot(dx,dz);
    if(k<.012){s.job.path.shift();return {moving:true};}
    const r=Math.min(k,2.65*dt)/k,n=P(p.x+dx*r,p.y,p.z+dz*r);
    if(!D.corridor(p,n)){s.job=null;return {refresh:true,say:"The table blocks my way."};}
    p.x=n.x;p.z=n.z;
    return {moving:true,save:settled};
 }
 // Test the carried cast's physical envelope, including the nose,
 // against the room and the same main fixtures used by movement.
 const fixtures=[{...D.table,y0:0,y1:D.table.height},
  {x0:-3.15,x1:.06,z0:1.895,z1:2.30,y0:.65,y1:2.40},
  {x0:1.84,x1:2.18,z0:1.30,z1:1.54,y0:0,y1:1.72}];
 function handFits(origin,yaw){
   const [a,b,c,d]=[[-.37,-.09],[.37,-.09],[.37,.251],[-.37,.251]]
    .map(([x,z])=>D.posed(origin,yaw,P(x,0,z)));
   const xs=[a.x,b.x,c.x,d.x],zs=[a.z,b.z,c.z,d.z],x0=Math.min(...xs),x1=Math.max(...xs),
    z0=Math.min(...zs),z1=Math.max(...zs),y0=origin.y-.37,y1=origin.y+.37;
   if(x0<D.box.x0+.019||x1>D.box.x1-.019||z0<D.box.z0+.019||z1>D.box.z1-.019||y0<.022||y1>2.70)return false;
   return !fixtures.some(b=>x0<b.x1&&x1>b.x0&&z0<b.z1&&z1>b.z0&&y0<b.y1&&y1>b.y0);
 }
 const settledHand=[[.87,.39,.53],[.71,.28,.62],[.61,.42,.65],[.61,-.32,.65],
    [.46,.30,.69],[.46,-.30,.69],[.39,0,.74]];
 function displayPose(c,p){
   const base={origin:P(D.cradle.x,1.395,D.cradle.z-.09),yaw:c.pose+Math.PI};
   if(!p||c.fitted||dist(p,D.reach)<.40)return base;
   const h=Number.isFinite(p.yaw)?p.yaw:0,cs=Math.cos(h),sn=Math.sin(h),yaw=h+Math.PI+.12;
   const eye=p.eyeY??1.53;
   for(const [f,side,drop] of settledHand){
     const origin=P(p.x+f*sn+side*cs,Math.max(.43,eye-drop),p.z+f*cs-side*sn);
     if(handFits(origin,yaw))return {origin,yaw};
   }
   // Tuck it close against the chest if there is no room to hold it in
   // front. Don't put it through the wall or block the player's view.
   return null;
 }
 return {key,room,initial,fresh,props,pick,sight,use,queue,advance,
    move:(_s,p,a,dt)=>F.move(p,a,dt),save:s=>D.save(s.core),table,displayPose,handFits};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=MaskWalk;
