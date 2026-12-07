/* Shared floor, solid volumes, torn-strip evidence and keeper for the Hem Exchange. */
"use strict";
const HemExchange=(AI=>{
 const R=.18,K=.22, playerHeight=1.71, keeperHeight=2.06, eyeY=1.57;
 const patch=(room,x0,x1,z0,z1)=>Object.freeze({room,x0,x1,z0,z1});
 const layout=Object.freeze([
   patch("entry",.07,3.11,-2.35,2.35),patch("aisle",3.04,7.23,-2.35,2.35),
   patch("rack",7.15,11.63,-2.35,2.35),patch("alcove",4.69,6.24,2.25,3.45)
 ]);
 const box=(material,x0,y0,z0,x1,y1,z1)=>Object.freeze({material,x0,y0,z0,x1,y1,z1});
 const canopy=box("steel",9.86,1.76,-1.88,10.94,2.90,.29);
 const returnRoof=box("wood",8.78,1.76,1.40,10.94,2.79,2.35);
 const fixed=Object.freeze([
   canopy,returnRoof,
   box("stone",3.04,0,-.83,3.22,2.90,.83),
   ...[[-2.35,-.83],[.83,2.35]].map(([a,b])=>box("steel",3.04,1.75,a,3.24,2.90,b)),
   box("wood",4.34,0,-.83,5.84,2.28,.72),
   box("stone",7.25,0,-.56,7.46,2.90,.81),
   box("wood",10.94,0,-1.90,11.53,1.84,1.35),
   box("wood",1.40,0,-2.33,2.38,1.11,-1.72),
   box("steel",4.69,0,2.25,4.86,2.90,3.45),
   box("steel",6.08,0,2.25,6.24,2.90,3.45),
   box("brass",4.86,1.75,2.16,6.08,2.90,2.35),
   box("wood",6.58,0,1.94,7.26,.94,2.33),
 ]);
 const screen=box("cloth",8.22,0,-.48,8.38,2.56,1.41);
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const overlap=(v,q,r)=>Math.hypot(v.x-clamp(v.x,q.x0,q.x1),v.z-clamp(v.z,q.z0,q.z1))<r;
 const floor=(s,x,z)=>layout.find(q=>x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1)?.room??null;
 const volumes=s=>s.screen?[...fixed,screen]:fixed;
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const spawn=Object.freeze({x:1.01,z:-1.15,yaw:Math.PI/2,pitch:0,room:"entry"});
 const perch=Object.freeze({x:9.53,y:1.23,z:-.22});
 const fresh=()=>({guide:false,strip:false,filed:false,screen:false});
 function restore(raw){const guide=raw?.guide===true,strip=guide&&raw?.strip===true;
   return {guide,strip,filed:strip&&raw?.filed===true,screen:raw?.screen===true};}
 const stops=Object.freeze({
   entry:[1.01,-1.15],landing:[2.52,-1.48],north:[5.34,-1.63],bend:[7.78,-1.67],
   rack:[10.50,-.93],far:[10.50,1.67],screen:[7.39,1.62],refuge:[5.44,2.92],
   south:[5.44,1.62],arrival:[2.33,1.62]
 });
 const routes=Object.freeze(Object.fromEntries(Object.entries({
   entry:["landing","arrival"],landing:["entry","north"],north:["landing","bend"],
   bend:["north","rack"],rack:["bend","far"],far:["rack","screen"],screen:["far","south"],
   refuge:["south"],south:["screen","refuge","arrival"],arrival:["south","entry"]
 }).map(([id,a])=>[id,Object.freeze(a)])));
 const spot=(id,x,y,z,r,room,label)=>Object.freeze({id,x,y,z,r,room,label});
 const fittings=Object.freeze({
   leave:spot("leave",.13,1.47,-1.15,.42,"entry","Return to the porter’s register"),
   guide:spot("guide",1.88,1.28,-1.69,.26,"entry","Take the torn hem strip"),
   join:spot("join",1.89,1.02,-1.69,.28,"entry","Lay the two torn edges together"),
   screen:spot("screen",6.98,1.41,1.94,.30,"rack","Pull the acoustic screen"),
   ...Object.fromEntries([0,1,2].map(i=>["tag-"+i,spot("tag-"+i,10.91,1.46,-1.47+i*.55,.235,"rack","Take the hanging strip")]))
 });
 const shapes=Object.freeze([[0,.20,.05,-.30,-.08,.27,.01],[.05,-.30,-.19,.22,.27,-.05,-.27],[-.08,.04,.26,.11,-.24,-.34,.12]].map(Object.freeze));
 const edition=seed=>Math.abs(Math.trunc(Number(seed)||0))%3;
 function solidPoint(s,v,r=R,h=playerHeight){
   if(!floor(s,v.x,v.z))return false;
   for(let i=0;i<12;i++){const a=i*Math.PI/6;if(!floor(s,v.x+r*Math.cos(a),v.z+r*Math.sin(a)))return false;}
   return !volumes(s).some(q=>q.y0<h&&overlap(v,q,r));
 }
 function contact(s,v,e,r=R,h=playerHeight,ignore=false){
   return solidPoint(s,v,r,h)&&(ignore||!e||gap(v,e)>=r+K);
 }
 function ray(s,a,b){
   return !volumes(s).some(q=>{
     let near=.003,far=.997;
     for(const [key,lo,hi] of [["x",q.x0,q.x1],["y",q.y0,q.y1],["z",q.z0,q.z1]]){
       const d=b[key]-a[key];
       if(Math.abs(d)<1e-8){if(a[key]<=lo||a[key]>=hi)return false;continue;}
       const t=(lo-a[key])/d,u=(hi-a[key])/d;
       near=Math.max(near,Math.min(t,u));far=Math.min(far,Math.max(t,u));
       if(near>=far)return false;
     }
     return true;
   });
 }
 const under=(v,b)=>v.x>=b.x0+.035&&v.x<=b.x1&&v.z>=b.z0+.033&&v.z<=b.z1-.018;
 const refuge=(s,v)=>floor(s,v.x,v.z)==="alcove"||under(v,canopy)||under(v,returnRoof);
 function move(s,v,input,dt){
   if(!Number.isFinite(dt)||dt<=0)return v;
   v.yaw=(v.yaw+(input.turn||0)+Math.PI*2)%(Math.PI*2);
   v.pitch=clamp(v.pitch+(input.pitch||0),-.94,.94);
   const f=input.forward||0,t=input.strafe||0;
   const d=Math.min(.085,dt)*(input.sprint&&f>0?3.14:2.32)/Math.max(1,Math.hypot(f,t));
   const dx=(Math.sin(v.yaw)*f+Math.cos(v.yaw)*t)*d,dz=(Math.cos(v.yaw)*f-Math.sin(v.yaw)*t)*d;
   slide(v,dx,dz,(x,z)=>contact(s,{x,z},s.actor));
   v.room=floor(s,v.x,v.z)||v.room;return v;
 }
 function slide(v,dx,dz,clear){
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.039));
   for(let i=0;i<n;i++){
     if(clear(v.x+dx/n,v.z))v.x+=dx/n;
     if(clear(v.x,v.z+dz/n))v.z+=dz/n;
   }
 }
 function forward(v){const c=Math.cos(v.pitch||0);return {x:Math.sin(v.yaw)*c,y:Math.sin(v.pitch||0),z:Math.cos(v.yaw)*c};}
 function targets(s){return [fittings.leave,...(!s.guide?[fittings.guide]:[]),...(!s.filed&&s.strip?[fittings.join]:[]),
   fittings.screen,...(s.guide&&!s.strip?[0,1,2].map(i=>fittings["tag-"+i]):[])];}
 function usable(s,v,q){
   const a={x:v.x,y:eyeY,z:v.z};
   if(!q||gap(v,q)>1.18||!ray(s,a,q)||
     (q.id==="screen"?!(v.x>6.21&&v.z>1.05):q.room!==floor(s,v.x,v.z)))return false;
   if(!s.actor)return true;
   const dx=q.x-a.x,dz=q.z-a.z,den=dx*dx+dz*dz;
   if(den<1e-8)return true;
   const t=((s.actor.x-a.x)*dx+(s.actor.z-a.z)*dz)/den;
   return t<=.02||t>=.97||gap({x:a.x+t*dx,z:a.z+t*dz},s.actor)>=K;
 }
 function pick(s,v){
   const eye={x:v.x,y:eyeY,z:v.z},f=forward(v),hits=[];
   for(const q of targets(s)){
     if(!usable(s,v,q))continue;
     const p={x:q.x-eye.x,y:q.y-eye.y,z:q.z-eye.z},along=p.x*f.x+p.y*f.y+p.z*f.z;
     if(along>.06&&p.x*p.x+p.y*p.y+p.z*p.z-along*along<q.r*q.r)
       hits.push({name:q.id,label:q.label,distance:along});
   }
   return hits.sort((a,b)=>a.distance-b.distance)[0]||null;
 }
 function act(s,v,id,seed){
   if(!usable(s,v,targets(s).find(o=>o.id===id)))return "ignored";
   if(id==="leave")return "exit";
   if(id==="guide"){s.guide=true;return "guide";}
   if(id==="join"){s.filed=true;return "filed";}
   if(id==="screen"){
     if(!s.screen&&[v,s.actor].some((p,i)=>p&&overlap(p,screen,i?K:R)))return "held";
     s.screen=!s.screen;return s.screen?"covered":"clear";
   }
   if(Number(id.at(-1))!==edition(seed))return "wrong";
   s.strip=true;return "strip";
 }
 function keeper(){const e=new AI({position:perch,room:"hall",speed:1.73,memorySeconds:2.9,unseenPace:{creep:.27,delay:2,ramp:1.1}});e.facing=Math.PI;return e;}
 const guardNodes=[[7.69,-1.45],[7.69,1.65],[8.61,-1.20],[8.47,1.71],[9.52,1.105],[9.50,-1.47],[9.51,-2.116],[10.44,-2.116],[5.98,-1.35],[6.18,1.59]]
   .map(([x,z])=>({x,y:perch.y,z}));
 function clearPath(s,a,b){
   const n=Math.ceil(gap(a,b)/.09)||1;
   for(let i=1;i<=n;i++){
     const q={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n};
     if(!solidPoint(s,q,K,keeperHeight))return false;
   }
   return true;
 }
 const graphs=new Map();
 function graph(s){
   const k=Number(s.screen);
   if(graphs.has(k))return graphs.get(k);
   const nodes=guardNodes.filter(q=>solidPoint(s,q,K,keeperHeight)),m=nodes.length;
   const dist=nodes.map((a,i)=>nodes.map((b,j)=>i===j?0:clearPath(s,a,b)?gap(a,b):Infinity));
   const hop=nodes.map((_,i)=>nodes.map((__,j)=>Number.isFinite(dist[i][j])?j:-1));
   for(let a=0;a<m;a++)for(let b=0;b<m;b++)for(let c=0;c<m;c++){
     if(dist[b][a]+dist[a][c]<dist[b][c]){dist[b][c]=dist[b][a]+dist[a][c];hop[b][c]=hop[b][a];}
   }
   const g={nodes,dist,hop};graphs.set(k,g);return g;
 }
 function waypoint(s,a,b){
   if(clearPath(s,a,b))return b;
   const {nodes,dist,hop}=graph(s);
   const starts=nodes.map((p,i)=>({p,i,d:gap(a,p)})).filter(q=>clearPath(s,a,q.p));
   const ends=nodes.map((p,i)=>({p,i,d:gap(p,b),visible:clearPath(s,p,b)}));
   let choice=null,val=Infinity;
   for(const q of starts)for(const e of ends){
     const length=q.d+dist[q.i][e.i]+e.d*(e.visible?1:4)+(e.visible?0:4);
     if(length<val){val=length;choice=q.d>.064?q.p:nodes[hop[q.i][e.i]];}
   }
   return choice||a;
 }
 // Sample the porcelain mask and inner coat, not the transparent
 // rectangle that carries that camera-facing sprite. The shoulder
 // points sit inside the narrowest pose and use the billboard's axis.
 function observationPoints(p,cam){
   const dx=p.x-cam.position.x,dz=p.z-cam.position.z,n=Math.hypot(dx,dz)||1;
   const x=dz*.13/n,z=dx*.13/n;
   return [{...p,y:1.73},{...p,y:.82},{...p,x:p.x+x,z:p.z-z},{...p,x:p.x-x,z:p.z+z}];
 }
 function advance(s,e,v,dt){
   dt=Number.isFinite(dt)?clamp(dt,0,.085):0;
   const sheltered=refuge(s,v)||v.room==="entry";
   const point={x:v.x,y:eyeY,z:v.z},cam={position:point,forward:forward(v),aspect:v.aspect||1.33,fovY:2*Math.atan(1/1.48),near:.08};
   const sight=(a,b)=>!sheltered&&ray(s,a,b);
   const light={enabled:v.lamp===true,range:6.8,halfAngle:.40};
   const before={...e.position};
   const canThreaten=!sheltered&&v.x>5.9&&gap(e.position,v)<5.6;
   let q=e.update(dt,{camera:cam,flashlight:light,player:canThreaten&&!s.filed?{position:point,room:"hall"}:null,
     hasLineOfSight:(a,b)=>canThreaten&&!s.filed&&sight(a,b), observationPoints,
     waypoint:(a,b)=>waypoint(s,a,{x:b.x,y:perch.y,z:b.z}),
     nextPosition:(n)=>{
       const p={...e.position};
       slide(p,n.x-p.x,n.z-p.z,(x,z)=>solidPoint(s,{x,z},K,keeperHeight)&&gap(v,{x,z})>=R+K);
       return {...p,y:perch.y};
     }});
   if(canThreaten&&!s.filed&&!q.frozen&&gap(e.position,v)<.46&&sight(e.position,point)){
     Object.assign(v,spawn);s.actor={...perch};return {caught:true};
   }
   if(!q.target&&!q.frozen){
     const aim=waypoint(s,e.position,perch),d=gap(e.position,aim);
     if(d>.04){
       const k=Math.min(dt*.62,d)/d;
       slide(e.position,(aim.x-e.position.x)*k,(aim.z-e.position.z)*k,(x,z)=>solidPoint(s,{x,z},K,keeperHeight)&&gap(v,{x,z})>=R+K);
       q={...q,position:{...e.position}};
     }
   }
   const dx=q.position.x-before.x,dz=q.position.z-before.z;
   if(Math.hypot(dx,dz)>.001){e.facing=Math.atan2(dx,dz);e.stride=(e.stride||0)+Math.hypot(dx,dz);}
   s.actor={...q.position};
   return {caught:false,actor:{...q,room:"hall",facing:e.facing||0,stride:e.stride||0}};
 }
 return {layout,fixed,screen,volumes,floor,spawn,stops,routes,fresh,restore,shapes,edition,fittings,targets,solidPoint,refuge,move,ray,pick,act,keeper,advance,slide};
})(typeof module!=="undefined"&&module.exports?require("./EntityAI"):EntityAI);
if(typeof module!=="undefined"&&module.exports)module.exports=HemExchange;
