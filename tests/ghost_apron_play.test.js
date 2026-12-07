"use strict";
const test=require("node:test"),a=require("node:assert/strict"),
 D=require("../src/engine/ApronPlay"),R=require("../src/engine/ApronPortal"),T=require("../src/engine/ApronTravel"),
 F=require("../src/engine/ApronCollider"),C=require("../src/engine/ApronCase"),M=require("../src/engine/ApronMesh");
function target(w,id){return D.props(w).find(o=>o.id===id);}
function takeSteps(w,p,id){
  a.ok(D.queue(w,p,id),id);
  let out={};for(let t=0;t<480;t++){out=D.advance(w,p,.035);if(out.focus)return out;}
  throw Error("No physical approach for "+id);
}
function open(w,p,i){
 const name=w.case.t.order[i];takeSteps(w,p,"pass"+i);
 a.ok(w.opening);
 for(let j=0;j<12&&w.opening;j++)D.advance(w,p,.042);
 a.equal(w.where,name);return name;
}
test("the physical two-door rehearsal and single-action return recover the master on each edition",()=>{
 for(let i=0;i<216;i++){
  const w=D.fresh((i*72983+17)>>>0),p=w.view,t=w.case.t;
  a.notEqual(t.order[t.cue],"callroom");
  a.equal(takeSteps(w,p,"take").save,true);
  a.ok(takeSteps(w,p,"lever").say);
  w.rear="floor";
  for(let j=0;j<115&&w.pulled;j++)D.advance(w,p,.037);
  a.equal(t.order[t.cue],"callroom",i);
  a.ok(takeSteps(w,p,"pin"+t.cue).save);
  a.equal(w.case.chosen,true);
  a.equal(open(w,p,t.cue),"callroom");
  a.equal(takeSteps(w,p,"witness").found,true);
  a.deepEqual(D.save(D.fresh(t.stamp,D.save(w))),D.save(w));
  a.equal(takeSteps(w,p,"dock").to,"scenerydock");
 }
});
test("staff paths never depend on the stop and the two animated doors protect all rooms",()=>{
 for(let k=0;k<1000;k++){
  const t=T.fresh(Math.imul(k+1,151261303));
  a.equal(T.jiggle(t,0,1,[],[],{critical:["callroom"],occupied:["stagewing"]}),true);
  const g=T.network(t);
  for(const target of ["stagewing","storage","callroom","apron"])a.ok(T.route(g,target,"loadingwalk"));
  a.ok(T.route(g,"apron","vestibule"));
  if(k<18){
   const w=D.fresh(k);a.equal(takeSteps(w,w.view,"pit").to,"prompterpit");
   a.equal(takeSteps(w,w.view,"dock").to,"scenerydock");
  }
 }
});
test("looking at either moving leaf freezes the whole physical swap; lack of a torch alone does not look away",()=>{
 const w=D.fresh(13),t=w.case.t,p=w.view,j=t.order.indexOf("callroom"),i=t.cue;
 a.ok(T.jiggle(t,i,j));
 const x=T.threshold["apron"+i],mark=R.rig(x,t.pegs[i].phase).paint.lettering;
 Object.assign(p,{x:mark.x+(i===2?.51:-.45),z:mark.z+(i===2?1.43:-1.37),lamp:false,eyeY:mark.y});
 p.yaw=Math.atan2(mark.x-p.x,mark.z-p.z);p.pitch=0;
 w.pulled=true;
 const start=t.pegs[i].phase;
 for(let k=0;k<12;k++)D.advance(w,p,.046,true);
 a.equal(t.pegs[i].phase,start);
});
test("a plaque, catch and stop are all part of the moving slab at all detail levels",()=>{
 const w=D.fresh(18),t=w.case.t;
 for(const phase of [.16,.59,1.31,2.23])for(const q of ["low","medium","high"]){
   t.pegs[0].phase=phase;t.anchored=0;
   const r=R.rig(T.threshold.apron0,phase),n=r.toWorld(.505,1.80,-.057),
     m=r.toWorld(.8,.61,-.101),data=[];
   M.moving(t,(c,v,k)=>data.push({c,v,k}),q,w.case.order);
   for(const [tag,probe] of [["plaque",n],["anchored stop face",m]])
    a.ok(data.filter(f=>f.k===tag).some(f=>f.v.some(u=>Math.hypot(u[0]-probe.x,u[1]-probe.y,u[2]-probe.z)<.23)));
 }
});
test("floor shadows, portal returns and ceiling remain within their actual vertical bounds",()=>{
 const fs=require("node:fs"),vm=require("node:vm"),dir=require("node:path").join(__dirname,"..");
 const ctx=vm.createContext({});for(const f of ["ThresholdSlice","DreamPracticalLight","ApronPortal","ApronTravel","ApronCollider","ApronCase","ApronAdjacent","ApronMesh","ApronPlay"])
   vm.runInContext(fs.readFileSync(dir+"/src/engine/"+f+".js","utf8"),ctx);
 vm.runInContext(fs.readFileSync(dir+"/js/ghost-apron-art.js","utf8"),ctx);
 const checks=vm.runInContext(`(()=>{
   const w=ApronPlay.fresh(17936),probes=[];
   for(const q of ["low","medium","high"]){
    for(const area of ["apron","storage","callroom","stagewing"]){
     w.where=area;
     const renderer=GhostApronArt.mesh(q),{pos,color}=renderer.buildMesh(w);
     let min=Infinity,max=-Infinity;
     for(let i=1;i<pos.length;i+=3){min=Math.min(min,pos[i]);max=Math.max(max,pos[i]);}
     probes.push({q,area,min,max,match:pos.length===color.length&&pos.length>1800});
    }
   }
   return JSON.stringify(probes);
 })()`, ctx);
 for(const r of JSON.parse(checks))a.ok(r.match&&r.min>=-.03&&r.max<=2.88,JSON.stringify(r));
});
test("a leaf at the viewport edge counts on widescreen, not beyond the portrait viewport",()=>{
 const p={x:0,y:1.27,z:0},look={x:0,y:0,z:1},leaf=R.rig({x:1.45,y:0,z:2.2},0),
 view={p,look,lit:true};
 a.equal(R.seen(leaf,{...view,aspect:16/9},true),true);
 a.equal(R.seen(leaf,{...view,aspect:.8},true),false);
 a.equal(R.seen(leaf,{...view,aspect:16/9},true,()=>false),false);
});
