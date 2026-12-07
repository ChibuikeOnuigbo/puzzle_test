/* One stage flat, one brass lamp, shared collision, contacts and projector.
 * This case is optional. Neither ordinary exit depends on lighting or state. */
"use strict";
const SceneryDock=((R,S,O)=>{
 const P=(x,y,z)=>Object.freeze({x,y,z}),room="scenerydock",key="scenery-dock",eye=1.58,radius=.181;
 const stops=Object.freeze([R.rail.min,1.16,R.rail.max]),half=R.rail.w*.5;
 const bounds=Object.freeze({...R.room}),wall=3.145,maxY=2.72;
 const lamp=P(.985,1.93,-1.33),aperture=P(-.145,1.556,R.rail.z+.026);
 const slit=Object.freeze({width:.182,height:.235});
 const panel=Object.freeze({width:.794,height:1.72,bottom:.27,z:aperture.z});
 const start=P(-2.21,eye,-2.51),rear=P(-2.18,eye,2.55),east=P(2.57,eye,-1.34);
 const solid=(x0,x1,z0,z1,height)=>Object.freeze({x0,x1,z0,z1,height});
 const fixed=Object.freeze([...R.fixed,solid(-.64,1.01,-2.22,-1.69,.86),
  solid(.87,1.10,-1.47,-1.19,1.76),solid(-.97,2.56,3.12,3.20,1.42)]);
 const object=(id,x,y,z,label,aim=.14,range=1.16)=>Object.freeze({id,x,y,z,label,aim,range});
 const exits=Object.freeze([
  object("loft",-2.21,1.34,-3.182,"Return through the dressing loft",.47,1.50),
  object("siding",-2.11,1.32,3.179,"Return down to the Glass Siding",.49,1.50)
 ]);
 const fly=object("fly",2.862,1.28,-1.34,"Enter Nell’s Fly Loft",.38,1.42);
 const switcher=object("lamp",1.02,1.18,-1.58,"Switch the brass projector",.16,1.23);
 const marks=Object.freeze(["seam","stitch","tear"]);
 const stopsProjected=stops.map(x=>S.cast(lamp,P(x+aperture.x,aperture.y,aperture.z),wall));
 const rag=object("rag",-1.416,1.39,-.268,"Lift or lower the stained canvas",.22,1.21);
 const holders=Object.freeze(stopsProjected.map((p,i)=>object("slot"+i,p.x,p.y,wall-.171,"Feel behind the brass slip",.145,1.22)));
 const sight=Object.freeze([P(-.58,eye,1.88),P(-.16,eye,1.93),P(1.10,eye,1.93),P(1.96,eye,2.63)]);
 const waypoints=[start,rear,east,...sight,P(-2.21,eye,-.6),P(-2.21,eye,1.63),P(-.76,eye,1.77),
   P(-.71,eye,-.63),P(.30,eye,-.65),P(1.53,eye,-.72),P(2.57,eye,.43),
   P(1.62,eye,1.33),P(.14,eye,1.36),P(1.62,eye,2.47),P(2.65,eye,2.58)];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number(x)||0));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const asBox=(q,pad=0)=>({x:[q.x0-pad,q.x1+pad],y:[-.01,q.height+pad],z:[q.z0-pad,q.z1+pad]});
 const near=(a,b,eps=.001)=>Math.abs(a-b)<eps;
 const editions=seed=>{
   const n=Number(seed)>>>0,answer=1+(n%2),rotate=Math.floor(n/2)%3,order=marks.map((_,i)=>marks[(i+rotate)%3]);
   return {answer,order,proof:order[answer]};
 };
 function restore(seed,raw){
   const x=raw?.x;
   return {e:editions(seed),x:Number.isFinite(x)?clamp(x,R.rail.min,R.rail.max):R.rail.min,
     lit:raw?.lit===true,kept:raw?.kept===true,rag:raw?.raised===true?1:0};
 }
 function fresh(seed,raw){return {s:restore(seed,raw),walk:null,push:null,ragMotion:null,loc:"start",clock:0};}
 const initial=()=>({x:start.x,z:start.z,eyeY:eye,yaw:.45,pitch:0,lamp:true,aspect:16/9,room});
 const camera=v=>P(v.x,v.eyeY??eye,v.z);
 const aim=v=>P(Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch));
 const seat=(x,dir)=>x-dir*(half+radius+.014);
 const stations=t=>({start,back:rear,fly:east,light:P(1.00,eye,-2.45),west:P(seat(t.s.x,1),eye,R.rail.z),
   east:P(seat(t.s.x,-1),eye,R.rail.z),rag:P(-1.415,eye,-.83),rack:P(-.51,eye,2.16),
   slot0:P(holders[0].x,eye,2.37),slot1:P(holders[1].x,eye,2.37),slot2:P(holders[2].x,eye,2.55)});
 function footprint(t,xx,zz,r=radius,blocks=fixed){
   const body={x0:xx-r,x1:xx+r,z0:zz-r,z1:zz+r};
   return R.fit(body,blocks)&&!R.overlap(body,R.load(t.s.x));
 }
 function clearRay(t,a,b,cart=true){
   return !fixed.some(g=>O.hitBox(a,b,asBox(g)))&&(!cart||!O.hitBox(a,b,asBox({...R.load(t.s.x),height:panel.bottom+panel.height})));
 }
 function walkable(t,a,b,r=radius){
   const n=Math.ceil(dist(a,b)/.039)||1;
   for(let i=1;i<=n;i++){const f=i/n;if(!footprint(t,a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f,r))return false;}
   return true;
 }
 function path(t,a,b){
   if(!b||!footprint(t,b.x,b.z))return [];
   if(walkable(t,a,b))return [b];
   const ps=[a,...waypoints.filter(k=>footprint(t,k.x,k.z)),b],last=ps.length-1,open=[0],prev=new Map([[0,-1]]);
   for(let i=0;i<open.length;i++){
     const j=open[i];
     for(let k=1;k<=last;k++){
       if(prev.has(k)||!walkable(t,ps[j],ps[k]))continue;
       prev.set(k,j);open.push(k);
       if(k===last){const out=[];for(let l=k;l>0;l=prev.get(l))out.unshift(ps[l]);return out;}
     }
   }
   return [];
 }
 function project(t){
   if(!t.s.lit)return null;
   const x=t.s.x+aperture.x,y=aperture.y,z=aperture.z;
   const hole=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>S.cast(lamp,P(x+u*slit.width/2,y+v*slit.height/2,z),wall));
   return {shadow:S.flatShadow(lamp,t.s.x,panel,wall),hole};
 }
 const illuminated=(t,i)=>{
   const p=project(t),target=stopsProjected[i];
   if(!p||!target)return false;
   return [[-.057,-.05],[.057,.05],[-.057,.05],[.057,-.05]].every(([x,y])=>S.shadowCovers(p.hole,P(target.x+x,target.y+y,wall)));
 };
 function nativeMove(t,v,input,seconds){
   const dt=clamp(seconds,0,.084),u=clamp(input.forward,-1,1),w=clamp(input.strafe,-1,1);
   v.yaw=((v.yaw+clamp(input.turn,-6.3,6.3))%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
   v.pitch=clamp(v.pitch+clamp(input.pitch,-3,3),-1.12,1.13);
   const speed=input.sprint?3.04:2.18,norm=Math.max(1,Math.hypot(u,w)),
    vx=(Math.sin(v.yaw)*u+Math.cos(v.yaw)*w)/norm,vz=(Math.cos(v.yaw)*u-Math.sin(v.yaw)*w)/norm;
   const n=Math.ceil(speed*dt/.021)||1;
   const dx=vx*speed*dt/n,dz=vz*speed*dt/n;
   let slid=false;
   for(let i=0;i<n;i++){
     if(Math.abs(vx)>.47&&Math.abs(vz)<.39&&!footprint(t,v.x+dx,v.z)){
       const r=R.push(t.s.x,{x:v.x,z:v.z,radius},{seconds:dt/n,dx:vx},[],fixed);
       if(r.step){t.s.x=r.x;v.x=r.p.x;slid=true;}
     }else if(footprint(t,v.x+dx,v.z))v.x+=dx;
     if(footprint(t,v.x,v.z+dz))v.z+=dz;
   }
   return slid;
 }
 function nearest(t,v){
   const ss=stations(t),ids=Object.keys(ss);
   return ids.reduce((a,b)=>dist(v,ss[b])<dist(v,ss[a])?b:a);
 }
 function fixedMove(t,v,id){
   if(t.push)return false;
   const to=stations(t)[id],way=path(t,v,to);
   if(!way.length)return false;
   t.walk={id,way};return true;
 }
 const nextStop=(x,dir)=>dir>0?stops.find(y=>y>x+.008):[...stops].reverse().find(y=>y<x-.008);
 function fixedPush(t,v,dir){
   if(t.walk||t.push||![1,-1].includes(dir)||Math.abs(v.x-seat(t.s.x,dir))>.041||Math.abs(v.z-R.rail.z)>.047)return false;
   const target=nextStop(t.s.x,dir);
   if(target===undefined)return false;
   t.push={dir,target};return true;
 }
 function advanceDressing(t,seconds){
   const dt=clamp(seconds,0,.084);t.clock+=dt;
   if(!t.ragMotion)return false;
   const m=t.ragMotion;
   m.elapsed=Math.min(.63,m.elapsed+dt);
   const u=m.elapsed/.63;
   t.s.rag=m.from+(m.to-m.from)*(u*u*(3-2*u));
   if(m.elapsed>=.63){t.ragMotion=null;return true;}
   return false;
 }
 function fixedStep(t,v,seconds){
   const dt=clamp(seconds,0,.084);
   const settled=advanceDressing(t,dt);
   if(t.push){
     const {dir,target}=t.push;
     const r=R.push(t.s.x,{x:v.x,z:v.z,radius},{seconds:Math.min(dt,Math.abs(target-t.s.x)/.84),dx:dir},[],fixed);
     t.s.x=r.x;v.x=r.p.x;
     if(near(t.s.x,target)||Math.abs(r.step)<.000001&&dt>.002){t.push=null;return "stop";}
     return r.step?"moving":"";
   }
   if(t.walk){
     const q=t.walk.way[0],l=dist(v,q);
     if(l<.008){v.x=q.x;v.z=q.z;t.walk.way.shift();
       if(!t.walk.way.length){t.loc=t.walk.id;t.walk=null;return "land";}
     }else{
       const f=Math.min(1,dt*2.27/l),x=v.x+(q.x-v.x)*f,z=v.z+(q.z-v.z)*f;
       if(walkable(t,v,{x,z})){v.x=x;v.z=z;}else{t.loc=nearest(t,v);t.walk=null;return "land";}
     }
   }
   return settled?"rag-settled":"";
 }
 function reach(t,v,p,tolerance=.0){
   const c=camera(v),r=O.minus(p,c);
   return O.norm(r)<=p.range+tolerance&&clearRay(t,c,p);
 }
 function pick(t,v){
   const c=camera(v),forward=aim(v);
   return [switcher,rag,...exits,...(t.s.kept?[fly]:holders)].filter(p=>{
     const delta=O.minus(p,c),along=O.dot(delta,forward);
     return along>.018&&O.norm(delta)**2-along**2<=p.aim**2&&reach(t,v,p);
   }).sort((a,b)=>O.norm(O.minus(a,c))-O.norm(O.minus(b,c)))[0]||null;
 }
 function act(t,v,id,reduce=false){
   if(t.walk||t.push)return "";
   const item=[switcher,rag,...exits,...(t.s.kept?[fly]:holders)].find(p=>p.id===id);
   if(!item||!reach(t,v,item,.055))return "";
   if(item===switcher){t.s.lit=!t.s.lit;return t.s.lit?"lit":"off";}
   if(item===rag){
     const to=(t.ragMotion?.to??t.s.rag)>.5?0:1;
     if(reduce){t.s.rag=to;t.ragMotion=null;}
     else t.ragMotion={to,from:t.s.rag,elapsed:0};
     return to?"rag-up":"rag-down";
   }
   if(exits.includes(item)||item===fly)return item.id;
   const i=holders.indexOf(item);
   if(t.s.kept)return "";
   if(!illuminated(t,i))return "dim";
   if(t.s.e.answer!==i)return "blank";
   t.s.kept=true;return "kept";
 }
 return Object.freeze({room,key,bounds,wall,maxY,eye,radius,lamp,aperture,slit,panel,fixed,exits,switcher,fly,holders,
   stops,marks,rail:R.rail,rag,advanceDressing,editions,fresh,restore,initial,stations,footprint,path,project,illuminated,nativeMove,nearest,
   fixedMove,fixedPush,fixedStep,nextStop,clearRay,pick,act});
})(typeof module==="object"&&module.exports?require("./RailSkid"):RailSkid,
   typeof module==="object"&&module.exports?require("./FlatShadow"):FlatShadow,
   typeof module==="object"&&module.exports?require("./GlassOptics"):GlassOptics);
if(typeof module==="object"&&module.exports)module.exports=SceneryDock;
