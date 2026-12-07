"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),D=require("../src/engine/SluiceFooting");
const P=(x,z)=>({x,z});
test("the rail, canal, intake bar and grille actually stop full-radius movement",()=>{
 const C=D.points,s={assembled:true,closed:false};
 a.ok(D.walk(s,C.basement,C.bend));
 a.equal(D.walk({...s,assembled:false},C.basement,C.bend),false);
 for(const x of [-2.8,-1,-.72,.72,1,2.8])a.equal(D.walk(s,P(x,2.19),P(x,3.91)),false);
 a.ok(D.walk(s,P(.21,2.22),P(.21,3.92)));
 a.ok(D.walk(s,C.grille,C.ladder));
 a.equal(D.walk({...s,closed:true},C.grille,C.ladder),false);
 a.ok(D.walk({...s,closed:true},C.onward,C.ladder));
});
test("a wrong route recovers in a real pocket with a safe unlatched way home",()=>{
 const C=D.points,s={assembled:true,closed:false,lured:false};
 a.equal(D.edge(s,P(.08,2.70),P(.08,2.80)),"caught");
 a.equal(D.edge({...s,lured:true},P(.08,2.70),P(.08,2.80)),"clear");
 a.deepEqual(D.safeSpawn("caught"),C.cover);
 a.ok(D.walk(s,C.cover,C.bend));a.ok(D.walk(s,C.bend,C.basement));
 a.equal(D.latch(s,P(0,5.82)),false);
 a.equal(D.latch(s,P(.3,6.35)),true);a.equal(D.walk(s,C.grille,C.onward),false);
});
test("four authored editions match the old puzzle; dark corners retain modest geometry",()=>{
 for(let i=0;i<16;i++){
  a.deepEqual(D.edition(i),{port:i%4%3,face:i%2?"right":"left"});
  const lum=D.sourceFalloff({lampDull:true},"bend",2.9,4.45);
  a.ok(lum[0]>.07&&lum[0]<.13&&lum[2]>lum[0]);
  const near=D.sourceFalloff({lampDull:false},"bend",-.54,1.26);
  a.ok(near[0]>.50&&near[0]<.64);
 }
});
test("dry tiles, wet below-depth, rails, and grille-mounted hardware use finite world quads",()=>{
 const B=require("../src/engine/SluiceNativeStage"),a1=[],a0=[];
 const collect=(arr)=>(c,ps,k)=>{
  a.ok(c.every(v=>Number.isFinite(v)&&v>=0&&v<=1));a.equal(ps.length,4);
  for(const p of ps)a.ok([p.x,p.y,p.z].every(Number.isFinite));
  arr.push({k,ps});
 };
 B.build({closed:true,route:2},collect(a1),"high");
 B.build({closed:false,route:2},collect(a0),"low");
 a.ok(a1.length>a0.length);
 const latch=arr=>arr.filter(x=>x.k==="moving latch grip").map(({ps})=>Math.max(...ps.map(p=>p.y)));
 for(let j=0;j<latch(a1).length;j++)a.ok(latch(a0)[j]-latch(a1)[j]>1.1);
 a.ok(a1.find(q=>q.k==="canal water").ps.every(p=>p.y<-.50));
 a.equal(a1.filter(q=>q.k==="wet track").length,4);
 const banks=a1.filter(q=>q.k==="canal retaining wall");
 a.equal(banks.length,18);a.ok(banks.every(q=>q.ps.every(p=>p.y<0)));
 a.equal(a1.filter(q=>q.k==="waterline stain").length,banks.length);
});
test("complete native use preserves the existing clue and recovery states",()=>{
 const M=require("../src/engine/SluicePlay"),p0=x=>({...x,yaw:0,pitch:0,eyeY:1.54});
 for(let i=0;i<4;i++){
  const s=M.state(i,{coil:true}),a0=M.view("intake");
  a.equal(M.use(s,p0(D.points.shoe),"shoe"),"shoe");
  a.equal(M.use(s,p0(D.points.coil),"fit-"+(s.edition.face==="right"?"left":"right")),"bound edge");
  a.equal(M.use(s,p0(D.points.coil),"fit-"+s.edition.face),"assemble");
  a.equal(M.use(s,a0,"basement"),"basement");
  s.stage="bend";
  a.equal(M.use(s,p0(D.points.post),"port"+((s.edition.port+1)%3)),"caught");
  a.equal(s.lured,false);a.equal(s.stage,"caught");
  a.equal(M.use(s,p0(D.points.cover),"recover"),"bend");a.equal(s.stage,"bend");
  a.equal(M.use(s,p0(D.points.post),"port"+s.edition.port),"lured");
  const from=M.actor(s).position;for(let t=0;t<32;t++)M.tick(s,.05);
  a.notDeepEqual(from,M.actor(s).position);
  const p={...p0(P(0,4.99))};function P(x,z){return {x,z};}
  for(let t=0;t<20;t++)M.move(s,p,{forward:1},.035);
  a.ok(p.z>D.gate.z+.23);
  a.equal(M.use(s,p,"latch"),"latched");
  a.equal(M.use(s,p0(D.points.ladder),"ladder"),"porch");
  a.equal(s.escaped,true);a.equal(M.actor(s),null);
 }
});
test("scorpion gait keeps contacts, unequal claws, and original raster direction frames",()=>{
 const R=require("../src/engine/SluiceRig");
 for(let i=0;i<800;i++){
  const s=R.frame(i*.017,i%8);
  a.equal(s.brood.length,8);a.ok(s.brood.filter(o=>o.planted&&o.toe.y===0).length>=4);
  a.ok(s.brood.every(o=>R.dist(o.hip,o.knee)<.69&&o.toe.y>=0));
  a.equal(s.claws.length,2);a.ok(s.tail.slice(1).every((p,i)=>R.dist(p,s.tail[i])<.31));
 }
 const f=Array.from({length:8},(_,i)=>R.sprite(i*.052,i));
 a.equal(new Set(f).size,8);a.ok(f.every(s=>!/(NaN|Infinity)/.test(s)));
 a.deepEqual(R.frame(.8,5,true),R.frame(148,5,true));
});
test("maintenance roof lowers the actual camera without erasing the return path",()=>{
 const M=require("../src/engine/SluicePlay"),s=M.state(2,{assembled:true,stage:"bend"});
 const v={x:-2.42,z:1.94,yaw:Math.PI*1.5,pitch:0,eyeY:1.54,room:"bend"};
 for(let i=0;i<16;i++)M.move(s,v,{forward:1},.037);
 a.ok(v.x< -3.11&&v.eyeY<1.24);
 for(let i=0;i<16;i++)M.move(s,v,{forward:-1},.037);
 a.ok(v.x> -2.64&&v.eyeY>1.47);
});
test("completed and older Sluice saves keep the ordinary dry route reversible",()=>{
 const M=require("../src/engine/SluicePlay"),s=M.state(7,{escaped:true,closed:true,assembled:false,stage:"grille"});
 a.equal(s.closed,false);a.equal(s.assembled,true);
 for(const [x,z] of [[0,-3.62],[.19,2.27],[-.17,6.37]]){
  a.equal(D.walk(s,{x,z},{x,z}),true);
 }
 a.ok(D.walk(s,D.points.ladder,D.points.basement));
 a.equal(M.use(s,{...D.points.basement,eyeY:1.54},"basement"),"basement");
 a.equal(M.use(s,{...D.points.ladder,eyeY:1.54},"ladder"),"porch");
});
test("same active input has the same forward travel at 30 and 60 updates per second",()=>{
 const M=require("../src/engine/SluicePlay"),h=[];
 for(const fps of [30,60]){
  const s=M.state(1,{assembled:true}),v=M.view("intake");
  for(let i=0;i<fps;i++)a.ok(M.move(s,v,{forward:1},1/fps));
  h.push(v.z);
 }
 a.ok(Math.abs(h[0]-h[1])<1e-8);
});
test("the bridge guardian's contact shadow stays on actual rock, never suspended over the canal",()=>{
 const M=require("../src/engine/SluicePlay"),s=M.state(6,{assembled:true,lured:true});s.progress=0;
 for(let i=0;i<120;i++){
  const a0=M.actor(s).position;
  for(const [x,z] of [[-.44,0],[.44,0],[0,-.27],[0,.27]]){
   const p={x:a0.x+x,z:a0.z+z};
   a.ok(D.floors.some(r=>r.room==="far-bank"&&D.inside(r,p)));
  }
  M.tick(s,.05);
 }
});
test("slow frames approach the real bank rim rather than stopping a step early",()=>{
 const M=require("../src/engine/SluicePlay"),s=M.state(2,{assembled:true,stage:"bend"});
 const p={x:1.3243,z:2.2195,eyeY:1.54,yaw:0,pitch:0,room:"bend"};
 a.equal(M.move(s,p,{forward:1},.085),true);
 a.ok(p.z>2.23&&p.z<2.39);
 for(let i=0;i<50;i++)M.move(s,p,{forward:1},.085);
 a.ok(p.z>=2.36&&p.z<=2.39);
 a.equal(s.stage,"bend");a.equal(s.lured,false);
});
