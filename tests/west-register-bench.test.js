"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),W=require("../src/engine/WestRegisterBench");
test("the same five report editions require a late strip, matching clock and prior wall correction",()=>{
  const ids=new Set();
  for(let seed=0;seed<5;seed++){
    const list=W.strips(seed),late=list.filter(x=>x.minute>16),s=W.restore();
    a.equal(late.length,1);ids.add(late[0].strip);
    for(const v of list){
      const [hr,min]=v.reading.split(":").map(Number);
      a.equal((hr-8)*60+min-v.rate,v.minute);
      for(const dial of W.settings){
        const p={test:v.strip,dial};
        a.equal(W.check(p,list,false),"wall");
        a.equal(W.check(p,list,true),v===late[0]?dial===17?"file":"time":"late");
      }
    }
    for(let i=0;i<3;i++)W.act(s,"dial");a.equal(s.dial,16);
    a.equal(W.check(s,list,true),"empty");
    W.act(s,late[0].strip);W.act(s,"dial");a.equal(W.check(W.restore(s),list,true),"file");
    W.act(s,late[0].strip);a.equal(s.test,null);
  }
  a.equal(ids.size,5);
  a.deepEqual(W.restore({test:"ZZ",dial:"8:17"}),{test:null,dial:16});
});
