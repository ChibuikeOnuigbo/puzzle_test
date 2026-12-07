"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),A=require("../js/orchard-watcher-art");
test("both boots stay down where the actor is planted; the swing is asymmetric",()=>{
 for(let i=0;i<360;i++){
  const p=A.gait(i/360);
  a.ok(p.feet.some(f=>f.planted));
  for(const f of p.feet)if(f.planted)a.equal(f.rise,0);
 }
 const peak=[-1,1].map(n=>Math.max(...Array.from({length:100},(_,i)=>A.gait(i/100).feet.find(f=>f.n===n).rise)));
 a.ok(peak[0]>0&&peak[0]<peak[1]);
});
test("stance world travel cancels local sole drift during a planted step",()=>{
 const s0=A.gait(.15).feet[0],s1=A.gait(.24).feet[0];
 a.ok(s0.planted&&s1.planted);
 a.ok(Math.abs(s0.d-s1.d-.09*A.cycle*144/1.95)<1e-8);
});
test("ten gait frames in eight directions; fixed distance and reduced motion are deterministic",()=>{
 for(let i=0;i<8;i++){
  const theta=i/8*2*Math.PI;
  a.equal(A.frame(theta,0,false),i);
  a.equal(A.frame(theta,9.7,true),i);
  const sequence=Array.from({length:10},(_,s)=>A.frame(theta,(s+.5)*A.cycle/10));
  a.equal(new Set(sequence).size,10);
  a.equal(A.frame(theta,.54),A.frame(theta,.54));
 }
});
test("head and boots remain within the sprite and furthest water mask in all tiers",()=>{
 for(const q of ["high","medium","low"])for(let i=0;i<8*(A.stepCount+1);i++){
   const rows=A.model(i,q),f=rows.flatMap(r=>r.pts);
   a.ok(f.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<104&&y>=0&&y<144));
   a.ok(f.some(([,y])=>y>140)&&f.some(([,y])=>y<6));
 }
 a.notEqual(A.svg(10,"high"),A.svg(10,"low"));
 a.notEqual(A.svg(0,"high"),A.svg(4,"high"));
});
test("the side views retain solid shoulder caps, mask depth, and calf panels",()=>{
 for(const direction of [2,6]){
  const rows=A.model(direction,"high").filter(r=>!r.line);
  for(const [y0,y1,width] of [[4,33,11],[46,77,23],[108,136,9]]){
   const f=rows.filter(r=>r.pts.some(([,y])=>y>=y0&&y<=y1)).flatMap(r=>r.pts);
   a.ok(f.length>0);
   const x=f.map(([x])=>x);
   a.ok(Math.max(...x)-Math.min(...x)>=width,"profile cannot collapse to a line");
  }
 }
});
test("the cowl and collar physically connect at the side on all stance frames",()=>{
 for(const angle of [2,6]) for(let frame=0;frame<=A.stepCount;frame++){
   const model=A.model(angle+8*frame,"high").filter(r=>!r.line);
   for(let y=29.5;y<37.5;y++){
     const spread=model.map(({pts})=>pts.flatMap(([x1,y1],i)=>{
       const [x2,y2]=pts[(i+1)%pts.length];
       return (y1>y)!==(y2>y)?[x1+(x2-x1)*(y-y1)/(y2-y1)]:[];
     }).sort((x,y)=>x-y)).some(xs=>xs.length>=2&&xs.at(-1)-xs[0]>4);
     a.ok(spread,"no detached gap between coat and mask");
   }
 }
});
