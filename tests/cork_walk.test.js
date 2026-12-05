"use strict";
const a=require("node:assert/strict");
const {test}=require("node:test");
const W=require("../src/engine/CorkWalk");
test("two banks each have one and only one tread clear of the damp marks",()=>{
  for(let seed=0;seed<1000;seed++){
    const rows=W.layout(seed);
    a.notEqual(rows[0].marked,rows[1].marked);
    for(const e of rows){
      a.equal(new Set(e.routes).size,3);
      a.deepEqual(e.routes.filter(v=>!(v&e.marked)),[e.quiet]);
    }
  }
});
test("pressure is committed only, three strikes recover without loss, and both graph edges remain",()=>{
  const s=W.fresh(), code=3058;
  const move=(room,action,i)=>W.use(s,room,action,i,code);
  a.equal(move(W.RUN,"tread",0),"unready");
  a.equal(s.alert,0);
  a.equal(move(W.RUN,"proof"),"ignored");
  a.equal(move(W.BENCH,"shoe"),"shoe");
  a.equal(move(W.RUN,"cork"),"cork");
  a.equal(move(W.BENCH,"fit"),"fitted");
  a.equal(move(W.BENCH,"imprint"),"marked");
  const first=W.layout(code)[0],wrong=first.routes.findIndex(r=>r&first.marked);
  for(const res of ["noise","noise","held"])a.equal(move(W.RUN,"tread",wrong),res);
  a.equal(s.alert,3);
  a.ok(W.linked(W.RUN,W.BENCH)&&W.linked(W.BENCH,W.HOME));
  a.equal(move(W.RUN,"hide"),"checking");
  a.equal(move(W.RUN,"tread",0),"covered");
  a.equal(move(W.RUN,"stand"),"out");
  a.equal(s.alert,3,"leaving early is not free protection");
  a.equal(move(W.RUN,"hide"),"checking");
  a.equal(move(W.RUN,"yield"),"passed");a.equal(move(W.RUN,"stand"),"out");
  a.ok(s.fit&&s.print&&s.parts===3);
  for(const [i,e] of W.layout(code).entries())
    a.equal(move(W.RUN,"tread",e.routes.indexOf(e.quiet)),i?"across":"quiet");
  a.equal(move(W.RUN,"proof"),"filed");
  a.equal(move(W.RUN,"proof"),"ignored");
});
