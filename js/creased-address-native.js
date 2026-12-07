/* One saved paper and one address across the two views. */
"use strict";
const CreasedAddressNative=((S,M,A)=>{
 const status={stock:"The cutter left this edge.",turned:"The carbon was on the back.",witness:"The cutter’s shape is on the next shelf.",
    empty:"There’s no paper in the holder.",open:"The lip catches an open crease.",catch:"The paper still covers a pin.",
    longfirst:"The side catches on the long flap.",sidefirst:"The side flap is still over it.",
    pressed:"The pins fit. The return address has come through.",filed:"They filed her at the loading bay."};
 const angles=n=>[(n&1)?Math.PI:0,(n&2)?Math.PI:0];
 function open(room,e,s,{save=()=>{},leave=()=>{},dress=()=>({}),scatter=()=>"",travel=()=>{}}={}){
  const q=Settings.get("quality"),motion=q!=="low"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion:reduce)").matches;
  let pose=angles(s.folds),folding=null,frames=0;
  const t={s};
  function see(){
   if(!s.noticed){M.act(e,s,"observe");save(s,"seen");}
  }
  const space={fresh:()=>S.start(room),move(_,v,k,dt){const before=v.room;S.move(v,k,dt);if(v.room!==before){travel(before,v.room);if(v.room===S.stock)see();}},
   pick(_,v){return S.pick(v,s);}};
  const mesh={practicals:A.lights,sky:[.044,.056,.061],
   signature:()=>[s.stock,s.reverse,s.x,s.y,motion?0:s.folds,s.pressed,s.filed,...Object.values(dress())].join(":"),
   buildMesh:()=>A.build(e,s,q,pose,!motion,dress()),
   dynamicQuads:80,dynamic:motion?(_t,quad)=>{A.sheet(s,pose,quad);if(folding)frames++;}:null};
  function use(p,v){
   if(S.pick(v,s)!==p)return "I can’t reach it.";
   if(p.id==="scatter"){const r=scatter(v.room);if(r)AudioM.woodCatch();return r||true;}
   if(p.id==="reject"){AudioM.woodCatch();return "The top sheets are dry. Whatever spilled came up through the floor."; }
   if(p.id==="look"){see();return "The cutter left its bite on both the brass and the papers.";}
   const before=s.folds,arg=p.id==="x"||p.id==="y"?(s[p.id]+1)%3:p.n,r=M.act(e,s,p.id,arg);
   if(["stock","turned","rail","folded","pressed","lifted","filed"].includes(r)){
    if(r==="folded"&&motion){
     folding={time:0,a:angles(before),b:angles(s.folds)};
     pose=folding.a;
    }else{folding=null;pose=angles(s.folds);}
    save(s,r);
    if(r==="filed")AudioM.discover();else if(r==="stock")AudioM.pickup();else AudioM.woodCatch();
   }
   return status[r]||true;
  }
  const ok=BellView.open({position:()=>S.start(room),state:()=>t,actor:()=>null,advance(_v,dt){
   if(folding){
    const a=folding;
    a.time=Math.min(.44,a.time+dt);
    const f=.5-.5*Math.cos(a.time/.44*Math.PI);
    pose=a.a.map((q,i)=>q+(a.b[i]-q)*f);
    if(a.time===.44)folding=null;
   }
   return {};
  },leave(v,_r,lost){save(s);leave(v.room,lost);}},{
    title:"The Creased Address",space,mesh,portrait:true,touchStrafe:true,adaptive:true,
    fallback:"The press still works in the fixed room view.",
    trace:window.__QA__?v=>{
     const p=S.pick(v,s);
     window.__creasedAddressNative={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,eyeY:v.eyeY,room:v.room,
       focus:p?{id:p.id,n:p.n}:null,foldFrames:frames,dress:dress(),s:{...s}};
    }:null,use
  });
  if(ok&&room===S.stock)see();
  return ok;
 }
 return Object.freeze({open});
})(CreasedAddressSpace,CreasedAddress,CreasedAddressNativeArt);
