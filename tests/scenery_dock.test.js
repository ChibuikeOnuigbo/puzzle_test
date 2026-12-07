"use strict";
const test=require("node:test"),a=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),
  D=require("../src/engine/SceneryDock"),R=require("../src/engine/RailSkid"),S=require("../src/engine/FlatShadow"),L=require("../src/engine/DressingLoft");
const place=t=>D.stations(t);
const settle=(t,v)=>{
 for(let i=0;i<1200&&(t.walk||t.push);i++)D.fixedStep(t,v,1/60);
 a.equal(t.walk,null);a.equal(t.push,null);
};
function walk(t,v,id){a.equal(D.fixedMove(t,v,id),true);settle(t,v);a.equal(t.loc,id);}
test("scenery receipt depends on visible optical agreement and physical reach, not guessed presses",()=>{
 for(let seed=0;seed<12;seed++){
   const t=D.fresh(seed),v=D.initial(),e=t.s.e;
   const expect=e.answer;
   a.equal(D.act(t,v,"slot"+expect),"");
   a.equal(D.act(t,place(t)["slot"+expect],"slot"+expect),"dim");
   walk(t,v,"light");a.equal(D.act(t,v,"lamp"),"lit");
   a.deepEqual(D.holders.map((_,i)=>D.illuminated(t,i)),[true,false,false]);
   walk(t,v,"slot0");a.equal(D.act(t,v,"slot0"),"blank");
   for(let j=0;j<expect;j++){
     walk(t,v,"west");a.equal(D.fixedPush(t,v,1),true);settle(t,v);
   }
   a.ok(Math.abs(t.s.x-D.stops[expect])<.001);
   walk(t,v,"slot"+expect);a.equal(D.act(t,v,"slot"+expect),"kept");
   a.equal(D.act(t,v,"slot"+expect),"");
   walk(t,v,"back");a.equal(D.act(t,v,"siding"),"siding");
   walk(t,v,"start");a.equal(D.act(t,v,"loft"),"loft");
   a.equal(D.restore(seed,{...t.s,e:{answer:0}}).kept,true);
   a.equal(D.restore(seed,{...t.s,e:{answer:0}}).e.answer,expect);
 }
});
test("a thousand stage positions preserve both returns without changing gates",()=>{
 for(let n=0;n<1000;n++){
   const x=D.rail.min+(D.rail.max-D.rail.min)*n/999,t=D.fresh(n,{x,lit:n%2===0});
   const sites=place(t);
   for(const k of ["start","back","light","west","east","slot1","slot2"]){
     a.ok(D.path(t,sites[k],sites.start).length,"entry exit "+n+" "+k);
     a.ok(D.path(t,sites[k],sites.back).length,"rear exit "+n+" "+k);
   }
   a.ok(D.holders.filter((_,i)=>D.illuminated(t,i)).length<=1);
 }
});
test("progress reels only while a real adjacent body pushes; no crush through a blocker",()=>{
 const t=D.fresh(1),p=place(t),x=t.s.x;
 a.equal(D.fixedPush(t,p.start,1),false);
 D.nativeMove(t,{...p.west,yaw:-Math.PI/2,pitch:0},{forward:1},.08);
 a.equal(t.s.x,x);
 const body={...p.west,radius:D.radius};
 a.equal(R.push(x,body,{dx:1,seconds:.08},[{x:x+D.rail.w/2+.19,z:D.rail.z,radius:.19}],D.fixed).step,0);
 const v={...p.west,yaw:Math.PI/2,pitch:0},before=v.x;
 for(let i=0;i<228;i++){D.nativeMove(t,v,{forward:1},.01);a.ok(D.footprint(t,v.x,v.z));}
 a.ok(t.s.x>D.stops[1]);
 a.ok(v.x-before>=t.s.x-x);
});
test("true cutout shifts forward and never projects behind the lamp",()=>{
 const t=D.fresh(1,{lit:true}),before=D.project(t);
 t.s.x=D.stops[2];const after=D.project(t);
 a.ok(after.hole[0].x-before.hole[0].x>2);
 const at={x:D.holders[2].x,y:D.holders[2].y,z:D.wall};
 a.equal(S.shadowCovers(after.shadow,at),true);
 a.equal(S.shadowCovers(after.hole,at),true);
 a.equal(S.cast(D.lamp,{x:1,y:2,z:0},-1.8),null);
});
test("stage entry only appears when the loft case is complete, inside a usable approach",()=>{
 const t=L.fresh(1),p={...L.initial(),x:L.stageApproach.x,z:L.stageApproach.z,yaw:0,pitch:-.48};
 a.notEqual(L.pick(t,p)?.id,"stage");t.s.kept=true;
 a.equal(L.pick(t,p)?.id,"stage");a.ok(L.path(t,L.initial(),L.stageApproach).length);
});
test("all props and the visible cutout fit the GPU quad budget in every quality",()=>{
 const context=vm.createContext({SceneryDock:D,DreamPracticalLight:require("../src/engine/DreamPracticalLight")});
 vm.runInContext(fs.readFileSync(path.join(__dirname,"../js/scenery-dock-art.js"),"utf8")+"\nthis.Art=SceneryDockArt",context);
 for(const q of ["low","medium","high"])for(const x of D.stops)for(const lit of [true,false])for(const kept of [true,false]){
   const mesh=context.Art.mesh(q),t=D.fresh(1,{x,lit,kept});let draw=0;
   mesh.dynamic(t,(c,...p)=>{draw++;a.equal(p.length,4);a.ok([...c,...p.flat()].every(Number.isFinite));});
   a.ok(draw<=mesh.dynamicQuads,q+" "+draw);a.ok(mesh.dynamicQuads<=128);
 }
});
