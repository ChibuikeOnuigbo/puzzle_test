"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),B=require("../src/engine/BorrowedOutline");
test("all seeded scratch marks admit one actual silhouette and no two-lamp shortcut",()=>{
 let variety=new Set(),low=false,stand=false;
 for(let n=0;n<1000;n++){
  const e=B.edition(n);const matches=[];
  for(let i=0;i<4;i++)for(let slot=0;slot<B.slabs.length;slot++)for(const low of [true,false]){
   const s=B.restore({mask:i,slot,low},e);
   if(B.act(s,e,"shutter")==="open"){
    matches.push(s);a.equal(B.act(s,e,"file"),"filed");a.equal(B.restore(s,e).filed,true);
   }else{a.equal(B.act(s,e,"file"),"");a.equal(s.open,false);}
  }
  a.equal(matches.length,1);
  const w=matches[0];variety.add(w.mask+":"+w.slot+":"+w.low);low||=w.low;stand||=!w.low;
 }
 a.ok(variety.size>=12);a.ok(low&&stand);
});
test("point-source projection uses one real ray; ordinary walk and return are independent",()=>{
 for(const q of B.lamps)for(const p of B.slabs){
  const k={...p,y:1.30},j=B.proj(q,k);
  a.ok(Math.abs((j.x-q.x)/j.t-(k.x-q.x))<1e-9);
  a.ok(Math.abs((j.y-q.y)/j.t-(k.y-q.y))<1e-9);
 }
 const bad=B.restore({filed:true,open:true,mask:3,slot:99},B.edition(12));
 a.equal(bad.filed,false);a.equal(bad.open,false);
 a.equal(B.linked(B.home,B.room,false),false);
 a.equal(B.linked(B.room,B.home,false),true);
 a.equal(B.linked(B.room,B.wash,false),true);
 a.equal(B.linked(B.wash,B.room,false),true);
});
