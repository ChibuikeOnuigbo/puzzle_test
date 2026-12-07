"use strict";
const test=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/ThirdLanding");
const motion=(t,v,n)=>{for(let i=0;i<n;i++)D.tick(t,v,.04);};
function move(s,v,o,n=60){for(let i=0;i<n;i++)D.move(s,v,o,.04);}
test("each dated counterstamp matches exactly one freight case; the ordinary doors never depend on the slip",()=>{
 for(let seed=0;seed<720;seed++){
  const e=D.edition(seed),t=D.setup(seed);
  a.equal(e.order.filter(m=>String(m)===String(e.correct)).length,1);
  for(let i=0;i<3;i++)if(i!==e.target){a.equal(D.use(t,"case-"+i),"empty");a.equal(t.s.tag,null);}
  a.equal(D.use(t,"file"),"");
  a.equal(D.use(t,"case-"+e.target),"tagged");a.equal(t.pursuing,false);
  a.equal(D.use(t,"file"),"filed");a.deepEqual(D.restore(t.s,e),t.s);
 }
 a.equal(D.links(D.parent,D.office,true),true);a.equal(D.links(D.office,D.room,true),true);
 a.equal(D.links(D.room,D.office,false),true);a.equal(D.links(D.office,D.parent,false),true);
});
test("the watcher freezes in the light, creeps before accelerating, and sends you back with the slip",()=>{
 const t=D.setup(2136),v={...D.start(),x:-2.46,z:2.46,yaw:Math.PI/2,pitch:-.08,aspect:1.77};
 a.equal(D.use(t,"case-0",true),"tagged");const start={...t.w.unit.position};motion(t,v,30);
 a.equal(t.w.frozen,true);a.deepEqual(t.w.unit.position,start);
 v.yaw=-Math.PI/2; motion(t,v,42);a.ok(t.w.distance>.1&&t.w.distance<1.04);a.equal(t.w.unit.pace,"creep");
 motion(t,v,19);a.equal(t.w.unit.pace,"quickening");
 for(let i=0;i<180&&!t.caught;i++)D.tick(t,v,.04);
 a.equal(t.caught,1);a.equal(v.z,D.start().z);
 a.equal(t.s.tag,0);a.equal(D.use(t,"file"),"filed");a.equal(D.actor(t),null);
});
test("close pickups always give a readable initial beat instead of an instant catch",()=>{
 const t=D.setup(2),v={...D.start(),x:2.56,z:1.98,yaw:.03,aspect:1.6};
 a.equal(D.use(t,"case-2",true),"tagged");
 motion(t,v,10);a.equal(t.caught,0);a.ok(t.wake>.16);
});
test("racks are solid to an overlapping sprint; the low bench only shelters a crouching player behind it",()=>{
 const t=D.setup(204),v={...D.start(),x:-.2,z:-1.65,yaw:0};
 move(t,v,{forward:1,sprint:true});
 a.ok(v.z<-.95&&v.z> -1.5,"the rack stops a whole run, not only the last movement key");
 a.equal(D.sight({x:0,y:1.5,z:-2},{x:0,y:1.21,z:2}),false);
 a.ok(D.route(D.home,{x:-1.3,y:1.08,z:-3.2}));
 a.equal(D.sight({x:-2.64,y:1.36,z:2.5},{x:-2.64,y:1.36,z:3.82}),false);
 a.equal(D.sight({x:-1.55,y:1.36,z:2.5},{x:-1.55,y:1.36,z:3.82}),true,"the gaps between cases still transmit sight");

 const shelter={x:-2.6,z:-3.1,eyeY:.72};
 a.equal(D.refuge(t,shelter),false);t.crouch=true;a.equal(D.refuge(t,shelter),true);
 a.equal(D.refuge(t,{...shelter,x:-1.7}),false);
});
