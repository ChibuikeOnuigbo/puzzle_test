"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),M=require("../src/engine/CreasedAddress");
const goal=(e,s)=>{M.act(e,s,"stock",e.stock);if(e.reverse)M.act(e,s,"turn");M.act(e,s,"x",e.x);M.act(e,s,"y",e.y);M.act(e,s,"foldX");M.act(e,s,"foldY");};
test("all fifty-four visible pin patterns and all orientations have one physical fit",()=>{
 const patterns=new Set();
 for(let seed=0;seed<54;seed++){
  const e=M.edition(seed),matches=[];
  patterns.add(M.stampKey(e.witness));
  for(let stock=0;stock<3;stock++)for(let reverse=0;reverse<2;reverse++)for(let x=0;x<3;x++)for(let y=0;y<3;y++){
   const witness=M.stamps(stock,!!reverse,x,y,Math.PI,Math.PI);
   if(M.stampKey(witness)===M.stampKey(e.witness))matches.push({stock,reverse:!!reverse,x,y});
  }
  a.deepEqual(matches,[{stock:e.stock,reverse:e.reverse,x:e.x,y:e.y}]);
 }
 a.equal(patterns.size,54);
});
test("visiting stock, using both creases and individually seating three pins are necessary and reversible",()=>{
 for(let n=0;n<120;n++){
  const e=M.edition(n),s=M.fresh();
  a.equal(M.act(e,s,"press"),"empty");
  a.equal(M.act(e,s,"take"),"nothing");
  goal(e,s);a.equal(M.act(e,s,"press"),"witness");
  M.act(e,s,"observe");a.equal(M.act(e,s,"press"),"pressed");
  a.equal(M.act(e,s,"lift"),"lifted");
  M.act(e,s,"x",(e.x+1)%3);a.equal(M.act(e,s,"press"),"open");
  M.act(e,s,"foldX");M.act(e,s,"foldY");a.equal(M.act(e,s,"press"),"catch");
  M.act(e,s,"x",e.x);M.act(e,s,"foldX");M.act(e,s,"foldY");
  a.equal(M.act(e,s,"press"),"pressed");
  a.equal(M.act(e,s,"take"),"filed");
  a.deepEqual(M.restore(e,s),s);
  a.equal(M.restore(e,{...s,reverse:!s.reverse}).filed,false);
 }
});
test("hinge distances stay rigid across the paper while the visible form folds through space",()=>{
 for(let sample=0;sample<93;sample++){
  const x=sample%3,y=Math.floor(sample/3)%3,s={x,y};
  const spans=M.quadrants(s,0,0).map(({corners})=>corners.map((p,j)=>Math.hypot(...p.map((v,k)=>v-corners[(j+1)%4][k]))));
  const moving=M.quadrants(s,sample%2?0.75*Math.PI*(sample%7)/6:Math.PI,sample%2?0:(sample%9)*Math.PI/8).map(({corners})=>corners.map((p,j)=>Math.hypot(...p.map((v,k)=>v-corners[(j+1)%4][k]))));
  const ordered=list=>list.map(d=>d.map(n=>n.toFixed(5)).join("/")).sort();
  // The z-axis remains a rigid rotated plane; the four quadrants sort in depth.
  a.deepEqual(ordered(moving),ordered(spans));
 }
});
