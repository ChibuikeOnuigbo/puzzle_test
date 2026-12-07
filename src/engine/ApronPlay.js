/* Rehearse, watch the moving leaf, brace the matching jamb. All movement
 * (mouse, touch or direct 3D) uses the same swept floor and pick anchors. */
"use strict";
const ApronPlay=((T,C,F,R)=>{
 const room="ghostapron",key="ghost-apron",eye=1.54,tau=2*Math.PI;
 const P=(x,y,z)=>({x,y,z}),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const stanceMemo=new WeakMap();
 const lever=Object.freeze({p:P(-1.76,1.37,-2.61),body:P(-1.97,1.37,-2.77),foot:P(-1.89,0,-2.41)});
 const stable=Object.freeze([
  {id:"pit",to:"prompterpit",foot:F.exits[0],p:P(-3.88,1.10,-2.65),label:"Return to the Prompter’s Pit"},
  {id:"dock",to:"scenerydock",foot:F.exits[1],p:P(4.03,1.10,-2.55),label:"Take the staff stair to the Scenery Dock"}
 ]);
 const wingBounds={x0:-2.53,x1:2.53,z0:-2.86,z1:2.86};
 const wingProps=[
  {id:"back",foot:P(-1.69,0,-2.46),p:P(-1.69,1.1,-2.83),label:"Return to the stage"},
  {id:"dock",...stable[1],foot:P(.94,0,2.45),p:P(.94,1.1,2.82)}
 ];
 const maskDoor=Object.freeze({id:"mask",to:"quietmask",foot:P(2.14,0,.12),p:P(2.53,1.17,.12),label:"Enter the mask room"});
 const wingMass=Object.freeze({
  storage:[[-2.40,-1.36,-.67,.84],[.77,2.41,-1.58,-.62]],
  stagewing:[[-2.45,-1.59,-.45,1.39],[.68,2.41,-1.63,-.81]],
  callroom:[[-1.92,-.85,1.05,1.68],[1.64,2.40,-1.60,-1.02]]
 });
 // Conceal the space behind the house wings but keep the actual clears
 // (0.84m minimum) identical at every quality level.
 const trim=(x,a,b)=>Math.min(Math.max(x,a),b);
 function bounds(b,p,r=.178){return p&&[p.x,p.y,p.z].every(Number.isFinite)&&p.x-r>b.x0&&p.x+r<b.x1&&p.z-r>b.z0&&p.z+r<b.z1;}
 function clear(w,a,b,r=.178){
  if(w.where==="apron")return F.walks(w.case.t,a,b,r);
  if(!bounds(wingBounds,a,r)||!bounds(wingBounds,b,r))return false;
  return !wingMass[w.where].some(q=>F.hits(a,b,r,q));
 }
 function route(w,a,b){
  if(w.where==="apron")return F.path(w.case.t,a,b);
  if(!clear(w,a,a)||!clear(w,b,b))return null;
  if(clear(w,a,b))return [b];
  const nodes=[a,b];
  for(let x=-2.13;x<=2.2;x+=.49)for(let z=-2.47;z<=2.58;z+=.49){const f=P(x,0,z);if(clear(w,f,f))nodes.push(f);}
  const from=new Map(),front=[0];from.set(0,-1);
  for(let i=0;i<front.length;i++){
   const k=front[i];for(let j=1;j<nodes.length;j++){
    if(from.has(j)||!clear(w,nodes[k],nodes[j]))continue;
    from.set(j,k);if(j===1){const p=[];for(let a=j;a>0;a=from.get(a))p.unshift(nodes[a]);return p;}
    front.push(j);
   }
  }
  return null;
 }
 function initial(where="apron",exit=0){
  const base=where==="apron"?F.exits[exit]:wingProps[0].foot;
  return {...base,yaw:where==="apron"?(exit?-.84:.83):.42,pitch:-.08,eyeY:eye,lamp:true,aspect:16/9,room:where};
 }
 function fresh(seed,raw,from){
  const c=C.restore(seed,raw),inWing=from==="quietmask"&&c.t.read,where=inWing?"callroom":"apron";
  const view=inWing?{...initial(where),...maskDoor.foot,yaw:-Math.PI*.5}:initial(where,from==="scenerydock"?1:0);
  return {case:c,where,view,rear:false,job:null,opening:null,revision:0,pulled:false};

 }
 const save=w=>C.save(w.case),point=p=>P(p.x,p.eyeY,p.z);
 function step(w,p,dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.048));
  for(let k=0;k<n;k++){
   const b=[P(p.x+dx/n,0,p.z+dz/n),P(p.x+dx/n,0,p.z),P(p.x,0,p.z+dz/n)].find(b=>clear(w,p,b));
   if(b){p.x=b.x;p.z=b.z;}
  }
 }
 function move(w,p,i,dt){
  const num=x=>Number.isFinite(x)?x:0;
  p.yaw=(p.yaw+num(i.turn)+tau)%tau;
  p.pitch=trim(p.pitch+num(i.pitch),-1.23,1.19);
  if(w.opening)return;
  const f=num(i.forward),s=num(i.strafe),d=Math.max(1,Math.hypot(f,s)),v=2.16*trim(num(dt),0,.08)/d;
  step(w,p,v*(f*Math.sin(p.yaw)+s*Math.cos(p.yaw)),v*(f*Math.cos(p.yaw)-s*Math.sin(p.yaw)));
 }
 function safeStand(w,i,asOpening){
  const t=w.case.t;
  const mark=t.pegs.map(p=>Math.round(p.phase*72)).join("/"),memo=stanceMemo.get(w);
  const id=i+":"+asOpening;
  const cache=memo?.mark===mark?memo:{mark,poses:new Map()};
  if(cache.poses.has(id))return cache.poses.get(id);
  stanceMemo.set(w,cache);
  const pg=t.pegs[i],h=T.threshold["apron"+i],r=R.rig(h,pg.phase),a=h.yaw||0;
  const local=p=>(p.z-h.z)*Math.cos(a)+(p.x-h.x)*Math.sin(a);
  const fixed=F.pad[i];
  // Standoffs are always on the local approach side of the jamb.
  // A hand position does not have to sit under the end of the open slab.
  const pool=[fixed];for(const m of [.24,.40,.55,.67,.77])for(let j=0;j<20;j++)
   pool.push(P(fixed.x+m*Math.cos(j*Math.PI/10),0,fixed.z+m*Math.sin(j*Math.PI/10)));
  const pose=pool.filter(p=>local(p)<-.235&&dist(p,fixed)<.815&&clear(w,p,p)&&
   (!asOpening||!R.swept(h,r.swing,2.23,[{...p,radius:.178,height:1.63}])))
   .sort((p,q)=>dist(p,fixed)-dist(q,fixed)).find(p=>F.path(t,F.exits[0],p))||null;
  cache.poses.set(id,pose);return pose;
 }
 const at=(p,y=1.14)=>P(p.x,y,p.z);
 function props(w){
  const t=w.case.t,tmp=[];
  if(w.where!=="apron"){
   // Do not carry a solver flag across an ordinary door. Even before a
   // bracing success, the original room's staff exit stays usable.
   tmp.push(...wingProps);
   if(w.where==="callroom"&&t.read)tmp.push(maskDoor);
   if(w.where==="callroom"&&T.paper(t))tmp.push({id:"witness",foot:C.tray,p:P(1.91,1.00,-1.56),label:"Take Nell’s stage master"});
   return tmp;
  }
  tmp.push(...stable);
  if(!w.case.held&&!w.case.chosen&&!t.read)tmp.push({id:"take",foot:C.rack,p:P(C.rack.x,1.20,C.rack.z-.195),label:"Take the wooden stage stop"});
  if(!w.case.chosen&&!t.read&&t.order[t.cue]!=="callroom"&&!w.pulled)
   tmp.push({id:"lever",...lever,label:"Release the rehearsal catches"});
  for(const [i,p] of t.pegs.entries()){
   if(p.turn)continue;
   const r=R.rig(T.threshold["apron"+i],p.phase),foot=safeStand(w,i,true);
   if(foot)tmp.push({id:"pass"+i,i,foot,p:r.latch,door:true,label:"Open this stage door"});
   if((w.case.held||w.case.chosen&&t.anchored===i)&&!t.read){
     const hold=safeStand(w,i,false);
     if(hold)tmp.push({id:"pin"+i,i,foot:hold,p:r.toWorld(.79,.65,-.061),label:w.case.chosen?"Pull out the stage stop":"Fit the stop to this door"});
   }
  }
  return tmp;
 }
 function sight(w,a,b){
  const mas=w.where==="apron"?F.solids:wingMass[w.where];
  return !mas.some((q,i)=>(w.where!=="apron"||i<5||Math.min(a.y,b.y)<1.83)&&F.hits(a,b,0,q));
 }
 function collidesView(w,a,b,except){
  return w.where==="apron"&&w.case.t.pegs.some((d,i)=>i!==except&&R.overlap(a,b,R.rig(T.threshold["apron"+i],d.phase)));
 }
 function ahead(p){
  return P(Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),Math.cos(p.yaw)*Math.cos(p.pitch));
 }
 function near(p,o){return dist(p,o.foot)<(o.door?.61:o.to?.69:.49);}
 function pick(w,p){
  if(w.opening)return null;
  const a=point(p),f=ahead(p);
  return props(w).filter(q=>near(p,q)).map(q=>{
   const d=P(q.p.x-a.x,q.p.y-a.y,q.p.z-a.z),z=d.x*f.x+d.y*f.y+d.z*f.z,
     off=Math.sqrt(Math.max(0,d.x*d.x+d.y*d.y+d.z*d.z-z*z));
   return {q,z,off};
  }).filter(o=>o.z>.04&&o.z<1.72&&o.off<((o.q.door||o.q.to) ? .24 : .145)&&sight(w,a,o.q.p)&&!collidesView(w,a,o.q.p,o.q.i))
   .sort((a,b)=>a.off-b.off||a.z-b.z)[0]?.q||null;
 }
 function change(w,p,where){
  const previous=w.where;
  w.rear=false;
  w.where=where;w.job=null;w.opening=null;
  const v=initial(where);
  if(previous!=="apron"){
   const idx=w.case.t.order.indexOf(previous);
   if(idx!==-1){const s=safeStand(w,idx,false);if(s)Object.assign(v,s,{yaw:T.threshold["apron"+idx].yaw||0});}
  }
  Object.assign(p,v);w.revision++;
 }
 function use(w,p,id){
  if(w.opening)return {};
  const d=props(w).find(q=>q.id===id),c=w.case,t=c.t;
  if(!d||!near(p,d))return {};
  if(d.to)return {to:d.to};
  if(id==="back"){change(w,p,"apron");return {refresh:true};}
  if(id==="lever"){
   for(const q of t.pegs)q.away=0;
   w.pulled=true;
   return {say:"The cables tighten. Nothing turns while I watch.",refresh:true};
  }
  if(id==="take"&&C.collect(c,p))return {save:true,say:"Three cuts in an old wooden stop.",refresh:true};
  if(id.startsWith("pin")){
   if(c.chosen&&C.pull(c,p,d.i))return {save:true,refresh:true};
   const result=C.choose(c,p,d.i);
   if(result==="pinned"){w.pulled=false;return {save:true,say:"The stop fits. Now the doorway holds still.",refresh:true};}
   if(result==="wrong slot")return {say:"Those cuts don’t quite line up."};
   if(result==="not the original room")return {say:"Right bracket. Wrong room behind it."};
  }
  if(d.door){
    const g=t.pegs[d.i],hinge=T.threshold["apron"+d.i],goal=2.23,body={...p,radius:.178,height:1.63};
    if(g.turn||R.swept(hinge,g.phase,goal,[body]))return {say:"I need to stand clear of the swing."};
    w.opening={i:d.i,from:g.phase,goal,s:0,next:t.order[d.i]};
    w.job=null;w.revision++;return {refresh:true};
  }
  if(id==="witness"&&C.sign(c,w.where,p))return {save:true,found:true,say:"Nell kept a master with the first names intact.",refresh:true};
  return {};
 }
 function queue(w,p,id){
  if(w.job||w.opening)return false;
  const d=props(w).find(q=>q.id===id),path=d&&route(w,p,d.foot);
  if(!path)return false;
  w.job={id,path,goal:d.foot,stall:0};return true;
 }
 function advance(w,p,d,native=false){
  const dt=trim(Number(d)||0,0,.075),t=w.case.t;
  if(w.opening){
   const q=w.opening,door=t.pegs[q.i],v=Math.min(1,(q.s+dt)/.34),k=v*v*(3-2*v),angle=q.from+(q.goal-q.from)*k;
   if(R.swept(T.threshold["apron"+q.i],door.phase,angle,[{...p,radius:.178,height:1.63}]))return {};
   q.s+=dt;door.phase=angle;w.revision++;
   if(v>=1){change(w,p,q.next);return {refresh:true};}
   return {moving:true};
  }
  let changed=false;
  if(w.where==="apron"&&w.pulled){
   const j=t.order.indexOf("callroom");
   if(j===t.cue){w.pulled=false;return {save:true,refresh:true};}
   const view=native?{p:point(p),look:ahead(p),lit:true,aspect:p.aspect}:!w.rear?
      {p:P(0,1.68,-.27),look:P(0,-.12,1),lit:true}:{p:P(0,1.68,.52),look:P(0,-.12,-1),lit:true};
   // Fixed two views can still avert their eyes independently of walking.
   // Aiming at the floor/turning away is available without a flashlight.
   const camera=!native&&w.rear==="floor"?{p:P(0,1.58,0),look:P(0,-1,0),lit:false}:view;
   const away=F.pad.map((v,i)=>dist(p,v)<.47?i:-1).filter(i=>i!==-1);
   const before=t.pegs.map(q=>q.phase+":"+!!q.turn).join("/");
   const sound=T.tick(t,camera,dt,{visible:(a,b)=>native?sight(w,a,b):true,
      actors:[{...p,radius:.178,height:1.63}],occupied:["apron"],critical:["callroom"],nearby:away,rehearse:[t.cue,j]});
   changed=before!==t.pegs.map(q=>q.phase+":"+!!q.turn).join("/");
   if(changed)w.revision++;
   if(sound){w.pulled=false;return {save:true,refresh:true,say:"Two catches just fell in different places."};}
  }
  if(!w.job)return {moving:changed};
  const job=w.job,q=job.path[0];
  if(!q){w.job=null;return {...use(w,p,job.id),refresh:true,focus:job.id};}
  const range=dist(p,q);
  if(range<.009){job.path.shift();job.stall=0;return {moving:true};}
  const before={...p},f=Math.min(1,dt*2.55/range);
  step(w,p,(q.x-p.x)*f,(q.z-p.z)*f);
  if(dist(p,before)<.0002)job.stall+=dt;else job.stall=0;
  if(job.stall>.4){w.job=null;return {refresh:true,say:"That panel is in the way. I can step around it."};}
  return {moving:true};
 }
 return Object.freeze({room,key,fresh,save,initial,move,pick,queue,advance,use,props,lev:lever,stable,maskDoor,wingProps,wingMass,wingBounds,clear,route,sight,safeStand});
})(...(typeof module==="object"&&module.exports?[require("./ApronTravel"),require("./ApronCase"),require("./ApronCollider"),require("./ApronPortal")]:
 [ApronTravel,ApronCase,ApronCollider,ApronPortal]));
if(typeof module==="object"&&module.exports)module.exports=ApronPlay;
