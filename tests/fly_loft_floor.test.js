"use strict";
const test=require("node:test"),a=require("node:assert/strict"),F=require("../src/engine/FlyLoftFloor");
const close=(x,y)=>Math.abs(x-y)<.001;
function follow(p,dx,dz,steps,options){
 for(let i=0;i<steps;i++){
   const q=F.move(p,dx,dz,options);a.ok(Math.abs(q.y-p.y)<=.2251);p=q;
 }return p;
}
test("lower and upper actors can occupy the same xz but never change storeys through a slab",()=>{
 const x=.85,z=2.06,lo=F.land({x,y:0,z},x,z),hi=F.land({x,y:F.deck.y,z},x,z);
 a.equal(lo.support,"floor");a.equal(hi.support,"mezzanine");
 a.notEqual(lo.y,hi.y);a.equal(F.occluded({...lo,y:1.52},{...hi,y:hi.y+1.52}),true);
 const lower=follow(lo,.039,0,22),upper=follow(hi,-.039,0,20);
 a.equal(lower.y,0);a.equal(upper.y,F.deck.y);
});
test("1,000 stepped traversals, carried actor radii and no fall through side guards",()=>{
 for(let i=0;i<1000;i++){
   const x=-2.32+(i*113%997)/997*.52, r=.159+(i*31%22)*.002,
     u=.106+(i*31%19)*.006;
   let p={x,z:-3.2,y:0};
   p=follow(p,0,u,Math.ceil(5.7/u),{r});a.equal(p.support,"mezzanine");
   p=follow(p,.078,0,29,{r});a.equal(p.y,F.deck.y);
   const at=p;for(let j=0;j<42;j++)p=F.move(p,.109,-.007,{r});
   a.ok(p.x<F.deck.x1&&p.y===F.deck.y);a.ok(at.x<p.x);
   p=follow(p,(x-p.x)/60,0,60,{r});a.ok(close(p.x,x));
   p=follow(p,0,-u,Math.ceil(6.2/u),{r});
   a.equal(p.support,"floor");a.ok(p.z<-2.6);
 }
});
test("oversized steps and side shortcuts cannot pop through to another floor",()=>{
 const near={x:1.49,y:0,z:1.19}, p=F.move(near,0,2.55);a.deepEqual(p,near);
 const high=F.land({x:2.28,z:2.83,y:F.deck.y},2.28,2.83);
 a.ok(high);const stopped=follow(high,0,.074,10);
 a.ok(close(stopped.y,F.deck.y));a.ok(stopped.z<=3.068-F.radius+.004);
 const blocked=follow({x:-.91,y:0,z:-.63},-.08,0,17);
 a.ok(blocked.x>-1.387);
 assertNoOpaqueShortcut();
});
function assertNoOpaqueShortcut(){
 a.equal(F.occluded({x:-.4,y:1.53,z:-1.37},{x:-.4,y:1.53,z:1.09}),true);
 a.equal(F.occluded({x:.8,y:1.57,z:-1.5},{x:.8,y:1.61,z:1.09}),false);
 a.equal(F.occluded({x:-2.04,y:3.90,z:1.48},{x:-2.03,y:3.90,z:2.11}),false);
}
