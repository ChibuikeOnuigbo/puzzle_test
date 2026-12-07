"use strict";
const A=require("node:assert/strict"),test=require("node:test"),F=require("../src/engine/FlyLoftFloor"),R=require("../src/engine/FlyLoftRoute");
test("hunting path follows the stair rather than crossing the mezzanine slab",()=>{
 const a=R.ground[4],b=R.upper[4];A.equal(R.connect(a,b),false);
 const out=R.search(a,b,{r:.184,h:1.73});
 A.ok(out.some(v=>v.id.includes("stairs")||v.id.startsWith("tread-")));
 A.ok(out.some(v=>v.y>0&&v.y<F.deck.y));
 let p=a;for(const v of out){A.equal(R.connect(p,v,{r:.184,h:1.73}),true);p=v;}
 A.equal(p,b);A.ok(R.mayHear(a,b));
});
test("farthest upper approach preserves both floor returns at all illustrated stance widths",()=>{
 for(const options of [{r:.18,h:1.58},{r:.16,h:1.37},{r:.206,h:1.84}]){
   A.ok(R.search(R.upper[4],R.ground[0],options).length>0);
   A.ok(R.search(R.upper[4],R.ground[4],options).length>0);
 }
});
