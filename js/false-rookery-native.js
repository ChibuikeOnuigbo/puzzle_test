"use strict";
const FalseRookeryNative=((F,S,A)=>{
 const lines={strip:"The original call strip.",vane:"A chipped edge on the vane.",need:"The strip and the vane come first.",
  misaligned:"The chipped edges face opposite ways.",unaligned:"I need to align the strip before comparing the perches.",
  shadow:"Its shadow stayed put.",route:"The real one took flight.",aligned:"The chipped edges line up.",file:"So that’s where the seam went."};
 function open(t,raw,type,commit,leave){
   let flying=null,sounds=[];
   const reduced=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
   const clear=()=>{for(const id of sounds)clearTimeout(id);sounds=[];};
   function call(notes){
     clear();
     for(const m of F.timing(notes).marks)if(m.note!=="rest")sounds.push(setTimeout(()=>{
       if(!document.hidden)AudioM.reportPulse(m.note==="hum"?3:1);
     },m.time*1000));
   }
   return BellView.open({
     position:()=>S.restore(t,raw,type),state:()=>t,
     actor:()=>{
       if(!flying)return null;
       const p=S.flight(t.e.branch,flying.seconds);
       return p.done?null:p;
     },
     advance(v,dt){
       t.weather=((t.weather||0)+dt)%600;
       if(flying){flying.seconds+=dt;if(flying.seconds>=1.42)flying=null;}
       return v.room==="stairs"&&v.z< -3.72?{passage:"conservatory"}:{};
     },
     leave(v,requested,lost){
       clear();if(window.__QA__)delete window.__rookeryWalk;
       const side=S.side(v);
       leave(S.restore(t,v,side),side,requested?.name==="conservatory",lost);
     }
   },{
     space:S,mesh:A.mesh,title:"Walk the false rookery",portrait:true,touchStrafe:true,sprint:true,
     fallback:"3D is unavailable. All calls and clues still work in room view.",
     use(item,v){
       const name=item.name,room=v.room==="glass"?F.indoor:v.room==="garden"?F.outdoor:F.nest;
       const result=name.startsWith("branch")?F.act(t,"branch",Number(name.at(-1)),room):F.act(t,name,null,room);
       if(result&&["strip","vane","turn","aligned","route","file"].includes(result))commit(t.s,result);
       if(result==="strip")call(t.e.pattern);
       if(result==="aligned"||!result&&name==="align"&&t.s.viewed)call(t.e.trails[t.e.branch]);
       if(result==="route"){
         AudioM.creakDoor();
         if(!reduced())flying={seconds:0};
       }
       return lines[result]||true;
     },
     trace:window.__QA__?v=>{
       window.__rookeryWalk={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,room:v.room,lamp:v.lamp,aspect:v.aspect,
         pick:S.pick(t,v)?.name??null,flight:flying?S.flight(t.e.branch,flying.seconds):null,...t.s};
     }:null
   });
 }
 return {open};
})(FalseRookery,FalseRookeryWalk,FalseRookeryNativeArt);
