/* The native view edits the same plate and proof as the illustrated rooms. */
"use strict";
const SecondShadowWalk=((M,S,A)=>{
 const lines={lens:"Heavy for a piece of glass.",set:"The beam has a clean edge now.",axis:"The lamp takes the other sightline.",
  "no-lens":"The projection needs its glass.","unseen":"Walk close enough to each of the two impressions.",
  "not-held":"Both exposures need to be held.",whole:"Both shadows. One plate.",exposed:"That shadow held.",
  held:"This side is already held.",wrong:"The line slipped.",jammed:"Drop the cooling shade.",hot:"Lower the cooling shade first.",
  cooled:"The shadow let go.",filed:"The second shadow belongs to a person."};
 function open(s,e,initial,raw,commit,leave){
   const t={s,e};let previous=initial;
   return BellView.open({
     position:()=>S.restore(raw,initial),state:()=>t,actor:()=>null,
     advance(v){
       if(v.z<-3.086&&Math.abs(v.x)<.64)return {passage:S.home};
       if(previous!==v.room){previous=v.room;if(M.visit(s,v.room))commit(s,"visit");}
       return {};
     },
     leave(v,request,lost){
       if(window.__QA__)delete window.__secondShadowWalk;
       leave(v,v.room,request?.name,lost);
     }
   },{
    title:"Walk the Second Shadow",space:S,mesh:A.world,touchStrafe:true,portrait:true,sprint:true,
    fallback:"3D is unavailable. The shadows and working plate remain in the illustrated rooms.",
    use({name},v){
      if(name.startsWith("read-")){
        const mode=name==="read-square"?0:1, p=M.viewed(e,mode);
        return (mode&&e.sideFlip?"Right notch; from the left: ":"Left notch; from the left: ")+p.join(", ")+".";
      }
      let verb=name,r=null,n=null;
      if(name.startsWith("slide-")){const vals=name.split("-");verb="slide";r=Number(vals[1]);n=Number(vals[2]);}
      const read=M.act(s,e,v.room,verb,r,n);
      if(read)commit(s,read);
      if(["lens","set","slide","axis","cooled"].includes(read))AudioM.woodCatch();
      else if(read==="wrong"||read==="jammed")AudioM.error();
      else if(read==="filed"||read==="whole")AudioM.discover();
      return lines[read]||true;
    },
    trace:window.__QA__?v=>{window.__secondShadowWalk={
      x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,eyeY:v.eyeY,aspect:v.aspect,room:v.room,
      focus:S.pick(t,v)?.name??null,positions:s.positions.slice(),mode:s.mode,read:s.read,seen:s.seen,done:s.done,jammed:s.jammed,lens:s.lens,set:s.set
    };}:null
   });
 }
 return {open};
})(SecondShadow,SecondShadowSpace,SecondShadowWalkArt);
