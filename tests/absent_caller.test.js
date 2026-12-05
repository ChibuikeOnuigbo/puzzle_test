"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/AbsentCaller");
const move=(s,...rs)=>{for(const r of rs)a.equal(M.travel(s,r),"travel");};
function setup(seed,swap){
 const s=M.fresh();s.pardon=seed%4?100:0;
 if(swap){
  move(s,"vent","booth");a.equal(M.take(s,"lug"),true);a.equal(M.observe(s,"thread"),true);
  move(s,"vent","stair","office");a.equal(M.take(s,"reed"),true);a.equal(M.observe(s,"foil"),true);
  move(s,"stair","vent","booth");
 }else{
  move(s,"office");a.equal(M.take(s,"reed"),true);a.equal(M.observe(s,"foil"),true);
  move(s,"stair","vent","booth");a.equal(M.take(s,"lug"),true);a.equal(M.observe(s,"thread"),true);
 }
 a.equal(M.join(s),true);return s;
}
test("1,000 scopes permit both evidence orders, a held caller and a reachable original",()=>{
 for(let i=0;i<1000;i++){
  const e=i*6189%10000,d=M.edition(e),s=setup(i,i%2);
  a.equal(M.listen(s,d.band,e),"ring");
  move(s,"vent");a.equal(M.quiet(s),true);
  for(let t=0;t<32&&s.actor.at!=="echo";t++)M.tick(s,.09);
  a.equal(s.actor.at,"echo");
  a.equal(M.hold(s),true);
  const before=JSON.stringify(s.actor);
  for(let t=0;t<900;t++)M.tick(s,.05);
  a.equal(JSON.stringify(s.actor),before);
  a.deepEqual(M.neighbors(s,"echo"),[]);
  move(s,"booth","switch");a.equal(M.seal(s),true);move(s,"sump");
  a.equal(M.take(s,"log"),true);a.equal(M.record(s),true);
  move(s,"switch","booth","vent");a.equal(M.quiet(s),true);a.equal(M.restore(s),true);
  a.equal(JSON.stringify(s.actor),before);move(s,"stair");
 }
});
test("fully observed wrong relay is recoverable at zero Pardon; dropped evidence blocks deletion",()=>{
 const s=setup(0,true),e=3001,d=M.edition(e);
 const wrong=M.bands.find(b=>b!==d.band);
 for(let i=0;i<3;i++)a.equal(M.listen(s,wrong,e),"wrong");
 a.equal(M.listen(s,d.band,e),"unready");a.equal(s.pardon,0);
 const paused=JSON.stringify(s);M.tick(s,500,false);a.equal(JSON.stringify(s),paused);
 for(let t=0;t<65;t++)M.tick(s,.1);
 a.ok(s.restarts>0);a.equal(s.room,"vent");
 a.equal(M.quiet(s),true);move(s,"booth");a.equal(M.listen(s,d.band,e),"ring");
 move(s,"vent");a.equal(M.quiet(s),true);
 for(let t=0;t<45&&s.actor.at!=="echo";t++)M.tick(s,.1);
 move(s,"booth","switch");a.equal(M.seal(s),true);move(s,"sump");
 a.equal(M.take(s,"log"),true);move(s,"switch","echo");a.equal(M.drop(s,"log"),true);
 move(s,"switch","booth","vent");a.equal(M.quiet(s),true);
 a.equal(M.hold(s),false);a.equal(s.missing,false);
});
