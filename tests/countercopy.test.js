"use strict";
const test=require("node:test"),a=require("node:assert/strict"),C=require("../src/engine/Countercopy");
const rows=e=>C.ids.flatMap(i=>C.ids.flatMap(j=>C.ids.map(k=>C.imprint(e,i,j,k))));
test("the original tissue grain and two visible witness widths identify one copy per edition",()=>{
 const combinations=new Set();
 for(let i=0;i<1000;i++){
  const e=C.edition(i),matches=rows(e).filter(p=>C.verdict(e,p)==="copy");
  a.equal(matches.length,1);
  const [{stock,wet,load}]=matches;combinations.add([stock,wet,load].join(""));
 }
 a.equal(combinations.size,27);
});
test("a poor transfer does not lose the original or create a false readable receipt",()=>{
 const e=C.edition(17),s=C.restore(null,e),p=rows(e).find(p=>C.verdict(e,p)==="copy");
 a.equal(C.act(s,e,"pull"),"empty");
 C.act(s,e,"stock",(p.stock+1)%3);
 a.equal(C.act(s,e,"pull"),"surface");a.equal(C.act(s,e,"flip"),"");
 C.act(s,e,"stock",p.stock);C.act(s,e,"wet",p.wet);C.act(s,e,"load",p.load);
 a.equal(C.act(s,e,"pull"),"copy");
 a.equal(C.act(s,e,"stock",(p.stock+1)%3),"");
 a.equal(C.act(s,e,"flip"),"read");
 a.deepEqual(C.restore(s,e),s);a.equal(C.act(s,e,"flip"),"");
 a.equal(C.restore({...s,stock:(p.stock+1)%3},e).read,false);
});
test("each ordinary doorway has an always-open return and no dependency on a stamped puzzle",()=>{
 a.equal(C.linked(C.home,C.room,false),false);
 for(const [x,y] of [[C.home,C.room],[C.room,C.bay]]){
  a.equal(C.linked(x,y,true),true);a.equal(C.linked(y,x,false),true);
 }
 a.equal(C.linked(C.home,C.bay,true),false);
});
