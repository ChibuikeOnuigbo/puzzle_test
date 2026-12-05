"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const h=require("../src/engine/toilet-hinge");
test("a face-on lid rises monotonically through edge-on, with no sideways axis",()=>{
 assert.equal(h.vertical(0),1);
 assert.ok(h.vertical(h.OPEN)<-2);
 const complete=h.track(0,h.OPEN,0);
 assert.equal(complete.remaining,h.MS);
 assert.equal(complete.keys[0],0);
 assert.equal(complete.keys.at(-1),1);
 assert.equal(complete.values[0],1);
 assert.ok(complete.values.some(v=>v>.01)&&complete.values.some(v=>v<-.01));
 assert.ok(complete.values.every((v,i)=>!i||v<complete.values[i-1]));
 assert.deepEqual(h.track(0,h.OPEN,h.MS),{initial:h.vertical(h.OPEN),remaining:0,values:[],keys:[]});
});
test("rerendering or reversing as the lid swings does not snap to an endpoint",()=>{
 for(const t of [0,47,100,221,279,280]){
  const crop=h.track(0,h.OPEN,t),a=h.pitch(0,h.OPEN,t/h.MS);
  assert.ok(Math.abs(crop.initial-h.frame(0,h.OPEN,t))<1e-12);
  assert.ok(Math.abs(h.track(a,0,0).initial-crop.initial)<1e-12);
  assert.equal(h.track(a,0,h.MS).initial,1);
 }
});
