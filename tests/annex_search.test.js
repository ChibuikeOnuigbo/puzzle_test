"use strict";
const a=require("node:assert/strict");
const {test}=require("node:test");
global.HouseDirector=require("../src/engine/HouseDirector");
const Wing=require("../src/preview/hunt");
const create=()=>{
  const w=new Wing({cue(){},paint(){},campaign:true});
  w.shifted=true;
  Object.assign(w.enemy,{x:6.2,z:.15,mode:"search"});
  return w;
};
test("hiding requires physically reaching the pocket, and a search passes it",()=>{
  const w=create();
  Object.assign(w.p,{x:-1.84,z:-2});
  a.equal(w.hide(),false,"can't stand on the exposed side and clip through");
  a.equal(w.walkable(-1.84,-2.40),false,"the drawn rail is solid");
  Object.assign(w.p,{x:-1.82,z:-3.22});
  a.equal(w.hide(),true);
  a.equal(w.act("sweep-tag"),false,"the tag has not been dislodged");
  for(let i=0;i<460&&!w.tagLoose;i++)w.step(.025);
  a.equal(w.tagLoose,true,"the active visitor came to the screen and left");
  a.equal(w.hidden,true);
  a.equal(w.caught,0);
  a.equal(w.act("sweep-tag"),true);
  a.equal(w.searchTag,true);
  a.equal(w.act("sweep-tag"),false);
});
test("exiting before the search and suspending the enemy do not award the tag",()=>{
  const w=create();
  for(const x of [w,create()]){
    Object.assign(x.p,{x:-1.82,z:-3.22});
    a.equal(x.hide(),true);
    if(x===w)x.hide();else a.equal(x.shift("east"),true);
    for(let i=0;i<400;i++)x.step(.025);
    a.equal(x.tagLoose,false);
    a.equal(x.act("sweep-tag"),false);
    a.ok(x.layout.reachable("hub").has("exit"));
  }
});
