/* Optional haunted stage rehearsal. Sight and physically occupied jambs
 * govern which destination may rotate; two ordinary returns never change. */
"use strict";
const ApronTravel=((A)=>{
const P=(x,y,z)=>({x,y,z}),threshold=Object.freeze({
 apron0:P(-2.17,0,2.08),apron1:P(1.48,0,2.08),apron2:Object.freeze({...P(-.48,0,-3.14),yaw:Math.PI})
});
const phases=Object.freeze(["storage","stagewing","callroom"]);
const pads=Object.freeze(["vestibule","loadingwalk"]);
const hardEdges=Object.freeze([
 ["apron","vestibule"],["apron","loadingwalk"],["loadingwalk","gallery"],
 ["storage","servicestair"],["stagewing","servicestair"],["callroom","servicestair"],
 ["servicestair","loadingwalk"]
]);
const editions=[0,1,2];
const shadow=id=>threshold["apron"+id];
function fresh(seed,raw){
 const n=Number(seed)>>>0,order=editions.map(i=>phases[(i+n%3)%3]),cue=(n>>>3)%3,anchored=Number.isInteger(raw?.anchored)?raw.anchored:null;
 return {stamp:n,cue,order,anchored:anchored!=null&&editions.includes(anchored)?anchored:null,
   pegs:editions.map(i=>({i,phase:.16+i*.024,turn:null,away:0})),read:raw?.read===true};
}
function network(t,{exclude=[]}={}){
  const cut=new Set(exclude),graph=new Map(),
   pair=(a,b)=>{if(!cut.has(a)&&!cut.has(b)){if(!graph.has(a))graph.set(a,[]);if(!graph.has(b))graph.set(b,[]);graph.get(a).push(b);graph.get(b).push(a);}};
  for(const p of hardEdges)pair(...p);
  for(const [i,m] of t.order.entries())if(!t.pegs[i].turn)pair("apron",m);
  return graph;
}
function route(net,a,b){
 if(a===b)return [a];
 const q=[[a]],seen=new Set([a]);
 while(q.length){
  const lead=q.shift(),last=lead.at(-1);
  for(const p of net.get(last)||[]){
   if(p===b)return [...lead,p];if(seen.has(p))continue;
   seen.add(p);q.push([...lead,p]);
  }
 }
 return null;
}
function allowed(t,opts){
 const g=network(t,opts);
 return ["apron",...phases,...(opts?.critical||[]),...(opts?.occupied||[])].every(p=>
   pads.some(exit=>route(g,p,exit)))&&pads.every(p=>route(g,"apron",p));
}
function jiggle(t,i,j,body=[],clues=[],opts={}){
 if(i===j||!editions.includes(i)||!editions.includes(j)||t.anchored===i||t.anchored===j||t.pegs[i].turn||t.pegs[j].turn)return false;
 const p=t.pegs[i],q=t.pegs[j],pFrom=p.phase,qFrom=q.phase,pTo=p.phase>1.4?.18:2.33,qTo=q.phase>1.4?.18:2.33;
 const a=shadow(i),b=shadow(j);
 if(A.swept(a,pFrom,pTo,body,clues)||A.swept(b,qFrom,qTo,body,clues))return false;
 const proposed={...t,pegs:t.pegs.map((v,k)=>k===i||k===j?{...v,turn:true}:v)};
 if(!allowed(proposed,opts))return false;
 p.turn={elapsed:0,pFrom,qFrom,pTo,qTo,partner:j,owner:true};
 q.turn={owner:false,partner:i};return true;
}
function tick(t,camera,delta,{visible=()=>true,actors=[],items=[],nearby=[],occupied=[],critical=[],rehearse=null}={}){
 if(!Number.isFinite(delta)||delta<=0)return null;
 const dt=Math.min(delta,.075);
 for(const p of t.pegs){
  const open=A.rig(shadow(p.i),p.phase),lit=camera?.lit===true,seen=A.seen(open,camera,lit,visible);
  p.away=seen||t.anchored===p.i||nearby.includes(p.i)?0:p.away+dt;
 }
 for(const p of t.pegs){
  const turn=p.turn;if(!turn?.owner)continue;
  const q=t.pegs[turn.partner],progress=Math.min(1,(turn.elapsed+dt)/.78),ease=progress*progress*(3-2*progress);
  if([p,q].some(door=>A.seen(A.rig(shadow(door.i),door.phase),camera,camera?.lit===true,visible)))continue;
  const a=turn.pFrom+(turn.pTo-turn.pFrom)*ease,b=turn.qFrom+(turn.qTo-turn.qFrom)*ease;
  // If a person approaches a live moving swing, both panels hold rather
  // than crossing through them. The safe return keeps functioning.
  if(A.swept(shadow(p.i),p.phase,a,actors,items)||A.swept(shadow(q.i),q.phase,b,actors,items))continue;
  turn.elapsed+=dt;p.phase=a;q.phase=b;
  if(progress>=1){
   [t.order[p.i],t.order[q.i]]=[t.order[q.i],t.order[p.i]];
   p.turn=null;q.turn=null;p.away=0;q.away=0;
   return {i:p.i,j:q.i,route:[...t.order]};
  }
 }
 const ready=t.pegs.filter(p=>p.away>=2.9&&!p.turn);
 if(rehearse){
   const [i,j]=rehearse;
   if(ready.some(p=>p.i===i)&&ready.some(p=>p.i===j))
      jiggle(t,i,j,actors,items,{occupied,critical});
 }else if(rehearse===null){
   if(ready.length===2)jiggle(t,ready[0].i,ready[1].i,actors,items,{occupied,critical});
   if(ready.length===3){
     const a=ready[(t.stamp>>>9)%3],b=ready[(a.i+1)%3];
     jiggle(t,a.i,b.i,actors,items,{occupied,critical});
   }
 }
 return null;
}
function anchor(t,i,hand,cue){
 const p=t.pegs[i],m=shadow(i),r=m&&p&&A.rig(m,p.phase);
 if(!r||p.turn||cue!==t.cue||!hand||Math.hypot(hand.x-r.latch.x,hand.z-r.latch.z)>.68)return false;
 t.anchored=i;p.away=0;return true;
}
const paper=t=>t.order[t.anchored]==="callroom"&&!t.read;
const keep=t=>paper(t)&&(t.read=true);
return Object.freeze({fresh,tick,jiggle,anchor,route,network,allowed,threshold,pads,paper,keep});
})(...(typeof module==="object"&&module.exports?[require("./ApronPortal")]:[ApronPortal]));
if(typeof module==="object"&&module.exports)module.exports=ApronTravel;
