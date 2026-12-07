"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/FalseMeridian");
function tick(t){for(let i=0;i<10;i++)if(F.tick(t,.045))return true;return false;}
test("each set of three actual magnetic bearings has exactly one physical answer",()=>{
 for(let seed=0;seed<8;seed++){
   const t=F.session(seed),hits=[];let margin=Infinity;
   a.equal(F.act(t,"press"),"miss");a.equal(F.act(t,"take"),"");
   for(const left of F.rails)for(const right of F.rails)for(const pole of [false,true]){
     const s={left,right,pole};
     const g=F.angles(left,right,pole).map((n,i)=>F.gap(n,t.e.target[i]));
     if(F.aligned(s,t.e))hits.push(s);else margin=Math.min(margin,Math.max(...g));
   }
   a.equal(hits.length,1);a.ok(margin>.12);
   a.notEqual(hits[0].left,0);a.notEqual(hits[0].right,0);
   for(const [id,value]of Object.entries(hits[0])){
     for(let i=0;i<3&&t.s[id]!==value;i++){a.equal(F.act(t,id),"moving");a.ok(tick(t));}
     a.equal(t.s[id],value);
   }
   a.equal(F.act(t,"press"),"latch");a.equal(F.act(t,"take"),"filed");
   a.equal(F.session(seed,t.s).s.filed,true);
   a.ok(F.linked(F.room,F.home,false));
 }
});
test("during a slide the needles reflect the actual intermediate field, not the chosen endpoint",()=>{
 const t=F.session(2);const initial=F.view(t);
 a.equal(F.act(t,"left"),"moving");
 F.tick(t,.081);const middle=F.view(t);
 a.ok(middle.l>0&&middle.l<1);
 a.equal(t.s.left,0);
 a.deepEqual(F.session(2,t.s).s,t.s);
 a.ok(middle.angles.every((angle,i)=>F.gap(angle,initial.angles[i])>0));
 a.equal(F.act(t,"press"),"");
 a.ok(tick(t));a.equal(t.s.left,1);
 a.equal(F.restore({latch:true,filed:true},t.e).filed,false);
});
