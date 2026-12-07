"use strict";
const assert=require("node:assert/strict"),test=require("node:test"),S=require("../src/engine/OrchardRunoffSpace"),M=require("../src/engine/OrchardRunoff");
const aimed=(from,t)=>{
 const d=[t.x-from.x,t.y-from.eyeY,t.z-from.z],m=Math.hypot(...d);return d.map(v=>v/m);
};
const install=M.session(0,{n:1,on:[0,null]});
const here=S.station(install.e,1),deck=S.deck(install.e,0),v={x:here.x+.12,z:here.z,eyeY:1.6};
const hit=(along,lateral)=>({x:here.x-deck.u[0]*along+deck.v[0]*lateral,
 y:here.level+S.boardSkin,z:here.z-deck.u[1]*along+deck.v[1]*lateral});
test("visible part of a board from a safe offset pose",()=>{
 assert.equal(S.canLift(install.e,install.s,v,0),true);
 for(const point of [hit(.32,-.14),hit(.41,.14)])
  assert.deepEqual(S.boardEnd(install.e,install.s,v,aimed(v,point)),{action:"remove",slot:0,edge:0});
});
test("beyond an end or beside a board is not an invisible direct target",()=>{
 for(const point of [hit(.61,.04),hit(.40,.38),hit(-.05,0)])
  assert.equal(S.boardEnd(install.e,install.s,v,aimed(v,point)),null);
});
test("a rail knob closer to the eye is not click-through",()=>{
 const t=M.session(0,{n:3,on:[3,null]});
 const from={x:2.7653239697129264,z:.7412499190080764,eyeY:1.6},yaw=3.7152031651029676,pitch=-1.4699120731156228;
 const dir=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
 assert.equal(t.s.on[0],3);
 assert.equal(S.boardEnd(t.e,t.s,from,dir),null);
});
test("the direct aim path will not invent absent inventory or work from mid-span",()=>{
 const point=hit(.32,-.14);
 assert.equal(S.boardEnd(install.e,{n:1,on:[null,null]},v,aimed(v,point)),null);
 const mid={x:(deck.a.x+deck.b.x)/2,z:(deck.a.z+deck.b.z)/2,eyeY:1.6};
 assert.equal(S.locate(install.e,mid),null);
 assert.equal(S.boardEnd(install.e,install.s,mid,aimed(mid,point)),null);
 assert.equal(S.boardEnd(install.e,install.s,v,[0,0,1]),null);
});
