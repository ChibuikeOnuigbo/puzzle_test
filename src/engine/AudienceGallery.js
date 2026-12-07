/* Local movement, reach, recoverable room state and persistence. The cord
 * lifts the restraint, never the seat; the signed ticket is an actual prop. */
"use strict";
const AudienceGallery=((L,H)=>{
 const room="audiencegallery",key="audience-gallery",eye=1.54,
   bounds=Object.freeze({x0:-4,x1:4,z0:-3.90,z1:4.13}),r=.178,
   P=(x,y,z)=>({x,y,z}),feet=(x,z)=>({x,y:0,z,r,h:1.64}),tau=2*Math.PI;
 const doors=Object.freeze([
  {id:"fly",x:-3.46,z:-3.90,next:"flyloft",label:"Return to Nell’s Fly Loft",p:P(-3.46,1.13,-3.87),stand:feet(-3.47,-3.49)},
  {id:"dock",x:3.46,z:4.13,next:"scenerydock",label:"Return to the Scenery Dock",p:P(3.46,1.13,4.103),stand:feet(3.47,3.72)}
 ]);
 const pit=Object.freeze({id:"pit",next:"prompterpit",label:"Enter the Prompter’s Pit",p:P(-3.961,1.22,-2.05),stand:feet(-3.54,-2.05)});
 const stage=Object.freeze({x0:-2.67,x1:2.67,z0:3.24,z1:4.046,height:.58}),
   reader=Object.freeze({p:P(-2.12,1.21,3.272),stand:feet(-2.1,2.93)}),
   rag=Object.freeze({p:P(2.44,.056,-1.92),stand:feet(2.44,-1.68)});
 const story={
   tally:"Rusk counted the chairs after he sent everyone out.",
   clue:"These chairs tip themselves up. Only one has been tied down from behind.",
   cord:"Fresh cord on old brass. Now the seat can move.",
   wedged:"A chip of wood jammed the hinge. Nothing under this one.",
   bent:"The spring is bent. It wasn’t held down on purpose.",
   locked:"It pulls back down. Something’s caught behind it.",
   raised:"There’s a folded ticket stitched beneath the lip.",
   kept:"Nell kept a seat in her own name. Rusk counted it as empty.",
   rag:"Red on the floor side. The clean corner was left facing up.",
   reset:"The House put the clean side back on top."
 };
 const blocker=(p,b)=>p.x+p.r>b.x0&&p.x-p.r<b.x1&&p.z+p.r>b.z0&&p.z-p.r<b.z1;
 const walk=(t,p)=>!blocker(p,stage)&&L.walk(t.plan,p);
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 function fresh(seed,raw){return {plan:L.create(seed,raw),job:null,seat:null,rag:raw?.rag===true,flip:raw?.rag===true?1:0,ragMotion:null};}
 function initial(from="flyloft"){
   return {...(from==="scenerydock"?doors[1].stand:doors[0].stand),room,yaw:from==="scenerydock"?Math.PI:0,
      pitch:-.12,eyeY:eye,lamp:true,aspect:16/9,rear:from!=="scenerydock"};
 }
 function trace(t,a,b){
  const n=Math.max(1,Math.ceil(distance(a,b)/.029));
  for(let i=0;i<=n;i++)if(!walk(t,feet(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)))return false;
  return true;
 }
 function path(t,a,b){
  if(!walk(t,a)||!walk(t,b))return null;
  if(trace(t,a,b))return [b];
  const nodes=[a,b],lanes=[-3.47,0,3.47],rows=[a.z,b.z,-3.20,-2.22, -.427,1.018,2.909,3.72];
  for(const x of lanes)for(const z of rows){const p=feet(x,z);if(walk(t,p)&&!nodes.some(q=>distance(p,q)<.003))nodes.push(p);}
  const done=new Set(),cost=Array(nodes.length).fill(Infinity),back=Array(nodes.length).fill(-1);cost[0]=0;
  while(done.size<nodes.length){
   let i=-1;
   for(let j=0;j<nodes.length;j++)if(!done.has(j)&&(i<0||cost[j]<cost[i]))i=j;
   if(!Number.isFinite(cost[i]))break;
   if(i===1){const out=[];while(i>0){out.unshift(nodes[i]);i=back[i];}return out;}
   done.add(i);
   for(let j=1;j<nodes.length;j++){
    if(done.has(j))continue;
    const d=distance(nodes[i],nodes[j]);
    if(d+cost[i]>=cost[j]||!trace(t,nodes[i],nodes[j]))continue;
    cost[j]=cost[i]+d;back[j]=i;
   }
  }
  return null;
 }
 function slide(t,v,dx,dz){
  if(![dx,dz].every(Number.isFinite))return;
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.029));
  for(let i=0;i<n;i++){
   const x=v.x+dx/n,z=v.z+dz/n;
   const p=[feet(x,z),feet(x,v.z),feet(v.x,z)].find(s=>walk(t,s));
   if(p){v.x=p.x;v.z=p.z;}
  }
 }
 function move(t,v,input,dt){
  const n=x=>Number.isFinite(x)?x:0;
  v.yaw=(v.yaw+n(input.turn)+tau)%tau;v.pitch=Math.min(1.18,Math.max(-1.23,v.pitch+n(input.pitch)));
  const f=n(input.forward),s=n(input.strafe),d=Math.hypot(f,s)||1,k=2.1*Math.min(.07,Math.max(0,dt||0))*Math.min(1,d);
  slide(t,v,k*(f*Math.sin(v.yaw)+s*Math.cos(v.yaw))/d,k*(f*Math.cos(v.yaw)-s*Math.sin(v.yaw))/d);
 }
 const pivotFrom=k=>L.seats[Number(k)];
 const realCord=s=>P(s.pivot.x+.196,s.pivot.y+.071,s.pivot.z-.054);
 const raisedTicket=s=>H.rig(s.pivot,H.up).local(-.012,.362,-.047);
 function props(t){
   const p=t.plan;
   return [...doors,...(p.read?[pit]:[]),{...reader,id:"tally",label:"Read the empty-house tally"},{...rag,id:"rag",label:"Turn over the rag"},
    ...[p.subject,p.wedged,p.bent].map(i=>{
     const s=pivotFrom(i),back=realCord(s);
     return {id:"back"+i,stand:s.back,p:back,label:"Examine the back of the lowered seat",i};
    }),
    ...[p.subject,p.wedged,p.bent].map(i=>{
     const s=pivotFrom(i);
     return {id:"seat"+i,stand:s.front,p:P(s.pivot.x,s.pivot.y+.078,s.pivot.z+.456),label:"Lift the lowered seat",i};
    }).filter(v=>v.i!==p.subject||L.angle(p,p.subject)<H.up-.12),
    ...(L.angle(p,p.subject)>H.up-.04&&p.moved&&!p.read?
      [{id:"ticket",i:p.subject,p:raisedTicket(pivotFrom(p.subject)),stand:pivotFrom(p.subject).front,label:"Lift the folded ticket"}]:[])];
 }
 function nearby(t,v,item){
  if(!item||!walk(t,v))return false;
  return distance(v,item.stand)<(item.next?.length ? .72 : .45);
 }
 function pick(t,v){
  const cam=P(v.x,v.eyeY,v.z),b=P(Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch));
  return props(t).filter(k=>nearby(t,v,k)).map(k=>{
    const dx=k.p.x-cam.x,dy=k.p.y-cam.y,dz=k.p.z-cam.z,dot=dx*b.x+dy*b.y+dz*b.z;
    return {k,dot,off:Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-dot*dot))};
  }).filter(v=>v.dot>.06&&v.dot<1.85&&v.off<(v.k.next?.length ? .32 : .23)&&
    L.seats.every(s=>s.id===v.k.i||H.visibleThrough(s.pivot,L.angle(t.plan,s.id),cam,v.k.p)))
    .sort((a,b)=>a.off-b.off||a.dot-b.dot)[0]?.k||null;
 }
 function queue(t,v,id,refocus=false){
  if(t.job||t.seat)return false;
  const p=props(t).find(v=>v.id===id),points=p&&path(t,v,p.stand);
  if(!points)return false;
  t.job={id,points,refocus};return true;
 }
 function step(t,v,dt){
  let cloth=false;
  if(t.ragMotion){
   const a=t.ragMotion; a.elapsed+=dt;
   const k=Math.min(1,a.elapsed/.36),s=k*k*(3-2*k);
   t.flip=a.from+(a.to-a.from)*s;cloth=true;
   if(k>=1)t.ragMotion=null;
  }
  if(t.seat){
   const x=t.seat,s=pivotFrom(x.id);
   x.elapsed+=dt;const k=Math.min(1,x.elapsed/.42),n=k*k*(3-2*k),a=x.from+(x.to-x.from)*n;
   const safe=H.sweep(s.pivot,L.angle(t.plan,x.id),a,[v]);
   // A native player may move during the animation. Stop and go back to
   // the last clear state, with no reward yet, if they obstruct the leaf.
   if(safe==null){t.seat=null;return {change:true,line:"My foot is in the way."};}
   t.plan.lifted[x.id]=safe;
   if(k>=1){t.seat=null;return {change:true,line:story.raised};}
   return {animated:true};
  }
  const j=t.job;if(!j)return cloth?{animated:true}:null;
  const to=j.points[0];
  if(!to){t.job=null;return {action:j.id,focus:j.refocus};}
  const d=distance(v,to);
  if(d<.005){j.points.shift();return {moving:true};}
  const weight=Math.min(d,dt*2.65)/d;
  slide(t,v,(to.x-v.x)*weight,(to.z-v.z)*weight);
  return {moving:true};
 }
 function use(t,v,id,instant=false){
  const item=props(t).find(x=>x.id===id);if(!nearby(t,v,item))return {};
  if(item.next)return {exit:item.next};
  if(id==="tally")return {line:story.tally};
  if(id==="rag"){
   if(t.ragMotion)return {};
   t.rag=!t.rag;
   if(instant)t.flip=Number(t.rag);
   else t.ragMotion={elapsed:0,from:t.flip,to:Number(t.rag)};
   return {line:t.rag?story.rag:null,save:true};
  }
  if(id==="ticket")return L.record(t.plan,item.i,v)?{line:story.kept,save:true,kept:true}:{};
  if(item.i!==t.plan.subject)return {line:item.i===t.plan.wedged?story.wedged:story.bent};
  if(id.startsWith("back"))return L.loosen(t.plan,item.i,v)?{line:story.cord,save:true}:{line:story.clue};
  if(!t.plan.moved)return {line:story.locked};
  if(t.seat)return {};
  const from=L.angle(t.plan,item.i),to=H.up; if(from>=to-.002)return {};
  if(!instant){
    t.seat={id:item.i,from,to,elapsed:0};return {animated:true};
  }
  if(H.sweep(pivotFrom(item.i).pivot,from,to,[v])!=null){t.plan.lifted[item.i]=to;return {line:story.raised};}
  return {};
 }
 const save=t=>({...L.save(t.plan),rag:t.rag});
 return Object.freeze({room,key,bounds,doors,pit,stage,reader,rag,story,props,fresh,initial,walk,path,trace,move,pick,queue,
  step,use,save,realCord,raisedTicket});
})(...(typeof module==="object"&&module.exports?[require("./GalleryPlan"),require("./SeatHinge")]:[GalleryPlan,GallerySeatHinge]));
if(typeof module==="object"&&module.exports)module.exports=AudienceGallery;
