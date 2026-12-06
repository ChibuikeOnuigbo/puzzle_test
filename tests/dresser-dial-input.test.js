"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const I=require("../src/engine/DresserDialInput"),D=require("../src/engine/DressersDouble");
const center={x:50,y:50};
const P=(angle,r=53)=>({x:center.x+r*Math.cos(angle),y:center.y+r*Math.sin(angle)});
test("real arc input crosses the ±π seam and flips shaft sign on the reversed cam",()=>{
 for(const reversed of [true,false]){
   const a0=I.begin(P(2.9),center,reversed);
   I.follow(a0,P(3.9));a.ok(a0.moved);
   a.equal(I.settle(a0),reversed?-1:1);
   I.follow(a0,P(2.9));a.equal(I.settle(a0),0);
   I.follow(a0,P(1.9));a.equal(I.settle(a0),reversed?1:-1);
 }
});
test("spindle leverage is proportional, and dragging past the center cannot snap 180 degrees",()=>{
 const g=I.begin(center,center,false);
 a.equal(I.follow(g,{x:92,y:50}),1);
 a.equal(I.follow(g,{x:8,y:66}),-1);
 a.equal(I.settle(g),-1);
 const h=I.begin(P(0),center,false);
 I.follow(h,center);I.follow(h,P(Math.PI));
 a.equal(I.settle(h),0);
 I.follow(h,P(Math.PI+1));a.equal(I.settle(h),1);
});
test("multi-notch and reverse input cannot index a full tray or file a proof",()=>{
 const e=D.edition(1),s=D.fresh();
 a.equal(D.act(s,e,D.hub,"high",-2),"high");a.equal(s.high,4);
 a.equal(D.act(s,e,D.hub,"high",6),"ignore");a.equal(s.high,4);
 a.equal(D.act(s,e,D.hub,"low",3),"low");a.equal(s.low,3);
 a.equal(D.act(s,e,D.hub,"take"),"ignore");
 s.tray="crease-floor";
 a.equal(D.act(s,e,D.hub,"low",-2),"ignore");a.equal(s.low,3);
});
