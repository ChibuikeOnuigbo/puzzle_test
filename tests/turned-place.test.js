"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),P=require("../src/engine/TurnedPlace");
test("two footprint rows and half-turn pick exactly one result in every edition",()=>{
 const orders=new Set();
 for(let n=0;n<1000;n++){
   const e=P.edition(String(n).padStart(4,"0"));
   const poses=e.plates.flatMap((_,i)=>[false,true].map(turn=>[i,turn,P.seated(e.plates[i],turn)]));
   a.equal(poses.filter(([,,feet])=>feet.slice(0,2).join()===e.pad.slice(0,2).join()).length>=2,true);
   const wins=poses.filter(([i,t])=>P.fits(e,i,t));
   a.equal(wins.length,1);
   orders.add(wins[0].slice(0,2).join());
   for(const [i,t,feet] of poses)a.equal(P.fits(e,i,t),feet.join()===e.pad.join());
 }
 a.equal(orders.size,6);
});
test("false fit never changes placement and old saves restore at each safe checkpoint",()=>{
 const e=P.edition(649),r=P.place,s=P.restore(undefined,e);
 a.equal(P.act(s,e,r,"record"),"ignored");
 a.equal(P.act(s,e,"underpaintglass","take",2),"ignored");
 const bad=e.plates.findIndex((_,i)=>![false,true].some(t=>P.fits(e,i,t)));
 a.equal(P.act(s,e,r,"take",bad),"take");a.equal(P.act(s,e,r,"fit"),"rock");
 a.equal(P.act(s,e,r,"record"),"ignored");
 a.equal(P.restore({...s,placed:true,filed:true},e).filed,false);
 const i=e.plates.findIndex((_,i)=>[false,true].some(t=>P.fits(e,i,t)));
 a.equal(P.act(s,e,r,"take",i),"take");
 if(!P.fits(e,i,s.turn))a.equal(P.act(s,e,r,"turn"),"turn");
 a.deepEqual(P.restore(JSON.parse(JSON.stringify(s)),e),s);
 a.equal(P.act(s,e,r,"fit"),"seat");
 a.deepEqual(P.restore(s,e),s);
 a.equal(P.act(s,e,r,"turn"),"ignored");a.equal(P.act(s,e,r,"take",bad),"ignored");
 a.equal(P.act(s,e,r,"record"),"record");
 a.deepEqual(P.restore(s,e),s);
 a.equal(P.act(s,e,r,"record"),"ignored");
 for(const badInput of [true,[],{held:99},{held:"2"},{held:-1,placed:true,filed:true}])
   a.deepEqual(P.restore(badInput,e),P.fresh());
});
