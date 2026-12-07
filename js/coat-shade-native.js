/* The first-person option and the illustrated rail update the same coat. */
"use strict";
const CoatShadeNative=((M,S,A)=>{
 const notices={"coat-first":"The hooks are bare.",seen:"It saw my hand. I pulled back.",
   release:"Nothing looked through. The drawer opened.",collect:"They took the porter’s name off the list."};
 function open(e,s,raw,save,leave){
  const t={e,s};
  return BellView.open({
    position:()=>S.restore(raw),state:()=>t,actor:()=>null,
    advance:v=>S.leaving(v)?{passage:M.rail}:{},
    leave(v,request,lost){if(window.__QA__)delete window.__coatWalk;leave(v,request,lost);}
  },{
    title:"Walk up to the Shadow Rail",space:S,mesh:A.world,portrait:true,touchStrafe:true,sprint:true,adaptive:true,lanternLabel:true,
    fallback:"3D is unavailable. Work the same rail from the room view.",
    use({name}){
       const hang=name.startsWith("hang-");
       const result=M.act(e,s,M.rail,hang?"hang":name,hang?Number(name.slice(5)):null);
       if(!result)return true;
       if(result!=="coat-first"&&result!=="covered")save(s,result);
       if(result==="release"||result==="collect")AudioM.discover();
       else AudioM.woodCatch();
       return notices[result]||true;
    },
    trace:window.__QA__?v=>{
      window.__coatWalk={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,eyeY:v.eyeY,lamp:v.lamp,
       coat:s.coat,stop:s.stop,reverse:s.reverse,latch:s.latch,filed:s.filed,tried:s.tried,focus:S.pick(t,v)?.name??null};
    }:null
  });
 }
 return {open};
})(CoatShade,CoatShadeSpace,CoatShadeNativeArt);
