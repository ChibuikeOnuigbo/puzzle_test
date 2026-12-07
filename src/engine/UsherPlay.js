/* Interaction reach, clue pulses and player pose shared by both renderers. */
"use strict";
const UsherPlay=(()=>{
 const c=typeof module!=="undefined"&&module.exports,
 M=c?require("./UsherMaze"):UsherMaze,S=c?require("./UsherSpace"):UsherSpace,W=c?require("./UsherMotion"):UsherMotion,
       Drops=c?require("./UsherDrops"):UsherDrops;
 const key="hushed-usher",room="hushedusher",P=(x,y,z)=>({x,y,z}),
  length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const exits={"lobby-out":"quietmask","dock-out":"scenerydock"};
 const labels={east:"Pull the east bell",alcove:"Pull the alcove bell",wet:"Pull the wash bell",
  fold:"Turn the small arch wheel",hide:"Get behind the curtain",unhide:"Step out from the curtain",
  bill:"Take the paper from the records drawer","lobby-out":"Return to the mask room",
  "dock-out":"Open the staff door",lobby:"Walk to the lobby",curtain:"Take the curtain passage",
  records:"Walk to the records counter",riser:"Walk past the platform",dock:"Take the staff passage"};
 const hides={curtain:P(-.63,1.22,2.50),east:P(4.71,1.15,-.48)};
 function fresh(seed,raw,origin){
  const s=M.fresh(seed,raw);s.player=origin==="scenerydock"?"dock":"lobby";
  s.p=initial(s);s.footDistance=0;s.actorDistance=0;s.actorFrom=null;s.stride=0;s.cue="";s.drops=Drops.fresh();
  return s;
 }
 function initial(s){return W.enter(s||{player:"lobby"},{room});}
 function props(s){
  if(s.cover)return [];
  if(s.hide)return [{id:"unhide",p:hides[s.hide],label:labels.unhide}];
  if(s.go)return [];
  const out=[];
  for(const id of S.bells)if(s.player===id)out.push({id,p:S.bellPoint(id)});
  if(s.player==="lobby")out.push({id:"lobby-out",p:P(.33,.94,-1.046)});
  if(s.player==="dock")out.push({id:"dock-out",p:P(8.035,.94,.33)});
  if(s.player==="curtain")out.push({id:"fold",p:P(-.14,1.12,2.54)});
  if(hides[s.player])out.push({id:"hide",p:hides[s.player]});
  if(s.player==="records"&&!s.found)out.push({id:"bill",p:P(1.71,1.085,3.658)});
  return out.map(o=>({...o,to:exits[o.id],label:labels[o.id]+(S.bells.has(o.id)?(o.id===s.liveBell?", bare brass":", wrapped in cloth"):"")}));
 }
 function pick(s,v){
  const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch);
  let best=null,score=.935;
  for(const q of props(s)){
   if(q.id==="unhide")return q;
   const x=q.p.x-v.x,y=q.p.y-v.eyeY,z=q.p.z-v.z,l=Math.hypot(x,y,z);
   if(l>(q.to?1.45:1.19)||l<.03)continue;
   const end=P(q.p.x-x/l*.14,q.p.y-y/l*.14,q.p.z-z/l*.14);
   if(!S.sight(s,P(v.x,v.eyeY,v.z),end))continue;
   const d=(sy*cp*x+sp*y+cy*cp*z)/l;
   if(d>=score){score=d;best=q;}
  }
  return best;
 }
 function use(s,p,id,native){
  if(!props(s).some(q=>q.id===id))return null;
  if(id in exits&&!native)return {to:exits[id]};
  if(!native&&(id==="hide"||id==="unhide")){
   return W.cover(s,p,s.hide||s.player,id==="unhide")?{kind:"cover"}:null;
  }
  const action=W.act(s,p,id);
  if(exits[id]&&action)return {to:exits[id]};
  if(!action&&id==="bill")return {kind:"watched"};
  if(action)return {kind:action};
  return null;
 }
 function tick(s,p,d,native){
  const at=s.t,walking=!!s.go,before=S.positions(s),cover=W.easeCover(s,p,d),result=native?W.advance(s,p,d):M.step(s,d),f=S.positions(s);
  if(result==="capture"){s.p=initial(s);s.actorFrom=null;s.cover=null;s.drops=Drops.fresh();return result;}
  const b=before.usher,a=f.usher,traveled=length(b,a);
  if(traveled>.001&&traveled<.40){
   s.lastToward=Math.atan2(a.x-b.x,a.z-b.z);
   s.actorDistance+=traveled;
  }
  if(!native&&walking&&!s.go)s.p={...s.p,...f.player};
  Drops.step(s.drops,s.t-at,actor(s),s.closed,(a,b)=>S.sight(s,a,b));
  return result||cover;
 }
 function move(s,p,cmd,d){
  const a={...p};
  W.move(s,p,cmd,d);
  const delta=length(a,p);s.footDistance+=delta;
  if(delta>.002&&s.footDistance>=s.stride+.58){
   s.stride=s.footDistance;
   if(!s.hear)M.sound(s,s.player,.18,"step");
  }
 }
 function actor(s){
  if(s.closed===s.actor)return null;
  return {position:S.positions(s).usher,room:s.actor,facing:s.lastToward||0,
    phase:s.next?(s.actorDistance/.735)%1:0};
 }
 function pulse(s){
  const v=s.pulse;
  if(!v||v.kind==="step")return null;
  const dt=s.t-v.t,live=v.kind==="bell",life=live?1.35:.47;
  return dt>=0&&dt<life?{id:v.room,live,t:dt,life,at:S.bellPoint(v.room)}:null;
 }
 const drops=(s,q)=>Drops.view(s.drops,q);
 return {key,room,fresh,initial,props,pick,use,move,tick,actor,pulse,drops,labels,exits,hides,save:M.checkpoint};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=UsherPlay;
