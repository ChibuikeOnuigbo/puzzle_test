/* Runtime-agnostic reach: native reticle and illustrated approaches
 * share fair real movement and never act across solid geometry. */
"use strict";
const SeatRopeWalk=(()=>{
const R=(typeof module!=="undefined"&&module.exports?require("./SeatRope"):SeatRope),p=(x,y,z)=>({x,y,z}),dv=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),
 clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sh=x=>x+R.cabinet.offset;
const here=[{id:"in",p:p(-3.535,.97,-1.16),foot:R.home,title:"Return to the Hushed Usher",kind:"exit"},
 {id:"out",p:p(3.525,.97,-1.16),foot:R.out,title:"Return to the Audience Gallery",kind:"exit"},
 {id:"pull",p:p(sh(2.91),.92,2.08),foot:p(sh(2.87),0,2.48),title:"Tension the cord on the drawer",kind:"test"},
 {id:"release",p:p(sh(3.07),.96,2.08),foot:p(sh(2.97),0,2.48),title:"Release the cord at the drawer",kind:"relax"},
 {id:"bill",p:p(sh(2.90),1.199,2.09),foot:p(sh(2.87),0,2.48),title:"Lift the notes from the opened drawer",kind:"take"},
 {id:"spool",p:p(-2.56,1.22,2.036),foot:p(-2.55,0,2.29),title:"Lift the loop of spare cord",kind:"spool"},
 {id:"lamp",p:p(.45,1.25,-1.36),foot:p(.47,0,-1.05),title:"Set the light under the blind",kind:"lamp"}];
function objects(s){
 const controls=here.filter(v=>
  v.kind==="test"?s.spool&&!s.attached:
   v.kind==="relax"?s.attached&&!s.kept:
   v.kind==="take"?s.attached&&!s.jammed&&!s.kept&&s.lit:
   v.kind==="spool"?!s.spool:v.kind==="lamp"?!s.kept:true);
 if(s.spool&&!s.attached&&!s.kept)for(const a of R.frame)for(const [i,so] of a.eyelets.entries()){
  const slot=a.id*2+i,title=(s.links.includes(slot)?"Unhook ":"Lace ")+(i===0?"the single-cut ring":"the two-cut ring");
  controls.push({id:"ring"+slot,p:so,foot:a.aisle,title,kind:"lash",slot});
 }
 return controls.map(o=>({...o,label:o.title}));
}
const setup=(s,origin)=>{
 const k=origin==="audiencegallery"?R.out:R.home;
 return {s,job:null,v:{...k,eyeY:1.55,yaw:origin==="audiencegallery"?-Math.PI/2:Math.PI/2,pitch:0,lamp:true}};
};
function shortest(s,start,end){
 if(R.footway(start,end,.18,s))return [end];
 const pool=[start,end,p(-3.32,0,.44),p(-3.32,0,2.45),p(3.32,0,.46),p(3.32,0,2.44),
  p(-2.85,0,-.39),p(2.86,0,-.39),p(-1.78,0,2.50),p(1.78,0,2.50),
  ...R.frame.map(a=>a.aisle),...here.map(q=>q.foot)];
 // Corner vertices are physically checked, no nearest-room teleport.
 const best=new Map([[0,0]]),seen=new Set(),came=new Map();
 const open=[[0,0]];
 while(open.length){
  open.sort((a,b)=>b[1]-a[1]);
  const [i,c]=open.pop();if(seen.has(i))continue;seen.add(i);
  if(i===1){const route=[];for(let k=i;k!==0;k=came.get(k))route.unshift(pool[k]);return route;}
  for(let j=0;j<pool.length;j++)if(!seen.has(j)&&j!==i){
   const n=c+dv(pool[i],pool[j]);
   if(n>=(best.get(j)??Infinity)||!R.footway(pool[i],pool[j],.18,s))continue;
   best.set(j,n);came.set(j,i);open.push([j,n]);
  }
 }
 return null;
}
function visible(a,b){
 const bounds=[...R.allFixtures];
 for(const [x,X,z,Z,h] of bounds){
  let lo=0,hi=.92;
  for(const [axis,min,max] of [["x",x,X],["y",0,h],["z",z,Z]]){
   const u=a[axis],f=b[axis]-u;
   if(Math.abs(f)<1e-8){if(u<min||u>max){lo=1;hi=0;break;}continue;}
   const d=(min-u)/f,t=(max-u)/f;
   lo=Math.max(lo,Math.min(d,t));hi=Math.min(hi,Math.max(d,t));
   if(lo>hi)break;
  }
  if(lo<=hi)return false;
 }
 return true;
}
function aim(s,v){
 let best=null,score=.944;
 const e=p(v.x,v.eyeY,v.z),cp=Math.cos(v.pitch),cx=Math.sin(v.yaw)*cp,cy=Math.sin(v.pitch),cz=Math.cos(v.yaw)*cp;
 for(const q of objects(s)){
  const di=dv(v,q.p);
  if(q.kind==="exit"){
   if(di>1.02||Math.abs(cx)<.005)continue;
   const t=(q.p.x-e.x)/cx;
   const z=e.z+cz*t,y=e.y+cy*t;
   if(t>.035&&t<1.31&&Math.abs(z-q.p.z)<.40&&y>.08&&y<2.11&&visible(e,p(q.p.x,y,z)))return q;
   continue;
  }
  const u=p(q.p.x-e.x,q.p.y-e.y,q.p.z-e.z),l=Math.hypot(u.x,u.y,u.z);
  if(di>(q.kind==="lash"?.91:.79)||l<.02||!visible(e,q.p))continue;
  const n=(cx*u.x+cy*u.y+cz*u.z)/l;
  if(n>=score){best=q;score=n;}
 }
 return best;
}
function queue(world,id){
 if(world.job)return false;
 const x=objects(world.s).find(v=>v.id===id);if(!x)return false;
 const trail=shortest(world.s,world.v,x.foot);if(!trail)return false;
 world.job={trail,obj:x};return true;
}
function step(world,dt){
 if(!world.job)return null;
 const {trail,obj}=world.job,v=world.v;
 if(!trail.length){
  world.job=null;return R.act(world.s,v,obj.kind,obj.slot);
 }
 const u=trail[0],n=dv(u,v);
 if(n<=.009){trail.shift();return "moving";}
 const d=Math.min(1,Math.max(0,dt)*2.72/n),a=p(v.x+(u.x-v.x)*d,0,v.z+(u.z-v.z)*d);
 if(!R.footway(v,a,.18,world.s)){world.job=null;return "blocked";}
 Object.assign(v,a);return "moving";
}
function move(s,v,k,dt){
 v.yaw=(v.yaw+(k.turn||0)+Math.PI*4)%(Math.PI*2);v.pitch=clamp(v.pitch+(k.pitch||0),-1.1,1.08);
 const f=k.forward||0,h=k.strafe||0;if(!f&&!h)return;
 const key=2.52*clamp(dt,0,.09)/Math.max(1,Math.hypot(f,h)),sy=Math.sin(v.yaw),cy=Math.cos(v.yaw);
 const dx=(sy*f+cy*h)*key,dz=(cy*f-sy*h)*key;
 for(const n of [p(v.x+dx,0,v.z+dz),p(v.x,0,v.z+dz),p(v.x+dx,0,v.z)]){
  if(R.footway(v,n,.18,s)){Object.assign(v,n);return true;}
 }
 return false;
}
return {objects,setup,shortest,aim,queue,step,move,visible};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SeatRopeWalk;
