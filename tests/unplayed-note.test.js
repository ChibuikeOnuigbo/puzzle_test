"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),R=require("../src/engine/UnplayedNote");
const play=(s,h=.034)=>{
 a.equal(R.action(s,"crank"),"playing");const row=[];let event;
 for(let i=0;i<200&&s.played;i++){
   event=R.tick(s,h);
   if(event?.beat!==undefined)row.push(event.note);
 }
 return {row,result:event?.result};
};
test("a single oriented pin sequence survives the missing note in every edition",()=>{
 for(let n=0;n<768;n++){
   const e=R.edition(n),answers=[];
   for(let start=0;start<5;start++)for(const back of [false,true])for(let rest=-1;rest<5;rest++){
     if(R.matches({start,back,rest},e))answers.push({start,back,rest});
   }
   a.deepEqual(answers,[{start:e.start,back:e.back,rest:e.rest}]);
   a.equal(e.score.filter(v=>v===-1).length,1);
   a.ok(e.score[0]>=0&&e.score.at(-1)>=0);
 }
});
test("the physical notes are emitted in order; no intermediate peg files or locks the proof",()=>{
 for(const dt of [.014,.043,.083]){
   const s=R.session(4212),e=s.e;
   R.action(s,"start",e.start);if(e.back)R.action(s,"end");R.action(s,"felt",e.rest);
   a.equal(R.action(s,"take"),"");
   a.deepEqual(play(s,dt),{row:e.score,result:"open"});
   a.equal(R.action(s,"take"),"filed");
   a.ok(R.session(4212,s.state).state.filed);
   a.equal(R.linked(R.room,R.home,false),true);
 }
});
test("bad, stopped and malformed passes cannot consume the strip or seal the return",()=>{
 const s=R.session(212);a.equal(play(s).result,"wrong");a.equal(s.state.open,false);
 a.equal(R.action(s,"crank"),"playing");a.equal(R.action(s,"felt",2),"");
 const before=JSON.stringify(s);a.equal(R.tick(s,Infinity),null);a.equal(JSON.stringify(s),before);
 a.equal(R.action(s,"stop"),"stopped");a.ok(R.action(s,"felt",2));
 a.equal(R.restore({open:true,filed:true,rest:50},s.e).filed,false);
 a.equal(R.linked(R.home,R.room,false),false);
});
