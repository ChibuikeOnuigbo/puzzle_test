/* Continuous walk-space for the authored supports and fitted boards.
 * Visual mesh generation will use these very same decks and rail ends. */
"use strict";
const OrchardRunoffSpace=(()=>{
 const baseY=.12,plankWidth=.67,capsule=.115;
 const norm=(x,z)=>Math.hypot(x,z);
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 const good=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
 function station(e,id){
   const n=e.nodes[id];if(!n)return null;
   return {id,x:n[0]*1.45,z:n[1]*1.45,level:baseY,r:id===0?.54:id===5?.48:.32};
 }
 function deck(e,id){
   const p=e.spans[id];if(!p)return null;
   const a=station(e,p.pair[0]),b=station(e,p.pair[1]),w=plankWidth;
   const length=norm(b.x-a.x,b.z-a.z),u=[(b.x-a.x)/length,(b.z-a.z)/length],v=[-u[1],u[0]];
   const ends=[a,b],make=(k,a0,side)=>[a0.x+v[0]*side*w*.5,k,a0.z+v[1]*side*w*.5];
   return {id,a,b,length,width:w,u,v,ends,level:baseY,
     face:[make(baseY,a,-1),make(baseY,b,-1),make(baseY,b,1),make(baseY,a,1)]};
 }
 function locate(e,pos){
   let best=null;
   for(const i of e.nodes.keys()){
     const s=station(e,i),d=norm(s.x-pos.x,s.z-pos.z);
     if(d<=s.r+1e-4&&(!best||d<best.d))best={id:i,d};
   }
   return best?.id??null;
 }
 function covers(e,s,pos){
   if(!good(pos))return false;
   // Narrow join overlap at the actual portal. It accounts for the
   // player's feet straddling the saddle and the attached board end.
   for(const i of e.nodes.keys()){
     const t=station(e,i);
     if(norm(t.x-pos.x,t.z-pos.z)<=t.r-capsule*.70)return true;
   }
   for(const id of s.on){
     if(id===null)continue;
     const d=deck(e,id);
     if(!d)continue;
     const x=pos.x-d.a.x,z=pos.z-d.a.z;
     const u=x*d.u[0]+z*d.u[1],v=x*d.v[0]+z*d.v[1];
     if(u>=-.05&&u<=d.length+.05&&Math.abs(v)<d.width/2-capsule)return true;
   }
   return false;
 }
 function canLift(e,s,p,slot){
   if(!Number.isInteger(slot)||slot<0||slot>=s.on.length||s.on[slot]===null)return false;
   return covers(e,{on:s.on.map((v,i)=>i===slot?null:v)},p);
 }
 function sweep(e,s,p,dx,dz,seconds){
   if(!covers(e,s,p)||![dx,dz,seconds].every(Number.isFinite)||seconds<=0)return p;
   const pace=p.crouch?1.11:1.93,d=clamp(seconds,0,.12)*pace/7,n=Math.max(1,norm(dx,dz));
   const q={...p};
   for(let i=0;i<7;i++){
     if(covers(e,s,{...q,x:q.x+dx*d/n}))q.x+=dx*d/n;
     if(covers(e,s,{...q,z:q.z+dz*d/n}))q.z+=dz*d/n;
   }
   return q;
 }
 // Orchard fence posts are both drawn and ray-checked. None occupies
 // a station or a plank's travel strip.
 const posts=Object.freeze([
   Object.freeze({x:3.29,y:-.04,z:1.62,w:.20,h:1.84,d:.19}),
   Object.freeze({x:4.65,y:-.04,z:2.33,w:.17,h:1.93,d:.24})
 ]);
 function forkScreen(e){
   const p=station(e,3);
   // The screen stands on the flooded shoulder beside the fork, not
   // above a deck. Its diagonal toward the watcher leaves the exit clear.
   return {x:p.x+.93,y:-.04,z:p.z+.59,w:.15,h:1.86,d:.17};
 }
 function obstructed(from,to,boxes=posts){
   const axes=["x","y","z"],dims=["w","h","d"];
   return boxes.some(b=>{
     let lo=.01,hi=.99;
     for(let i=0;i<3;i++){
       const a=axes[i],c=from[a],d=to[a]-c,low=b[a],high=b[a]+b[dims[i]];
       if(Math.abs(d)<1e-8){if(c<low||c>high)return false;continue;}
       const p=(low-c)/d,q=(high-c)/d;
       lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));
       if(lo>hi)return false;
     }
     return true;
   });
 }
 function watches(v,p,boxes=posts){
   if(!good(v)||!good(p)||v.lamp!==true||![v.eyeY,v.yaw,v.pitch,p.y].every(Number.isFinite))return false;
   const x=p.x-v.x,y=p.y-v.eyeY,z=p.z-v.z,l=Math.hypot(x,y,z);
   const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch);
   const depth=sy*cp*x+sp*y+cy*cp*z,aspect=v.aspect>0?v.aspect:16/9;
   // Same axes and 1.48 focal factor as the native shader. Use the
   // inside of the torch's soft transition, never a hidden off-screen hit.
   if(!(depth>.08&&depth/l>.925&&Math.abs((cy*x-sy*z)*1.48)<depth*aspect&&
       Math.abs((-sy*sp*x+cp*y-cy*sp*z)*1.48)<depth))return false;
   return !obstructed({x:v.x,y:v.eyeY,z:v.z},p,boxes);
 }
 return Object.freeze({station,deck,locate,covers,canLift,sweep,capsule,posts,forkScreen,obstructed,watches});
})();
if(typeof module==="object"&&module.exports)module.exports=OrchardRunoffSpace;
