"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),K=require("../src/engine/ShutWind"),G=require("../src/engine/ShutWindGeometry");
test("every facing has one authentic right-angle route, shared by the two views",()=>{
 for(let n=0;n<384;n++){
   const e=K.edition(n),s=K.fresh();
   const poses=G.angles.flatMap((_,pose)=>[false,true].map(lip=>({pose,lip})));
   const correct=poses.filter(p=>K.sameFlow(p,e));
   a.deepEqual(correct,[{pose:e.inlet,lip:e.outlet===(e.inlet+3)%4}]);
   for(const p of poses){
     a.ok(K.pass(p));a.ok(K.linked(K.hub,K.home,false));a.ok(K.linked(K.pocket,K.hub,false));
     a.ok(!K.linked(K.home,K.hub,false));a.ok(K.linked(K.home,K.hub,true));
   }
   a.equal(K.act(s,e,K.pocket,"turn-right"),"ignore");
   a.ok(!G.mayTurn(K.crouch));a.ok(G.mayTurn(K.apron));
 }
});
test("physical continuity, both visited faces and the witness pocket matter after reload",()=>{
 for(let n=0;n<60;n++){
   const e=K.edition(n),s=K.fresh();
   const doIt=k=>K.act(s,e,K.hub,k),visit=(a,b)=>K.visit(s,e,a,b,true);
   while(s.pose!==e.inlet)doIt("turn-right");
   if(!K.sameFlow(s,e))doIt("lip");
   visit(K.hub,K.pocket);a.equal(K.act(s,e,K.pocket,"file"),"ignore");
   visit(K.hub,K.wet);visit(K.hub,K.dry);
   doIt("lip");a.equal(K.intensity(s,e),"returning");
   visit(K.hub,K.pocket);a.equal(s.bent,false);
   doIt("lip");visit(K.hub,K.pocket);a.equal(s.bent,true);
   doIt("turn-right");a.equal(s.bent,false);
   doIt("turn-left");visit(K.hub,K.pocket);
   const again=K.restore(JSON.parse(JSON.stringify(s)),e);
   a.equal(K.act(again,e,K.pocket,"file"),"filed");
   a.equal(K.restore(again,e).filed,true);
   a.equal(K.restore({...again,lip:!again.lip},e).filed,false);
 }
});
