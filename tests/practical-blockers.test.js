"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const D=require("../src/engine/DreamPracticalLight"),W=require("../src/engine/Countervoice");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const A=vm.runInNewContext(read("js/countervoice-art.js")+"\nCountervoiceArt;",{Countervoice:W,DreamPracticalLight:D});
const box={x0:-.5,x1:.5,y0:0,y1:1,z0:1,z1:1.5};
test("light rays stop only on intervening solid volume, including axis-parallel and surface cases",()=>{
 const o={x:0,y:.5,z:0},point=(x,y,z)=>({x,y,z});
 a.equal(D.blocked(o,point(0,.5,3),box),true);
 a.equal(D.blocked(o,point(0,.5,1),box),false);
 a.equal(D.blocked(o,point(0,.5,.91),box),false);
 a.equal(D.blocked(o,point(2,.5,3),box),false);
 a.equal(D.blocked(point(.7,.5,0),point(.7,.5,3),box),false);
 a.equal(D.blocked(point(0,1.3,0),point(0,1.3,3),box),false);
 a.equal(D.blocked(point(0,.5,3),point(0,.5,0),box),true);
});
test("the conservatory's tabletop and opaque screen withhold direct light without killing its normal spill",()=>{
 a.equal(A.lightBlockers.length,3);
 const [cup,screen,desk]=A.lightBlockers;
 a.equal(cup.x0,W.cupboard.x0);
 a.equal(screen.z1,W.ironScreen.z1);
 a.equal(desk.y1,W.nurseryBench.h);
 const warm=A.lights[1],moon=A.lights[2];
 const shaded={x:.04,y:.015,z:.115},clear={x:1.01,y:.015,z:.115};
 const behindGlass={x:1.20,y:.015,z:1.77},inAisle={x:-.30,y:.015,z:1.77};
 for(const [source,dark,lit] of [[warm,shaded,clear],[moon,behindGlass,inAisle]]){
   a.ok(D.pool(source,dark,"high",0,true)>.035);
   a.equal(D.pool(source,dark,"high",0,true,A.lightBlockers),0);
   a.ok(D.pool(source,lit,"medium",0,true,A.lightBlockers)>.025);
 }
 a.ok(read("js/countervoice-native.js").includes("practicalBlockers:A.lightBlockers"));
});
