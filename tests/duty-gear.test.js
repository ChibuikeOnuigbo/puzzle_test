"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),D=require("../src/engine/DutyGear");
const spin=t=>{let done="";for(let i=0;i<80&&!done;i++)done=D.tick(t,.031);return done;};
test("all twelve worn target marks specify one gear ordering and idler setting",()=>{
 for(let seed=0;seed<12;seed++){
   const t=D.session(seed),target=t.e.target;
   a.equal(D.act(t,"crank"),"missing");a.equal(D.act(t,"take"),"");
   const solutions=[];
   for(const x of D.teeth)for(const y of D.teeth)for(const idler of [false,true])
     if(D.output(x,y,idler)===target)solutions.push({x,y,idler});
   a.equal(solutions.length,1);
   const {x,y,idler}=solutions[0];
   a.equal(D.act(t,"gear-"+x),"changed");a.equal(D.act(t,"driver"),"changed");
   a.equal(D.act(t,"gear-"+y),"changed");a.equal(D.act(t,"output"),"changed");
   if(idler)D.act(t,"idler");
   a.equal(D.act(t,"crank"),"moving");D.tick(t,.06);
   a.ok(Math.abs(D.pose(t).index)>0&&Math.abs(D.pose(t).index)<Math.abs(target));
   a.equal(D.session(seed,t.s).s.last,0);a.equal(D.act(t,"take"),"");
   a.equal(spin(t),"latch");a.equal(D.act(t,"take"),"filed");
   a.equal(D.session(seed,t.s).s.filed,true);
   a.ok(D.linked(D.room,D.home,false));
 }
});
test("a wrong train is recoverable and a temporary round-trip cannot invent a latch",()=>{
 const t=D.session(0,{driver:8,output:16,idler:true,latch:true,filed:true,last:12});
 a.equal(t.s.filed,false);
 a.equal(D.act(t,"crank"),"moving");a.equal(spin(t),"miss");a.equal(t.s.last,12);
 D.act(t,"driver");a.equal(t.s.hand,8);a.equal(t.s.driver,null);
 D.act(t,"output");a.equal(t.s.output,8);a.equal(t.s.hand,16);
 D.act(t,"driver");a.equal(t.s.driver,16);a.equal(t.s.hand,null);
 a.equal(D.restored({driver:8,output:8,hand:8},t.e).output,null);
});
