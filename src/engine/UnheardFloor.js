/* Native layout, puzzle, and keeper share one set of solid coordinates. */
"use strict";
const UnheardFloor=((Keeper,Director)=>{
 const room=(id,x,X,z,Z)=>Object.freeze({room:id,x0:x,x1:X,z0:z,z1:Z});
 const passage=Object.freeze({x:.05,end:-1.39,commit:-.72,z:-1.10,Z:.26,center:-.42});
 const serviceExit=Object.freeze({x:.05,end:-1.32,commit:-.65,z:1.02,Z:2.38,center:1.70});
 const serviceBay=room("entry",serviceExit.end,.08,serviceExit.z,serviceExit.Z);
 const layout=Object.freeze([room("entry",.05,3.57,-3,3),serviceBay,room("entry",passage.end,.08,passage.z,passage.Z),room("north",3.53,11.06,-2.78,-1.00),
     room("south",3.53,11.06,1.00,2.78),room("far",11.02,15.74,-3,3)]);
 const block=(material,x,y,z,X,Y,Z)=>Object.freeze({material,x0:x,y0:y,z0:z,x1:X,y1:Y,z1:Z});
 const posts=Object.freeze([
   block("stone",3.45,0,-2.80,3.69,2.87,-2.68),block("stone",3.45,0,-1.10,3.69,2.87,-.99),
   block("stone",3.45,0,.99,3.69,2.87,1.10),block("stone",3.45,0,2.68,3.69,2.87,2.80),
   block("wood",.58,0,-2.90,2.60,1.00,-2.38),
   block("iron",.52,0,2.55,2.32,2.37,2.97),
   block("wood",14.62,0,-2.43,15.48,1.16,2.43)
 ]);
 const lintel=block("stone",5.62,1.80,-2.78,7.20,2.90,-1);
 const gates=Object.freeze({
   north:[block("iron",3.70,0,-2.78,3.89,2.90,-1),block("iron",10.69,0,-2.78,10.88,2.90,-1)],
   south:[block("iron",3.70,0,1,3.89,2.90,2.78),block("iron",10.69,0,1,10.88,2.90,2.78)]
 });
 const fixed=Object.freeze([...posts,lintel,
   block("stone",-.19,2.25,passage.z,.14,2.90,passage.Z),
   ...[passage.z,passage.Z].map(z=>block("iron",-.20,0,z-.045,.16,2.27,z+.045)),
   ...Object.values(gates).flat().flatMap(g=>{
     const x=(g.x0+g.x1)/2;return [g.z0+.055,g.z1-.055].map(z=>block("iron",x-.12,.013,z-.043,x+.12,2.86,z+.043));
   }),
   ...[-1.86,0,1.86].map(z=>block("iron",14.53,1.18,z-.35,14.60,1.81,z+.35)),
   block("stone",3.43,1.80,-2.68,3.67,2.90,-1.10),block("stone",3.43,1.80,1.10,3.67,2.90,2.68)
 ]),radius=.17,keeperRadius=.23,eye=1.57;
 const names=["Ring","Notch","Fork"];
 const pads=Object.freeze([
   Object.freeze({x:13.0,z:-1.86,id:0}),Object.freeze({x:13.73,z:0,id:1}),Object.freeze({x:13.0,z:1.86,id:2})
 ]);
 const start=Object.freeze({x:1.66,z:-.4,yaw:.94,pitch:0,room:"entry"});
 const perch=Object.freeze({x:12.58,y:1.17,z:-.99});
 const nodes=Object.freeze({
   entry:[1.66,-.4],northDoor:[3.15,-1.90],northCover:[6.27,-1.87],northEnd:[10.42,-1.88],
   fork:[11.86,-1.86],pad0:[13,-1.86],pad1:[13.73,0],pad2:[13,1.86],
   turn:[11.84,1.86],southEnd:[10.41,1.86],southDoor:[3.16,1.88],press:[1.39,1.70]
 });
 const links=Object.freeze({
   entry:["northDoor","southDoor","press"],press:["entry","southDoor"],northDoor:["entry","northCover"],
   northCover:["northDoor","northEnd"],northEnd:["northCover","fork"],fork:["northEnd","pad0","turn"],
   pad0:["fork","pad1"],pad1:["pad0","pad2"],pad2:["pad1","turn"],turn:["pad2","fork","southEnd"],
   southEnd:["turn","southDoor"],southDoor:["southEnd","entry","press"]
 });
 const roomAt=(s,x,z)=>layout.find(p=>(p!==serviceBay||s?.filed===true)&&x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1)?.room??null;
 const square=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
 const extent=({x,z},r,b)=>Math.hypot(x-Math.max(b.x0,Math.min(x,b.x1)),z-Math.max(b.z0,Math.min(z,b.z1)))<r;
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const point=id=>({x:nodes[id][0],z:nodes[id][1]});
 const bayTrim=Object.freeze([
   block("stone",-.181,2.24,serviceExit.z,.146,2.90,serviceExit.Z),
   ...[serviceExit.z,serviceExit.Z].map(z=>block("wood",-.20,0,z-.042,.15,2.27,z+.042))
 ]);
 const solidOptions=new Map();
 const visibleVolumes=s=>{
   const k=(s.closed||"clear")+":"+(s.filed===true);
   if(!solidOptions.has(k))solidOptions.set(k,Object.freeze([...fixed,...(s.closed?gates[s.closed]:[]),...(s.filed===true?bayTrim:[])]));
   return solidOptions.get(k);
 };
 const fit=(s,p,r=radius,h=1.72)=>{
   if(!square(p)||!roomAt(s,p.x,p.z))return false;
   for(let i=0;i<12;i++){const a=i*Math.PI/6;if(!roomAt(s,p.x+Math.cos(a)*r,p.z+Math.sin(a)*r))return false;}
   return !visibleVolumes(s).some(b=>b.y0<h&&extent(p,r,b));
 };
 function clear(s,a,b,r=radius,h=1.72){
   const n=Math.max(1,Math.ceil(gap(a,b)/.057));
   for(let i=0;i<=n;i++)if(!fit(s,{x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n},r,h))return false;
   return true;
 }
 function ray(s,a,b){
   const n=Math.ceil(gap(a,b)/.060);
   for(let i=1;i<n;i++)if(!roomAt(s,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
   return !visibleVolumes(s).some(q=>{
     let t0=.001,t1=.999;
     for(const [k,lo,hi]of [["x",q.x0,q.x1],["y",q.y0,q.y1],["z",q.z0,q.z1]]){
       const d=b[k]-a[k];if(Math.abs(d)<1e-8){if(a[k]<=lo||a[k]>=hi)return false;continue;}
       const t=(lo-a[k])/d,u=(hi-a[k])/d;t0=Math.max(t0,Math.min(t,u));t1=Math.min(t1,Math.max(t,u));
       if(t0>=t1)return false;
     }
     return true;
   });
 }
 const shelter=(s,v)=>v.x>5.80&&v.x<6.98&&v.z>-2.58&&v.z<-1.20;
 const perms=Object.freeze([[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]].map(Object.freeze));
 function edition(n){
   n=(Number(n)>>>0);const rhythm=perms[n%6],wanted=1+(Math.floor(n/6)%3);
   return Object.freeze({rhythm,wanted});
 }
 const fresh=()=>({closed:null,samples:0,filed:false});
 function restore(v){
   const closed=Object.hasOwn(gates,v?.closed)?v.closed:null;
   const samples=Number.isInteger(v?.samples)&&v.samples>=0&&v.samples<8?v.samples:0;
   return {closed,samples,filed:samples===7&&v?.filed===true};
 }
 const fittings=Object.freeze({
   out:{name:"out",x:.235,z:-.42,y:1.29,r:.31,label:"Return to the Tide Cabinet"},
   north:{name:"north",x:2.47,z:-2.34,y:1.18,r:.21,label:"Pull the north shutter chain"},
   south:{name:"south",x:2.04,z:2.52,y:1.18,r:.20,label:"Pull the south shutter chain"},
   ...Object.fromEntries(names.map((label,i)=>["file"+i,{name:"file"+i,x:.82+i*.46,z:2.51,y:1.67,r:.155,label:"File the "+label.toLowerCase()+" tread"}]))
 });
 function pick(s,v){
   const c=Math.cos(v.pitch),axis={x:Math.sin(v.yaw)*c,y:Math.sin(v.pitch),z:Math.cos(v.yaw)*c};
   const from={x:v.x,y:eye,z:v.z},hits=[];
   for(const q of Object.values(fittings)){
     if(q.name.startsWith("file")&&(s.filed||s.samples!==7))continue;
     if(gap(from,q)>1.44||!ray(s,from,q))continue;
     const x=q.x-from.x,y=q.y-eye,z=q.z-from.z,t=x*axis.x+y*axis.y+z*axis.z;
     if(t>0&&x*x+y*y+z*z-t*t<q.r*q.r)hits.push({...q,distance:t});
   }
   return hits.sort((a,b)=>a.distance-b.distance)[0]||null;
 }
 function shift(s,v,e,side){
   if(!Object.hasOwn(gates,side)||roomAt(s,v.x,v.z)!=="entry")return "ignored";
   const want=s.closed===side?null:side;
   if(want&&!([v,e].every(p=>!p||(roomAt(s,p.x,p.z)!==want&&!gates[want].some(b=>extent(p,.26,b))))))return "held";
   const routes=["north","south"].flatMap(a=>[
     {id:a+"-in",from:"entry",to:a},{id:a+"-out",from:a,to:"far"}
   ]).filter(edge=>!s.closed||!edge.id.startsWith(s.closed));
   const director=new Director({rooms:[...new Set(layout.map(q=>q.room))],edges:routes,start:"entry",exit:"far"});
   const result=director.tryShift({
     trigger:"chime",
     remove:want?[want+"-in",want+"-out"]:[],
     add:s.closed?[{id:s.closed+"-in",from:"entry",to:s.closed},{id:s.closed+"-out",from:s.closed,to:"far"}]:[]
   },{playerRoom:"entry",preservedRooms:["far"]});
   if(!result.ok)return "held";
   s.closed=want;return want?"shift":"open";
 }
 function act(s,v,e,id){
   const q=fittings[id];
   if(!q||gap(v,q)>1.44||!ray(s,{x:v.x,z:v.z,y:eye},q))return "ignored";
   if(id==="out")return "out";
   if(id==="north"||id==="south")return shift(s,v,e,id);
   if(s.samples!==7||s.filed)return "ignored";
   if(s.edition.rhythm[Number(id[4])]!==s.edition.wanted)return "wrong";
   s.filed=true;return "filed";
 }
 function contact(s,v,input,dt){
   if(!Number.isFinite(dt)||dt<=0)return v;
   const turn=Number.isFinite(input.turn)?input.turn:0,pitch=Number.isFinite(input.pitch)?input.pitch:0;
   v.yaw=(v.yaw+turn+Math.PI*2)%(Math.PI*2);
   v.pitch=Math.max(-.91,Math.min(.91,v.pitch+pitch));
   const f=Number.isFinite(input.forward)?Math.max(-1,Math.min(1,input.forward)):0,
      l=Number.isFinite(input.strafe)?Math.max(-1,Math.min(1,input.strafe)):0;
   const n=Math.min(dt,.09)*(input.sprint?2.93:2.13)/Math.max(1,Math.hypot(f,l));
   const x=n*(Math.sin(v.yaw)*f+Math.cos(v.yaw)*l),z=n*(Math.cos(v.yaw)*f-Math.sin(v.yaw)*l);
   slide(v,x,z,p=>fit(s,p)&&(!s.actor||gap(p,s.actor)>.40));
   v.room=roomAt(s,v.x,v.z);return v;
 }
 function slide(v,x,z,accept){
   const sub=Math.max(1,Math.ceil(Math.hypot(x,z)/.037));
   for(let i=0;i<sub;i++){
     if(accept({x:v.x+x/sub,z:v.z}))v.x+=x/sub;
     if(accept({x:v.x,z:v.z+z/sub}))v.z+=z/sub;
   }
 }
 function watch(){return new Keeper({position:perch,room:"floor",speed:1.72,hearingRadius:11,memorySeconds:4.7,
   unseenPace:{creep:.21,delay:2,ramp:1.3}});}
 const nav=[[12.04,-1.89],[12.04,1.89],[14.04,-1.89],[14.04,1.89],[2.93,1.88],[10.98,1.88],[3.10,-1.88]]
   .map(([x,z])=>({x,y:perch.y,z}));
 const routes=new Map();
 function graph(s){
   if(routes.has(s.closed))return routes.get(s.closed);
   const dist=nav.map((a,i)=>nav.map((b,j)=>i===j?0:clear(s,a,b,keeperRadius,2.05)?gap(a,b):Infinity));
   const way=dist.map(row=>row.map((d,n)=>Number.isFinite(d)?n:-1));
   for(let c=0;c<nav.length;c++)for(let i=0;i<nav.length;i++)for(let j=0;j<nav.length;j++){
     if(dist[i][c]+dist[c][j]<dist[i][j]){dist[i][j]=dist[i][c]+dist[c][j];way[i][j]=way[i][c];}
   }
   const g={dist,way};routes.set(s.closed,g);return g;
 }
 function navigate(s,from,to){
   if(clear(s,from,to,keeperRadius,2.05))return to;
   const {dist,way}=graph(s);let best=null,d=Infinity;
   for(let i=0;i<nav.length;i++)if(clear(s,from,nav[i],keeperRadius,2.05)){
     for(let j=0;j<nav.length;j++)if(clear(s,to,nav[j],keeperRadius,2.05)){
       const cost=gap(from,nav[i])+dist[i][j]+gap(nav[j],to);
       if(cost<d){d=cost;best=gap(from,nav[i])>.10?nav[i]:nav[way[i][j]];}
     }
   }
   return best||from;
 }
 function advance(s,e,v,dt){
   let sample=null;
   for(const p of pads)if(gap(v,p)<.34&&!(s.samples&(1<<p.id))){
     s.samples|=1<<p.id;sample=p.id;e.hear({position:{x:p.x,z:p.z,y:perch.y},kind:"tread",loudness:1.8});
   }
   if(v.room==="entry"||shelter(s,v))return {sample,actor:{...e.snapshot(),room:"floor",position:{...e.position}}};
   const old={...e.position},position={x:v.x,y:eye,z:v.z},cp=Math.cos(v.pitch),forward={x:Math.sin(v.yaw)*cp,y:Math.sin(v.pitch),z:Math.cos(v.yaw)*cp};
   const actor=e.update(dt,{
     camera:{position,forward,fovY:1.18,aspect:v.aspect||1.77},
     flashlight:{enabled:v.lamp,range:7.7,halfAngle:.61},
     hasLineOfSight:(a,b)=>ray(s,a,b),
     player:{position,room:"floor"},
     waypoint:(a,b)=>navigate(s,a,{...b,y:perch.y}),
     nextPosition:p=>roomAt(s,p.x,p.z)!=="entry"&&fit(s,p,keeperRadius,2.05)&&gap(p,v)>.42?{...p,y:perch.y}:false
   });
   s.actor={...e.position};
   e.facing=gap(old,e.position)>.0003?Math.atan2(e.position.x-old.x,e.position.z-old.z):(e.facing||Math.PI);
   e.stride=(e.stride||0)+gap(old,e.position);
   actor.facing=e.facing;actor.stride=e.stride;
   return {actor,sample,caught:!actor.frozen&&gap(v,e.position)<.505&&ray(s,position,e.position)};
 }
 const crossing=v=>v.x<=passage.commit&&v.z>passage.z+radius&&v.z<passage.Z-radius;
 const toDresser=(s,v)=>s.filed===true&&v.x<=serviceExit.commit&&v.z>serviceExit.z+radius&&v.z<serviceExit.Z-radius;
 return Object.freeze({layout,passage,serviceExit,crossing,toDresser,roomAt,fit,ray,clear,slide,move:contact,visibleVolumes,gates,nodes,links,point,start,
   pads,names,fittings,edition,fresh,restore,pick,act,shift,watch,advance,shelter,perch});
})(typeof module!=="undefined"&&module.exports?require("./EntityAI"):EntityAI,
   typeof module!=="undefined"&&module.exports?require("./HouseDirector"):HouseDirector);
if(typeof module!=="undefined"&&module.exports)module.exports=UnheardFloor;
