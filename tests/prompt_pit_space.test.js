"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/PrompterPitSpace"),
 F=require("../src/engine/PromptFloor"),S=require("../src/engine/PromptSignal");
function p(t,id){return D.props(t).find(x=>x.id===id);}
function use(t,id){const b=p(t,id);a.ok(b,id);return D.use(t,{...b.stand,eyeY:D.eye},id);}
function sound(t,i){
 const b=p(t,"horn"+i),hits=[];
 a.equal(use(t,b.id).pulse,true);
 while(t.model.pulse){
  const r=D.advance(t,b.stand,.031);hits.push(...r.events.map(k=>k.at));
 }
 a.deepEqual(hits,t.trace[i]);
 return hits;
}
test("pit receipt follows matching time, controlled damper, physical choice and actual collection",()=>{
 for(const seed of [3950,4110,4131,4140,4519,4918,5190,5330]){
  const t=D.fresh(seed),d=t.model.e.dry,c=t.model.e.fake;
  a.equal(D.use(t,D.initial(),"clip"+d).filed,undefined);
  a.equal(D.use(t,D.initial(),"horn"+d).pulse,undefined);
  a.deepEqual(sound(t,d),sound(t,c));
  a.equal(D.props(t).some(x=>x.id==="clip"+d),false);
  let old=p(t,"felt");const entrance=D.initial();
  a.ok(D.queue(t,entrance,old.id));a.ok(t.job.nodes.length>0);t.job=null;
  use(t,"felt");a.equal(t.model.carrying,true);
  use(t,"return"+t.model.e.felt);a.equal(t.model.carrying,false);
  a.notDeepEqual(sound(t,c),sound(t,d));
  a.equal(use(t,"clip"+c).open,undefined);
  a.equal(use(t,"clip"+d).open,true);
  a.equal(t.kept,false);
  a.equal(use(t,"receipt").filed,true);
  a.equal(D.fresh(seed,D.save(t)).kept,true);
  for(const e of D.exit)a.equal(use(t,e.id).to,e.next);
 }
});
test("real aim selects horns and stamp clips but never reaches through the plinth",()=>{
 const t=D.fresh(4154),i=t.model.e.dry;
 sound(t,i);use(t,"felt");use(t,"return"+t.model.e.felt);sound(t,i);
 for(const id of ["horn"+i,"clip"+i]){
  const k=p(t,id),v={...k.stand,eyeY:D.eye,
    yaw:Math.atan2(k.p.x-k.stand.x,k.p.z-k.stand.z),
    pitch:Math.atan2(k.p.y-D.eye,Math.hypot(k.p.x-k.stand.x,k.p.z-k.stand.z))};
  a.ok(F.visible({...v,y:D.eye},k.p));
  a.equal(D.pick(t,v)?.id,id);
 }
});
test("queued feet reach felt and the grille with jittery frame intervals, without corner stalls",()=>{
 for(let j=0;j<36;j++){
  const t=D.fresh(4120+j),v={...D.initial()};
  for(const id of ["horn"+t.model.e.dry,"horn"+t.model.e.fake,"felt","return"+t.model.e.felt,"dock"]){
   a.ok(D.queue(t,v,id),id);
   let result=null;
   for(let k=0;k<850;k++){
    const f=D.advance(t,v,.012+((k*9+j*5)%61)*.001);
    a.ok(!f.blocked,JSON.stringify({id,k,v}));
    if(f.use){result=f;break;}
   }
   a.equal(result?.use,id,JSON.stringify(v));
   D.use(t,v,id);
   while(t.model.pulse)D.advance(t,v,.033);
  }
 }
});
