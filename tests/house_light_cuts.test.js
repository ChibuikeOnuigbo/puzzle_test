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

test("kitchen sidelights fall toward the counter, not past the jamb or room depth",()=>{
  const box=[525,125,755,295], cast=(x,y,open=false)=>M.windowCast(x,y,box,open);
  a.equal(cast(585,255),0);
  a.equal(cast(585,661),0);
  a.equal(cast(455,420),0);
  a.ok(cast(582,362)>.45&&cast(582,362)>cast(582,553));
  a.ok(cast(582,362,true)>cast(582,362));
  a.equal(cast(680,362,true),cast(680,362,false));
  a.ok(cast(631,362)<cast(592,362)*.8,"the fixed central stile casts a soft shadow");
  const dark=[.078,.078,.078];
  const light=M.displayField(582,362,.078,[],box,[box,true]);
  a.ok(light[2]>light[1]&&light[1]>light[0]&&light[0]>dark[0]);
});

test("bounced moonlight reaches the sill and enamel, but no unrelated wall or corner",()=>{
  const box=[525,125,755,295], b=(x,y,o)=>M.windowBounce(x,y,box,o);
  a.equal(b(642,280),0);
  a.equal(b(1050,453),0);
  a.ok(b(580,308)>.6);
  a.ok(b(578,437)>.22);
  a.ok(b(578,437,true)>b(578,437,false));
  a.ok(b(578,437)>b(578,589)*4);
  a.ok(b(627,437)<b(578,437));
});

test("study and bedroom window paths land on opposite sides of the visible sill",()=>{
 const box=[900,150,1110,332],y=473,westward={shift:-124,depthEnd:668,power:.74,reflectY:483,reflectWidth:72},eastward={shift:84,depthEnd:655,power:.64};
 a.ok(M.windowCast(918,y,box,false,westward)>M.windowCast(918,y,box,false,eastward));
 a.ok(M.windowCast(1090,y,box,false,eastward)>M.windowCast(1090,y,box,false,westward));
 for(const model of [westward,eastward]){
  a.ok(M.windowBounce(997,341,box,false,model)>.5);
  a.equal(M.windowCast(998,690,box,true,model),0);
  a.equal(M.windowBounce(440,420,box,false,model),0);
 }
});

test("dawn after a dining-room cut travels inward across the left side of the table",()=>{
 const box=[116,83,324,301],o={shift:158,depthEnd:641,softness:20,power:.77,reflectY:457,reflectWidth:63,reflectGain:.52,sky:[.64,.67,.72]};
 const direct=M.displayField(211,164,.064,[],box,[box,false,o]);
 a.ok(direct[2]-direct[0]<.10&&direct[2]>.70);
 a.ok(M.windowBounce(210,311,box,false,o)>.48);
 a.ok(M.windowBounce(279,452,box,false,o)>.14);
 a.equal(M.windowBounce(905,452,box,false,o),0);
 a.ok(M.windowCast(320,485,box,false,o)>M.windowCast(188,485,box,false,o)*3);
});

test("bathroom coast light reaches wet tiles only below the window",()=>{
 const b=[862,112,1098,269],o={shift:-144,depthEnd:632,softness:17,power:.81,reflectY:430,reflectWidth:73,reflectGain:.72,sky:[.53,.67,.80]};
 const blue=M.displayField(1012,153,.064,[],b,[b,false,o]);
 a.ok(blue[2]>.72&&blue[2]-blue[0]>.19);
 a.equal(M.windowBounce(980,236,b,false,o),0);
 a.ok(M.windowBounce(1008,278,b,false,o)>.52);
 a.ok(M.windowBounce(935,425,b,false,o)>.25&&M.windowBounce(1210,425,b,false,o)===0);
 a.equal(M.windowCast(914,633,b,false,o),0);
});
