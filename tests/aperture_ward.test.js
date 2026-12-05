"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/ApertureWard");
function position(s,r){a.equal(M.linked(s,r),true,s.room+" → "+r);s.room=r;}
function preparation(e){
 const s=M.fresh(),u=(k,v)=>M.act(s,k,v,e);
 position(s,"store");a.equal(u("wedge"),"take");position(s,"landing");position(s,"inspection");
 a.equal(u("card"),"card");position(s,"landingwell");a.equal(u("shoe"),"take");a.equal(u("carrier"),"carrier");
 position(s,"gantry");a.equal(u("join"),"join");return [s,u];
}
test("coordinates stay on the physical grille and mirrored quarter turns are truly invertible",()=>{
 for(let x=0;x<M.SIZE;x++)for(let y=0;y<M.SIZE;y++)for(const m of [true,false])for(let r=0;r<4;r++){
  const p=M.mapCell([x,y],m,r);
  a.ok(p.every(t=>t>=0&&t<M.SIZE));
  a.deepEqual(M.mapCell(p,m,r,true),[x,y]);
 }
 for(let n=0;n<1000;n++){
  const e=String(n*113%10000).padStart(4,"0"),d=M.diagram(e),[s,u]=preparation(e);
  a.equal(M.linked(s,"recess"),false);
  d.shadow.forEach((cell,i)=>a.equal(u("pin",{i,cell}),"set"));
  a.deepEqual(M.projected(s,d),d.worn);
  for(const [facing,clock] of [[!d.facing,d.clocking],[d.facing,(d.clocking+1)%4]]){
   a.ok(d.shadow.some((cell,i)=>JSON.stringify(M.mapCell(cell,facing,clock))!==JSON.stringify(d.worn[i])));
  }
  for(const clue of ["card","carrier"]){
   s[clue]=false;a.equal(u("expose"),"incomplete");s[clue]=true;
  }
  a.equal(u("expose"),"opened");position(s,"recess");position(s,"record");a.equal(u("file"),"filed");
  for(const r of ["recess","gantry","landing","home"])position(s,r);
 }
});
test("wrong exposures cannot consume the combination or strand someone on reload",()=>{
 const e="1857",d=M.diagram(e),[s,u]=preparation(e);
 a.equal(u("pin",{i:0,cell:[5,5]}),"ignored");
 const other=[[0,0],[1,0],[2,0]];
 other.forEach((cell,i)=>a.equal(u("pin",{i,cell}),"set"));
 a.equal(u("pin",{i:1,cell:[0,0]}),"ignored");
 for(const v of ["wrong","wrong","heat"])a.equal(u("expose"),v);
 a.equal(u("pin",{i:0,cell:[0,0]}),"ignored");
 a.equal(M.linked(s,"recess"),false);a.equal(M.linked(s,"landing"),true);
 const resumed=JSON.parse(JSON.stringify(s));position(resumed,"landingwell");
 a.equal(M.act(resumed,"rest",null,e),"cooled");
 position(resumed,"gantry");
 // Lift each displaced pin before laying out the actual solution.
 for(let i=0;i<3;i++)a.equal(M.act(resumed,"lift",i,e),"set");
 d.shadow.forEach((cell,i)=>a.equal(M.act(resumed,"pin",{i,cell},e),"set"));
 a.equal(M.act(resumed,"expose",null,e),"opened");
});
