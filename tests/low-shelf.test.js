"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),C=require("../src/engine/LowShelf");
test("across 1,000 seeds, exactly one rail and posture stop the gaze and clear the hem",()=>{
 const edits=new Set();
 for(let i=0;i<1000;i++){
  const e=C.edition(i);edits.add(JSON.stringify(e));let solved=0;
  for(const rail of [null,0,1,2])for(const low of [false,true]){
   const s=C.restore({rail,low}),result=C.act(s,e,"reach");
   a.equal(s.kept,result==="clear");a.equal(s.low,low);a.equal(s.rail,rail);
   if(result==="clear"){solved++;a.ok(low);a.ok(C.blocks(C.sample(e.clerk,2.6),rail));a.equal(C.blocks(C.sample(e.clerk,.5),rail),false);}
   if(result==="blocked"){a.equal(low,false);a.ok(C.blocks(C.sample(e.clerk,1.95),rail));}
  }
  a.equal(solved,1);
 }
 a.equal(edits.size,9);
});
test("wrong reaches leave the room available and player data intact",()=>{
 const e=C.edition(19),s=C.restore({rail:"1",low:true});
 a.equal(s.rail,null);a.equal(C.act(s,e,"reach"),"seen");a.equal(s.kept,false);
 a.equal(C.act(s,e,"rail",false),"");
 for(const [a0,b] of [[C.home,C.loft],[C.loft,C.shelf]]){
  a.equal(C.linked(a0,b,true),true);a.equal(C.linked(b,a0,true),true);a.equal(C.linked(a0,b,false),false);
 }
 a.equal(C.linked(C.home,C.shelf,true),false);
});
