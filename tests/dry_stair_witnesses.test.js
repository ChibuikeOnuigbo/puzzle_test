"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),M=require("../src/engine/DryStairWitnesses");
function rails(e){return Array.from({length:10},(_,i)=>[i%5,i>=5?1:0]).filter(([stop,face])=>M.railOk(e,{stop,face}));}
test("the fixed offset scars and the two shutter viewpoints are independently conclusive",()=>{
 for(let n=0;n<32;n++){
  const e=M.edition(n),options=rails(e);
  a.equal(options.length,1);
  const states=e.cards.map((_,card)=>M.shutterOk(e,{seen:3,card}));
  a.equal(states.filter(Boolean).length,1);
  for(const card of e.cards.keys())a.equal(M.shutterOk(e,{seen:1,card}),false);
 }
});
test("either account safely files first, and the optional other account preserves the first observer",()=>{
 for(let n=0;n<32;n++)for(const first of ["rail","shutter"]){
  const e=M.edition(n),s=M.restore(e),[stop,face]=rails(e)[0];
  const rail=()=>{
   if(s.face!==face)M.act(e,s,"flip");
   M.act(e,s,"stop",(stop+1)%5);a.equal(M.act(e,s,"seat"),"catches");a.equal(M.act(e,s,"read-rail"),"no");
   M.act(e,s,"stop",stop);a.equal(M.act(e,s,"seat"),"flush");a.equal(M.act(e,s,"read-rail"),"filed");
  };
  const shutter=()=>{
   const c=e.cards.findIndex((_,card)=>M.shutterOk(e,{seen:3,card}));
   M.act(e,s,"observe");M.act(e,s,"card",c);a.equal(M.act(e,s,"lift"),"one-view");
   M.act(e,s,"side",1);M.act(e,s,"observe");M.act(e,s,"card",(c+1)%4);
   a.equal(M.act(e,s,"lift"),"painted");a.equal(M.act(e,s,"read-shutter"),"no");
   M.act(e,s,"card",c);a.equal(M.act(e,s,"lift"),"clear");a.equal(M.act(e,s,"read-shutter"),"filed");
  };
  (first==="rail"?rail:shutter)();a.equal(s.first,first);a.equal(s[first],true);
  (first==="rail"?shutter:rail)();
  a.equal(s.rail,true);a.equal(s.shutter,true);a.equal(s.first,first);
  a.deepEqual(M.restore(e,JSON.parse(JSON.stringify(s))),s);
 }
});
test("malformed legacy values cannot skip a lift or strand a setting",()=>{
 const e=M.edition(12),s=M.restore(e,{stop:90,face:"right",seat:1,seen:89,card:NaN,fit:true,first:"rail"});
 a.deepEqual(s,M.restore(e));a.equal(M.act(e,s,"read-rail"),"no");a.equal(M.act(e,s,"read-shutter"),"no");
});
