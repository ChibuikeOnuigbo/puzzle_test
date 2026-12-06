/* Native controls use the same saved action state as the illustrated room. */
"use strict";
const ReturnShuntNative=((M,S,A)=>{
 const lines={unready:"I haven't wound the mechanism or checked both bays.",observed:"A doorway is still in view.",
  "keep-low":"Get behind the felt and crouch.",wound:"That spring still pulls.",lost:"The bay wasn't closed. It vanished.",
  lure:"The striker catches its attention.", "wrong-ring":"The footsteps are coming here.",
  "no-weight":"The scale is unloaded.", traded:"The heavy room is gone. The other is back.",
  lifted:"I have the original impression.",restored:"The room and the same runner are back.",
  "same-runner":"Same band. Same notch.",filed:"One worker. Two arrivals.", "leave-bay":"I shouldn't close an occupied bay."};
 const format=(v)=>v===S.east?1:-1;
 function actorFor(t){
   const r=t.s.runner;
   if(!M.visible(t.s))return null;
   if(r.room===S.desk)return {room:r.room,id:r.id,position:{x:-1.62,z:.65},facing:Math.PI,pose:r.steps};
   const sign=format(r.room);
   return {room:r.room,id:r.id,position:{x:4.61*sign,z:.042},facing:sign===1?-Math.PI/2:Math.PI/2,pose:r.steps};
 }
 function open(s,code,raw,commit,leave){
   const t={s,e:M.edition(code)},base=s.room;
   let elapsed=0,dirty=false,last="";
   const emit=r=>{commit(t.s,r);elapsed=0;dirty=false;};
   return BellView.open({
     position:()=>S.restore(s,raw,base),state:()=>t,actor:()=>actorFor(t),
     advance(v,dt){
       if(v.z<-3.19&&Math.abs(v.x)<.58){
         M.arrive(s,M.rooms.home);emit("exit");return {passage:M.rooms.home};
       }
       if(v.room!==s.room){
         if(M.arrive(s,v.room))emit("travel");
         else if(v.room!==S.desk)Object.assign(v,S.fresh(s.room));
       }
       s.covered=S.sheltered(v);
       const r=M.pulse(s,code,dt);
       if(r==="retreat"){
         const p={...S.fresh(S.cover),x:-.37,z:4.94,duck:true,eyeY:S.lowEye,yaw:Math.PI*.10};
         Object.assign(v,p);emit(r);return {cue:"I got behind the felt."};
       }
       if(r){emit(r);return {cue:r==="scale-loaded"?"The heavy click came from a bay.":r==="found-desk"?"It checked the desk.":lines[r]};}
       if(s.target||s.phase==="traded"||M.visible(s)){elapsed+=dt;dirty=true;}
       if(dirty&&elapsed>1.2)emit("checkpoint");
       return {};
     },
     leave(v,item,lost){
       if(window.__QA__)delete window.__shuntNative;
       emit("close");leave(v,s.room,item?.name||item,lost);
     }
   },{
     title:"Walk the Return Shunt",space:S,mesh:A.mesh,portrait:true,sprint:true,touchStrafe:true,
     fallback:"3D is unavailable. The same shunt controls are in the room view.",
     shelter:v=>S.sheltered(v),
     control:{label:"Crouch",icon:"duck",key:"KeyC",pressed:s.covered,toggle(v){v.duck=!v.duck;v.eyeY=v.duck?S.lowEye:S.eye;return v.duck;}},
     use({name},v){
       if(name.startsWith("mark-"))return name.endsWith("cup")?"A cup shape cut into the scale.":"A reed shape cut into the scale.";
       const verb=name.startsWith("verify-")?"verify":name;
       const block=verb==="trip"||verb==="swap";
       s.panel=block&&S.shutView(s,v);
       if(block&&!s.panel){last="observed";return lines.observed;}
       if(verb==="verify"){
         const body=actorFor(t);
         if(!body)return "The scale is empty.";
         const z=body.position.z,x=body.position.x,v0=[v.x,v.eyeY,v.z];
         if(S.geom(s.gone).solid.some(w=>S.ray(v0,[x,1.06,z],w)))return "Stand where the band is visible.";
       }
       const r=M.act(s,s.room,verb,code);last=r;
       if(r==="lifted")AudioM.pickup();
       else if(r==="lure"||r==="wrong-ring")verb==="cup"?AudioM.dripPlink():AudioM.tapeStart();
       else if(r==="filed")AudioM.discover();
       else if(["wound","traded","restored","lost"].includes(r))AudioM.woodCatch();
       emit(r);return lines[r]||true;
     },
     trace:window.__QA__?v=>{
       window.__shuntNative={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,eyeY:v.eyeY,room:v.room,aspect:v.aspect,
         phase:s.phase,seconds:s.timer,gone:s.gone,covered:s.covered,seen:s.seen,winding:s.winding,last,unobserved:S.shutView(s,v),visible:actorFor(t),runner:s.runner,done:s.done,status:S.pick(t,v)?.name||null};
     }:null
   });
 }
 return {open};
})(ReturnShunt(HouseDirector),ReturnShuntSpace,ReturnShuntNativeArt);
