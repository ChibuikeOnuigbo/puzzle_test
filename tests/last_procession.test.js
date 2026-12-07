"use strict";
const m=require("../src/engine/LastProcession"),{test}=require("node:test"),a=require("node:assert/strict");
test("no observed or occupied removal; both tracks stay resettable and only the weighted one carries the true route",()=>{
 for(let seed=0;seed<1000;seed++){
  const s=m.fresh(),d=(k,v)=>m.apply(s,k,v,seed);
  const {real,depth}=m.edition(seed),falseRail=real==="port"?"starboard":"port";
  a.equal(d("travel","loading"),"closed");
  a.equal(d("travel","anchor"),"arrived");a.equal(d("cord"),"taken");a.equal(d("anchor"),"read");
  a.equal(d("travel","gallery"),"arrived");a.equal(d("travel","brake"),"arrived");
  a.equal(d("hook"),"taken");a.equal(d("brake"),"read");
  d("travel","gallery");d("travel","anchor");a.equal(d("splice"),"spliced");d("travel","gallery");
  a.equal(d("pull",real),"observed");d("look","down");a.equal(d("pull",falseRail),"caught-by-brake");
  a.equal(s.room,"brake");a.equal(d("reset"),"reset");d("travel","gallery");d("look","down");
  d("tension",(depth+1)%3);a.equal(d("pull",real),"caught-by-brake");
  a.equal(d("reset"),"reset");d("travel","gallery");d("look","down");d("tension",depth);
  s.weight=falseRail;a.equal(d("pull",real),"route-protected");s.weight="bunk";
  a.equal(d("pull",real),"crossing");a.equal(m.director({...s,room:falseRail}),null);a.equal(m.director(s).rooms.has(falseRail),false);
  a.equal(d("travel",falseRail),"closed");a.equal(d("travel",real),"arrived");
  a.equal(d("travel","loading"),"arrived");a.equal(d("proof"),"filed");
  a.equal(d("travel",real),"arrived");a.equal(d("travel","gallery"),"arrived");
  a.equal(d("travel","brake"),"arrived");a.equal(d("reset"),"released");
  a.equal(d("reset"),"ignored");
  a.equal(m.director(s).rooms.has(falseRail),true);a.equal(s.proof,true);
  a.equal(d("travel","gallery"),"arrived");
  a.equal(d("travel",falseRail),"arrived");a.equal(d("travel","loading"),"closed");
  a.equal(d("travel","gallery"),"arrived");a.equal(d("travel",real),"arrived");
  a.equal(d("travel","loading"),"arrived");
 }
});

test("an old filed save with the brake reset keeps both platforms but only one loading path",()=>{
 for(let n=0;n<36;n++){
  const side=m.edition(n).real,other=side==="port"?"starboard":"port",old={proof:true,shifted:false,loadedSide:null,crossed:true};
  const s=m.normalize(old,n,other);
  a.equal(s.released,true);a.equal(s.loadedSide,side);a.equal(s.shifted,true);
  a.equal(m.linked(s,"loading"),false);
  a.ok(m.linked({...s,room:side},"loading"));
  a.deepEqual(m.normalize(JSON.parse(JSON.stringify(s)),n,other),s);
  a.equal(m.normalize({...old,proof:false,released:true},n,"gallery").released,false);
 }
});
