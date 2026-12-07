"use strict";
const a=require("node:assert/strict"),{test}=require("node:test"),B=require("../src/engine/BorrowedOutline"),W=require("../src/engine/OutlineWalk");
test("actual walks stop at the side walls, both lamps and the note tray",()=>{
 const s=B.restore(null,B.edition(14)),v=W.spawn(s);
 for(let i=0;i<39;i++)W.move(s,v,{forward:1,strafe:1},.085);
 a.ok(v.x<=W.half-W.radius&&v.z<=W.back-W.radius);
 a.equal(W.fits(0,4.15),false);
 for(const l of B.lamps)a.equal(W.fits(l.x,l.z),false);
 for(const slab of B.slabs)a.equal(W.fits(slab.x,slab.z),true);
});
test("the selected floor impression uses the living position and the same saved state",()=>{
 for(let seed=0;seed<144;seed++){
   const E=B.edition(seed),options=[];
   for(let i=0;i<2;i++)for(let j=0;j<9;j++)for(const low of [true,false])
    if(B.match(B.restore({low,slot:j,mask:1<<i},E),E))options.push({i,j,low});
   a.equal(options.length,1);
   const {i,j,low}=options[0],p=B.slabs[j],s=B.restore({mask:1<<i,slot:4,low},E);
   const far={x:3.15,z:2.10,eyeY:W.eye(low)};
   a.equal(W.use(s,E,far,{id:"step",n:j,p:far}),"");
   const v={...W.spawn(s),x:p.x+.03,z:p.z-.51};
   a.equal(W.use(s,E,v,{id:"step",n:j}),"open");
   a.deepEqual(B.shadeAt(v,low,i),B.shade(j,low,i));a.ok(B.restore(s,E).open);
   a.equal(W.use(s,E,{...v,x:0,z:1.1},{id:"file"}),"");
   const tray=W.props(s).find(o=>o.id==="file");const near={...v,x:.12,z:3.65};
   a.equal(W.use(s,E,near,tray),"filed");a.ok(B.restore(s,E).filed);
 }
});
test("both links still have ordinary native exits without the optional impression",()=>{
 const ed=B.edition(21),s=B.restore(null,ed);
 for(const id of ["out","bay"]){
  const step=W.props(s).find(o=>o.id===id),v={x:step.p.x*.86,z:step.p.z,eyeY:1.59};
  a.equal(W.use(s,ed,v,step),step.exit);
 }
});
