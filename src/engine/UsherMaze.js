/* Prototype of the House's optional curtain corridor and the Usher.
 * The fictional listener follows sound through real open edges, not UI. */
"use strict";
const UsherMaze=(()=>{
const room={
  lobby:[0,0],east:[4,0],riser:[4,3],curtain:[0,3],
  wet:[-3,3],alcove:[-3,0],records:[1.7,3],dock:[7,0]
};
const edges=[
 ["lobby","east",1],["east","riser",.79],["riser","records",.83],["records","curtain",.71],
 ["lobby","curtain",.72],["curtain","wet",.84],["wet","alcove",.81],["alcove","lobby",.52],
 ["east","dock",.74]
];
const essentials=new Set(["lobby","east","records","dock"]),patrol=["records","riser","east","lobby","curtain"],hides=new Set(["east","curtain"]);
const dist=(a,b)=>Math.hypot(room[a][0]-room[b][0],room[a][1]-room[b][1]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function graph(closed){
 const g={};for(const k of Object.keys(room))if(k!==closed)g[k]=[];
 for(const [a,b,c] of edges)if(g[a]&&g[b]){
   g[a].push([b,c]);g[b].push([a,c]);
 }
 return g;
}
function route(from,to,closed,sound=false){
 const g=graph(closed);if(!g[from]||!g[to])return null;
 const open=[[from,0,1]],seen=new Map(),lead=new Map();
 while(open.length){
  open.sort((a,b)=>b[1]-a[1]);const [k,c,leak]=open.pop();if(seen.has(k))continue;
  seen.set(k,{distance:c,gain:leak});
  if(k===to){const path=[];let v=to;while(v!==from){path.unshift(v);v=lead.get(v);}return {path,distance:c,gain:leak};}
  for(const [n,gain] of g[k])if(!seen.has(n)){
    const d=c+dist(k,n)/(sound?gain:1),old=open.find(x=>x[0]===n);
    if(!old||old[1]>d){
      if(old)open.splice(open.indexOf(old),1);
      lead.set(n,k);open.push([n,d,leak*gain]);
    }
  }
 }
 return null;
}
function fresh(seed,raw){
 return {seed:seed>>>0,liveBell:(seed>>>0)%2===0?"east":"alcove",t:0,player:raw?.player==="dock"?"dock":"lobby",actor:"records",next:null,phase:0,found:raw?.found===true,
   closed:null,restores:0,stow:false,witness:raw?.witness===true,go:null,hide:null,hear:null,
   eventID:0,pulse:null,acts:0,pressure:0,patrolAt:0,lastNoise:-100,notice:""};
}
function canSeal(s,id){
 if(!(id in room)||essentials.has(id)||s.closed||s.player===id||s.go?.to===id||s.go?.from===id||s.actor===id&&s.next||
    s.next===id||s.nativeEdge?.includes(id))return false;
 const need=new Set(["lobby","dock","records",s.player]);
 return [...need].every(a=>route(a,"dock",id)&&route(a,"lobby",id));
}
function seal(s,id){if(!canSeal(s,id))return false;s.closed=id;s.restores=s.t+17;s.notice="The opening folded closed.";return true;}
function unseal(s,id){if(s.closed!==id)return false;s.closed=null;s.restores=0;s.notice="The arch is back.";return true;}
function sound(s,id,strength,kind){
 if(!(id in room)||id===s.closed||!Number.isFinite(strength))return false;
 const m=route(id,s.actor,s.closed,true);
 const gain=m?clamp(strength,0,1)*m.gain/(1+m.distance*.19):0;
 s.pulse={id:"pulse"+ ++s.eventID,room:id,t:s.t,kind,heard:gain>.14};
 // Near sound can pull the Usher through one safer hallway. Silence
 // cannot interrupt a more recent or stronger event indiscriminately.
 if(gain>.14&&(!s.hear||s.hear.until<=s.t||gain>=s.hear.gain*.75)){
   s.hear={room:id,gain,until:s.t+(kind==="bell"?7.4:3.7)};
 }
 return true;
}
function quiet(s){
 if(s.go||!hides.has(s.player)||s.closed===s.player)return false;
 s.hide=s.player;s.notice="Behind the heavy lining.";return true;
}
function travel(s,to){
 if(s.go||s.hide||!graph(s.closed)[s.player]?.some(e=>e[0]===to))return false;
 s.go={from:s.player,to,left:dist(s.player,to)/2.4};
 sound(s,s.player,.19,"step");return true;
}
function bell(s,id){
 if(s.go||s.hide||s.player!==id||!["wet","alcove","east"].includes(id)||s.t-s.lastNoise<.72)return false;
 s.lastNoise=s.t;return sound(s,id,id===s.liveBell?1:.34,id===s.liveBell?"bell":"dull");
}
function ledger(s){
 if(s.go||s.hide||s.player!=="records"||s.actor==="records"||s.next==="records"||s.found)return false;
 s.found=true;s.notice="The receipt is still in the drawer.";return true;
}
function checkpoint(s){
 return {found:s.found,witness:s.witness,player:s.player==="dock"?"dock":"lobby"};
}
function knock(s){
 s.notice="Something caught my coat. The stair is still there.";
 s.player="lobby";s.go=null;s.hide=null;s.next=null;s.actor="records";s.phase=0;s.hear=null;s.pressure=0;s.patrolAt=s.t+1.3;
}
function step(s,dt,contact){
 const d=Number.isFinite(dt)?clamp(dt,0,.095):0;s.t+=d;
 if(s.closed&&s.t>=s.restores)unseal(s,s.closed);
 if(s.go){s.go.left-=d;if(s.go.left<=0){s.player=s.go.to;s.go=null;}}
 if(s.actor===s.closed)return null; // trapped, not removed or teleported
 if(s.hear&&s.hear.until<=s.t)s.hear=null;
 if(s.next){
    s.phase-=d;
    if(s.phase<=0){s.actor=s.next;s.next=null;s.phase=0;s.patrolAt=s.t+.52;}
 }
 if(!s.next&&s.t>=s.patrolAt){
    const tar=s.hear?.room||(patrol[(patrol.indexOf(s.actor)+1+patrol.length)%patrol.length]);
    const routeTo=route(s.actor,tar,s.closed);
    if(routeTo?.path.length){s.next=routeTo.path[0];s.phase=dist(s.actor,s.next)/1.52;}
    else if(s.hear){s.patrolAt=s.t+.50;}
 }
 const danger=typeof contact==="function"?contact(s):s.actor===s.player&&!s.hide&&!s.go&&s.player!=="lobby"&&s.player!=="dock";
 if(danger){
   s.pressure+=d;
   if(s.pressure>=.68){knock(s);return "capture";}
 }else s.pressure=0;
 return null;
}
return {fresh,graph,route,seal,unseal,canSeal,quiet,travel,bell,sound,ledger,step,checkpoint,room};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=UsherMaze;
