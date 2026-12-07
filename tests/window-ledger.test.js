"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),W=require("../src/engine/WindowLedger");
test("each edition has one upper/lower count and no valid zero or noninteger count",()=>{
 const counts=new Set(),kinds=new Set();
 for(let i=0;i<1000;i++){
   const rows=W.edition(i);
   a.equal(rows.length,2);
   for(const r of rows){a.equal(r.length,3);for(const k of r)kinds.add(k);}
   const actual=rows.map(W.count);
   counts.add(actual.join(","));
   let hits=0;
   for(let a=0;a<=3;a++)for(let b=0;b<=3;b++)if(W.match(rows,[a,b]))hits++;
   a.equal(hits,1);
   a.equal(W.match(rows,actual),true);
   for(const invalid of [[],[0,0],[1.5,2],["1","2"],null])a.equal(W.match(rows,invalid),false);
 }
 a.equal(counts.size,9);
 a.deepEqual([...kinds].sort(),["brick","glass","paint"]);
});
