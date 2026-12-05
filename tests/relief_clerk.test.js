"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const M=require("../src/engine/ReliefClerk");
function situation(seed){
  const s=M.fresh();
  assert.equal(M.act(s,"reliefwalk","signal",seed),"unready");
  assert.equal(M.act(s,"reliefstock","clips",seed),"taken");
  assert.equal(M.act(s,"reliefwalk","assemble",seed),"unready");
  assert.equal(M.act(s,"reliefstock","cloth",seed),"taken");
  assert.equal(M.act(s,"reliefwalk","assemble",seed),"assembled");
  M.act(s,"reliefrub","rub",seed);return s;
}
test("mirror and physical adjacent rail define a nontrivial safe and unsafe sweep for both bays",()=>{
  const forms=new Set();
  for(let seed=0;seed<1000;seed++){
    const s=situation(seed),e=M.edition(seed);
    forms.add(JSON.stringify(e));
    for(let crossing=0;crossing<2;crossing++){
      s.clerk=crossing;let good=0,bad=0;
      for(let p=0;p<4;p++){
        s.patrol=p;
        const now=M.current(s,seed);
        assert.equal(M.reverse(now.mark),e.bays[crossing]);
        assert.equal(Math.abs(now.bay-now.other),1);
        for(let k=0;k<3;k++){
          s.mount=k;
          assert.equal(M.maySignal(s,seed),k===now.bay&&!(now.seen&(1<<now.other)));
          if(k===now.bay){if(M.maySignal(s,seed))good++;else bad++;}
        }
      }
      assert.equal(good,2);assert.equal(bad,2);
    }
  }
  assert.equal(forms.size,96);
});
test("a spotted clerk stays in the last shelter across JSON reload, retreat and three-strike recovery",()=>{
  for(let seed=0;seed<64;seed++){
    let s=situation(seed);
    const e=M.edition(seed);
    assert.equal(M.linked("reliefwalk","reliefexit",s),false);
    M.act(s,"reliefwalk","mount-"+e.bays[0],seed);
    for(let i=0;i<4&&!M.maySignal(s,seed);i++)M.act(s,"reliefwalk","observe",seed);
    assert.equal(M.act(s,"reliefwalk","signal",seed),"crossed");
    M.act(s,"reliefwalk","mount-"+((e.bays[1]+1)%3),seed);
    for(let i=0;i<3;i++)assert.equal(M.act(s,"reliefwalk","signal",seed),"spotted");
    s=M.restore(JSON.parse(JSON.stringify(s)));
    assert.equal(s.clerk,1);assert.equal(s.rub,true);assert.equal(s.assembled,true);
    assert.equal(M.act(s,"reliefwalk","signal",seed),"halted");
    assert.equal(M.linked("reliefwalk","reliefentry",s),true);
    assert.equal(M.linked("reliefwalk","reliefshelter",s),true);
    assert.equal(M.act(s,"reliefentry","letter",seed,false),"blocked");
    assert.equal(M.act(s,"reliefentry","letter",seed,true),"remembered");
    assert.equal(M.act(s,"reliefshelter","hide",seed),"passed");
    M.act(s,"reliefwalk","mount-"+e.bays[1],seed);
    for(let i=0;i<4&&!M.maySignal(s,seed);i++)M.act(s,"reliefwalk","observe",seed);
    assert.equal(M.act(s,"reliefwalk","signal",seed),"across");
    assert.equal(M.linked("reliefwalk","reliefexit",s),true);
    assert.equal(M.linked("reliefexit","linenroom",s),true);
    assert.equal(M.act(s,"reliefexit","file",seed),"rescued");
    assert.equal(M.act(s,"reliefexit","file",seed),"blocked");
  }
});
test("malformed saved fields cannot bypass tool or actor prerequisites",()=>{
  assert.deepEqual(M.restore({clerk:2,rescued:true,mount:1,alarm:"3",patrol:-1}),M.fresh());
});
