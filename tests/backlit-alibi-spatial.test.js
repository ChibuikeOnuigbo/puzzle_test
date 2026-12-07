"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/BacklitAlibi"),S=require("../src/engine/BacklitAlibiSpatial");
test("solid iron cannot be pushed through or moved over the player",()=>{
 const g=M.session(2),[x,,z]=M.body(0,g.s),v={...S.fresh(),x:x+.35,z:z-.40};
 a.equal(S.fits(g.s,v.x,v.z),true);
 for(let i=0;i<90;i++)S.move(g,v,{forward:1},.06);
 a.ok(v.z<z-.32);
 const trapped={...S.fresh(),x:x+.47,z};
 a.ok(S.fits(g.s,trapped.x,trapped.z));a.equal(S.use(g,"a",trapped),"blocked");a.equal(g.s.a,0);
 const safe=S.fresh();a.equal(S.use(g,"a",safe),"moved");a.equal(g.s.a,1);
});
test("the same world geometry has safe footing, solid side walls, a real aligned exit and valid save recovery",()=>{
 const g=M.session(0),v=S.fresh();
 for(let i=0;i<24;i++)S.move(g,v,{forward:-1},.06);
 a.ok(S.crossed(v));
 const other={...S.fresh(),x:1.55};
 for(let i=0;i<80;i++)S.move(g,other,{forward:-1},.06);
 a.equal(S.crossed(other),false);a.ok(other.z>-3.10);
 a.deepEqual(S.restorePose(g,{...v}),S.fresh());
 const valid={...S.fresh(),x:.26,z:-2.36};
 a.equal(S.restorePose(g,valid).x,.26);
});
test("only a nearby visible physical fitting can take an action",()=>{
 const g=M.session(0),lamp=S.fittings.find(x=>x.id==="lamp");
 const aim=(x,z)=>({...S.fresh(),x,z,yaw:Math.atan2(lamp.x-x,lamp.z-z),pitch:Math.atan2(lamp.y-S.eye,Math.hypot(lamp.x-x,lamp.z-z))});
 a.equal(S.pick(g,aim(lamp.x,-2.47)).name,"lamp");
 a.equal(S.pick(g,aim(lamp.x,-3.20)),null);
 a.equal(S.pick(g,{...aim(lamp.x,-2.47),yaw:Math.PI}),null);
});
test("angularly offset contacts cannot slip into the inside jamb",()=>{
 const g=M.session(0),P=S.portal,insideZ=P.z1+.087,insideX=P.x1-.135;
 // Distance is 0.1606, inside the player's 0.163 contact circle.
 a.equal(S.fits(g.s,insideX,insideZ),false);
 a.equal(S.fits(g.s,-insideX,insideZ),false);
 a.equal(S.fits(g.s,insideX-.028,insideZ),true);
 a.equal(S.fits(g.s,-insideX+.028,insideZ),true);
 for(const direction of [-1,1]){
   const v={...S.fresh(),x:direction*.55,z:-2.94,yaw:Math.PI};
   for(let i=0;i<90;i++){
     S.move(g,v,{forward:1,strafe:direction*.055,turn:0,pitch:0},.068);
     a.ok(Math.hypot(v.x-direction*P.x1,v.z-P.z1)>=S.radius);
   }
 }
});
test("an iron form cannot slide through a person on its way between two clear stops",()=>{
 const g=M.session(0);g.s.a=1;
 const [, ,z]=M.body(0,g.s),v={...S.fresh(),x:-.65,z:z+.379};
 a.equal(S.fits(g.s,v.x,v.z),true);
 a.equal(S.fits({...g.s,a:-1},v.x,v.z),true);
 a.equal(S.use(g,"a",v),"blocked");
 a.equal(g.s.a,1);
 a.equal(S.use(g,"a",{...v,z:v.z+.10}),"moved");
 a.equal(g.s.a,-1);
});
