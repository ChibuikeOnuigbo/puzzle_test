"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),K=require("../src/engine/KeeperBolt");
test("both working face and reversed witness stop are needed in each seeded edition",()=>{
 const shapes=new Set();
 for(let n=0;n<1000;n++){
  const e=K.edition(n),s=K.fresh();
  shapes.add(JSON.stringify(e));a.equal(e.rearLip,1-e.lip);
  a.equal(K.act(s,e,K.bench,"take"),"ignore");a.equal(K.act(s,e,K.bench,"draw"),"noseat");
  a.equal(K.act(s,e,K.bench,"rail",e.rail),"rail");
  a.equal(K.act(s,e,K.bench,"draw"),"unseen");
  a.equal(K.act(s,e,K.rear,"see"),"seen");
  a.equal(K.act(s,e,K.bench,"rail",(e.rail+1)%3),"rail");
  a.equal(K.act(s,e,K.bench,"draw"),"jam");
  K.act(s,e,K.bench,"rail",e.rail);
  if(s.lip===e.lip)K.act(s,e,K.bench,"reverse");
  a.equal(K.act(s,e,K.bench,"draw"),"reversejam");
  K.act(s,e,K.bench,"reverse");
  a.deepEqual(K.restore(s,e),s);
  a.equal(K.act(s,e,K.bench,"draw"),"release");
  a.deepEqual(K.restore(s,e),s);
  a.equal(K.act(s,e,K.bench,"take"),"filed");
  a.deepEqual(K.restore(s,e),s);
  a.equal(K.act(s,e,K.bench,"take"),"ignore");
 }
 a.equal(shapes.size,6);
});
test("inconsistent saves cannot produce a filed witness from an unfitted or unseen jig",()=>{
 const e=K.edition(5);
 a.equal(K.restore({rail:e.rail,lip:e.lip,seen:false,released:true,filed:true},e).filed,false);
 a.equal(K.restore({rail:99,lip:e.lip,seen:true,released:true,filed:true},e).filed,false);
 a.equal(K.restore({rail:e.rail,lip:1-e.lip,seen:true,released:true,filed:true},e).filed,false);
 a.deepEqual(K.restore(undefined,e),K.fresh());
});
