"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/AudienceGallery"),
 L=require("../src/engine/GalleryPlan"),H=require("../src/engine/SeatHinge"),A=require("../src/engine/SeatSurface"),
 C=require("../src/engine/HouseCleanup"),F=require("../src/engine/FlyLoftSpace");
function aim(p,target){
 return {...p,yaw:Math.atan2(target.x-p.x,target.z-p.z),
  pitch:Math.atan2(target.y-p.eyeY,Math.hypot(target.x-p.x,target.z-p.z))};
}
test("one bound seat, connected sight and retrieval, across all twelve positions",()=>{
 const seen=new Set();
 for(let n=0;n<64&&seen.size<12;n++){
  const t=D.fresh(n),id=t.plan.subject;if(seen.has(id))continue;seen.add(id);
  const start=D.initial(),target=L.seats[id],back="back"+id,seat="seat"+id;
  const prop=o=>D.props(t).find(x=>x.id===o);
  a.equal(D.use(t,start,back).save,undefined);
  a.ok(D.path(t,start,prop(back).stand));
  const backView={...target.back,eyeY:start.eyeY};
  a.equal(D.use(t,backView,seat).save,undefined);
  a.equal(D.pick(t,aim(backView,prop(back).p))?.id,back);
  a.notEqual(D.pick(t,aim({...target.front,eyeY:start.eyeY},prop(back).p))?.id,back);
  a.equal(D.use(t,backView,back).save,true);
  a.equal(D.use(t,backView,back).save,undefined);
  const route=D.path(t,target.back,target.front);a.ok(route);
  a.ok(route.length>=2);
  route.forEach((p,j)=>a.ok(D.trace(t,j?route[j-1]:target.back,p)));
  a.equal(D.use(t,target.front,seat).animated,true);
  a.equal(D.use(t,target.front,"ticket").save,undefined);
  let ended;
  for(let frame=0;frame<27;frame++)ended=D.step(t,target.front,1/60)||ended;
  a.equal(ended?.line,D.story.raised);
  const ticket=prop("ticket");
  a.ok(ticket);
  a.equal(D.pick(t,aim({...target.front,eyeY:start.eyeY},ticket.p))?.id,"ticket");
  a.equal(D.use(t,target.back,"ticket").save,undefined);
  a.equal(D.use(t,target.front,"ticket").kept,true);
  const saved=D.save(t),restored=D.fresh(n,saved);
  a.equal(restored.plan.read,true);
  a.equal(D.props(restored).some(x=>x.id==="ticket"),false);
  for(const door of D.doors){
   a.equal(D.use(restored,door.stand,door.id).exit,door.next);
   a.ok(D.path(restored,target.front,door.stand));
  }
 }
 a.equal(seen.size,12);
});
test("both ordinary exits stay reachable regardless of evidence and rag, and previous Fly passage works",()=>{
 for(const seed of [0,2,4,8,15]){
  for(const raw of [undefined,{read:true,moved:true,subject:L.create(seed).subject,rag:true}]){
   const t=D.fresh(seed,raw);
   for(const p of [D.initial("flyloft"),D.initial("scenerydock"),D.reader.stand,D.rag.stand]){
    a.ok(D.walk(t,p));
    for(const door of D.doors)a.ok(D.path(t,p,door.stand));
   }
  }
 }
 const q=F.fresh(4000,null),r=F.fresh(4000,{kept:true,seated:true});
 a.equal(F.controls(q).some(x=>x.id==="audience"),false);
 const portal=F.controls(r).find(x=>x.id==="audience");
 a.ok(portal&&F.queue(r,F.initial(),portal.id,portal.stand));
 a.equal(F.act(q,portal.stand,"audience"),"blocked");
 a.equal(F.act(r,portal.stand,"audience"),"audience");
});
test("rag reset counts only active time in other rooms and never changes the seated evidence",()=>{
 const g=C.galleryRag,t=D.fresh(90);
 let mem=D.save(t);D.use(t,D.rag.stand,"rag");
 const st={room:g.room,playMs:1000,flags:{[g.ajar]:true,[D.key]:mem}};
 a.equal(C.travel(st,g.room),false);
 C.travel(st,"flyloft");st.room="flyloft";st.playMs=17999;C.travel(st,g.room);
 a.equal(st.flags[g.ajar],true);a.deepEqual(st.flags[D.key],mem);
 st.room=g.room;C.travel(st,"scenerydock");st.room="scenerydock";st.playMs+=17000;C.travel(st,g.room);
 a.equal(st.flags[g.ajar],false);a.equal(st.flags[g.closed],true);a.deepEqual(st.flags[D.key],mem);
});
test("seat planes and contact coordinates are identical across all three graphics levels",()=>{
 for(const s of L.seats)for(let i=0;i<=24;i++){
  const k=i/24*H.up,lo=A.build(s.pivot,k,"low"),mid=A.build(s.pivot,k,"medium"),hi=A.build(s.pivot,k,"high");
  a.equal(lo.length,12);a.equal(mid.length,17);a.equal(hi.length,26);
  a.deepEqual(hi.slice(0,12),lo);a.deepEqual(mid.slice(0,12),lo);
  a.deepEqual(A.anchor(s.pivot,"left"),H.rig(s.pivot,k).local(-.242,0,0));
  a.deepEqual(A.anchor(s.pivot,"right"),H.rig(s.pivot,k).local(.242,0,0));
 }
});
test("illustrated seats and world faces stay finite on both sides and below the GPU budget",()=>{
 const art=require("../js/audience-gallery-art");
 for(const q of ["high","medium","low"]){
  const t=D.fresh(5),mesh=art.mesh(q),vs=mesh.buildMesh(t);
  a.deepEqual(mesh.practicals.map(p=>p.steady),[false,true]);
  a.equal(vs.pos.length,vs.color.length);
  a.ok(vs.pos.every(Number.isFinite));
  a.ok(vs.color.every(Number.isFinite));
  t.rag=true;t.plan.moved=true;t.plan.lifted[t.plan.subject]=H.up;
  let faces=0;
  mesh.dynamic(t,(c,...v)=>{faces++;a.equal(v.length,4);a.ok(v.every(p=>p.length===3&&p.every(Number.isFinite)));});
  a.ok(faces<=mesh.dynamicQuads);
  const rear=art.fixed(t,D.initial("flyloft"),q),front=art.fixed(t,D.initial("scenerydock"),q);
  a.ok(rear.includes("polygon")&&front.includes("polygon"));
  a.notEqual(rear,front);
  for(const out of [rear,front])a.ok(!/NaN|Infinity/.test(out));
 }
});
test("a thousand clear aisle walks and object contact sweeps survive mixed seat angles",()=>{
 for(let trial=0;trial<1000;trial++){
   const t=D.fresh(trial);
   const y=trial%2?(trial*23%999)/999*H.up:0;
   t.plan.lifted[t.plan.subject]=y;
   const radius=.118+(trial*17%1000)*.000162,r=.19+(trial*29%1000)*.000032;
   const x=(3.45+(r-.22))*((trial%2)*2-1);
   a.ok(D.walk(t,{x,y:0,z:(trial*37%7380)/1000-3.56,r:radius,h:1.60}));
   const s=L.seats[t.plan.subject];
   const f=H.rig(s.pivot,y),q=f.local(.001,.30,0),v={x:q.x,y:0,z:q.z,r:radius,h:1.57};
   a.equal(H.intersects(s.pivot,y,v),true);
 }
});
test("the rag lifts smoothly and settles without mutating the chair evidence",()=>{
 const t=D.fresh(4412),save=D.save(t),v=D.rag.stand;
 a.equal(D.use(t,v,"rag").save,true);a.equal(t.flip,0);
 let last=t.flip;
 for(let i=0;i<25;i++){D.step(t,v,.016);a.ok(t.flip>=last&&t.flip<=1);last=t.flip;}
 a.equal(t.flip,1);a.equal(t.ragMotion,null);
 a.deepEqual(D.save(t),{...save,rag:true});
 D.use(t,v,"rag",true);a.equal(t.flip,0);
 a.deepEqual(D.save(t),save);
});
