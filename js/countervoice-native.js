"use strict";
const CountervoiceNative=((W,A,D)=>{
 const notices={empty:"Closing that shutter kills the sound.",beat:"The sound carries through the other plate.",
  breath:"That's not an echo. Something behind the bench is breathing.",tagged:"The last attendance tag. Still warm.",
  filed:"Mara didn't close this house alone.",folded:"The stain goes under the rag, not over it.",lowered:"I'll leave that where it was.",
  lure:"The baffle rings on the far side.",blunt:"It isn’t ready to give."};
 const label={ "screen-A":"Work the first sound shutter", "screen-B":"Work the second sound shutter",
  tag:"Lift the original attendance tag",file:"Set the tag under the dated stamp",baffle:"Ring the freestanding baffle",mess:"Lift the soiled cloth"};
 function open(t,{save=()=>{},leave=()=>{}}={}){
  const q=Settings.get("quality"),steady=Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion:reduce)").matches;
  const particles=q!=="low"&&!steady?UsherDrops.fresh():null;
  let pace="",feedback="";
  const mesh={practicals:A.lights,practicalBlockers:A.lightBlockers,sky:[.034,.050,.057],
   signature:s=>[s.s.shutter,s.s.tag,s.s.filed,s.s.rags].join("|"),
   buildMesh:s=>A.build(s,q),dynamicQuads:12,dynamic:particles?(_r,quad)=>A.drops(UsherDrops.view(particles,q),quad):null,
   sprite:i=>D.bitmap(i,q),spriteSize:[.681,1.96],contactShadow:true,shadowSize:[.44,.26],
   angle:(v,a)=>D.frame(Math.atan2(v.x-a.position.x,v.z-a.position.z)-a.yaw,a.phase,steady)};
  const space={fresh:W.start,move:W.move,pick(s,v){const p=W.pick(s,v);return p?{...p,label:label[p.id]}:null;}};
  const ok=BellView.open({position:W.start,state:()=>t,actor:()=>W.actor(t),advance(v,dt){
   const r=W.tick(t,v,dt);
   if(particles)UsherDrops.step(particles,dt,D.emitter(W.actor(t)),null,W.clearDrop);
   if(r==="retreat"){save(t.s);pace=r;AudioM.woodCatch();return {cue:t.s.tag?"Back behind the workbench. The tag is still in my hand.":"Back by the cupboard. I can get round the other side."};}
   if(feedback){const cue=feedback;feedback="";return {cue};}
   if(r!==pace){pace=r;if(r==="quickening"){AudioM.distantKnock();return {cue:"The boots aren't dragging anymore."};}}
   return {};
  },leave(_v,_pick,lost){save(t.s);leave(lost);}},{
   title:"The Countervoice",space,mesh,portrait:true,touchStrafe:true,sprint:true,adaptive:true,
   fallback:"The glass is usable from the fixed view.",
   extraControl:{label:"Crouch",icon:"duck",pressed:false,key:"KeyC",keysHelp:" Press C to crouch.",
    toggle(v){t.crouch=!t.crouch;v.eyeY=t.crouch?1.08:1.59;feedback=W.inCover(t,v)?"Back against the cupboard.":"";
     return t.crouch;}},
   shelter:v=>W.inCover(t,v),use(o,v){
    if(W.pick(t,v)?.id!==o.id)return "I can’t reach it.";
    const r=W.act(t,o.id);save(t.s);
    if(r==="lure"||r==="breath")AudioM.distantKnock();
    else if(r==="filed")AudioM.discover();else AudioM.woodCatch();
    return notices[r]||true;
   },trace:window.__QA__?v=>{
    const pick=W.pick(t,v),actor=W.actor(t);
    window.__countervoiceWalk={x:v.x,z:v.z,eyeY:v.eyeY,yaw:v.yaw,pitch:v.pitch,room:v.room,cover:W.inCover(t,v),
      focus:pick?.id,actor,pace:t.specter.a.pace,caught:t.specter.capture,drips:particles?UsherDrops.view(particles,q):null,...t.s};
   }:null});
  return ok;
 }
 return Object.freeze({open,notices,label});
})(Countervoice,CountervoiceArt,CountervoiceActor);
