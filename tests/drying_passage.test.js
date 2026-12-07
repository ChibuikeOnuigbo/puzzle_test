"use strict";
const {test}=require("node:test");
const a=require("node:assert/strict");
const D=require("../src/engine/DryingPassage");

test("the visible screen shadow covers the whole walk, not just a sampled endpoint",()=>{
  for(let seed=0;seed<1000;seed++){
    const e=D.eye(seed), options=D.centers.map((_,i)=>D.safe(seed,i));
    a.deepEqual(options,seed%2===0?[true,false,false]:[false,false,true]);
    for(let i=0;i<3;i++){
      const samples=Array.from({length:41},(_,k)=>D.shadow(e,i,k/10).every((x,j)=>j?x>=0:x<=0));
      a.equal(samples.every(Boolean),options[i]);
    }
  }
});
test("the two approaches converge and the actual route back is always available",()=>{
  const init=D.state(undefined);
  const {hall,home,service,end}=D;
  a.equal(D.linked(home,hall,false,init),false);
  a.equal(D.linked(home,hall,true,init),true);
  a.equal(D.linked(hall,home,false,init),true);
  a.equal(D.linked(hall,service,true,init),true);
  a.equal(D.linked(service,hall,false,init),true);
  for(const [place,via,prep] of [[hall,"shade",2],[service,"quiet","mat"]]){
    a.equal(D.linked(place,end,true,init),false);
    a.equal(D.step(init,51,via).route,null);
    const passed=D.step(D.step(init,51,prep),51,via);
    a.equal(D.linked(place,end,true,passed),true);
    a.equal(D.linked(end,place,false,passed),true);
    a.equal(D.linked(end,place===hall?service:hall,true,passed),false);
    a.equal(D.step(passed,51,"send").passed,true);
  }
  a.equal(D.step(init,51,"send").passed,false);
  a.equal(D.state({route:"shortcut",stop:88,passed:true}).passed,false);
});
