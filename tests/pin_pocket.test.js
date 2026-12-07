"use strict";
const test=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/PinPocket");
const equality=(a,b)=>a.every((n,i)=>n===b[i]);
test("48 asymmetric punched pockets have one fit and no directly open press",()=>{
 a.equal(M.table.length,48);
 for(let i=0;i<1000;i++){
   const e=M.edition(i),pairs=[];
   for(let axis of [0,1])for(let turn=0;turn<4;turn++){
     if(equality(M.folded(e.holes,axis,turn),e.witness))pairs.push([axis,turn]);
   }
   a.equal(pairs.length,1);a.ok(pairs[0][1]>0);
   const s=M.init(e);
   a.equal(M.act(s,e,M.desk,"press"),"needs-paper");
   a.equal(M.act(s,e,M.vest,"take"),"take");
   M.act(s,e,M.desk,"fold",pairs[0][0]);a.equal(M.act(s,e,M.desk,"press"),"unfolded");
   M.act(s,e,M.desk,"close");
   for(let n=0;n<pairs[0][1];n++)M.act(s,e,M.desk,"rotate");
   a.equal(M.act(s,e,M.desk,"press"),"no-reference");
   M.visit(s,M.wall);a.equal(M.act(s,e,M.desk,"press"),"press");
   a.equal(M.act(s,e,M.desk,"record"),"record");a.ok(M.init(e,s).done);
 }
});
test("a wrong fold never consumes the sheet, and the back route always stays open",()=>{
 const e=M.edition(33),s=M.init(e,{source:true,seen:true,axis:1,closed:true});
 a.equal(M.act(s,e,M.desk,"press"),"miss");
 a.equal(M.act(s,e,M.desk,"open"),"open");a.ok(s.source);
 a.equal(M.act(s,e,M.desk,"record"),null);
 a.ok(M.link(M.home,M.vest)&&M.link(M.vest,M.home)&&M.link(M.desk,M.vest));
 a.equal(M.init(e,{axis:1,closed:true,held:true,done:true}).done,false);
});
