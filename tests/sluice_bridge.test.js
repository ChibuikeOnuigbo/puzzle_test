"use strict";
const test=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const ctx={Settings:{get:()=>"high"}};
vm.createContext(ctx);
for(const file of ["sluice-bridge-art","sluice-fauna"])vm.runInContext(fs.readFileSync("js/"+file+".js","utf8"),ctx);
const Art=vm.runInContext("SluiceBridgeArt",ctx),Fauna=vm.runInContext("SluiceFauna",ctx);
test("wet deck slats grow smoothly toward the camera from one common projection",()=>{
  let prior=0;
  for(let i=0;i<11;i++){
    const [,y]=Art.point(.5,i/11),[,b]=Art.point(.5,(i+1)/11);
    a.ok(b>y&&b-y>prior);
    prior=b-y;
  }
  for(const q of ["low","medium","high"])a.equal((Art.art(q).match(/data-sluice-deck-board=/g)||[]).length,11);
  a.ok(Art.art("high").length>Art.art("medium").length&&Art.art("medium").length>Art.art("low").length);
});
test("all actual scorpion feet finish on the same wet deck in both states",()=>{
  for(const [name,[x,y,s]] of Object.entries(Art.specs)){
    const toes=[...Fauna.scorpion(x,y,s,name).matchAll(/data-foot-x="(-?\d+)" data-foot-y="(\d+)"/g)];
    a.equal(toes.length,8);
    for(const [_,u,v] of toes)a.ok(Art.fits(x+s*u*(name==="away"?-1:1),y+s*v),name+": "+u+", "+v);
  }
});
test("each pincer has a measured joint, one fixed tooth and a separate moving tooth",()=>{
 for(const p of ["guard","away","strike"]){
  const html=Fauna.scorpion(0,0,1,p);
  const pins=[...html.matchAll(/class="sluice-jaw-pin" cx="(\d+)" cy="(\d+)"/g)].map(m=>[m[1],m[2]]);
  const jaws=[...html.matchAll(/data-sluice-jaw="moving" style="--jaw-x:(\d+)px;--jaw-y:(\d+)px"/g)].map(m=>[m[1],m[2]]);
  a.deepEqual(pins,[["11","11"],["14","9"]]); a.deepEqual(jaws,pins);
  a.equal((html.match(/data-sluice-jaw="fixed"/g)||[]).length,2);
 }
});

test("foreground wet chitin is quality-gated and falls into a fixed deposit",()=>{
 const high=Fauna.scorpion(0,0,1,"guard");
 a.equal((high.match(/data-sluice-wet-ridge/g)||[]).length,5);
 a.match(high,/data-sluice-drip-run.+/);
 a.match(high,/data-drop-distance="7"/);
 a.notEqual(Fauna.scorpion(0,0,1,"away").includes("data-sluice-drip-run"),true);
 ctx.Settings.get=()=>"low";
 try{a.doesNotMatch(Fauna.scorpion(0,0,1,"guard"),/data-sluice-(wet-ridge|drip-run)/);}
 finally{ctx.Settings.get=()=>"high";}
});

test("different Sluice cuticle surfaces are anchored to the moving jaw and tail; Low has no texture requests",()=>{
 const high=Fauna.scorpion(0,0,1,"guard");
 a.match(high,/data-sluice-jaw="moving"[^>]*>[\s\S]+?data-sluice-cuticle="crusher"/);
 a.match(high,/class="sluice-tail-beat">[\s\S]+?data-sluice-cuticle="joint"/);
 a.equal((Fauna.material("high").match(/wet-cuticle-high\.webp/g)||[]).length,4);
 a.equal((Fauna.material("medium").match(/wet-cuticle-medium\.webp/g)||[]).length,4);
 a.doesNotMatch(Fauna.material("low"),/wet-cuticle|<image/);
});
