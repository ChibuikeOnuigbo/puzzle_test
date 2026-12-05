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
test("the Transom watcher starts slowly, speeds up after two seconds, and resets the instant a lit gaze returns",()=>{
 const s={...m.fresh(),joined:true,screen:2},e=t.begin();
 const facing={x:1.41,z:0,yaw:Math.PI/2,lit:true,room:"center"},away={...facing,yaw:Math.PI};
 const start=e.position.x;
 for(let i=0;i<8;i++)a.equal(t.run(s,e,away,.25).pace,"creep");
 const creep=start-e.position.x;
 a.ok(creep>.92&&creep<1.06,creep);
 const held=t.run(s,e,{...away,paused:true},5);
 a.equal(held.held,true);a.equal(e.unseenSeconds,2);
 a.equal(t.run(s,e,away,.25).pace,"quickening");
 const after=e.position.x;
 a.equal(t.run(s,e,facing,.25).pace,"frozen");
 a.equal(e.position.x,after);a.equal(e.unseenSeconds,0);
 a.equal(t.run(s,e,away,.1).pace,"creep");
 a.ok(after-e.position.x<.07);
 const far=t.begin(),nearCenter={...away,x:0,z:0};
 // Measure the cap while the target remains far away. No leaps occur.
 for(let i=0;i<11;i++)t.run(s,far,nearCenter,.25);
 const old=far.position.x;
 a.equal(t.run(s,far,nearCenter,.15).pace,"pursuit");
 a.ok(old-far.position.x<=1.45*.15+.00001);
});
