"use strict";
const test=require("node:test"),a=require("node:assert/strict"),{runInNewContext}=require("node:vm"),fs=require("node:fs");
const M=runInNewContext(fs.readFileSync(require.resolve("../js/wet-fixture-art"),"utf8")+"\nWetFixtureArt");
const point=(...p)=>Array.from(M.waterPoint(...p));
test("touches occupy the visible lens and rings grow flat along its surface",()=>{
 a.deepEqual(point(),[660,464]);
 a.deepEqual(point(-500,-600),[453,460-11*(1-((453-660)/236)**2)]);
 for(const x of [453,500,660,795,867]){
  const near=point(x,300)[1],far=point(x,700)[1];
  a.ok(near<far&&near>=449&&far<=481);
 }
 const a1=M.wave(.18,0,464),b=M.wave(.36,0,464);
 a.ok(a1.rx<b.rx&&b.ry<b.rx*.2&&b.opacity>0);
 a.equal(M.wave(0,1,464).opacity,0);
 a.ok(M.wave(2,0,464).opacity<1e-9);
});
