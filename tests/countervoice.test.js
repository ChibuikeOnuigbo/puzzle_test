"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),C=require("../src/engine/Countervoice");
const aim=(v,p)=>{v.yaw=Math.atan2(p.x-v.x,p.z-v.z);v.pitch=Math.atan2(p.y-v.eyeY,Math.hypot(p.x-v.x,p.z-v.z));return v;};
const fit=(t)=>{const face=i=>"screen-"+(i?"B":"A");C.act(t,face(t.e.sound));return C.act(t,face(1-t.e.sound));};
test("correctly isolate the live breath by trying both shutters; ordinary saves cannot forge proof",()=>{
 a.deepEqual(C.restore(null),C.restore(undefined));
 for(let i=0;i<96;i++){
  const t=C.session(i);a.equal(C.act(t,"tag"),"blunt");a.equal(C.act(t,"file"),"blunt");
  a.equal(fit(t),"breath");a.equal(C.act(t,"tag"),"tagged");a.equal(C.act(t,"file"),"filed");
  a.ok(C.restore(t.s,t.e).filed);
  a.ok(!C.restore({...t.s,shutter:t.e.sound},t.e).filed);
  a.ok(!C.restore({...t.s,tested:1},t.e).filed);
 }
});
test("room geometry excludes bodies, sight and straight sweeps through the central bench",()=>{
 const a0={x:0,y:1.12,z:-1.06},b={x:0,y:1.12,z:1.6};
 a.equal(C.sight(a0,b),false);a.equal(C.clearPath(a0,b),false);
 a.equal(C.sight({...a0,y:1.67},{...b,y:1.67}),true);
 const r=C.path(a0,b);a.ok(r&&Math.abs(r.x)>.91&&C.clearPath(a0,r));
});
test("creature freezes when observed, increasingly advances only when unseen and can be lost in cover",()=>{
 const t=C.session(813),v={...C.start(),x:-.14,z:1.65,aspect:1.56};
 fit(t);aim(v,{...C.actor(t).position,y:1.16});const first=C.actor(t).position;
 for(let i=0;i<120;i++)a.equal(C.tick(t,v,1/60),"frozen");
 a.deepEqual(C.actor(t).position,first);
 v.yaw+=Math.PI;
 for(let i=0;i<115;i++)C.tick(t,v,1/60);
 const near=C.actor(t).position;a.ok(Math.hypot(first.x-near.x,first.z-near.z)>.1);
 a.equal(t.specter.a.pace,"creep");
 for(let i=0;i<25;i++)C.tick(t,v,1/60);
 a.ok(["quickening","pursuit","still"].includes(t.specter.a.pace));
 const safe={...v,x:-2.04,z:-3.11};t.crouch=true;
 a.ok(C.inCover(t,safe));
 for(let i=0;i<400;i++){a.notEqual(C.tick(t,safe,1/60),"retreat");a.ok(C.stand(C.actor(t).position.x,C.actor(t).position.z,.243));}
});
test("losing the pursuit returns to cover without taking away collected evidence",()=>{
 for(const seed of [0,1,293,680]){
  const t=C.session(seed),v={...C.start(),x:0,z:3.65,lamp:false,yaw:0};
  fit(t);C.act(t,"tag");
  let landed=false;
  for(let i=0;i<900;i++){
   if(C.tick(t,v,1/60)==="retreat"){landed=true;break;}
  }
  a.ok(landed);a.ok(t.s.tag);a.equal(t.s.filed,false);
  a.equal(v.z,C.start().z);a.equal(t.specter.capture,1);
 }
});
test("all physical actions can be aimed at from clear tiles; screenshot path is not from QA flags",()=>{
 const t=C.session(0);
 const spots=[...C.shutters,C.puddle,C.tag,C.tray,C.baffle],choose=o=>{
  for(let z=-3.45;z<4.11;z+=.125)for(let x=-2.42;x<2.43;x+=.145){
   if(!C.stand(x,z))continue;
   const v=aim({...C.start(),x,z},o);
   if(C.pick(t,v)===o)return true;
  }return false;
 };
 for(const s of spots.slice(0,3))a.ok(choose(s),s.id);
 fit(t);for(const s of [C.tag,C.baffle])a.ok(choose(s),s.id);
 C.act(t,"tag");a.ok(choose(C.tray));
});

test("all eight caretaker views keep a planted boot with the Forge-derived asymmetric short stride",()=>{
 const D=require("../js/countervoice-actor"),n=new Set();
 for(let direction=0;direction<8;direction++){
  const angle=direction*Math.PI/4;
  const still=D.frame(angle,23,true);a.equal(still,direction);
  const g=D.vector(still,"low");
  a.ok(g.includes("#")&&g.includes("<path"));n.add(g);
  for(let i=0;i<180;i++){
   const index=D.frame(angle,.023+i*.009);
   a.equal(index%8,direction);
   const p=D.gait(index);
   a.ok(p.feet.some(f=>f.y===0),"there must be at least one planted boot");
   a.ok(p.feet[0].x<0&&p.feet[1].x>0);
  }
 }
 a.equal(n.size,8);
});

test("a frozen caretaker has a real body that can be backed away from",()=>{
 const t=C.session(0),v={...C.start(),x:.19,z:2.41,yaw:0};
 fit(t);
 const actor=C.actor(t).position;
 aim(v,{...actor,y:1.16});
 for(let i=0;i<150;i++){C.move(t,v,{forward:1},1/60);C.tick(t,v,1/60);}
 a.ok(Math.hypot(actor.x-v.x,actor.z-v.z)>=.357);
 a.ok(v.z>2.75);
 const before=v.z;
 for(let i=0;i<12;i++)C.move(t,v,{forward:-1},1/60);
 a.ok(v.z<before-.18);
});
