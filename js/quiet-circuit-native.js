"use strict";
const QuietCircuitNative=((Q,S,A)=>{
 const labels={plan:"Three seats. One is still worn in.",wheel:"The axle has a chip where it meets the rail.",missing:"I need the plan and the actual axle.",
   jam:"The weight catches. Wrong seat.",balance:"The rail is level.",distract:"The empty bay rings.",
   tag:"They kept the real name here.",file:"I can put the real name back now."};
 function open(t,raw,type,commit,leave){
   let a=S.resetActor(t),retreats=0;
   const pos=()=>S.restore(t,raw,type);
   return BellView.open({
     position:pos,state:()=>t,
     actor:()=>t.s.recorded||!t.s.balanced?null:{position:{x:a.x,z:a.z},yaw:a.yaw,phase:a.phase,room:S.floor(t,a.x,a.z),feet:0},
     advance(v,dt){
       const r=S.track(t,v,a,dt);
       if(r==="retreat"){
         const keepLamp=v.lamp;
         Object.assign(v,S.refuge,{lamp:keepLamp});a=S.resetActor(t);retreats++;
         AudioM.woodCatch();return {cue:t.s.tag?"Behind the cloth. I kept the tag.":"Behind the cloth. It can’t see me."};
       }
       return v.room==="stairs"&&v.z< -3.80?{passage:"basement"}:{};
     },
     leave(v,requested,lost){
       if(window.__QA__)delete window.__quietCircuitWalk;
       const at=S.side(v),pose=S.restore(t,v,at);
       leave(pose,at,requested?.name==="basement",lost);
     }
   },{
     space:S,mesh:A.mesh,title:"Walk the keeper’s rail",portrait:true,touchStrafe:true,sprint:true,
     fallback:"3D is unavailable. The same tag can be reached in room view.",
     use(o,v){
       t.at=v.at;
       const result=o.name.startsWith("pin")?Q.act(t,"pin",Number(o.name.at(-1))):Q.act(t,o.name);
       if(["plan","wheel","pin","balance","tag","file"].includes(result)){
         if(result==="balance")a=S.resetActor(t);
         commit(t.s,result);
       }else if(result)AudioM.woodCatch();
       return labels[result]||true;
     },
     shelter:v=>v.at==="cover",
     trace:window.__QA__?v=>{
       window.__quietCircuitWalk={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,at:v.at,room:v.room,aspect:v.aspect,lamp:v.lamp,
         held:a.held,actor:{x:a.x,z:a.z,phase:a.phase,yaw:a.yaw},retreats,pick:S.pick(t,v)?.name??null,lure:t.lure,...t.s};
     }:null
   });
 }
 return {open};
})(QuietCircuit,QuietCircuitWalk,QuietCircuitNativeArt);
