"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/TransomWatch"),t=require("../src/engine/TransomActors");
test("the live Transom searcher sees the same physical screen as the player",()=>{
 const s={...m.fresh(),joined:true,screen:1},e=t.begin();
 const p={x:1.4,z:0,yaw:Math.PI/2,lit:true,room:"center"};
 a.equal(t.run(s,e,p,.02).frozen,false,"a wall breaks the cone even with direct aim");
 a.ok(!t.adjacent(s,"center").some(x=>x.room==="screen-room"));
 s.screen=2;
 a.equal(t.run(s,e,p,.02).frozen,true);
 a.ok(t.adjacent(s,"center").some(x=>x.room==="screen-room"));
 a.equal(t.run(s,e,{...p,lit:false},.02).frozen,false);
 a.equal(t.run(s,e,{...p,yaw:Math.PI},.02).frozen,false);
 const elapsed=e.time;
 a.equal(t.run(s,e,{...p,paused:true},2).held,true);
 a.equal(e.time,elapsed);
});
test("protected cover hides the player without removing the watcher from the visible cone",()=>{
 const s={...m.fresh(),joined:true,screen:0},actor=t.begin();
 const view={x:1.4,z:0,yaw:Math.PI/2,lit:true,covered:true};
 const result=t.run(s,actor,view,.1);
 a.equal(result.frozen,true);
 a.equal(result.target,null);
 a.equal(t.run(s,actor,{...view,lit:false},.12).frozen,false);
});
