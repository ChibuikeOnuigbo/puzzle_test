"use strict";
const {test}=require("node:test"),a=require("node:assert/strict");
const M=require("../js/house-light-cuts");
test("a roll succeeds in exactly 15% of uniform checkpoints with bounded gaps",()=>{
  const attempts=Array.from({length:1000},(_,i)=>M.roll((i+.5)/1000,0,.5,true));
  a.equal(attempts.filter(Boolean).length,150);
  a.equal(M.interval(0),18000);a.equal(M.interval(1),37000);
  a.equal(M.roll(0,0,0,false).kind,"blink");
});
test("one fast sine dip and a slower long cut restore exactly, not a flashing train",()=>{
  const blink=M.roll(0,1,0,true),cut=M.roll(0,0,.55,true);
  a.equal(blink.kind,"blink");
  a.ok(Math.abs(M.amount(blink,85)-.27)<1e-9);
  a.equal(M.amount(blink,170),.54);a.equal(M.amount(blink,575),0);
  a.equal(cut.hold,4550);
  for(const t of [0,cut.down+cut.hold+cut.up,10000])a.equal(M.amount(cut,t),0);
  a.equal(M.amount(cut,cut.down+2000),1);
  for(const e of [blink,cut]){
    let max=0;
    for(let t=0;t<e.down+e.hold+e.up;t++){
      const v=M.amount(e,t);
      if(t<=e.down)a.ok(v>=max);
      else a.ok(v<=max);
      max=v;
    }
  }
});
test("a tiny unlit baseline holds; an aperture contributes locally and can never overfill the field",()=>{
  const lamp={x:165,y:460,rx:155,ry:220,gain:.13,tint:[1.17,.92,.7]};
  a.deepEqual(M.field(0,0,.05,[]),[.05,.05,.05]);
  const near=M.field(165,460,.055,[lamp]),far=M.field(920,540,.055,[lamp]);
  a.ok(near[0]>near[2]&&near[0]>far[0]*2.5);
  a.deepEqual(M.field(165,460,.05,[lamp,lamp,lamp]),[.20,.20,.20]);
  const window={...lamp,gain:lamp.gain*.68,tint:[.73,1,1.22]};
  a.ok(M.field(165,460,.055,[window])[2]>M.field(165,460,.055,[window])[0]);
});

test("a moonlit cut keeps the real window readable and gives the nearest plaster a cooler finish",()=>{
  const window={x:640,y:276,rx:211,ry:237,gain:.133,tint:[.48,.82,1.32]};
  const glass=[525,125,755,295], d=(x,y,box=glass)=>M.displayField(x,y,.078,[window],box);
  const direct=d(690,180), metal=d(640,435), shade=d(90,620);
  a.ok(direct[2]>.75&&direct[0]<.61);
  a.ok(metal[2]>metal[0]+.04&&metal[2]>shade[2]+.08);
  a.ok(shade[2]<.34);
  a.ok(d(526,190)[2]<direct[2]);
  a.ok(M.displayField(690,180,.078,[window],null)[2]<.5);
  a.ok(M.displayField(90,620,.078,[],null)[2]>.30);
});
