"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),H=require("../src/engine/HemExchange");
const pt=n=>{const [x,z]=H.stops[n];return {x,z};};
const eye=(x,z,y=1.57)=>({x,y,z});
const aim=(p,q)=>({...p,lamp:true,aspect:1.5,room:"rack",yaw:Math.atan2(q.x-p.x,q.z-p.z),pitch:Math.atan2(q.y-1.57,Math.hypot(q.x-p.x,q.z-p.z))});
test("every marked floor path remains physically open with the screen up or down",()=>{
 for(const screen of [false,true]){
  const s={...H.fresh(),screen};
  for(const [from,near] of Object.entries(H.routes))for(const to of near){
   const a0=pt(from),b=pt(to);
   for(let i=0;i<=100;i++)a.ok(H.solidPoint(s,{x:a0.x+(b.x-a0.x)*i/100,z:a0.z+(b.z-a0.z)*i/100}),from+" to "+to);
  }
  a.ok(H.refuge(s,pt("refuge")));
  a.equal(H.solidPoint(s,{x:5.44,z:2.26},.22,2.06),false,"a low protected lintel is solid to the keeper");
  a.ok(H.solidPoint(s,{x:5.44,z:2.26}),"the player fits the same physical opening");
  a.equal(H.ray(s,eye(7.95,.6),eye(9.45,.6)),!screen);
 }
});
test("the original torn edge, not an arbitrary key, selects one matching paper and a real return",()=>{
 for(let seed=0;seed<96;seed++){
   const s=H.fresh(),correct=H.edition(seed);
   a.equal(H.act(s,pt("rack"),"tag-"+correct,seed),"ignored");
   a.equal(H.act(s,pt("entry"),"guide",seed),"guide");
   a.equal(H.act(s,pt("entry"),"join",seed),"ignored");
   a.equal(H.act(s,pt("rack"),"tag-"+((correct+1)%3),seed),"wrong");
   a.equal(H.act(s,pt("bend"),"tag-"+correct,seed),"ignored","can’t lift through the cabinet from another bay");
   a.equal(H.act(s,pt("rack"),"tag-"+correct,seed),"strip");
   a.equal(H.act(s,pt("entry"),"join",seed),"filed");
   a.deepEqual(H.restore(s),s);
   a.equal(H.act(s,pt("entry"),"leave",seed),"exit","ordinary stair stays open");
 }
});
test("the cloth refuses to lower around a real body",()=>{
 const s=H.fresh(),v=pt("screen");s.actor={x:8.28,z:.7};
 a.equal(H.act(s,v,"screen",0),"held");a.equal(s.screen,false);
 s.actor={x:9.13,z:-.33};a.equal(H.act(s,v,"screen",0),"covered");
 a.equal(H.act(s,v,"screen",0),"clear");
});
test("direct light holds the keeper, darkness starts a measured creep, and capture preserves evidence",()=>{
 const s={...H.fresh(),guide:true,strip:true},e=H.keeper(),p=aim(eye(7.88,-1.65),e.position);
 const before={...e.position};
 for(let i=0;i<20;i++)a.equal(H.advance(s,e,p,.042).actor.frozen,true);
 a.deepEqual(e.position,before);
 p.lamp=false;
 for(let i=0;i<38;i++)a.equal(H.advance(s,e,p,.05).actor.pace,"creep");
 const after=H.advance(s,e,p,.085);
 a.ok(after.actor&&["creep","quickening"].includes(after.actor.pace));
 const q=H.advance(s,e,p,.085);
 a.equal(q.actor.pace,"quickening");
 p.x=e.position.x+.43;p.z=e.position.z;
 a.equal(H.advance(s,e,p,.05).caught,true);a.equal(p.room,"entry");
 a.ok(s.guide&&s.strip);
});
test("the keeper walks the open bend around the low rack, not through it",()=>{
 const s={...H.fresh(),screen:true,guide:true,strip:true},e=H.keeper();
 e.position=eye(8.50,1.72,1.23);
 const protectedView=aim(eye(10.50,-.93),e.position);
 protectedView.lamp=false;
 for(let i=0;i<40;i++)a.equal(H.advance(s,e,protectedView,.05).caught,false);
 a.ok(H.refuge(s,protectedView));
 const v={...aim(eye(9.35,-1.70),e.position),lamp:false};let captured=false;
 for(let i=0;i<230&&!captured;i++){
   captured=H.advance(s,e,v,.05).caught;
   if(!captured)a.ok(H.solidPoint(s,e.position,.22,2.06),"porter stays out of stone and the low lintel");
 }
 a.ok(captured,"the path around the baffle has a real route to the exposed shoulder");
 a.equal(v.room,"entry");a.ok(s.strip);
});
test("the lit coat edge holds the porter even when the screen hides its centre",()=>{
 const s={...H.fresh(),screen:true},e=H.keeper();
 e.position=eye(8.28,1.65,1.23);
 const p=aim(eye(...H.stops.bend),e.position);
 a.equal(H.solidPoint(s,p),true);
 a.equal(H.solidPoint(s,e.position,.22,2.06),true);
 a.equal(H.ray(s,eye(p.x,p.z),e.position),false,"centre is genuinely covered");
 a.equal(H.ray(s,eye(p.x,p.z),eye(8.151,1.669,1.23)),true,"visible inner shoulder clears the screen");
 const before={...e.position};
 for(let i=0;i<18;i++)a.equal(H.advance(s,e,p,.053).actor.frozen,true);
 a.deepEqual(e.position,before);
 a.equal(H.advance(s,e,{...p,lamp:false},0).actor.frozen,false);
 a.equal(H.advance(s,e,{...p,yaw:p.yaw+Math.PI},0).actor.frozen,false);
 e.position=eye(8.69,1.40,1.23);
 a.equal(H.advance(s,e,aim(p,e.position),0).actor.frozen,false,"no freeze through a fully closed screen");
});
