"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const M=require("../src/engine/RepairRoom");
function prepared(seed){
  const s=M.fresh();
  for(const id of ["left","right","jaw"])assert.equal(M.act(s,"repairrack",id,seed),"taken");
  assert.equal(M.act(s,"repairbench","fit",seed),"fitted");
  assert.equal(M.act(s,"repairbench","press",seed),"unready");
  for(const id of ["imprint","lip"])assert.equal(M.act(s,"repairwall",id,seed),"seen");
  return s;
}
test("independent traces identify exactly one rotational fit in each edition",()=>{
  const layouts=new Set();
  for(let n=0;n<512;n++){
    const seed="code"+n,e=M.edition(seed);
    layouts.add(JSON.stringify(e));
    let k=0,left=0,up=0;
    for(let a=0;a<4;a++)for(let b=0;b<4;b++){
      const s={a,b},m=M.checks(s,seed);
      if(m.imprint)left++;
      if(m.crown)up++;
      if(m.imprint&&m.crown)k++;
    }
    assert.equal(k,1);assert.equal(left,4);assert.equal(up,4);
  }
  assert.equal(layouts.size,16);
});
test("cannot skip the traces, both panels or lining, and dry-fitting carries no strike",()=>{
  const seed="82573",s=M.fresh();
  assert.equal(M.act(s,"repairbench","fit",seed),"unready");
  assert.equal(M.act(s,"repairrack","left",seed),"taken");
  assert.equal(M.act(s,"repairbench","fit",seed),"unready");
  Object.assign(s,prepared(seed));
  const e=M.edition(seed);
  for(let n=0;n<12;n++){
    M.act(s,"repairbench","a",seed);M.act(s,"repairbench","b",seed);
    assert.equal(s.strikes,0);
  }
  while(M.port(0,3,s.a)!==e.outerA||M.port(0,0,s.a)!==e.crownA)M.act(s,"repairbench","a",seed);
  while(M.port(1,1,s.b)!==e.outerB||M.port(1,0,s.b)!==e.crownB)M.act(s,"repairbench","b",seed);
  assert.equal(M.act(s,"repairbench","press",seed),"noise");
  assert.equal(s.opened,false);
  assert.equal(M.act(s,"repairbench","pad",seed),"lined");
  assert.equal(M.act(s,"repairbench","press",seed),"opened");
});
test("alert has an unconditional safe exit, reloaded recovery, and a letter return",()=>{
  const seed="283",s=prepared(seed),e=M.edition(seed),home=M.home;
  for(let n=1;n<=3;n++){
    assert.equal(M.act(s,"repairbench","press",seed),"noise");
    assert.equal(s.strikes,n);
  }
  const saved=JSON.parse(JSON.stringify(s));
  assert.equal(M.act(saved,"repairbench","press",seed),"listening");
  assert.equal(M.linked("repairbench",home,saved),true);
  assert.equal(M.linked("repairbench","repairletter",saved),false);
  assert.equal(M.linked("repairbench","repairscreen",saved),true);
  assert.equal(M.act(saved,"repairscreen","cover",seed),"passed");
  assert.equal(saved.strikes,0);
  assert.equal(saved.fitted,true);
  M.act(saved,"repairbench","pad",seed);
  while(M.port(0,3,saved.a)!==e.outerA||M.port(0,0,saved.a)!==e.crownA)M.act(saved,"repairbench","a",seed);
  while(M.port(1,1,saved.b)!==e.outerB||M.port(1,0,saved.b)!==e.crownB)M.act(saved,"repairbench","b",seed);
  assert.equal(M.act(saved,"repairbench","press",seed),"opened");
  assert.equal(M.linked("repairbench","repairletter",saved),true);
  assert.equal(M.linked("repairletter",home,saved),true);
  assert.equal(M.linked(home,"repairletter",saved),false);
  assert.equal(M.act(saved,"repairletter","file",seed),"filed");
  assert.equal(M.act(saved,"repairletter","file",seed),"ignored");
  assert.equal(M.linked(home,"repairletter",saved),true);
});
test("saved fields cannot put markup in the scene or bypass precedence",()=>{
  assert.deepEqual(M.restore(null),M.fresh());
  const broken=M.restore({left:"false",fitted:true,pad:true,opened:true,filed:true,a:"1",b:4,strikes:'2" onload="'});
  assert.deepEqual(broken,M.fresh());
  assert.equal(M.restore({strikes:99}).strikes,3);
  for(const seed of [32,54,"189"]){
    const s=prepared(seed),e=M.edition(seed);
    while(M.port(0,3,s.a)!==e.outerA||M.port(0,0,s.a)!==e.crownA)M.act(s,"repairbench","a",seed);
    while(M.port(1,1,s.b)!==e.outerB||M.port(1,0,s.b)!==e.crownB)M.act(s,"repairbench","b",seed);
    M.act(s,"repairbench","pad",seed);
    assert.equal(M.act(s,"repairbench","press",seed),"opened");
    assert.equal(M.act(s,"repairletter","file",seed),"filed");
    assert.deepEqual(M.restore(JSON.parse(JSON.stringify(s))),s);
  }
});
