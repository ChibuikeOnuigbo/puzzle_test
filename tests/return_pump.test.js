"use strict";
const {test}=require("node:test");
const a=require("node:assert/strict");
const R=require("../src/engine/ReturnPump");
const P=R.PUMP,B=R.BELL,L=R.LEDGER;
test("one and only one complete routing pair works in every edition",()=>{
  const layouts=new Set();
  for(let seed=0;seed<1000;seed++){
    const {order,feed,head}=R.evidence(seed);
    a.equal(new Set(order).size,3);
    layouts.add(order.join("")+feed);
    let winners=0;
    for(let inlet=0;inlet<3;inlet++)for(let outlet=0;outlet<3;outlet++){
      const s={...R.fresh(),parts:3,assembled:true,bell:true,map:true,inlet,outlet};
      const res=R.use(s,P,"stroke",null,seed);
      const valid=inlet===feed&&outlet===head;
      a.equal(s.primed,valid);a.equal(R.linked(s,B,P),valid);
      if(res==="primed")winners++;
    }
    a.equal(winners,1);
  }
  a.equal(layouts.size,18);
});
test("inspection is free, three committed failures can always be bled, and proof requires a real crossing",()=>{
  const s=R.fresh(), seed=8, e=R.evidence(seed);
  const use=(r,k,v)=>R.use(s,r,k,v,seed);
  a.equal(use(P,"stroke"),"incomplete");
  a.equal(use(P,"file"),"ignored");
  a.equal(use(P,"fit"),"ignored");
  a.equal(use(P,"bell"),"ignored");
  a.equal(use(B,"bell"),"read");
  a.equal(use(P,"map"),"read");
  a.equal(use(P,"handle"),"handle");
  a.equal(use(P,"gasket"),"gasket");
  a.equal(use(P,"fit"),"fit");
  use(P,"inlet",e.feed);use(P,"outlet",(e.head+1)%3);
  for(const result of ["wrong","wrong","held"])a.equal(use(P,"stroke"),result);
  a.equal(use(P,"outlet",e.head),"held");
  a.equal(use(L,"bleed"),"ignored");
  a.ok(R.linked(s,P,L)&&R.linked(s,L,P));
  a.equal(R.linked(s,P,B),false);
  const saved=JSON.parse(JSON.stringify(s));
  a.equal(R.use(saved,P,"bleed",null,seed),"bled");
  a.ok(saved.parts===3&&saved.map&&saved.bell&&saved.assembled);
  R.use(saved,P,"outlet",e.head,seed);
  a.equal(R.use(saved,P,"stroke",null,seed),"primed");
  a.ok(R.linked(saved,P,B)&&R.linked(saved,B,P));
  a.equal(R.use(saved,B,"file",null,seed),"ignored");
  a.equal(R.use(saved,P,"file",null,seed),"filed");
  a.equal(R.use(saved,P,"file",null,seed),"ignored");
});
