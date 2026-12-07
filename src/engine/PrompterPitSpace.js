/* Material returns belong to actual resonators, not a text or keypad lock. */
"use strict";
const PrompterPitSpace=((F,S,M)=>{
 const room="prompterpit",key="prompter-pit",eye=1.54,P=(x,y,z)=>({x,y,z}),tau=2*Math.PI;
 const r=.176,exit=F.exit.map((x,i)=>({...x,next:i===0?"audiencegallery":"scenerydock",stand:x.foot,
 label:i===0?"Return to the Audience Gallery":"Return to the Scenery Dock"}));
 const annex=Object.freeze({id:"apron",next:"ghostapron",p:P(F.B.x0,1.17,2.73),stand:P(-3.68,0,2.73),label:"Enter the Ghost Apron"});
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const feet=(a,x,z)=>P(a.x+x,0,a.z+z);
 const label={gallery:"Gallery",dock:"Dock"};
 function fresh(seed,raw){
   const model=S.fresh(seed,raw),kept=model.done&&raw?.seed===(Number(seed)>>>0)&&raw?.kept===true,
      mouther=M.fresh();
   if(model.done&&!kept)M.trigger(mouther);
   return {model,job:null,trace:Array(4).fill(null),flash:Array(4).fill(0),kept,hand:null,mouther};
 }
 const initial=(side=0)=>({...(side===2?annex:exit[side]).stand,yaw:side===2?Math.PI/2:side?Math.PI:0,pitch:-.07,eyeY:eye,lamp:true,room,aspect:16/9,watch:false});
 const save=t=>({...S.save(t.model),kept:t.kept===true});
 function travel(t,v,dx,dz){
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.028));
   for(let k=0;k<n;k++){
    const threat=M.actor(t.mouther),was=threat?dist(v,threat.position):Infinity;
    const a=[feet(v,dx/n,dz/n),feet(v,dx/n,0),feet(v,0,dz/n)].find(p=>F.floor(p,r)&&
      (!threat||dist(p,threat.position)>=.465||dist(p,threat.position)>=was-.00001));
    if(a){v.x=a.x;v.z=a.z;}
   }
 }
 function move(t,v,input,dt){
  const N=x=>Number.isFinite(x)?x:0,f=N(input.forward),s=N(input.strafe),d=Math.hypot(f,s)||1,h=2.0*Math.min(.08,N(dt))*Math.min(1,d);
  v.yaw=(v.yaw+N(input.turn)+tau)%tau;v.pitch=Math.min(1.19,Math.max(-1.23,v.pitch+N(input.pitch)));
  travel(t,v,h*(f*Math.sin(v.yaw)+s*Math.cos(v.yaw))/d,h*(f*Math.cos(v.yaw)-s*Math.sin(v.yaw))/d);
 }
 function props(t){
  const p=t.model,opts=[...exit,{...F.rack,stand:F.rack.foot,label:"Lift the felt pad off its hook"}];
  if(t.kept)opts.push(annex);
  for(const [i,b] of F.grips.entries())opts.push({...b,stand:b.foot,label:p.covered===i?"Take the felt off the return":"Lay felt over the return",i});
  for(const [i,h] of F.horns.entries()){
    opts.push({...h,stand:h.foot,label:"Sound the "+p.e.marks[i]+" mouth",i});
    if(p.seen[i]===3&&!p.done)opts.push({id:"clip"+i,p:{...h.p,x:2.601,y:.785,z:h.p.z+.252},stand:h.foot,label:"Mark this tube on the cue sheet",i});
  }
  if(p.done&&!t.kept)opts.push({...F.record,stand:F.record.foot,label:"Pick up the backed call sheet"});
  return opts;
 }
 const name=t=>label[t]||t;
 function near(v,q){return q&&F.floor(v,r)&&dist(v,q.stand)<(q.next?.length ? .74 : .44);}
 function pick(t,v){
  const a=P(v.x,v.eyeY,v.z),f=P(Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch));
  return props(t).filter(b=>near(v,b)).map(b=>{
    const d=P(b.p.x-a.x,b.p.y-a.y,b.p.z-a.z),z=d.x*f.x+d.y*f.y+d.z*f.z;
    return {b,z,off:Math.sqrt(Math.max(0,d.x*d.x+d.y*d.y+d.z*d.z-z*z))};
  }).filter(b=>b.z>.06&&b.z<1.85&&b.off<(b.b.next?.length ? .31 : .16)&&F.visible(a,b.b.p))
    .sort((a,b)=>a.off-b.off||a.z-b.z)[0]?.b||null;
 }
 function queue(t,v,id,refocus=false){
  if(t.job)return false;
  const p=props(t).find(b=>b.id===id),threat=M.actor(t.mouther),nodes=p&&F.path(v,p.stand,r,threat?.position);
  if(!nodes)return false;
  t.job={id,nodes,refocus,stalled:0,attempts:0,stand:p.stand};return true;
 }
 function advance(t,v,dt){
   const fw=P(Math.sin(v.yaw),0,Math.cos(v.yaw)),turn=P(fw.z,0,-fw.x);
   const held=P(v.x+fw.x*.26+turn.x*.18,1.02,v.z+fw.z*.26+turn.z*.18);
   t.hand=t.model.carrying&&F.visible(P(v.x,v.eyeY,v.z),held)?held:null;
   t.flash=t.flash.map(n=>Math.max(0,n-dt*5.0));
   const p=S.tick(t.model,dt*1000),events=p?.beat??[];
   if(p)for(const k of events){
    t.flash[k.mouth]=k.amp;
    if(!t.trace[k.mouth])t.trace[k.mouth]=[];
    t.trace[k.mouth].push(k.at);
   }
   const volume=events.reduce((v,w)=>Math.max(v,w.amp),0),hazard=M.tick(t.mouther,v,dt,volume);
   const data={events,heard:p?.end===true,pulse:!!p,...hazard};
   if(hazard.caught){t.job=null;return data;}
   if(!t.job)return data;
   const j=t.job,n=j.nodes[0];
   if(!n){t.job=null;return {...data,use:j.id,focus:j.refocus};}
   const d=dist(v,n);
   if(d<.006){j.nodes.shift();j.stalled=0;return {...data,moving:true};}
   const before=P(v.x,0,v.z),k=Math.min(d,dt*2.45)/d;
   travel(t,v,(n.x-v.x)*k,(n.z-v.z)*k);
   j.stalled=dist(before,v)<.0001?j.stalled+dt:0;
   if(j.stalled>=.39){
    const next=j.attempts===0?F.path(v,j.stand,r,M.actor(t.mouther)?.position):null;
    if(next?.length){j.nodes=next;j.stalled=0;j.attempts++;}
    else{t.job=null;return {...data,blocked:true,focus:j.refocus};}
   }
   return {...data,moving:true};
 }
 function use(t,v,id){
  const p=t.model,k=props(t).find(b=>b.id===id);
  if(!near(v,k))return {};
  if(k.next)return {to:k.next};
  if(id==="felt"){
   if(p.covered!==null)return {say:"The pad’s already on a return."};
   return S.takeFelt(p)?{say:"This is felt, not a speaker grille.",keep:true}:{};
  }
  if(id.startsWith("return")){
   if(p.covered===k.i)return S.remove(p)?{say:"The return can breathe again.",keep:true}:{};
   if(!p.carrying)return {say:"I need the wool pad from its hook."};
   return S.blanket(p,k.i)?{say:"That branch is muffled.",keep:true}:{};
  }
  if(id.startsWith("horn")){
   if(!S.strike(p,k.i))return {};
   t.trace[k.i]=[];
   return {pulse:true};
  }
  if(id.startsWith("clip")){
   if(!S.file(p,k.i))return {say:"That voice only holds with the return open."};
   M.trigger(t.mouther);
   return {say:"This one still gives the same call. The sheet is free.",keep:true,open:true};
  }
  if(id==="receipt"&&p.done&&!t.kept){t.kept=true;M.stop(t.mouther);v.watch=false;return {say:"Rusk used the empty room as his witness.",keep:true,filed:true};}
  return {};
 }
 function recover(t){
  t.mouther=(!t.kept&&t.model.done)?M.reset(t.mouther):M.fresh();
  t.job=null;
  return initial();
 }
 const actor=t=>M.actor(t.mouther);
 return Object.freeze({room,key,eye,exit,annex,fresh,save,initial,move,pick,props,queue,advance,use,recover,actor});
})(...(typeof module==="object"&&module.exports?[require("./PromptFloor"),require("./PromptSignal"),require("./PitMouther")]:[PromptFloor,PromptSignal,PitMouther]));
if(typeof module==="object"&&module.exports)module.exports=PrompterPitSpace;
