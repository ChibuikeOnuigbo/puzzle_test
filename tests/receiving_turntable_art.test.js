"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),T=require("../src/engine/ReceivingTurntable"),
 S=require("../src/engine/ReceivingTurntableSpace"),A=require("../js/receiving-turntable-art");
test("fixed layout projects the moving collision deck in every real orientation",()=>{
 for(let i=0;i<3;i++){
   const p=A.to(T.stops[i],S.halfDeck,S.lim,0),q=A.iso(...S.rotate(T.stops[i],S.halfDeck,S.lim));
   a.deepEqual(p,q);
   const e=T.pattern(i),s={...T.fresh(),stop:i};
   for(const quality of ["low","medium","high"]){
     const art=A.scene(e,s,quality);
     a.equal((art.match(/data-rt-socket="/g)||[]).length,3);
     a.ok(art.includes('data-rt-pose="'+T.stops[i]+'"'));
     a.equal(art.includes("art/service-interiors/"),quality!=="low");
     a.ok(!art.includes("NaN"));
   }
 }
});
test("native receiving deck vertices use the same real rim and safe-gallery height",()=>{
 const N=require("../js/receiving-turntable-native-art"),near=(x,y)=>Math.abs(x-y)<.00005;
 for(let i=0;i<3;i++){
  const e=T.pattern(i),s={...T.fresh(),stop:i},target=N.cast(T.stops[i],S.halfDeck,0,S.lim);
  for(const q of ["low","medium","high"]){
   const v=N.build(e,s,q);a.equal(v.pos.length,v.color.length);a.ok(v.pos.every(Number.isFinite));
   const has=[];
   for(let j=0;j<v.pos.length;j+=3){
    const at=[v.pos[j],v.pos[j+1],v.pos[j+2]];
    if(near(at[1],-.028)&&near(at[0],target[0])&&near(at[2],target[2]))has.push(at);
   }
   a.ok(has.length>0,"moving floor edge follows the admitted bearing");
  }
 }
});
