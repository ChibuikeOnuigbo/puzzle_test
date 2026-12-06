"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),T=require("../src/engine/TensionShelf"),S=require("../src/engine/TensionShelfSpatial");
const active=(t,v,kind)=>{for(let i=0;i<100;i++)if(S.step(t,v,.03).event===kind)return; a.fail("did not reach "+kind);};
test("an exposed crossing is real, sends the player behind solid cover, and does not block the ordinary doorway",()=>{
 const t=T.session(0),p={...S.fresh(),x:0,z:.18};
 S.step(t,p,.03);a.equal(t.motion.kind,"catch");active(t,p,"caught");
 a.ok(S.fits(p.x,p.z));a.ok(S.covers(t,p));a.equal(t.place,0);
 p.x=0;p.z=-2.64;p.yaw=Math.PI;
 for(let i=0;i<18;i++)S.move(t,p,{forward:1},.075);
 a.equal(S.step(t,p,.02).passage,"studio");
 const side={...S.fresh(),x:1,z:-2.64,yaw:Math.PI};
 for(let i=0;i<18;i++)S.move(t,side,{forward:1},.075);
 a.equal(side.room,"shelf");a.ok(side.z> -3.1);
});
test("each genuine load survives native and illustrated state; a premature native pose cannot manufacture evidence",()=>{
 for(let seed=0;seed<3;seed++){
   const t=T.session(seed),p=S.fresh();
   a.equal(S.restore(t,{...p,x:0,z:1.5}).z,p.z);
   T.action(t,"rod");T.action(t,"line-"+t.e.sound);T.action(t,"release");active(t,p,"held");
   const p2={...p,x:0,z:.15};S.step(t,p2,.025);active(t,p2,"cross");a.equal(t.place,1);
   const p3={...p,x:2,z:1.44};S.step(t,p3,.025);active(t,p3,"reach");
   a.equal(t.place,2);a.equal(T.action(t,"take"),"filed");a.equal(T.session(seed,t.state).state.filed,true);
 }
});
test("the low rail stops off-axis movement but the central aperture fits the player",()=>{
 const t=T.session(1),blocked={...S.fresh(),x:1.36,z:-.47,yaw:0},open={...blocked,x:0};
 for(let i=0;i<13;i++){S.move(t,blocked,{forward:1},.06);S.move(t,open,{forward:1},.06);}
 a.ok(blocked.z<.02);a.ok(open.z>.29);
});
