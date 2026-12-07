"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),G=require("../src/engine/HoundGait");
test("a released hound drip falls from its original point and lands at the measured floor",()=>{
 const spawn=G.releaseDrop(734,362,460,.94,-1,1),at=t=>G.dropPose(spawn,t);
 a.equal(at(0).x,734);a.equal(at(0).y,362);
 const slices=Array.from({length:50},(_,i)=>at(spawn.impact*i/50));
 a.ok(slices.every((v,i)=>v.phase==="fall"&&v.y<460&&(!i||v.y>slices[i-1].y)));
 const hit=at(spawn.impact);a.equal(hit.phase,"floor");a.equal(hit.y,460);
 a.equal(at(spawn.impact+220).x,hit.x);a.equal(at(spawn.impact+220).y,460);
 a.ok(at(spawn.impact+300).alpha<hit.alpha);a.equal(at(spawn.impact+530),null);
});
test("walking and reversing the hound do not move emitted particles",()=>{
 const w=G.releaseDrop(808,375,459,.7,-1,1),expected=G.dropPose(w,425);
 const other=G.releaseDrop(831,382,462,.94,1,2);
 a.notDeepEqual(G.dropPose(other,425),expected);
 a.deepEqual(G.dropPose(w,425),expected);a.equal(G.releaseDrop(1,500,481,1),null);
});
