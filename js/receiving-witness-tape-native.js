/* The recorder walk uses the real doorway, furniture collision and tape state. */
"use strict";
const ReceivingWitnessTapeNative=((S,A)=>{
 const lights=Object.freeze([
  DreamPracticalLight.config({x:.39,y:2.55,z:-1.82,zone:[-2.42,2.42,-3.23,-.045],level:.88,phase:.36,tint:[1,.817,.57]}),
  DreamPracticalLight.config({x:-.12,y:2.56,z:1.89,zone:[-2.42,2.42,-.095,4.36],level:.78,phase:.64,tint:[.94,.90,.70]})
 ]);
 function open(record,room,apply,leave,messages){
   const q=Settings.get("quality"),t={record},initial=S.start(room);
   let frameKey=A.signature(record.e,record.s,record.slots,q),draws=0;
   const space={fresh:()=>({...initial}),move(_s,v,input,dt){S.move(v,input,dt);},pick(_s,v){return S.pick(v,record.s,record.reelMoved);}};
   const mesh={noBellFixtures:true,sky:[.054,.057,.062],practicals:lights,signature:()=>q+Number(record.reelMoved),
    buildMesh:()=>A.build(q,record.reelMoved),dynamicQuads:64,dynamicSignature:()=>frameKey,
    dynamic:(_s,quad)=>{draws++;A.sheet(record.s,record.slots,record.e,q,quad);}};
   function use(o,v){
     if(S.pick(v,record.s,record.reelMoved)!==o)return true;
     if(o.id==="back")return false;
     if(o.id==="debris"){
       const line=record.nudge();record.reelMoved=true;return line;
     }
     const k=({rewind:"seek",advance:"seek",select:"switch"})[o.id]||o.id;
     const r=apply(k,o.slot,o.id==="rewind"?-1:1);
     frameKey=A.signature(record.e,record.s,record.slots,q);
     return messages[r]||true;
   }
   return BellView.open({position:()=>initial,state:()=>t,actor:()=>null,advance:()=>({}),
     leave(v,asked,lost){leave(v.room,asked?.id==="back",lost);}},{title:"Mara’s Witness Tape",space,mesh,
       portrait:true,touchStrafe:true,adaptive:true,fallback:"The two tapes still work in the illustrated view.",use,
       trace:window.__QA__?v=>{
         const o=S.pick(v,record.s,record.reelMoved);
         window.__witnessTapeNative={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,eyeY:v.eyeY,room:v.room,draws,reelMoved:record.reelMoved,
          control:o?{id:o.id,slot:o.slot}:null,slots:[...record.slots],local:[...record.s.local],aligned:[...record.s.aligned],
          strips:[...record.s.strips],plate:record.s.plate,filed:record.s.filed,recovered:record.s.recovered};
       }:null});
 }
 return Object.freeze({open});
})(ReceivingWitnessTapeSpace,ReceivingWitnessTapeNativeArt);
