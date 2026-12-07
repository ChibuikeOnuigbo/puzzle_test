"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/PaintedStreet");
test("one opening has distinguishable relative parallax while both prints can slide without changing alignment",()=>{
 const homes=new Set();
 for(let i=0;i<1000;i++){
  const e=D.edition("street-"+i);homes.add(e.index);
  for(const n of [0,1,2]){
   a.deepEqual(D.project(e,n,0),{bar:-0,entry:-0});
   const l=D.project(e,n,-1),r=D.project(e,n,1);
   const delta=(l.bar-l.entry)-(r.bar-r.entry);
   if(n===e.index){
    a.ok(delta>50);a.equal(D.alignment(e,n,-1),"right of the arch");a.equal(D.alignment(e,n,1),"left of the arch");
   }else {a.equal(delta,0);a.equal(D.alignment(e,n,1),"in line with the arch");}
  }
 }
 a.equal(homes.size,3);
});
test("no blind pull, both sides survive load, and either print is a reversible miss",()=>{
 const e=D.edition("4121"),s=D.normalized(null);
 a.equal(D.act(s,e,"test",e.index),"check");
 a.equal(D.act(s,e,"move",-1),"moved");a.equal(D.act(s,e,"test",e.index),"check");
 Object.assign(s,D.normalized(JSON.parse(JSON.stringify(s))));
 a.equal(D.act(s,e,"move",1),"moved");a.equal(D.act(s,e,"test",(e.index+1)%3),"flat");
 a.equal(D.act(s,e,"test",e.index),"kept");a.ok(D.normalized(s).kept);
 a.equal(D.act(s,e,"test",e.index),"");a.equal(D.act(s,e,"test",-1),"");
});
test("ordinary return is independent of all proof flags and scripted scene links",()=>{
 a.equal(D.linked(D.room,D.parent,false),true);a.equal(D.linked(D.parent,D.room,true),true);
 a.equal(D.linked(D.parent,D.room,false),false);a.equal(D.linked(D.room,"basement",true),false);
 a.deepEqual(D.normalized({stop:4,views:23,kept:true}),{stop:0,views:0,kept:false});
});
