"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),
 TwoTines=require("../src/engine/TwoTines"),TwoTinesSpace=require("../src/engine/TwoTinesSpace"),DreamPracticalLight=require("../src/engine/DreamPracticalLight");
const A=vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../js/two-tines-native-art.js"),"utf8")+"\nTwoTinesNativeArt",
  {TwoTines,TwoTinesSpace,DreamPracticalLight,Float32Array});
const count=(e,s,q,staticForks)=>A.build(e,s,q,false,staticForks).pos.length/18;
const draw=(s,t)=>{const points=[];A.rods(s,t,(...x)=>points.push(x));return points;};
test("only twelve rod faces change while the filmed sound is vibrating",()=>{
 const e=TwoTines.edition(71),s=TwoTines.fresh();s.material=e.material;
 const calm=draw(s,0),a1=draw(s,.043),late=draw(s,.9);
 a.equal(calm.length,12);a.equal(a1.length,12);a.deepEqual(calm,late);a.notDeepEqual(a1,calm);
 for(let i=0;i<a1.length;i++)for(let j=1;j<5;j++){
  a.ok(Math.abs(a1[i][j][1]-calm[i][j][1])<=.00401);
  a.equal(a1[i][j][0],calm[i][j][0]);a.equal(a1[i][j][2],calm[i][j][2]);
 }
 for(const q of ["low","medium","high"]){
  const all=count(e,s,q,true),staticOnly=count(e,s,q,false);
  a.equal(all-staticOnly,12);a.ok(staticOnly>500);
 }
});
