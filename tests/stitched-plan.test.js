"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),D=require("../src/engine/StitchedPlan"),eq=(a,b)=>String(a)===String(b);
test("all plan editions have one non-overlapping arrangement of their two-hole paper strips",()=>{
 const key=new Set();
 for(let n=0;n<768;n++){
  const e=D.edition(n),s=D.state(null,e);key.add(JSON.stringify(e.target));
  for(let i=0;i<3;i++){
   const matches=[];
   for(let r=0;r<4;r++)for(let x=0;x<D.W;x++)for(let y=0;y<D.H;y++){
    const v={x,y,r};
    if(D.stamp(i,v).marks.every((m,j)=>eq(m,e.pegs[i][j])))matches.push(v);
   }
   a.deepEqual(matches,[e.target[i]]);
   a.notEqual(s.rot[i],e.target[i].r);
   const {x,y,r}=matches[0];
   while(s.rot[i]!==r)a.equal(D.adjust(s,e,"turn",i),"turned");
   a.equal(D.adjust(s,e,"put",i,x,y),"placed");
  }
  const receipt=D.adjust(s,e,"press");a.equal(receipt,"ink");
  a.equal(D.adjust(s,e,"take"),"kept");a.equal(D.state(s,e).kept,true);
 }
 a.equal(key.size,8);
});
test("blocked edges, overlap, unseated holes and forged receipts leave a reversible empty bed",()=>{
 const e=D.edition(0),s=D.state(null,e);
 a.equal(D.adjust(s,e,"press"),"loose");
 a.equal(D.adjust(s,e,"take"),"");
 a.equal(D.adjust(s,e,"put",0,D.W-1,0),"blocked");
 s.rot=[0,1,0];
 a.equal(D.adjust(s,e,"put",0,0,0),"placed");
 a.equal(D.adjust(s,e,"put",1,0,0),"blocked");
 a.equal(D.adjust(s,e,"put",1,3,0),"placed");
 a.equal(D.adjust(s,e,"put",2,3,3),"placed");
 a.equal(D.adjust(s,e,"press"),"miss");
 a.equal(D.state({...s,ink:true,kept:true},e).kept,false);
 a.equal(D.adjust(s,e,"lift",2),"lift");
 a.ok(D.links(D.office,D.parent,false)&&D.links(D.room,D.office,false));
});
