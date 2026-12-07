"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const M=require("../src/engine/PitMouther"),R=require("../src/engine/PitMoutherRig"),
 F=require("../src/engine/PromptFloor"),D=require("../src/engine/PrompterPitSpace");
const P=(x,y,z)=>({x,y,z}),dist=(x,y)=>Math.hypot(x.x-y.x,x.z-y.z);
const view=(x,z,lamp=false)=>({x,z,y:0,eyeY:D.eye,yaw:0,pitch:-.32,lamp,watch:lamp,aspect:16/9,room:D.room});
function open(){const t=M.fresh();a.equal(M.actor(t),null);M.trigger(t);return t;}
const tick=(t,v,n,dt=.016)=>{let r;for(let i=0;i<n;i++){r=M.tick(t,v,dt);if(r.caught)break;}return r;};
test("eight apparent angles keep each planted toe, torso and jaw within the solid body allowance",()=>{
 for(let i=0;i<800;i++){
   const cycle=i*.139% (2*Math.PI),yaw=(i%8)*Math.PI/4,b=M.worldPose({cycle},P(0,0,0),yaw);
   a.equal(b.ribs.length,9);
   a.equal(b.limbs.length,10);
   a.ok(b.limbs.some(f=>f.planted));
   for(const f of b.limbs){
    for(const p of [f.hinge,f.knuckle,f.toe])a.ok(Math.hypot(p.x,p.z)+.014<M.body);
    a.ok(f.toe.y>=0);if(f.planted)a.equal(f.toe.y,0);
   }
   for(const {p,r} of b.ribs)a.ok(Math.hypot(p.x,p.z)+r<M.body);
   a.ok(Math.hypot(b.mouth.x,b.mouth.z)+.107*M.size<M.body);
 }
});
test("lit observation stops body, gait, direction and drops; unlit retreat triggers the measured ramp",()=>{
 const t=open(),v=view(1.95,-1.032,true);tick(t,v,110);
 const actor=M.actor(t);a.ok(actor.frozen);const here={...actor.position};
 const pose=actor.cycle,face=actor.facing;tick(t,v,110);
 a.deepEqual(M.actor(t).position,here);a.equal(M.actor(t).cycle,pose);a.equal(M.actor(t).facing,face);
 v.watch=false;v.lamp=false;v.yaw+=Math.PI;
 let p=M.actor(t).position;tick(t,v,119);a.equal(t.a.pace,"creep");
 const slow=dist(p,M.actor(t).position);
 a.ok(slow>.28&&slow<.73,slow);
 p=M.actor(t).position;tick(t,v,85);a.equal(t.a.pace,"pursuit");
 const fast=dist(p,M.actor(t).position);a.ok(fast>slow*1.75,fast);
});
test("mouth must walk around genuine cover and cannot enter either protected vestibule",()=>{
 const t=open(),a0={...t.a.position,y:0};
 const v=view(-.04,-1.45,false),cover={x:0,y:1.54,z:-1.45},back={x:0,y:.208,z:2.03};
 a.equal(F.visible(cover,back),false);a.equal(F.swept(cover,back,M.body),false);
 let p=a0,shift=0;
 for(let n=0;n<800;n++){
  const r=M.tick(t,v,.015,n%18===0?1:0),x={...t.a.position,y:0};
  a.ok(F.swept(p,x,M.body));
  a.ok(M.away(x));
  shift+=dist(p,x);p=x;
  if(r.caught)break;
 }
 a.ok(shift>.20);
 for(const door of F.exit){
  const q=open(),v=view(door.foot.x,door.foot.z);
  for(let i=0;i<650;i++){
   a.equal(M.tick(q,v,.016,1).caught,undefined);
   a.ok(M.away(q.a.position));
  }
 }
});
function trained(seed){
 const init=D.fresh(seed),i=init.model.e.dry,seen=[0,0,0,0];seen[i]=3;
 return {t:D.fresh(seed,{seed,seen,covered:init.model.e.felt}),i};
}
test("a real clip triggers once; caught restores movement and case without wiping the choice",()=>{
 const {t,i}=trained(4131),clip=D.props(t).find(k=>k.id==="clip"+i);
 a.equal(D.use(t,{...clip.stand,eyeY:D.eye},clip.id).open,true);
 a.ok(D.actor(t));a.equal(D.use(t,{...clip.stand,eyeY:D.eye},clip.id).open,undefined);
 const v=view(1.95,-1.0),before=D.save(t);
 let hit=null;for(let n=0;n<750;n++){hit=D.advance(t,v,.016);if(hit.caught)break;}
 a.ok(hit.caught);a.equal(t.job,null);
 const returned=D.recover(t);
 a.ok(M.safe(returned));a.deepEqual(D.save(t),before);
 const parsed=D.fresh(4131,before);
 a.ok(D.actor(parsed));a.equal(parsed.kept,false);
 for(const d of D.exit)a.equal(D.use(t,d.stand,d.id).to,d.next);
 const receipt=D.props(t).find(k=>k.id==="receipt");
 a.equal(D.use(t,receipt.stand,receipt.id).filed,true);a.equal(D.actor(t),null);
 a.equal(D.actor(D.fresh(4131,D.save(t))),null);
});
test("Forge-derived motion only advances for traveled contact and is held in freeze",()=>{
 let rig=R.fresh(),target=0;
 for(let n=0;n<1000;n++){
  const mode=n<601?"crawl":"run",pace=mode==="crawl"?.88:1.69,step=1/120,hold=n>295&&n<409;
  const tail=R.advance(rig,{held:hold,seconds:step,distance:step*pace,mode});
  if(hold)a.equal(tail,rig);else target=(target+R.rates[mode]*step)%(Math.PI*2);
  a.ok(Math.abs(tail.cycle-target)<.000001);
  rig=tail;
 }
});
test("torch housing fits a real footprint, stays clear of the board and reticle and changes only its lens",()=>{
 const T=require("../src/engine/PitTorch");
 let fit=0,limited=0;
 for(let i=0;i<600;i++){
  const x=-3.7+(i*173%730)/100,z=-3.5+(i*79%715)/100,yaw=i*.13,pitch=-.83+(i*17%126)/100;
  if(!F.floor(P(x,0,z),.176))continue;
  const v={x,z,yaw,pitch,eyeY:1.54,walkSeconds:i/9};
  for(const q of ["low","medium","high"]){
   const visuals=[];
   const disk=(c,...p)=>{
    for(const v of p)a.ok(F.floor(P(v[0],0,v[2]),.057),JSON.stringify({q,v}));
    visuals.push([c,p]);
   };
   let hit=T.mesh(v,q,true,disk);
   if(!hit){limited++;continue;}
   a.ok(hit<=50);fit++;
   const shadow=[];
   a.equal(T.mesh(v,q,false,(c,...p)=>shadow.push([c,p])),hit);
   a.deepEqual(visuals.map(v=>v[1]),shadow.map(v=>v[1]));
   a.notDeepEqual(visuals.at(-1)[0],shadow.at(-1)[0]);
  }
 }
 a.ok(fit>600);a.ok(limited>0);
});
test("both retreats detour a held crawler instead of stalling a queued approach",()=>{
 let cleared=0;
 for(let n=0;n<180;n++){
  const {t,i}=trained(4100+n*7),id=n%2?"gallery":"dock",
    c=D.props(t).find(p=>p.id==="clip"+i),v={...D.initial(),...c.stand,watch:true},dt=.009+n%17*.0028;
  a.equal(D.use(t,v,c.id).open,true);
  a.ok(D.queue(t,v,id));
  let arrive=false;
  for(let k=0;k<1020;k++){
   a.ok(F.floor(v,.176));
   const f=D.advance(t,v,dt);
   a.ok(!f.caught&&!f.blocked,JSON.stringify({n,id,k,v}));
   if(f.use){
    a.equal(f.use,id);a.ok(D.use(t,v,id).to);
    arrive=true;break;
   }
  }
  a.equal(arrive,true,JSON.stringify({n,id,v}));
  cleared++;
 }
 a.equal(cleared,180);
});
