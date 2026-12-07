"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),D=require("../src/engine/WaitingPlatform");
const v=(x,z,y=1.56)=>({x,z,y,eyeY:y,yaw:0,pitch:0,lamp:true,aspect:1.7});
test("either screen position has a physical return and a different unobstructed route",()=>{
 const s=D.fresh({}),paths=[];
 for(const n of [0,1]){
  s.stops=n;
  const graph=D.pads.map((p,i)=>D.pads.map((b,j)=>i!==j&&D.walk(s,p,b)));
  const seen=new Set([0]),stack=[0];
  while(stack.length){const from=stack.shift();for(const [i,can] of graph[from].entries())if(can&&!seen.has(i)){seen.add(i);stack.push(i);}}
  a.equal(seen.size,D.pads.length);a.ok(seen.has(4));paths.push(graph);
  a.equal(D.floor(s,D.screen(s).x0+.5,.72),false);
 }
 a.notDeepEqual(paths[0],paths[1]);a.equal(D.links(D.room,D.parent,false),true);
 a.equal(D.links(D.parent,D.room,false),false);
});
test("the sliding screen blocks its swept rail, stops for a body, and moves between its two seats",()=>{
 const s=D.fresh({}),near=v(.22,-.61);
 const start=D.placement(s);
 s.unit.position={x:-1.1,y:1.04,z:.78};
 a.equal(D.use(s,"slide",near),"blocked");
 s.unit.position={x:1.42,y:1.04,z:2.99};
 a.equal(D.use(s,"slide",near),"sliding");
 a.equal(D.floor(s,-2.0,.73),false);
 D.tick(s,near,.10);a.ok(D.placement(s)<start&&D.placement(s)>-1.86);
 for(let i=0;i<5;i++)D.tick(s,near,.10);
 a.equal(s.stops,1);a.equal(D.placement(s),-1.86);
 a.equal(D.floor(s,.22,.73),true);
});
test("the conductor freezes in torch, turns after 2 secs, and cannot take the recording on a catch",()=>{
 const s=D.fresh({});s.grace=0;s.unit.position={x:1.5,z:2.72,y:1.05};
 const p=v(1.39,1.38);p.yaw=.079;
 const at={...s.unit.position};
 a.equal(D.tick(s,p,.1),"frozen");a.deepEqual(s.unit.position,at);
 p.lamp=false;p.yaw=Math.PI;
 for(let i=0;i<14;i++)a.equal(D.tick(s,p,.1),"creep");
 let steps=0;while(s.unit.pace==="creep"&&steps++<15)D.tick(s,p,.1);
 a.equal(s.unit.pace,"quickening");
 s.unit.position={x:1.5,z:2.76,y:1.05};
 Object.assign(p,v(2.37,2.33));a.equal(D.use(s,"take",p),"kept");
 s.unit.position={x:2.42,z:2.34,y:1.05};
 a.equal(D.tick(s,p,.1),"retreat");a.equal(s.kept,true);a.equal(s.safe,true);a.equal(D.closing(p),true);
 a.equal(D.use(s,"back",p),"exit");
});
test("a crouched player behind the real bench is shielded, not a standing runner",()=>{
 const s=D.fresh({}),p=v(2.38,-.5,.71);
 s.unit.position={x:2.36,z:1.87,y:1.05};
 a.equal(D.cover(s,p),false);s.crouched=true;a.equal(D.cover(s,p),true);
 a.equal(D.sight(s,s.unit.position,{...p,y:1.56}),true);
});
