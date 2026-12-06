"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),
M=require("../src/engine/OrchardRunoff"),S=require("../src/engine/OrchardRunoffSpace");
test("a continuous footpath exists exactly on each real mounted board",()=>{
 for(let i=0;i<12;i++){
   const t=M.session(i);
   for(const span of t.e.spans){
     const d=S.deck(t.e,span.id),{a:x,b:y}=d;
     const pos={x:(x.x+y.x)*.5,z:(x.z+y.z)*.5};
     a.equal(S.locate(t.e,pos),null);
     a.equal(S.covers(t.e,t.s,pos),false);
     if(span.bad)continue;
     const slot=[0,1].find(j=>M.matches(t.e,j,span.id));
     a.ok(slot===0||slot===1);
     t.s.on[slot]=span.id;
     for(let j=0;j<=40;j++){
       const u=j/40,q={x:x.x+(y.x-x.x)*u,z:x.z+(y.z-x.z)*u};
       a.ok(S.covers(t.e,t.s,q),"no cracks between real supported boards");
     }
     const sides=[-1,1].map(sign=>({x:pos.x+d.v[0]*.55*sign,z:pos.z+d.v[1]*.55*sign}));
     const water=sides.filter(p=>S.locate(t.e,p)===null);
     a.ok(water.length>0);
     for(const q of water)a.equal(S.covers(t.e,t.s,q),false,"the board does not add footing beyond its edge");
     let p={x:x.x,z:x.z};
     for(let j=0;j<25&&S.locate(t.e,p)!==y.id;j++)p=S.sweep(t.e,t.s,p,...d.u,.1);
     a.equal(S.locate(t.e,p),y.id,"capsule actually traverses the board without clipping support edges");
     t.s.on[slot]=null;
   }
 }
});

test("the watcher is seen only inside the rendered light and the unobstructed camera",()=>{
 const v={x:0,z:0,eyeY:1.6,yaw:0,pitch:0,aspect:1,lamp:true};
 const target={x:0,z:3,y:1.6};
 a.equal(S.watches(v,target,[]),true);
 a.equal(S.watches({...v,lamp:false},target,[]),false);
 a.equal(S.watches({...v,yaw:Math.PI},target,[]),false);
 a.equal(S.watches({...v,aspect:.25},{...target,x:.68},[]),false);
 a.equal(S.watches(v,target,[{x:-.08,y:0,z:1.3,w:.16,h:1.83,d:.17}]),false);
 a.equal(S.watches(v,target,[{x:-.08,y:0,z:1.3,w:.16,h:.61,d:.17}]),true);
 for(let k=0;k<12;k++){
   const e=M.edition(k), screen=S.forkScreen(e);
   for(const span of e.spans){
     const d=S.deck(e,span.id);
     for(const v of [-.22,0,.22]){
       const offset=p=>({x:p.x+d.v[0]*v,y:.55,z:p.z+d.v[1]*v});
       a.equal(S.obstructed(offset(d.a),offset(d.b),[screen]),false,"no collision in the traversable strip");
     }
   }
 }
});

test("the player cannot lift the footing they are standing on",()=>{
 const t=M.session(0),d=S.deck(t.e,1),b=d.b;
 t.s.on[1]=1;
 const q={x:b.x-.265*d.u[0],z:b.z-.265*d.u[1]};
 a.equal(S.locate(t.e,q),b.id,"on the stone hit zone but still standing on the end of the board");
 a.equal(S.covers(t.e,t.s,q),true);
 a.equal(S.canLift(t.e,t.s,q,1),false);
 let w=q;
 for(let i=0;i<3;i++)w=S.sweep(t.e,t.s,w,...d.u,.04);
 a.equal(S.canLift(t.e,t.s,w,1),true,"step deeper onto the solid stone, then retrieve the board");
});
