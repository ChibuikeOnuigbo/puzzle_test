"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),G=require("../src/engine/EmptyShift");
const ticks=(s,seconds,dt=.039)=>{for(let t=0;t<seconds;t+=dt)G.tick(s,Math.min(dt,seconds-t));};
const lane=i=>i<0?"l":"r";
const select=i=>i<0?"left":"right";
test("both covers and the original sheet are recoverable across irregular active clocks",()=>{
 for(let n=0;n<256;n++){
   const dt=.017+n%8*.011,s=G.session(n);
   const quiet=lane(s.e),lure=select(-s.e);
   a.equal(G.act(s,"take"),"");a.equal(G.act(s,"sound"),"");
   a.equal(G.act(s,lure),"set");a.equal(G.act(s,"sound"),"sound");
   a.equal(G.shoe(s),0);a.ok(G.move(s,quiet));ticks(s,4.7,dt);
   a.ok(!s.legs.length);a.equal(G.shoe(s),-s.e);a.equal(G.released(s),true);
   a.equal(G.act(s,"take"),"filed");a.ok(G.session(n,s).filed);
   a.equal(G.linked(G.room,G.home,false),true);
 }
});
test("a wrong rail drives an actual catch; all real controls remain reusable",()=>{
 for(const n of [4120,4121]){
   const s=G.session(n);G.act(s,select(s.e));G.act(s,"sound");ticks(s,4.65);G.move(s,lane(s.e));ticks(s,2.6);
   a.ok(s.counts>0);a.equal(s.where,"home");a.ok(!s.echo&&!s.filed);
   a.equal(G.act(s,select(-s.e)),"set");G.act(s,"sound");G.move(s,lane(s.e));
   ticks(s,5.4);a.equal(G.act(s,"take"),"filed");
 }
});
test("a cast is not a solution until the porter reaches the correct receiving shoe",()=>{
 for(const n of [4120,4121]){
   const s=G.session(n);G.act(s,select(-s.e));G.act(s,"sound");G.tick(s,.05);
   a.equal(G.released(s),false);
   G.move(s,lane(-s.e));ticks(s,4.6);
   a.equal(G.act(s,"take"),"");
   if(s.where!=="home"){G.move(s,"home");ticks(s,3);}
   a.ok(G.cover(s));
   const before=JSON.stringify(s);
   for(const t of [-1,0,NaN,Infinity])G.tick(s,t);
   a.equal(JSON.stringify(s),before);
   a.equal(G.linked(G.home,G.room,false),false);
 }
});

test("selecting a new rail cannot teleport a recording that is already playing",()=>{
 const s=G.session(4120);G.act(s,"left");G.act(s,"sound");ticks(s,2);
 a.ok(s.echo.x<0);G.act(s,"right");ticks(s,1);
 a.equal(s.selected,1);a.equal(s.activeSide,-1);a.ok(s.echo.x<0);
 G.act(s,"sound");ticks(s,2);a.ok(s.echo.x>0);
});

test("retreat cancels the first steps even before crossing the lower strip",()=>{
 const s=G.session(4120);a.ok(G.move(s,"r"));G.tick(s,.02);
 a.ok(s.p.z<.03&&s.legs.length>0);a.equal(G.move(s,"home"),true);
 ticks(s,.6);a.equal(s.where,"home");a.equal(s.legs.length,0);a.ok(G.cover(s));
});
