"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const D=require("../src/engine/DressersDouble"),Q=require("../scripts/qa/dresser-recovery");
test("all 36 Dresser editions can escape via ordinary travel or finish from every reachable state",()=>{
 const m=Q.audit();
 a.equal(m.editions,36);a.ok(m.finite.states>7000);
 a.equal(m.finite.notWalkable,0);a.equal(m.finite.cannotFile,0);a.equal(m.finite.saveFaults,0);
 a.equal(m.random.seeds,1000);a.equal(m.random.actions+m.random.walks,160000);
 a.ok(m.random.misfeeds>100&&m.random.misfeedClears>100&&m.random.saveRestores>10000);
});
test("recovery checker detects a stranded wrong feed and a bad restore",()=>{
 const broken={...D,visit(s,...args){return s.tray!=="crease-loft"&&D.visit(s,...args);},
   act(s,e,r,v,d){return s.tray==="crease-loft"?"ignore":D.act(s,e,r,v,d);},
   restore(s,e){return {...D.restore(s,e),seen:0};}};
 const m=Q.assess(4120,broken);
 a.ok(m.notWalkable>0);a.ok(m.cannotFile>0);a.ok(m.saveFaults>0);
});
