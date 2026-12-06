"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),
 CreasedAddress=require("../src/engine/CreasedAddress"),CreasedAddressSpace=require("../src/engine/CreasedAddressSpace"),
 DreamPracticalLight=require("../src/engine/DreamPracticalLight"),M=CreasedAddress,S=CreasedAddressSpace;
const V=vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../js/creased-address-native-art.js"),"utf8")+"\nCreasedAddressNativeArt",{CreasedAddress,CreasedAddressSpace,DreamPracticalLight,Float32Array});
const aim=(v,p)=>{v.yaw=Math.atan2(p.x-v.x,p.z-v.z);v.pitch=Math.atan2(p.y-v.eyeY,Math.hypot(p.x-v.x,p.z-v.z));return v;};
function go(v,axis,to){
 const side=Math.sign(to-v[axis]);
 for(let i=0;i<550&&(to-v[axis])*side>.028;i++){
  v.yaw=axis==="x"?side*Math.PI/2:side<0?Math.PI:0;S.move(v,{forward:1},.023);
 }
}
test("no blind walk through the bench or masonry, but the fitted door connects both rooms",()=>{
 const v=S.start(S.press);
 go(v,"z",3.7);a.ok(v.z<S.bench.z0&&v.room===S.press);
 go(v,"x",1.42);go(v,"z",2.55);go(v,"x",-.22);go(v,"z",4.35);
 a.equal(v.room,S.press);a.ok(v.z<S.door.z0);
 go(v,"z",2.54);go(v,"x",1.32);go(v,"z",4.33);a.equal(v.room,S.stock);
 go(v,"z",2.53);a.equal(v.room,S.press);
});
test("each fitting control is reachable at one physical work position, not through the board",()=>{
 const s=M.fresh();s.stock=1;
 const set=[S.xRail,S.yRail,S.turn,S.foldX,S.foldY,S.clamp];
 for(const o of set)a.equal(S.pick(aim({...S.start(S.press),x:.04,z:-.244},o),s),o);
 const far={...S.start(S.press),x:0,z:2.15};
 a.equal(S.pick(aim(far,S.turn),s),null);
 const opp={...S.start(S.stock),x:-.41,z:5.52};
 a.equal(S.pick(aim(opp,S.slit),s),S.slit);
});
test("the native sheet is bounded and cuts through actual peg holes in every fitted edition",()=>{
 for(let i=0;i<54;i++){
  const e=M.edition(i),s={...M.fresh(),...e,folds:3,noticed:true,pressed:true,filed:false};
  const quads=[];V.sheet(s,[Math.PI,Math.PI],(...q)=>quads.push(q.slice(1)));
  a.ok(quads.length>=20&&quads.length<=80);
  const rail=V.build(e,s,"high",[0,0],false);a.equal(rail.pos.length,rail.color.length);
  const touches=(q,p)=>p[0]>Math.min(...q.map(v=>v[0]))&&p[0]<Math.max(...q.map(v=>v[0]))&&p[2]>Math.min(...q.map(v=>v[2]))&&p[2]<Math.max(...q.map(v=>v[2]));
  // The upper layer is punched. Lower layers are simulated as the cut
  // upper paper resting on the test plate and stay below its pins.
  const top=Math.max(...quads.map(q=>Math.max(...q.map(v=>v[1]))));
  for(const [x,y] of e.witness){
   const tip=S.project([x,y,0]);
   a.ok(!quads.some(q=>q.every(p=>p[1]>top-.0009)&&touches(q,tip)));
  }
 }
});
test("the visible pallet blocks feet, but does not act like a metre-high wall",()=>{
 const p=S.pallet,U=-1.42,eye=.48,Z=1.78;
 const ray={...S.start(S.press),x:U,z:Z,eyeY:eye};
 const beyond={x:-2.35,z:Z,y:eye};
 a.equal(S.clear(ray,beyond),true);
 a.equal(S.clear({...ray,eyeY:.30},{...beyond,y:.30}),false);
 const v={...S.start(S.press),x:-1.94,z:1.17};go(v,"z",1.88);
 a.ok(v.z<p.z0);
 const front={...S.start(S.press),x:-1.42,z:1.10};
 a.equal(S.pick(aim(front,S.reject),M.fresh()),S.reject);
 a.equal(S.pick(aim({...front,x:.02},S.reject),M.fresh()),null);
 for(const b of S.bundles){
  a.ok(b.x0>=p.x0&&b.x1<=p.x1&&b.z0>=p.z0&&b.z1<=p.z1);
  a.ok(b.top>S.palletTop&&b.top<.5);
 }
 for(const q of ["low","medium","high"]){
  const {pos}=V.build(M.edition(2),M.fresh(),q,[0,0],false);
  const verts=[];for(let i=0;i<pos.length;i+=3)
   if(pos[i]>p.x0-.001&&pos[i]<p.x1+.001&&pos[i+1]>.027&&pos[i+1]<.50&&pos[i+2]>p.z0-.001&&pos[i+2]<p.z1+.001)
     verts.push([pos[i],pos[i+1],pos[i+2]]);
  a.ok(verts.length>96,q+" actually renders wood, fasteners and stacked paper");
  for(const x of [p.x0,p.x1])a.ok(verts.some(v=>Math.abs(x-v[0])<.001),q+" visible deck reaches its collider");
  for(const z of [p.z0,p.z1])a.ok(verts.some(v=>Math.abs(z-v[2])<.001),q+" deck length reaches its collider");
 }
});
