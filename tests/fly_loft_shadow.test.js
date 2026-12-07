"use strict";
const test=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/FlyLoftFloor"),shadow=require("../src/engine/FlyLoftFootShadow");
const samples=[...F.steps,F.deck,F.floor];
test("a stair/catwalk shadow stays within its measured tile and cannot show below it",()=>{
 for(const p of samples){
   const x=p===F.floor?.8:p===F.deck?.57:(p.x0+p.x1)*.5,
     z=p===F.floor?2.56:p===F.deck?1.45:p.z0+.037;
   const out=shadow({x,z,y:p.y},.36,.34);a.ok(out.length>4,p.id);
   for(const [x,y,z] of out.flat()){
     a.equal(y,p.y+.012);a.ok(x>=p.x0-1e-6&&x<=p.x1+1e-6);a.ok(z>=p.z0-1e-6&&z<=p.z1+1e-6);
   }
 }
 const high=shadow({x:.8,z:2.56,y:F.deck.y}),low=shadow({x:.8,z:2.56,y:0});
 a.equal(high[0][0][1]-low[0][0][1],F.deck.y);
 a.equal(shadow({x:.8,z:2.56,y:F.deck.y+.16}).length,0);
});
