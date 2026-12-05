"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/WitnessHandoff.js");
const {crossing:hub,refuge:cover,shop,home}=M;
function prepare(k){
  const s=M.fresh();
  const act=(r,id)=>M.act(s,r,id,k);
  a.equal(act(hub,"print0"),"ignored");
  act(cover,"jaw");act(shop,"paper");act(shop,"join");
  a.equal(act(hub,"print0"),"unready");
  act(hub,"pane0");act(hub,"pane1");
  a.equal(s.read,0);
  act(hub,"test");a.equal(s.vane,1);
  act(hub,"pane0");act(hub,"pane1");act(hub,"print"+(1-M.edition(k).live));
  return {s,act};
}
test("32 contrasting contact editions, exactly one use across both faces, rails and three grooves",()=>{
 const editions=new Set();
 for(let k=0;k<1100;k++){
  const e=M.edition(k);editions.add(JSON.stringify(e));
  a.deepEqual(M.flip(M.flip(e.mark)),e.mark);
  a.notDeepEqual(e.mark,e.code);
  a.equal(e.imprints.filter(p=>p.join()===e.code.join()).length,1);
  let counter=0;
  const {s,act}=prepare(k);
  a.equal(act(hub,"send"),"unready");
  M.tracks.forEach(r=>act(r,"sill"));
  for(const side of M.tracks)for(const source of [0,1])for(const face of [false,true])for(const depth of [0,1,2]){
    const n={...s};
    M.act(n,hub,"print"+source,k);
    if(face)M.act(n,shop,"flip",k);
    M.act(n,hub,"fork-"+side,k);M.act(n,hub,"shoe-"+depth,k);
    if(M.act(n,hub,"send",k)==="sent"){
      counter++;a.equal(side,e.safe);a.equal(depth,e.depth);a.equal(face,true);a.equal(source,1-e.live);
      a.equal(M.act(n,M.tracks.find(r=>r!==e.safe),"file",k),"ignored");
      a.equal(M.act(n,side,"file",k),"filed");
      a.equal(M.restore(JSON.parse(JSON.stringify(n)),k).filed,true);
    }else a.equal(n.alarm,1);
  }
  a.equal(counter,1);
 }
 a.equal(editions.size,32);
});
test("wrong calls approach without ever severing refuge, evidence, or return",()=>{
 for(let k=0;k<32;k++){
   const {s,act}=prepare(k),e=M.edition(k);
   M.tracks.forEach(r=>act(r,"sill"));act(shop,"flip");
   act(hub,"fork-"+e.safe);act(hub,"shoe-"+((e.depth+1)%3));
   a.equal(act(hub,"send"),"wrong");a.equal(act(hub,"send"),"wrong");
   a.equal(act(hub,"send"),"jammed");
   const restored=M.restore(JSON.parse(JSON.stringify(s)),k);
   a.deepEqual(restored,s);
   for(const r of [cover,home,shop,...M.tracks])a.ok(M.linked(hub,r)&&M.linked(r,hub));
   act(hub,"shoe-"+e.depth);
   a.equal(act(hub,"send"),"jammed");
   act(cover,"hide");a.equal(s.alarm,0);a.equal(s.railMask,3);
   a.equal(act(hub,"send"),"sent");a.equal(act(e.safe,"file"),"filed");
 }
});
test("malformed older state never skips the physical steps",()=>{
 const s=M.restore({paper:true,source:1,read:3,flipped:true,stop:1,railMask:3,sent:M.west,filed:true},0);
 a.equal(s.read,0);a.equal(s.joined,false);a.equal(s.source,null);a.equal(s.sent,null);a.equal(s.filed,false);
});
