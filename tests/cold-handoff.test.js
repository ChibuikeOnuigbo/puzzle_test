"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),C=require("../src/engine/ColdHandoff");
test("each edition has exactly one combination of real jacket and warming damper",()=>{
  const editions=new Set();
  for(let seed=0;seed<1000;seed++){
    const e=C.edition(seed);editions.add(JSON.stringify(e));
    a.equal(new Set(e.symbolsInBay).size,3);
    a.equal(new Set(e.ports).size,3);
    let wins=0;
    for(const wrap of [null,0,1,2])for(const flap of [null,0,1]){
      const s=C.restore({wrap,flap},e),before={...s};
      const result=C.stroke(s,e,"pull");
      if(result==="thaw"){wins++;a.equal(e.ports[wrap],e.live);a.equal(flap,e.inside);}
      else{a.match(result,/^(leak|vent)$/);a.deepEqual(s,before);}
    }
    a.equal(wins,1);
  }
  a.equal(editions.size,36);
});
test("wrong and interrupted experiments consume nothing; completed notes remain readable",()=>{
  const e=C.edition(75),s=C.restore({},e);
  a.equal(C.stroke(s,e,"letter"),"");a.equal(C.stroke(s,e,"test"),"test");
  a.equal(C.stroke(s,e,"wrap",e.ports.indexOf(e.live)),"adjust");
  a.equal(C.stroke(s,e,"flap",e.inside),"adjust");
  a.deepEqual(C.restore(JSON.parse(JSON.stringify(s)),e),s);
  a.equal(C.stroke(s,e,"pull"),"thaw");a.equal(C.stroke(s,e,"wrap",0),"");
  a.equal(C.stroke(s,e,"letter"),"letter");a.equal(C.stroke(s,e,"letter"),"reread");
  a.deepEqual(C.restore(s,e),s);
  a.equal(C.restore({kept:true},e).kept,false);
  for(const value of [-1,6,"1",{},NaN])a.equal(C.restore({wrap:value,flap:value},e).wrap,null);
});
test("the old exit and adjacent passage never depend on a warming state",()=>{
  a.equal(C.own(C.home),false);
  for(const [x,y] of [[C.home,C.landing],[C.landing,C.ward]]){
    a.equal(C.linked(x,y,true),true);a.equal(C.linked(y,x,true),true);
    a.equal(C.linked(x,y,false),false);
  }
  a.equal(C.linked(C.ward,C.home,true),false);
});
