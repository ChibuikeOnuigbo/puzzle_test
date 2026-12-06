"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),{readFileSync}=require("node:fs"),{resolve}=require("node:path"),{runInNewContext}=require("node:vm");
const P=runInNewContext(readFileSync(resolve(__dirname,"../js/office-patch-bench.js"),"utf8")+"\nOfficePatchBench;");
test("all eight physical setups draw a proof consistent with the socket and mask",()=>{
 for(const feed of ["survey","training"])for(const guide of ["open","mask"])for(const out of ["hold","file"]){
  const s={feed,guide,out,preview:false};
  a.match(P.scene(s,"low"),/aria-label="Filing proof tray is empty/);
  a.doesNotMatch(P.scene(s,"low"),/<image/);
  const filled=P.scene({...s,preview:true},"high"),word=filled.match(/aria-label="([^"]+)"/)[1];
  a.equal(word,out==="hold"?"Waiting in Hold":guide==="mask"?"Register copy · address blank":"Register copy · House 17");
  a.match(filled,/<image/);
  a.match(filled,new RegExp(feed==="survey"?"M189 93C":"M189 180C"));
 }
});
