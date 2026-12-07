"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),U=require("../src/engine/UsherMaze");
function ticks(s,n,dt=.05){for(let i=0;i<n;i++)U.step(s,dt);}
test("acoustics follow farther open paths instead of a wall-distance shortcut",()=>{
 const direct=U.route("alcove","records",null,true),away=U.route("alcove","records","curtain",true);
 a.ok(direct.distance<away.distance);
 a.ok(direct.gain<1);
 const s=U.fresh(4);s.player="east";
 a.equal(U.bell(s,"east"),true);
 a.ok(s.hear?.gain>0);
 a.equal(U.bell(s,"east"),false);
});
test("built-in protection preserves both exits, active occupants and a previous receipt",()=>{
 for(let k=0;k<1200;k++){
  const s=U.fresh(k,{found:true});s.player=Object.keys(U.room)[k%8];
  const next=["lobby","east","curtain","wet","alcove","records","dock"][k%7];
  if(!U.seal(s,next))continue;
  a.notEqual(s.player,next);a.ok(U.route(s.player,"dock",s.closed));a.ok(U.route(s.player,"lobby",s.closed));
  a.equal(U.checkpoint(s).found,true);
 }
});
test("a loose arch can trap and later release a listening creature without teleportation",()=>{
 const s=U.fresh(1);s.actor="wet";s.player="curtain";
 a.equal(U.seal(s,"wet"),true);s.t=16;ticks(s,8);a.equal(s.actor,"wet");a.equal(s.next,null);
 s.t=17.05;U.step(s,.05);a.equal(s.closed,null);a.equal(s.actor,"wet");a.ok(s.next);
});
test("curtain hiding and the staff stair are not an inventory rule; capture preserves evidence",()=>{
 const s=U.fresh(2,{found:true});s.player="curtain";s.actor="curtain";s.patrolAt=12;
 a.equal(U.quiet(s),true);ticks(s,30);a.equal(s.player,"curtain");a.equal(s.actor,"curtain");
 s.hide=null;ticks(s,22);a.equal(s.player,"lobby");a.equal(s.found,true);
 a.ok(U.travel(s,"east"));ticks(s,36);a.equal(s.player,"east");
 a.ok(U.travel(s,"dock"));ticks(s,29);a.equal(s.player,"dock");
});
test("continuous foot positions stay inside each actual open passage",()=>{
 const S=require("../src/engine/UsherSpace"),s=U.fresh(71);
 for(const [k,edges] of Object.entries(U.graph(null)))for(const [v] of edges){
  a.ok(S.walk(s,S.pos(k),S.pos(v)),k+":"+v);
  if(k==="lobby") {
   s.player=k; a.ok(U.travel(s,v));
   let prev=S.positions(s).player;
   for(let i=0;i<21;i++){U.step(s,.04);const p=S.positions(s).player;a.ok(S.walk(s,prev,p));prev=p;}
   s.go=null;
  }
 }
});
test("bodies and sight both stop at authored opaque furniture",()=>{
 const S=require("../src/engine/UsherSpace"),s=U.fresh(71);
 a.equal(S.sight(s,{x:-.77,y:1.47,z:2.02},{x:-.77,y:1.47,z:2.70}),false);
 a.equal(S.walk(s,{x:-.77,y:0,z:2.02},{x:-.77,y:0,z:2.70}),false);
 a.equal(S.sight(s,{x:0,y:1.5,z:0},{x:4,y:1.5,z:0}),true);
});
test("original derived Usher contact gait is continuous with an always-planted foot",()=>{
 const P=require("../src/engine/UsherPose");
 a.equal(P.stride,.45);a.equal(P.slow,.5);
 for(let i=0;i<1200;i++){
  const out=P.pose(i*.013,i%8);
  a.ok(out.feet.some(f=>f.planted&&f.y===0));
  a.ok(out.feet[1].y<=.380001);
  a.ok(out.feet[0].y<=1.50001);
 }
 assertRows();
 function assertRows(){
  for(let a0=0;a0<8;a0++){
   a.match(P.svg(.3,a0),/^<svg.*<path/);
   a.doesNotMatch(P.svg(.3,a0),/NaN|Infinity/);
  }
  a.deepEqual(P.pose(1,3,false),P.pose(6,3,false));
 }
});
test("authored floor and side walls adopt deletion and restore from the same live footprint",()=>{
 const S=require("../src/engine/UsherStage"),w=U.fresh(19),test=(s)=>{
  const data=[];S.world(s,(color,faces,t)=>data.push({color,faces,t}),"high");
  for(const f of data)for(const p of f.faces)a.ok([p.x,p.y,p.z].every(Number.isFinite));
  return data;
 };
 const raw=test(w);a.ok(raw.length>190);const x=S.dimensions(w).cells.size;
 a.equal(U.seal(w,"wet"),true);
 const soft=test(w);a.ok(soft.length!==raw.length);
 w.t=17.1;U.step(w,.02);
 a.equal(S.dimensions(w).cells.size,x);
 a.equal(test(w).length,raw.length);
});
test("an original bill can actually be recovered during the lure, then both returns stay open",()=>{
 const s=U.fresh(42);
 const go=id=>{
   a.ok(U.travel(s,id),id);
   for(let i=0;i<100&&(s.go!==null);i++)U.step(s,.034);
   a.equal(s.player,id);
 };
 go("east");
 a.equal(U.bell(s,"east"),true);
 a.equal(s.hear?.room,"east");
 go("lobby");go("curtain");go("records");
 a.notEqual(s.actor,"records");
 a.equal(U.ledger(s),true);
 a.ok(U.checkpoint(s).found);
 go("curtain");go("lobby");
 a.ok(U.route(s.player,"dock",s.closed));
});
test("native-footprint adapter keeps a closing side arch off any occupied free-motion link",()=>{
 const S=require("../src/engine/UsherSpace"),M=require("../src/engine/UsherMotion"),s=U.fresh(26);
 const v=M.enter(s);
 Object.assign(v,{x:-3,z:1.73});
 a.equal(M.classify(s,v),null);
 a.ok(s.nativeEdge.includes("wet"));
 a.equal(U.seal(s,"wet"),false);
 a.ok(S.walk(s,v,v));
});
test("walk contacts require real close range and unobstructed sight, not same room name",()=>{
 const M=require("../src/engine/UsherMotion"),s=U.fresh(33);s.actor="east";s.player="east";
 s.patrolAt=100;
 const p=M.enter(s,{x:4,z:1.04});
 for(let i=0;i<25;i++)M.advance(s,p,.04);
 a.equal(s.player,"east");
 p.z=.22;
 for(let i=0;i<25;i++)M.advance(s,p,.04);
 a.equal(s.player,"lobby");
});
test("both physically different sounding bells support a whole route without forcing the player to guess",()=>{
 for(const seed of [42,43]){
  const s=U.fresh(seed),go=id=>{
   a.ok(U.travel(s,id),id);
   for(let i=0;i<110&&s.go;i++)U.step(s,.034);
   a.equal(s.player,id);
  };
  go(s.liveBell);
  a.equal(U.bell(s,s.player),true);
  a.equal(s.pulse.kind,"bell");
  a.equal(s.pulse.heard,true,JSON.stringify(s.pulse));
  go("lobby");if(s.liveBell==="east")go("curtain");else{go("east");go("riser");}go("records");
  a.equal(U.ledger(s),true,JSON.stringify(s));
 }
});
test("adapter exposes the room's physical mute tells, normal exits and native reticle rules",()=>{
 const P=require("../src/engine/UsherPlay"),S=require("../src/engine/UsherSpace");
 const s=P.fresh(42,null,"quietmask"),v=P.initial(s);
 const aim=(a,b)=>({...a,yaw:Math.atan2(b.x-a.x,b.z-a.z),pitch:Math.atan2(b.y-a.eyeY,Math.hypot(b.x-a.x,b.z-a.z))});
 const e=P.props(s).find(u=>u.to==="quietmask");
 a.equal(P.pick(s,aim(v,e.p)).id,"lobby-out");
 a.deepEqual(P.use(s,v,"lobby-out",true),{to:"quietmask"});
 s.player="east";v.x=4;
 const k=P.props(s).find(u=>u.id==="east");
 a.match(k.label,/bare brass/);
 a.equal(P.pick(s,aim(v,k.p)).id,"east");
 a.deepEqual(P.use(s,v,"east",true),{kind:"bell"});
 a.equal(P.pulse(s).live,true);
 a.deepEqual(P.pulse(s).at,S.bellPoint("east"));
 s.player="alcove";s.t=1;
 a.match(P.props(s).find(u=>u.id==="alcove").label,/wrapped in cloth/);
 a.deepEqual(P.use(s,{...v,x:-3},"alcove",true),{kind:"dull"});
 a.equal(P.pulse(s).live,false);
});
test("cutaway keeps a native side arch shut for 17 seconds or lets the original wheel reopen it",()=>{
 const P=require("../src/engine/UsherPlay"),S=require("../src/engine/UsherSpace");
 const s=P.fresh(43,null,"quietmask");s.player="curtain";s.p={...s.p,...S.pos("curtain")};
 a.deepEqual(P.use(s,s.p,"fold",false),{kind:"fold"});
 for(let i=0;i<199;i++)P.tick(s,s.p,.085,false);
 a.equal(s.closed,"wet");
 for(let i=0;i<3;i++)P.tick(s,s.p,.085,false);
 a.equal(s.closed,null);
 s.player="curtain";s.p={...s.p,...S.pos("curtain")};
 a.deepEqual(P.use(s,s.p,"fold",true),{kind:"fold"});
 a.deepEqual(P.use(s,s.p,"fold",true),{kind:"fold"});
 a.equal(s.closed,null);
});
test("hiding routes go around real cloth in each bay; shelter begins only when the body arrives",()=>{
 const P=require("../src/engine/UsherPlay"),S=require("../src/engine/UsherSpace");
 for(const id of ["east","curtain"]){
  const s=P.fresh(42),v={...s.p,...S.pos(id)};s.player=id;s.actor="wet";s.patrolAt=99;
  const back=S.shelters[id].back;
  a.equal(S.sight(s,{...v,y:1.50},{...back,y:1.10}),false);
  a.equal(S.walk(s,v,back),false);
  a.deepEqual(P.use(s,v,"hide",false),{kind:"cover"});
  a.equal(s.hide,null);
  a.ok(s.cover.path.length>1);
  let then={...v};
  for(let i=0;i<35&&s.cover;i++){P.tick(s,v,.046,true);a.ok(S.walk(s,then,v));then={...v};}
  a.equal(s.hide,id);a.equal(v.eyeY,1.1);
  a.ok(Math.hypot(v.x-back.x,v.z-back.z)<.015);
  a.deepEqual(P.use(s,v,"unhide",true),{kind:"cover"});
  for(let i=0;i<35&&s.cover;i++)P.tick(s,v,.046,true);
  a.equal(s.hide,null);
 }
});
