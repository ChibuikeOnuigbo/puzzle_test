/* Optional first person view of the same stairs, rail marks and shutter. */
"use strict";
const DryStairNative=((S,M,A)=>{
 const phrases={slid:"The gauge follows the old rail.",turned:"The bent pin changes sides.",catches:"One pin catches on the worn iron.",
   flush:"Both pins sit in the old wear.",overlaid:"The rubbing is over the plate.",painted:"That rubbing matches the new paint.",
   "one-view":"I haven’t seen the other side.",clear:"Both marks match the original.",filed:"The old crossing is confirmed."};
 function open(e,s,{save=()=>{},leave=()=>{}}={}){
  const t={e,s,peek:0},q=Settings.get("quality");
  const space={
   fresh:()=>({...S.start[S.H]}),
   move(runtime,v,control,dt){S.move(v,control,dt);if(v.room===S.R)runtime.peek=S.nearSide(v);},
   pick(runtime,v){const k=S.pick(runtime.s,v);return k?{...k,label:k.name}:null;}
  };
  const mesh={practicals:A.lights,sky:[.034,.044,.051],buildMesh:()=>A.build(t,q),
   signature:()=>[s.stop,s.face,s.seat,s.rail,t.peek,s.card,s.fit,s.shutter].join("|")};
  return BellView.open({position:()=>({...S.start[S.H]}),state:()=>t,actor:()=>null,advance(){return {};},
   leave(v,unused,lost){save(s);leave(v.room,lost);}},
   {space,mesh,title:"The Dry Stair",portrait:true,touchStrafe:true,adaptive:true,
    fallback:"3D is unavailable. The stairs still have their room view.",
    use(k,v){
     if(v.room!==k.room)return "That is on the other side of the doorway.";
     if(k.kind==="observe")M.act(e,s,"side",S.nearSide(v));
     const result=M.act(e,s,k.kind,k.n);
     save(s);
     if(result==="filed")AudioM.discover();
     else if(["slid","turned","flush","catches"].includes(result))AudioM.woodCatch();
     else AudioM.click();
     return result==="seen"?(s.side?"Far":"Near")+" mark: "+e.pair[s.side]+".":phrases[result]||true;
    },
    trace:window.__QA__?v=>{
      const focus=S.pick(t.s,v);
      window.__dryStairNative={focus:focus?{kind:focus.kind,n:focus.n}:null,x:v.x,z:v.z,eyeY:v.eyeY,yaw:v.yaw,pitch:v.pitch,room:v.room,peek:t.peek,first:s.first,seen:s.seen};
    }:null});
 }
 return Object.freeze({open});
})(DryStairSpace,DryStairWitnesses,DryStairNativeArt);
