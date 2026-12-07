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
test("the native watcher can still pursue but cannot occupy the player's body",()=>{
 const rules=require("../src/engine/TransomWatch"),actor=require("../src/engine/TransomActors");
 const s={...rules.fresh(),screen:2,opened:true},e=actor.begin("screen-room");
 e.position={x:3.67,y:1.17,z:.65};
 const player={x:3.04,z:.65,room:"screen-room",yaw:Math.PI/2,lit:false,solid:true};
 for(let i=0;i<100;i++)actor.run(s,e,player,.05);
 const gap=Math.hypot(e.position.x-player.x,e.position.z-player.z);
 a.ok(gap>=.44&&gap<.46);
});

test("the real actor can freeze through daylight in a raised slit without walking through it",()=>{
 const R=require("../src/engine/TransomWatch"),A=require("../src/engine/TransomActors"),S=require("../src/engine/TransomSpatial");
 const s={...R.fresh(),joined:true,screen:2},e=A.begin("screen-room");
 Object.assign(e.position,{x:3.18,y:1.18,z:1.1});
 const p={x:1.28,z:1.1,yaw:Math.PI/2,pitch:Math.atan2(1.18-1.57,3.18-1.28),lit:true,solid:true};
 const initial={...e.position};
 A.run(s,e,p,.05);
 a.equal(e.frozen,true);
 for(let i=0;i<25;i++)A.run(s,e,p,.05);
 a.deepEqual(e.position,initial);
 a.equal(S.safe(s,[2.24,1.1]),false);
 s.screen=0;
 A.run(s,e,p,.05);
 a.equal(e.frozen,false,"cloth covers the same opening the camera had used");
});
