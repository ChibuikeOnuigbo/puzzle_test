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
test("free-walk view follows the real camera, lamp and portrait aperture in both editions",()=>{
 for(const edition of [4119,4120]){
   const e=G.edition(edition),t=G.session(e,{tilt:2,clean:true});
   const v={...e.hide,yaw:Math.atan2(-e.hide.x,1.5-e.hide.z),pitch:0,aspect:1.78,lamp:true};
   a.equal(G.step(t,0,v),"");a.equal(G.optics(t).hold,true);a.equal(t.frozen,true);
   v.yaw+=.48;G.step(t,0,v);a.equal(G.optics(t).hold,false);
   v.yaw-=.48;v.lamp=false;G.step(t,0,v);a.equal(t.frozen,false);
   v.lamp=true;v.aspect=.46;
   G.step(t,0,v);a.equal(G.optics(t).hold,true,"the center can be framed on a portrait viewport");
   v.aspect=1.78;
   Object.assign(v,e.shelf);G.step(t,0,v);
   a.equal(G.edge(t),true);a.equal(G.action(t,"take"),"filed");
   a.equal(G.restore(t.state,e).filed,true);
 }
});
test("native exposure and retreat do not move the player, spend the pin or reset the mirror",()=>{
 for(const edition of [4119,4120]){
   const e=G.edition(edition),t=G.session(e,{tilt:2,clean:true});
   const v={...e.shelf,yaw:0,pitch:0,aspect:1.5,lamp:false};
   G.step(t,.12,v);G.step(t,.12,v);a.equal(t.alert,true);
   a.equal(G.action(t,"take"),"reach");
   Object.assign(v,e.hide);G.step(t,.12,v);
   a.equal(t.alert,false);
   a.equal(G.edge(t),false);
   a.deepEqual(t.state,{tilt:2,clean:true,filed:false});
   a.deepEqual(G.player(t),e.hide);
 }
});
test("the cloth preserves an independent optional bit across both views and resets",()=>{
 for(const e of [G.edition(1),G.edition(2)]){
   const t=G.session(e);
   a.equal(G.action(t,"trace"),"trace");
   a.equal(G.action(t,"trace"),"");
   a.equal(t.state.clean,false);a.equal(t.state.filed,false);a.equal(t.state.tilt,e.start);
   const w=G.session(e,t.state);a.equal(w.state.trace,true);
   G.action(w,"clean");for(let i=0;i<2;i++)G.action(w,e.side>0?"right":"left");
   G.action(w,"forward");tick(w);a.equal(G.action(w,"take"),"filed");
   a.equal(G.restore(w.state,e).trace,true);
   a.equal(G.restore({trace:"false"},e).trace,undefined);
 }
});
test("drag evidence shares a world plane and High adds bounded geometry without moving the interactive cloth",()=>{
 const vm=require("node:vm"),fs=require("node:fs");
 const T=vm.runInNewContext(fs.readFileSync(require.resolve("../js/glass-siding-traces"),"utf8")+"\nGlassSidingTraces",{GlassOptics:O});
 for(const e of [G.edition(1),G.edition(2)]){
   const anchor=T.mark(e);
   const low=[],high=[],lift=[];
   for(const [tier,up,drawn] of [["low",false,low],["high",false,high],["high",true,lift]])
     T.build(e,tier,up,(rgb,...p)=>drawn.push(p));
   a.deepEqual(T.mark(e),anchor);
   a.ok(high.length>low.length*2);a.notDeepEqual(high,lift);
   for(const p of high.flat()){
     a.ok(p.every(Number.isFinite));a.ok(p[0]*e.side<-.14&&p[0]*e.side>-.75);
     a.ok(p[1]>=0&&p[1]<1.3);a.ok(p[2]>=-.08&&p[2]<.55);
   }
   const t=G.session(e),c=G.camera(t),p=O.screen(c,anchor);
   a.ok(p[0]>25&&p[0]<1255&&p[1]>65&&p[1]<597);
   a.ok(G.ray(c.eye,anchor));a.equal(G.ray(e.perch,anchor),false);
 }
});
