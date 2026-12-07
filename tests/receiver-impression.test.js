"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/ReceiverImpression");
const settle=t=>{for(let i=0;i<7&&t.motion;i++)M.tick(t,.09);};
test("only the glass tag makes a valid record after opening and raking",()=>{
 const t=M.session();a.equal(M.act(t,"file"),"raise");a.equal(M.act(t,"tag",0),"raise");
 a.equal(M.act(t,"glass"),"hinge");a.equal(M.act(t,"tag",0),"moving");settle(t);
 a.equal(M.act(t,"file"),"light");a.equal(M.act(t,"rake"),"rake");a.equal(M.act(t,"file"),"tag-first");
 for(const [i,w]of M.marks.entries()){
   const v=M.session({raised:true,raked:true});
   a.equal(M.act(v,"tag",i),"tag");
   a.equal(M.act(v,"file"),w.surface==="leaf"?"file":"paper");
 }
 a.equal(M.marks.filter(x=>x.surface==="paper").length,4);
 a.equal(M.session({mark:-1,raked:1}).s.mark,null);
});
test("the moving carrier foreshortens through the pivot and interrupted lifts retain the last physical pose",()=>{
 const t=M.session();const y=M.marks[0].y;
 a.equal(M.project(M.pivot,0),M.pivot);
 a.equal(M.project(M.pivot,M.openAngle),M.pivot);
 a.equal(M.project(y,M.angle(t)),y);
 M.act(t,"glass");M.tick(t,.09);
 a.ok(M.project(y,M.angle(t))<y);
 a.equal(M.session(t.s).s.raised,false);
 settle(t);a.ok(M.project(y,M.angle(t))<M.pivot);
 M.act(t,"rake");M.act(t,"tag",0);
 a.equal(M.act(M.session(t.s),"file"),"file");
});
