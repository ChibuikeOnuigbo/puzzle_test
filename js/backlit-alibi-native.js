"use strict";
const BacklitAlibiNative=((S,A)=>{
 function open(g,raw,save,leave,notes){
   const position=()=>S.restorePose(g,raw);
   return BellView.open({
     position,state:()=>g,actor:()=>null,
     advance(v){return S.crossed(v)?{passage:"relay"}:{};},
     leave(v,request,lost){
       if(window.__QA__)delete window.__backlitNative;
       leave(S.restorePose(g,v),request?.name==="relay"&&request.walked===true,lost);
     }
   },{
     mesh:A.mesh,space:S,title:"Walk the shadow studio",portrait:true,touchStrafe:true,
     fallback:"3D is unavailable. The same lamp and shadows are playable here.",
     use(p,v){
       const out=S.use(g,p.name,v);
       if(["moved","lamp","print","filed"].includes(out))save(g.s,out);
       if(out==="blocked")return "Stand clear of the moving iron.";
       return notes[out]||true;
     },
     trace:window.__QA__?(v)=>{window.__backlitNative={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,
       room:v.room,aspect:v.aspect,torch:v.lamp,...g.s};}:null
   });
 }
 return {open};
})(BacklitAlibiSpatial,BacklitAlibiNativeArt);
