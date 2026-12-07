"use strict";
const TensionNative=((T,S,A)=>{
 function open(t,raw,save,leave,notes){
   let catches=0;
   const position=()=>S.restore(t,raw);
   return BellView.open({
     position,state:()=>t,actor:()=>S.actor(t),
     advance(v,dt){
       const out=S.step(t,v,dt),id=out.event;
       if(id==="held")save(t.state,id);
       if(id==="caught"){catches++;AudioM.woodCatch();}
       if(id==="exposed"){AudioM.woodCatch();return {cue:"The wire above me tightened."};}
       if(out.passage)return out;
       return notes[id]?{cue:notes[id]}:{};
     },
     leave(v,request,lost){
       if(window.__QA__)delete window.__tensionNative;
       // Validate the saved pose without changing the stage of the shared play.
       const sample={e:t.e,state:t.state,place:t.place};
       leave(S.restore(sample,v),request?.name==="studio"&&request.walked===true,lost);
     }
   },{
     mesh:A.mesh,space:S,title:"Walk the Tension Shelf",portrait:true,touchStrafe:true,sprint:true,
     shelter:v=>S.covers(t,v),
     fallback:"3D is unavailable. The same line and witness are playable in the illustrated room.",
     use(p){
       if(p.name==="trace")return notes.trace;
       const result=T.action(t,p.name);
       if(["rod","loose","attached","filed"].includes(result))save(t.state,result);
       if(result==="lured")AudioM.woodCatch();
       return notes[result]||true;
     },
     trace:window.__QA__?(v)=>{window.__tensionNative={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,pardon:State.get().pardon,
       room:v.room,aspect:v.aspect,lamp:v.lamp,covered:S.covers(t,v),caught:catches,place:t.place,
       motion:t.motion?.kind||"",...t.state,actor:S.actor(t)};}:null
   });
 }
 return {open};
})(TensionShelf,TensionShelfSpatial,TensionNativeArt);
