/* Original ward routes and bounded encounter using the real pardon meter. */
"use strict";
const LongWard=(Pardon,Geometry)=>{
// Geometry is intentionally a small tabletop: footprints, cloth strain and a
// continuous bay crossing can agree before building its 3D and 2.5D views.
const paths={entry:["east","west","linen"],east:["entry","west","press"],west:["entry","east","linen","press"],linen:["entry","west"],press:["east","west","lower"],lower:["press","record"],record:["lower"]};
const pts=[[-1.34,0],[0,0],[1.34,0]];
const cycles=[{from:"lower",to:"gantry",len:2.3},{from:"gantry",to:"linen",len:2.7},{from:"linen",to:"turn",len:1.6},{from:"turn",to:"lower",len:2.5}];
const mod=(n,m)=>((n%m)+m)%m;
const patrolNodes={lower:[-1.77,3.44],gantry:[1.48,3.44],linen:[1.85,4.21],turn:[-2.03,4.07]};
const legDistance=({from,to})=>Math.hypot(patrolNodes[to][0]-patrolNodes[from][0],patrolNodes[to][1]-patrolNodes[from][1]);
const patrolCycle=cycles.reduce((sum,r)=>sum+r.len,0);
const patrolDistance=cycles.reduce((sum,leg)=>sum+legDistance(leg),0);
function patrolPose(active){
 const elapsed=Number.isFinite(active)?Math.max(0,active):0;
 let time=mod(elapsed,patrolCycle),i=0,walk=Math.floor(elapsed/patrolCycle)*patrolDistance;
 for(;i<cycles.length-1&&time>=cycles[i].len;i++){
  walk+=legDistance(cycles[i]);time-=cycles[i].len;
 }
 const leg=cycles[i],phase=Math.min(1,time/leg.len),from=patrolNodes[leg.from],to=patrolNodes[leg.to],dx=to[0]-from[0],dz=to[1]-from[1];
 const distance=walk+phase*legDistance(leg);
 return {distance,x:from[0]+phase*dx,z:from[1]+phase*dz,facing:Math.atan2(dx,dz),stride:Math.floor(distance/.31)%2+1};
}
function clues(seed){
 const raw=Number(seed),n=Number.isFinite(raw)?Math.trunc(raw):0,turn=mod(n,3),inside=mod(Math.floor(n/3),3);
 const strap=mod(n+1,2)?1:-1;
 return {turn,inside,strap,target:mod(inside+turn*strap,3)};
}
function fresh(value=100){
 return {room:"entry",slat:false,felt:false,rubbed:false,hingeSeen:false,attached:false,bed:1,
  crossed:false,proof:false,retries:0,covered:false,trackShock:0,pardon:new Pardon({value}),stalker:{active:0,phase:0,near:false}};
}
function linked(s,to){
 return paths[s.room]?.includes(to)&&(!["lower","record"].includes(to)||s.crossed)&&
   (!["lower","record"].includes(s.room)||s.crossed);
}
function step(s,to){
 if(!linked(s,to))return false;
 s.room=to;s.covered=false;return true;
}
function footprints(s,n){
 const b=Geometry.bed(s.bed);
 return {wood:pts[s.bed],aisle:[b.x-b.w/2,b.x+b.w/2],support:clues(n).target===s.bed,bed:b};
}
function pack(s){
 const p=s.pardon;
 return {...s,stalker:{...s.stalker},pardon:{
   value:p.value,elapsed:p.elapsed,visible:p.visible,wrong:p.wrong,
   strikes:[...p.strikes],rewarded:[...p.rewarded],last:p.last
 }};
}
function restore(saved){
 const p=saved?.pardon??{},s=fresh(p.value);
 if(!saved||!paths[saved.room])return s;
 Object.assign(s,{...saved,pardon:s.pardon});
 if(![0,1,2].includes(s.bed))s.bed=1;
 s.stalker={active:0,phase:0,near:false,...saved.stalker};
 if(!Number.isFinite(s.stalker.active)||s.stalker.active<0)s.stalker.active=0;
 s.pardon.elapsed=Number.isFinite(p.elapsed)&&p.elapsed>=0?p.elapsed:0;
 s.pardon.visible=p.visible===true;s.pardon.wrong=Number.isInteger(p.wrong)&&p.wrong>0?Math.min(9999,p.wrong):0;
 if(Array.isArray(p.strikes))for(const pair of p.strikes){
   if(Array.isArray(pair)&&pair[0]==="ward-bay"&&Number.isInteger(pair[1])&&pair[1]>=0&&pair[1]<=3)s.pardon.strikes.set(...pair);
 }
 if(Array.isArray(p.rewarded))for(const id of p.rewarded){
   if(["courtesy:ward-pillow","firstSolve:ward-bay","survivedChase:ward-bay"].includes(id))s.pardon.rewarded.add(id);
 }
 return s;
}
function act(s,name,v,n){
 const id="ward-bay";
 if(name==="look"&&s.room==="east"){s.rubbed=true;return "read";}
 if(name==="hinge"&&s.room==="west"){s.hingeSeen=true;return "read";}
 if(name==="slat"&&s.room==="east"){s.slat=true;return "taken";}
 if(name==="felt"&&s.room==="linen"){s.felt=true;return "taken";}
 if(name==="cradle"&&s.room==="press"&&s.slat&&s.felt){s.attached=true;return "built";}
 if(name==="polite"&&s.room==="linen")return s.pardon.record("straightenedFrame",{id:"ward-pillow"}).applied?"acknowledged":"quiet";
 if(name==="bed"&&s.room==="press"&&s.attached&&Number.isInteger(v)&&v>=0&&v<3){
   if(s.covered)return "occupied";
   const b=Geometry.bed(s.bed);
   return Geometry.slide(s,v,{x:b.x,z:b.z+1.55,duck:false});
 }
 if(name==="cover"&&["east","west","press","lower"].includes(s.room)){
   s.covered=!s.covered;
   if(s.covered&&s.rubbed&&s.hingeSeen&&s.pardon.allowEvidenceRetry(id))s.retries++;
   return s.covered?"covered":"uncovered";
 }
 if(name==="seat"&&s.room==="press"){
   if(!s.attached||!s.rubbed||!s.hingeSeen)return "unready";
   if(s.covered)return "occupied";
   if((s.pardon.strikes.get(id)||0)>=3)return "jammed";
   if(s.bed!==clues(n).target){s.pardon.record("wrongGuess",{id});s.trackShock=.7;return "misaligned";}
   s.crossed=true;s.pardon.record("firstSolve",{id});return "weight-set";
 }
 if(name==="proof"&&s.room==="record"&&s.crossed){s.proof=true;return "filed";}
 return "ignored";
}
function tick(s,activeSeconds,{paused=false,hidden=false,inspecting=false}={}){
 if(paused||hidden||inspecting||!Number.isFinite(activeSeconds)||activeSeconds<=0)return {held:true,near:s.stalker.near};
 const dt=Math.min(.12,activeSeconds),a=s.stalker;
 const pardon=s.pardon.advance(dt);
 a.active+=dt;
 let time=a.active%patrolCycle,i=0;
 while(time>=cycles[i].len){time-=cycles[i].len;i++;}
 a.phase=time/cycles[i].len;a.near=cycles[i].from==="lower"||cycles[i].to==="lower"&&a.phase>.84;
 if(s.trackShock)s.trackShock=Math.max(0,s.trackShock-dt);
 return {held:false,near:a.near,world:a.near&&s.room==="lower"&&!s.covered?"danger":"clear",
  step:cycles[i],phase:a.phase,pardon,pitch:s.pardon.value<25?.92:1};
}
return {clues,fresh,linked,step,footprints,act,tick,pack,restore,patrolPose};
};
if(typeof module!=="undefined"&&module.exports)module.exports=LongWard(require("./PardonMeter"),require("./LongWardGeometry"));
