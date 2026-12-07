"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const frames=require("../src/engine/BellKeeperFrames"),Rules=require("../src/engine/BellExchange"),Actors=require("../src/engine/BellExchangeActors");
test("eight viewing directions and four stride phases select all 32 unique cells",()=>{
 const e={position:{x:0,z:0}};frames.restore(e,{facing:0});
 const used=new Set();
 for(let i=0;i<8;i++){
   const rad=i*Math.PI/4,view={x:Math.sin(rad),z:Math.cos(rad)};
   for(let k=0;k<4;k++){
     e.stride=(k+.13)/4.6;
     const f=frames.index(view,e);used.add(f);
     a.equal(frames.pose(f).dir,i);a.equal(frames.pose(f).phase,k);
   }
 }
 a.equal(used.size,32);
 a.ok(frames.pose(0).look>0&&frames.pose(16).look<0);
});
test("the keeper faces actual travel; a torch hold saves and restores the same stride",()=>{
 const s=Rules.fresh(),e=Actors.spawn(s),view={x:0,z:.08};
 const aimed={yaw:Math.PI/2,lamp:true},lookAway={yaw:Math.PI,lamp:true};
 const initial=Actors.store(e);a.equal(Actors.tick(s,e,.11,aimed).frozen,true);
 a.equal(e.stride,initial.stride);a.equal(e.facing,initial.facing);
 for(let i=0;i<4;i++)Actors.tick(s,e,.05,lookAway);
 a.ok(e.position.x<initial.position.x);
 a.ok(e.stride>0);
 a.ok(e.facing<0,"the carrier moves toward the tower to the west");
 a.equal(Actors.tick(s,e,.05,aimed).frozen,true);
 const index=frames.index(view,e),held=Actors.store(e);
 for(let i=0;i<18;i++)Actors.tick(s,e,.05,aimed);
 a.equal(e.stride,held.stride);a.equal(e.facing,held.facing);
 const loaded=Actors.spawn(s,Actors.store(e));
 a.equal(frames.index(view,loaded),index);a.equal(loaded.stride,e.stride);
});
