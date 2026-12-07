"use strict";
const BlindIntervalNative=((F,S,A)=>{
 const reduced=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
 const cues={braced:"It caught.",low:"The shutter still has weight on it.",misfit:"It doesn’t seat.",
   end:"The reel won’t turn any farther.",file:"They kept a place for the next shift."};
 function open(t,raw,type,report,leave){
  return BellView.open({
   position:()=>S.restore(t,raw,type),state:()=>t,actor:()=>null,
   advance(v,dt){
    if(F.tick(t,dt))report(t.s,"settled");
    if(!t.s.crossed&&S.side(v)==="shelter"&&F.act(t,"cross")==="cross")report(t.s,"cross");
    return v.room==="tally"&&v.z< -3.73?{passage:"tally"}:{};
   },
   leave(v,request,lost){
    if(window.__QA__)delete window.__blindIntervalWalk;
    const type=S.side(v);
    leave(S.restore(t,v,type),type,request?.name==="tally",lost);
   }
  },{
   mesh:A.mesh,space:S,title:"Walk the interval chamber",portrait:true,touchStrafe:true,sprint:true,
   fallback:"3D is unavailable. The same reel and deck still work in room view.",
   use(item,v){
    if(item.name==="sit")return "This side has worn soft.";
    // A control is never operated beyond the bank, even if a future
    // interaction widens the use radius or introduces alternate input.
    if(!["press","shelter"].includes(v.room))return true;
    const r=F.act(t,item.name,v.room==="shelter"?F.witness:F.main);
    if(r==="motion"){
     AudioM.woodCatch();
     if(reduced()){
      while(t.motion)F.tick(t,.1);
      report(t.s,"settled");
     }
    }else if(["pin","braced","file"].includes(r)){
     report(t.s,r);
    }else if(r){
     AudioM.woodCatch();
    }
    return cues[r]||true;
   },
   trace:window.__QA__?v=>{
    window.__blindIntervalWalk={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,room:v.room,aspect:v.aspect,gate:F.draw(t).gate,deck:F.draw(t).deck,
      moving:!!t.motion,pick:S.pick(t,v)?.name??null,lamp:v.lamp,...t.s};
   }:null
  });
 }
 return {open};
})(BlindInterval,BlindIntervalWalk,BlindIntervalNativeArt);
