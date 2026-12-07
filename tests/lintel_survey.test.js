"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),m=require("../src/engine/LintelSurvey");
test("light and sight are both required, and the actual bypass carries a lure",()=>{
 for(let seed=0;seed<1000;seed++){
  const s=m.fresh(), e=m.agent(), do_= (k,v)=>m.action(s,e,k,v,seed);
  a.equal(do_("travel","plate"),"closed");
  a.equal(do_("travel","bay"),"entered");a.equal(do_("travel","hall"),"closed");
  a.equal(do_("lamp","watch"),"lamp");a.equal(m.sense(s,e,.25).frozen,true);
  a.equal(do_("lamp","dark"),"lamp");a.equal(m.sense(s,e,0).frozen,false);
  e.position={...m.pos.hall};e.room="hall";e.target=null;
  a.equal(do_("cap"),"cap");a.equal(do_("wear"),"wear");
  a.equal(do_("travel","recess"),"entered");a.equal(do_("mark"),"mark");a.equal(do_("collar"),"collar");
  a.equal(do_("hide"),"hidden");a.equal(m.sense(s,e,0).frozen,false);
  a.ok(!m.neighbors(s,"hall").some(x=>x.room==="bypass"));
  a.equal(do_("travel","bay"),"entered");
  a.equal(do_("seal",m.edition(seed).setting),"unready");a.equal(do_("fit"),"fit");
  a.equal(do_("seal",m.edition(seed).setting),"watched");
  a.equal(do_("travel","recess"),"entered");a.equal(do_("hide"),"hidden");a.equal(do_("lure"),"carried-knock");
  for(let n=0;n<8;n++)m.sense(s,e,.25);
  a.equal(e.room,"bypass");
  a.equal(do_("travel","bay"),"entered");
  a.equal(do_("seal",(m.edition(seed).setting+1)%4),"wrong-angle");
  a.equal(do_("seal",m.edition(seed).setting),"opened");
  a.equal(do_("travel","hall"),"entered");a.equal(do_("travel","plate"),"entered");
  a.equal(do_("proof"),"filed");
  a.equal(do_("travel","hall"),"entered");a.equal(do_("travel","bay"),"entered");a.equal(do_("travel","threshold"),"entered");
 }
});
test("a sealed passage occludes a sound and a protected pause cannot push the actor",()=>{
 const s=m.fresh(), e=m.agent();
 m.action(s,e,"travel","bay",33);m.action(s,e,"travel","recess",33);m.action(s,e,"hide",null,33);
 e.hear({position:m.pos.bypass,room:"bypass",kind:"behind sealed wall",loudness:3});
 a.equal(m.sense(s,e,.25).target,null);
 const start=m.store(e);
 for(let n=0;n<20;n++)a.equal(m.advance(s,e,.25,{inspecting:true}).held,true);
 a.deepEqual(m.store(e),start);
 const loaded=m.agent(JSON.parse(JSON.stringify(start)));a.deepEqual(m.store(loaded),start);
});
test("the retreat restores the keeper without consuming either part or clue",()=>{
 const s={...m.fresh(),room:"hall",cap:true,collar:true,wear:true,mark:true,fitted:true}, e=m.agent();
 const result=m.advance(s,e,.01);
 a.equal(result.recovered,true);
 a.equal(s.room,"threshold");
 a.ok(s.wear&&s.mark&&s.cap&&s.collar&&s.fitted);
 a.deepEqual(m.store(e),m.store(m.agent()));
});
test("the marked beam and indentation coincide at only the engine's physical setting",()=>{
 const {gauge,screen}=require("../js/lintel-survey-art");
 for(let seed=0;seed<32;seed++){
  const yes=[];
  for(let i=0;i<4;i++){
   const g=gauge(seed,i,true,true);
   const w=g.match(/data-wear-notch="([0-9])"/)[1],l=g.match(/data-beam-notch="([0-9])"/)[1];
   if(w===l)yes.push(i);
  }
  a.deepEqual(yes,[m.edition(seed).setting]);
  a.doesNotMatch(gauge(seed,0,false,true),/data-wear-notch/);
  a.doesNotMatch(gauge(seed,0,true,false),/data-beam-notch/);
 }
 a.match(screen(true),/Inside the torn curtain/);
});
test("all four alignments stay recoverable through jam, full reload and refitted pipe",()=>{
 for(let seed=0;seed<128;seed++){
  let s={...m.fresh(),room:"recess",hidden:true,cap:true,collar:true,wear:true,mark:true,fitted:true},e=m.agent();
  const do_=(id,value)=>m.action(s,e,id,value,seed);
  a.equal(do_("lure"),"carried-knock");
  for(let n=0;n<20&&e.room!=="bypass";n++)m.advance(s,e,.15);
  a.equal(e.room,"bypass");
  a.equal(do_("travel","bay"),"entered");
  const correct=m.edition(seed).setting;
  for(let n=0;n<3;n++)a.equal(do_("seal",(correct+1)%4),n===2?"jammed":"wrong-angle");
  a.equal(do_("seal",correct),"jammed");
  s=JSON.parse(JSON.stringify(s));e=m.agent(JSON.parse(JSON.stringify(m.store(e))));
  a.equal(do_("seal",correct),"jammed");
  a.equal(do_("travel","recess"),"entered");a.equal(do_("hide"),"hidden");a.equal(do_("lure"),"carried-knock");
  a.equal(do_("travel","bay"),"entered");a.equal(do_("seal",correct),"opened");
  a.equal(do_("travel","hall"),"entered");a.equal(do_("travel","plate"),"entered");
  a.equal(do_("proof"),"filed");
  a.equal(do_("travel","hall"),"entered");a.equal(do_("travel","bay"),"entered");
  a.equal(do_("travel","threshold"),"entered");
 }
});

test("a recess return has a bounded input window, not an instant caught frame",()=>{
 const s={...m.fresh(),room:"recess",cap:true,collar:true,wear:true,mark:true},
   e=m.agent({room:"bay",position:m.pos.bay});
 a.equal(m.action(s,e,"travel","bay",null),"entered");
 a.equal(s.arrival,m.entryWindow);
 for(let i=0;i<12;i++)m.advance(s,e,.1,{paused:true});
 a.equal(s.arrival,m.entryWindow);
 for(let i=0;i<4;i++)a.equal(m.advance(s,e,.1).recovered,false);
 const left=s.arrival;
 m.action(s,e,"lamp","dark",0);m.action(s,e,"lamp","watch",0);
 a.equal(s.arrival,left,"lamp changes do not renew the interval");
 a.equal(m.advance(s,e,.1).recovered,false);
 a.equal(m.advance(s,e,.1).recovered,true,"idling does not give immunity");
 a.ok(s.cap&&s.collar&&s.mark&&s.wear);
 a.equal(s.room,"threshold");a.equal(s.arrival,0);
});
