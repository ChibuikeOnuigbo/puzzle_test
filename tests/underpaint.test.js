"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),U=require("../src/engine/Underpaint");
test("all 576 editions have unique intersection and the glass uses the actual mirror order",()=>{
 const known=new Set();
 for(let n=0;n<576;n++){
   const e=U.edition(n);
   known.add(JSON.stringify(e));
   a.equal(new Set(e.pose).size,4);a.deepEqual([...e.pose].reverse(),e.back);
   a.equal(new Set(e.shiny).size,2);a.equal(new Set(e.missing).size,2);
   a.deepEqual(e.shiny.filter(i=>e.missing.includes(i)),[e.falseId]);
 }
 a.equal(known.size,576);
});
test("a reversible wipe needs clues and the cloth; wrong paint stays set and a partial wipe saves",()=>{
 const e=U.edition(171),s=U.fresh(),studio="underpaintstudio",glass="underpaintglass",i=e.falseId;
 a.equal(U.act(s,e,studio,"wash",i),"dry");
 a.equal(U.act(s,e,studio,"rag"),"ignored");
 a.equal(U.act(s,e,glass,"rag"),"rag");
 a.equal(U.act(s,e,studio,"wash",i),"unbacked");
 a.equal(U.act(s,e,glass,"glass"),"glass");
 a.equal(U.act(s,e,studio,"wash",i),"noedge");a.equal(U.act(s,e,studio,"lamp"),"light");
 a.equal(U.act(s,e,studio,"wash",(i+1)%4),"set");a.equal(s.wipes,0);
 a.equal(U.act(s,e,studio,"wash",i),"wipe");a.deepEqual(U.restore(s,e),s);
 a.equal(U.act(s,e,studio,"lamp"),"dark");a.equal(U.act(s,e,studio,"lamp"),"light");
 a.equal(U.act(s,e,studio,"wash",i),"filed");
 a.equal(U.act(s,e,studio,"wash",i),"ignored");a.deepEqual(U.restore(s,e),s);
 a.equal(U.restore({...s,glass:false},e).filed,false);
 a.equal(U.restore({...s,trace:-1},e).filed,false);
});
