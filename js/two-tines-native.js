/* Shared evidence: whether the player uses the front view or walks the space,
 * finishing the experiment writes exactly one receipt. */
"use strict";
const TwoTinesNative=((S,M,A)=>{
 const note={empty:"There’s no loose tongue on the block.",
  phase:"One pitch, but the pen is still wavering.",beating:"Two pitches. The trace is rippling.",
  unwitnessed:"That is one tone. I should compare the worn shelf.",single:"One trace, from two tongues.",
  filed:"So there was someone else here."};
 function open(id,e,s,{save=()=>{},leave=()=>{},cloth=()=>false,putCloth=()=>{}}={}){
  const quality=Settings.get("quality"),motion=quality!=="low"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion:reduce)").matches;
  const runtime={s};
  let anim=0,vibrationFrames=0,revealed=cloth(),rustled=false,paneHeard=false;
  const witness=room=>{
   if(room!==S.bay&&room!==S.ledger)return;
   const n=room===S.bay?1:0;
   if(!(s.seen&(1<<n))){M.act(e,s,"observe",n);save(s);}
  };
  const mesh={practicals:A.lights,sky:[.048,.056,.058],
   signature:()=>[s.seen,s.material,s.slot,s.phase,s.checked,s.filed,revealed].join("|"),
   buildMesh:()=>A.build(e,s,quality,revealed,!motion),
   dynamicQuads:12,dynamic:motion?(_state,quad)=>{A.rods(s,anim,quad);if(anim>0)vibrationFrames++;}:null};
  const space={fresh:()=>S.start(id),move(_,v,key,dt){const before=v.room;S.move(v,key,dt);if(v.room!==before)witness(v.room);},
   pick(_,v){return S.pick(v,s);}};
  function use(p,v){
   if(p.room!==v.room||S.pick(v,s)!==p)return "I can’t reach it from here.";
   if(p.id==="rest"){
    revealed=!revealed;putCloth(revealed);AudioM.woodCatch();
    if(revealed&&!rustled){rustled=true;return "That mark runs under the potting cloth. Someone dragged it here.";}
    return true;
   }
   if(p.id==="listen"){
    AudioM.distantKnock();
    if(!paneHeard){paneHeard=true;return "Nothing outside. Something tapped from this side.";}
    return true;
   }
   if(p.id==="look"){
    witness(v.room);
    return p.n===0?"The heel wore through the varnish beside one rail stop.":"The polished edge only caught on one side.";
   }
   const result=M.act(e,s,p.id,p.n);
   if(result==="unchanged")return true;
   save(s);
   if(p.id==="strike"){
    AudioM.sampleOneShot(M.tone(e,s));anim=motion&&s.material!==null?.001:0;
   }else if(result==="filed")AudioM.discover();
   else AudioM.woodCatch();
   return note[result]||true;
  }
  const ok=BellView.open({position:()=>S.start(id),state:()=>runtime,actor:()=>null,advance(_v,dt){
   if(anim>0){anim+=dt;if(anim>.68)anim=0;}
   return {};
  },leave(v,_s,lost){save(s);leave(v.room,lost);}},{
   title:"The Two Tines",space,mesh,portrait:true,touchStrafe:true,sprint:true,adaptive:true,
   fallback:"3D is unavailable. You can still use the bench from the room view.",
   trace:window.__QA__?v=>{
    const p=S.pick(v,s);
    window.__twoTinesNative={x:v.x,z:v.z,eyeY:v.eyeY,yaw:v.yaw,pitch:v.pitch,room:v.room,
      focus:p?{id:p.id,n:p.n}:null,cloth:revealed,vibrationFrames,s:{...s}};
   }:null,use
  });
  if(ok)witness(id);
  return ok;
 }
 return Object.freeze({open});
})(TwoTinesSpace,TwoTines,TwoTinesNativeArt);
