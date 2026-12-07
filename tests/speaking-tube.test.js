"use strict";
const test=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/SpeakingTube");
test("every seeded reference has exactly one physical path across both pipes",()=>{
 const targets=new Set();
 for(let seed=0;seed<900;seed++){
  const e=D.edition(seed),s=D.state(null,e),choices=[];
  const target=D.signals(e.reference);
  a.equal(D.act(s,e,"send"),"diffuse");
  a.equal(D.act(s,e,"order"),"");
  a.equal(D.act(s,e,"cone"),"");a.equal(D.act(s,e,"take"),"lift");
  a.equal(D.act(s,e,"cone"),"seated");a.equal(D.act(s,e,"send"),"test");
  for(let x=0;x<3;x++)for(let y=0;y<3;y++)
   if(D.tuned({...s,valves:[x,y]},e))choices.push([x,y]);
  a.equal(choices.length,1);
  a.notEqual(s.valves[0],choices[0][0]);a.notEqual(s.valves[1],choices[0][1]);
  targets.add(String(choices[0]));
  s.valves=choices[0];a.deepEqual(D.read(s,e),target);
  a.equal(D.act(s,e,"send"),"release");a.equal(D.act(s,e,"order"),"kept");
  a.deepEqual(D.state(JSON.parse(JSON.stringify(s)),e),s);
  a.equal(D.state({...s,cone:false},e).kept,false);
  a.equal(D.state({...s,valves:[(choices[0][0]+1)%3,choices[0][1]]},e).kept,false);
 }
 a.equal(targets.size,9);
});
test("pressure sign disambiguates the pair of equal-length tubes",()=>{
 for(let n=0;n<9;n++){
  const e=D.edition(n);
  for(const row of e.routes){
   const pulses=D.signals(row),pairs=pulses.filter((p,j)=>pulses.some((q,i)=>j!==i&&p.after===q.after));
   a.equal(pairs.length,2);a.notEqual(pairs[0].up,pairs[1].up);
  }
 }
 for(const [from,to] of [[D.parent,D.room],[D.room,D.parent],[D.room,D.end],[D.end,D.room]])a.equal(D.linked(from,to,true),true);
 a.equal(D.linked(D.parent,D.room,false),false);a.equal(D.linked(D.room,D.parent,false),true);
});
