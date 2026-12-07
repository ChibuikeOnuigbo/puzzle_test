const assert=require("node:assert/strict"),M=require("../src/engine/StoneStayed");
const test=require("node:test");
test("24 unique stone editions allow wrong fits, reload and the dry refuge",()=>{
const used=new Set();
for(let seed=0;seed<512;seed++){
 const e=M.edition(seed);let state=M.restore(e,null);
 used.add(JSON.stringify(e));
 const step=(verb,a,expected,room=M.room.bench)=>{
  const r=M.act(e,state,room,verb,a);assert.equal(r.why,expected);state=M.restore(e,JSON.parse(JSON.stringify(r.s)));
 };
 step("pin",null,"misaligned");
 assert.equal(M.routes(M.room.bench,M.room.cutaway,true,state,e),true);
 assert.equal(M.routes(M.room.bench,M.room.refuge,true,state,e),false);
 let turns=0;
 for(const slot of [0,1]){
  const want=e.pockets[slot],incorrect=e.tiles.find(t=>!e.pockets.includes(t.id)).id;
  step("choose",incorrect,"lift");step("fit",slot,"snag");step("choose",want,"lift");
  if(e.tiles[want].notch!==e.notches[slot]){step("fit",slot,"snag");step("flip",null,"turn");turns++;}
  step("fit",slot,"seat");
 }
 assert.equal(turns,1);
 step("pin",null,"locked");step("water",null,"wet-line");step("follow",e.side^1,"drip");step("follow",e.side,"dry-way");
 assert.equal(M.routes(M.room.bench,M.room.refuge,true,state,e),true);
 step("evidence",null,"kept",M.room.refuge);assert.equal(state.proof,true);
}
assert.equal(used.size,24);
});
