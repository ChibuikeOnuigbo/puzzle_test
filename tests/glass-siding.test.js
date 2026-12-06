"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const O=require("../src/engine/GlassOptics"),G=require("../src/engine/GlassSiding");
const tick=(t,steps=25)=>{for(let i=0;i<steps;i++)G.step(t,.035);};
test("a projected reflection needs both clear legs, crop and a lit face",()=>{
 for(const n of [0,1]){
   const e=G.edition(n),t=G.session(e),c=G.camera(t);
   a.equal(O.hitBox(c.eye,e.perch),true);
   a.equal(G.optics(t).hold,false);
   t.state.tilt=2;
   const view=O.renderInfo(c,O.pane(2),e.perch,2.06);
   a.equal(view.aperture.length,4);a.ok(view.actor.bottom>view.actor.top);
   a.equal(G.optics(t).hold,false,"dust physically removes the useful reflection");
   G.action(t,"clean");a.ok(G.optics(t).hold);
   G.action(t,"aim");a.equal(G.optics(t).visible,true);a.equal(G.optics(t).hold,false);
   G.action(t,"aim");G.action(t,"torch");a.equal(G.optics(t).hold,false);
   a.equal(O.projectedSight(c,O.pane(2),e.perch,{clear:()=>false}).hold,false);
 }
});
test("safe exits and the real pin stay independent in 128 mirrored editions",()=>{
 for(let n=0;n<128;n++){
   const e=G.edition(n),w=G.session(e);
   a.ok(G.linked(G.room,G.home,false));a.ok(!G.linked(G.home,G.room,false));a.ok(G.linked(G.home,G.room,true));
   a.equal(G.action(w,"take"),"reach");
   G.action(w,"clean");
   for(let i=0;i<2;i++)G.action(w,e.start===0?"right":"left");
   const start={...w.actor.position};
   G.action(w,"forward");tick(w);
   a.equal(G.edge(w),true);
   a.equal(w.frozen,true);a.deepEqual(w.actor.position,start);
   a.equal(G.action(w,"take"),"filed");
   a.equal(G.restore(w.state,e).filed,true);
   tick(w);a.equal(w.reach,0);
 }
});
test("unlit pursuit reaches both rails, pauses safely on retreat and recovers from capture",()=>{
 for(const n of [0,1]){
   const e=G.edition(n),t=G.session(e);
   G.action(t,"clean");G.action(t,"torch");G.action(t,"forward");tick(t,28);
   a.equal(t.alert,true);a.equal(t.frozen,false);a.equal(t.actor.pace,"creep");
   G.action(t,"cover");tick(t);a.equal(t.reach,0);a.equal(t.alert,false);
   G.action(t,"forward");
   let failed=false;
   for(let i=0;i<250;i++)if(G.step(t,.035)==="caught"){failed=true;break;}
   a.ok(failed);a.equal(t.reach,0);a.equal(t.state.clean,true);
   a.equal(t.state.tilt,e.start);a.equal(t.state.filed,false);
 }
});
