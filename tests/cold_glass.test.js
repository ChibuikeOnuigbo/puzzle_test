"use strict";
const test=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/ColdGlass");
function withFit(e){
 const s=M.fresh();
 for(let piece=0;piece<4;piece++)for(let offset=0;offset<4;offset++)for(const flip of [true,false]){
  const q={...s,piece,offset,flip};
  if(M.fit(e,q))return q;
 }
 throw Error("no fit");
}
test("exactly one copper part (sometimes symmetrical) seats for each constructed guide",()=>{
 for(let i=0;i<64;i++){
  const e=M.edition(i),found=withFit(e);
  const valid=new Set();
  for(let piece=0;piece<4;piece++)for(let offset=0;offset<4;offset++)for(const flip of [true,false]){
    const s={piece,offset,flip};
    if(M.fit(e,s))valid.add(piece);
  }
  a.deepEqual([...valid],[found.piece]);
 }
});
test("a real drip direction and a reverse viewpoint are both necessary",()=>{
 for(let i=0;i<64;i++){
  const e=M.edition(i),s=withFit(e),doIt=(k,n)=>M.act(e,s,k,n);
  a.equal(doIt("seat"),"seated");
  doIt("side",0);doIt("feed",1-e.feed);
  a.equal(doIt("wipe",e.dry),"no-cloth");
  doIt("cloth");
  a.equal(doIt("wipe",e.dry),"other-side");
  doIt("side",1);
  a.equal(doIt("wipe",7-e.dry),"flow");
  a.equal(doIt("keep"),"unchanged");
  doIt("feed",e.feed);
  a.equal(M.fogMask(s)[e.dry],"protected");
  a.equal(doIt("wipe",7-e.dry),"marked");
  a.equal(doIt("keep"),"unchanged");
  doIt("side",0);a.equal(doIt("wipe",e.dry),"marked");
  a.equal(doIt("keep"),"filed");
  a.deepEqual(M.restore(e,s),s);
 }
});
test("snags and wrong wetting never take the copper out of reach or credit forged play",()=>{
 const e=M.edition(33),s=withFit(e),index=s.piece;
 s.offset=(s.offset+1)%4;
 a.equal(M.act(e,s,"seat"),"catches");
 a.equal(s.piece,index);
 let view=withFit(e);
 M.act(e,view,"seat");M.act(e,view,"feed",e.feed);
 a.equal(M.act(e,view,"remove"),"removed");
 a.equal(view.piece,index);a.equal(view.wet,null);
 a.equal(M.restore(e,{...view,clear:3,filed:true}).filed,false);
});

test("the draft pane keeps its state geometry and omits external texture retrieval on Low",()=>{
 const {runInNewContext}=require("node:vm"),fs=require("node:fs");
 const A=runInNewContext(fs.readFileSync("js/cold-glass-art.js","utf8")+"\nColdGlassArt",{ColdGlass:M});
 const e=M.edition(29),s=withFit(e);M.act(e,s,"seat");M.act(e,s,"feed",e.feed);
 const low=A.pane(e,s,"low"),high=A.pane(e,s,"high");
 a.doesNotMatch(low,/<image /);a.match(high,/art\/wet-fixtures\/bath-glazed-high.webp/);
 a.equal((low.match(/data-cold-film="protected"/g)||[]).length,1);
 a.equal((high.match(/data-cold-film="protected"/g)||[]).length,1);
 a.equal((low.match(/data-cold-drip/g)||[]).length,0);
 a.ok((high.match(/data-cold-drip/g)||[]).length>0);
 a.match(low,/data-cold-pane="0"/);M.act(e,s,"side",1);a.match(A.pane(e,s,"low"),/data-cold-pane="1"/);
});
