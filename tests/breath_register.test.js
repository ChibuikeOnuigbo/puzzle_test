"use strict";
const {test}=require("node:test");
const a=require("node:assert/strict");
const m=require("../src/engine/BreathRegister");
test("1,000 seeds guarantee a readable false echo, one true passage and an independent safe exit",()=>{
  for(let seed=0;seed<1000;seed++){
    const d=m.layout(seed),s=m.fresh(),act=(r,id,v)=>m.operate(s,r,id,v,seed);
    a.equal(d.rows.filter(r=>m.portOk(d,r)).length,1);
    a.equal(d.rows.map((_r,i)=>m.signal(d,1-d.sleeve,i)).filter(r=>m.portOk(d,r)).length,0);
    a.deepEqual(m.exits(s,"register"),["floor"]);
    a.equal(act("register","seal",0),"unready");
    a.equal(act("floor","mouth"),"mouth");a.equal(act("ward","reed"),"reed");
    a.equal(act("floor","join"),"coupled");a.equal(act("ward","trace"),"traced");
    a.equal(act("floor","feeder"),"feeder");a.equal(act("register","turn",d.sleeve),"turned");
    const falseEcho=d.rows.findIndex(r=>r.rebound===d.witness&&r.tether==="together");
    const correct=d.rows.findIndex(r=>m.portOk(d,r));
    a.equal(act("register","seal",correct),"unheard");
    a.deepEqual(act("register","pulse",falseEcho),d.rows[falseEcho]);
    a.equal(act("register","seal",falseEcho),"false-return");
    a.equal(act("register","seal",falseEcho),"false-return");
    a.equal(act("register","seal",falseEcho),"held");
    a.deepEqual(m.exits(s,"register"),["floor"]);
    a.deepEqual(m.exits(s,"floor"),["home","ward","register"]);
    a.equal(act("register","pulse",correct),"held");
    a.equal(act("floor","bleed"),"released");
    a.deepEqual(act("register","pulse",correct),d.rows[correct]);
    a.equal(act("register","seal",correct),"sealed");
    a.deepEqual(m.exits(s,"register"),["floor","quietward"]);
    a.equal(act("register","proof"),"ignored");
    a.equal(act("quietward","proof"),"filed");
  }
});
test("visible trace distinguishes the true rebound from the similar false one without color",()=>{
  const {frame}=require("../js/breath-register-art");
  for(let seed=0;seed<32;seed++){
    const d=m.layout(seed);
    const real=d.rows.find(r=>m.portOk(d,r)), mimic=d.rows.find(r=>r.rebound===d.witness&&r!==real);
    const x=frame(real), y=frame(mimic);
    a.match(x,/Feeder stays still; the near tether moves after the pulse/);
    a.match(y,/Feeder beats; the near tether moves with the pulse/);
    a.notEqual((x.match(/data-tether-trace d="([^"]+)/)||[])[1],(y.match(/data-tether-trace d="([^"]+)/)||[])[1]);
    a.equal(frame({...real,rebound:"<img>"}),"");
  }
});
