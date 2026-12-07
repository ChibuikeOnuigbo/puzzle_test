"use strict";
const test=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/FlyLoftFloor"),C=require("../src/engine/FlyLoftCueBaton");
test("the full cue stick fits aligned with the stair, but cannot cross either real rail",()=>{
 const point={x:-2.06,z:-1.85,y:F.steps[2].y,angle:0};
 a.ok(C.clear(point));a.equal(C.clear({...point,angle:Math.PI/2}),false);
 let q=point;
 for(let i=0;i<8;i++)q=C.sweep(q,{...q,angle:q.angle+.285});
 a.ok(q.angle<Math.PI/2);
 a.ok(C.clear(q));
 let start={x:-2.06,z:-2.73,y:0,angle:0};
 for(let i=0;i<130;i++){
   const next=F.move(start,0,.040);const out=C.sweep(start,{...next,angle:0});
   a.ok(C.clear(out));start=out;
 }
 a.ok(start.y>=F.deck.y-.22);
});
test("a late narrow collision stops a turn and preserves the previous legal pose",()=>{
 const start={x:.81,z:1.95,y:F.deck.y,angle:Math.PI/2};
 a.ok(C.clear(start));
 let q=start;
 for(let i=0;i<10;i++){
   const next=C.sweep(q,{...q,x:q.x+.065,z:q.z+.035,angle:q.angle+.15});
   a.ok(C.clear(next));q=next;
 }
 a.ok(q.x<1.16);
});
test("a real route brings the cue bar to the three upper rests without teleporting",()=>{
 let p={x:-2.06,z:-2.73,y:0,angle:0};
 const slide=(x,z)=>{
   for(let n=0;n<700;n++){
     const d=Math.hypot(x-p.x,z-p.z);if(d<.002)return;
     const v=Math.min(1,.038/d),q=F.move(p,(x-p.x)*v,(z-p.z)*v);
     const next=C.sweep(p,{...q,angle:p.angle});a.ok(C.clear(next));
     a.ok(Math.hypot(next.x-p.x,next.z-p.z)>.001,[x,z,p.x,p.z]);
     p=next;
   }
   a.fail("did not reach "+x+" "+z);
 };
 slide(-2.06,2.13);a.equal(p.y,F.deck.y);
 slide(-1.70,2.13);
 for(let i=1;i<=12;i++){
   const next=C.sweep(p,{...p,angle:i*Math.PI/24});
   a.ok(C.clear(next));a.ok(Math.abs(next.angle-i*Math.PI/24)<.004,"turn "+i);p=next;
 }
 slide(.58,2.13);a.equal(p.y,F.deck.y);
 a.ok(Math.abs(p.x-.58)<.002);
});
