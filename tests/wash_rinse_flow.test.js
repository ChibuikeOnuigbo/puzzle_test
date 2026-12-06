"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),W=require("../src/engine/WashRinseFlow");
test("an accelerating water head crosses the exact outlet-to-drain height before making ripples",()=>{
 a.ok(W.arrival>.20&&W.arrival<.35);
 a.deepEqual(W.sample(0),{head:0,tail:0,y:352,h:0,water:0});
 a.ok(W.fall(.16)-W.fall(.08)>W.fall(.08));
 a.equal(W.sample(W.arrival*.99).water,0);
 a.equal(W.sample(W.arrival).h,80);
 a.ok(W.sample(W.arrival+.10).water>0);
});
test("after shutoff the final column falls away without moving its landing point",()=>{
 for(let i=0;i<100;i++){
  const t=W.shut+i*W.arrival/100,x=W.sample(t);a.ok(Math.abs(x.y+x.h-W.bottom)<1e-8);
  a.ok(x.y>=W.top&&x.h>=0&&x.head>=x.tail);
 }
 a.deepEqual(W.sample(9),{head:1,tail:1,y:432,h:0,water:0});
 a.deepEqual(W.sample(NaN),W.sample(0));
 a.ok(W.keyframes().every((x,i,a)=>!i||x.t>a[i-1].t));
});
