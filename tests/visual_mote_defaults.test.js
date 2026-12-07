"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),W=require("../js/bell-webgl");
const chamber={x0:-1,x1:1,z0:1,z1:3},side={x0:9,x1:10,z0:2,z1:4};
test("a chamber with no extra filter still draws exactly the bounded motes",()=>{
 const two=W.motePoints({}, {boxes:[chamber,side],count:43});
 a.equal(two.length,129);
 for(let i=0;i<two.length;i+=3){
  const [x,y,z]=two.slice(i,i+3);
  a.ok(y>=.34-1e-5&&y<=2.42&&z>=1&&z<=4);
  a.ok((x>-1&&x<1||x>9&&x<10));
 }
 a.deepEqual(two,W.motePoints({}, {boxes:[chamber,side],contains:()=>true,count:43}));
});
test("disabled chambers stay empty, wrong bounds don't poison a good volume",()=>{
 a.deepEqual(W.motePoints({}, {boxes:[null,{x0:1,x1:-1,z0:0,z1:1},chamber],count:11}),
            W.motePoints({}, {boxes:[chamber],count:11}));
 a.equal(W.motePoints({deleted:true},{boxes:[chamber],contains:state=>!state.deleted}).length,0);
 a.equal(W.motePoints({},{}).length,0);
 a.equal(W.motePoints({}, {boxes:[chamber],count:Infinity}).length,0);
});
