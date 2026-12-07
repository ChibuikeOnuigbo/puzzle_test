"use strict";
const ColdGlassNative=((S,M,A)=>{
 const line={piece:"The copper bends where the clamp used to hold it.",slid:"The feet move along the same rail.",
  flipped:"The bend is on the other side.",seated:"The old feet sit flush.",catches:"A foot catches on solid brass.",
  cloth:"The cloth is still damp.",fogged:"Warm water down the channel.",flow:"This feed leaves no clean impression.",
  smudged:"Nothing to lift on this band.",marked:"The mark is here, on the glass.",filed:"It wasn’t just Mara on this side.",
  removed:"The copper lifted without bending."};
 function open(e,s,{save=()=>{},leave=()=>{}}={}){
  const rt={s},quality=Settings.get("quality"),motion=!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion:reduce)").matches;
  let water=0;
  const mesh={practicals:A.lights,sky:[.045,.057,.062],
   signature:()=>[s.piece,s.offset,s.flip,s.seated,s.wet,s.clear,s.cloth,s.filed,motion&&s.wet!==null?Math.floor(water*9):0].join("|"),
   buildMesh:()=>A.build(e,s,quality,water)};
  const space={fresh:S.start,move(_,v,keys,dt){
    S.move(v,keys,dt);const side=S.face(v);
    if(side!==null&&(side!==s.view||!(s.seen&(1<<side)))){M.act(e,s,"side",side);save(s);}
  },pick(_,v){return S.pick(s,v);}};
  function use(o,v){
    if(o.room!==v.room)return "I can’t reach it from here.";
    if(o.id==="wipe"){
     const side=S.face(v);
     if(side===null)return "I need to stand on one side of the glass.";
     M.act(e,s,"side",side);
    }
    const out=M.act(e,s,o.id,o.n);save(s);
    if(out==="filed")AudioM.discover();else if(out==="piece"||out==="cloth")AudioM.pickup();
    else if(out!=="unchanged")AudioM.woodCatch();
    return line[out]||true;
  }
  return BellView.open({position:S.start,state:()=>rt,actor:()=>null,advance(_v,dt){
   if(motion&&s.wet!==null)water=(water+dt)%60;return {};
  },leave(v,_o,lost){save(s);leave(v.room,lost);}},{
   title:"The Glass Recess",space,mesh,portrait:true,touchStrafe:true,adaptive:true,
   fallback:"3D is unavailable. The room view still holds the glass.",
   trace:window.__QA__?v=>{
    const o=S.pick(s,v);
    window.__coldGlassNative={x:v.x,z:v.z,eyeY:v.eyeY,yaw:v.yaw,pitch:v.pitch,room:v.room,side:S.face(v),
     focus:o?{id:o.id,n:o.n}:null,seen:s.seen,clear:s.clear,seated:s.seated,wet:s.wet,filed:s.filed};
   }:null,use});
 }
 return Object.freeze({open});
})(ColdGlassSpace,ColdGlass,ColdGlassNativeArt);
