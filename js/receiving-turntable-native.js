/* First-person controller for the same named dock and journal as the
 * fixed room. Movement never uses the art API as collision authority. */
"use strict";
const ReceivingTurntableNative=((T,S,A)=>{
 const ordinary=DreamPracticalLight.config({x:-.51,y:2.63,z:-3.08,zone:[-1.68,1.68,-4.61,-2.27],level:.91,phase:.9,tint:[1,.79,.54]});
 const pit=DreamPracticalLight.config({x:.23,y:2.89,z:.84,zone:[-3.3,3.3,-2.33,3.33],level:.72,phase:.44,tint:[.78,.83,.94],axis:[-.06,-.94,-.26]});
 const phrases={"does-not-seat":"The shoe strikes the rim instead of sliding in.","release-first":"The catch is still seated.",
   "out-of-the-sweep":"The crank stays on the safe side.","seated":"The shoe slid in cleanly.","free":"The platform is off the catch.",
   "recovered":"They put the platform away before they wrote her name."};
 function open(e,s,room,save,leave){
   const q=Settings.get("quality"),motion=q!=="low"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
   s.room=room;
   const initial=S.start(e,s),state={s},bounds=[-1.23,1.03];
   const space={fresh:()=>({...initial}),move(_g,v,input,dt){
     v.yaw=(v.yaw+(Number(input.turn)||0))%(Math.PI*2);
     v.pitch=Math.min(bounds[1],Math.max(bounds[0],v.pitch+(Number(input.pitch)||0)));
     const K=(input.sprint?3.13:2.26)*Math.min(.105,Math.max(0,dt)),
        a=Number(input.forward)||0,b=Number(input.strafe)||0,k=K/Math.max(1,Math.hypot(a,b));
     S.advance(e,s,v,k*(Math.sin(v.yaw)*a+Math.cos(v.yaw)*b),k*(Math.cos(v.yaw)*a-Math.sin(v.yaw)*b));
     v.room=s.room;v.area=s.room;
   },pick(_g,v){return S.pick(e,s,v);}};
   const lamps=Object.freeze([ordinary,pit]);
   const mesh={practicals:lamps,sky:[.050,.061,.077],
    signature:()=>[s.docked,s.chock,s.spare,s.proof,motion?0:s.stop].join(":"),
    buildMesh:()=>A.build(e,s,q,{baked:!motion}),dynamicQuads:q==="high"?130:72,
    dynamic:motion?(_g,quad)=>A.moving(T.pose(s),s.docked,q,quad):null};
   function use(o,v){
     const active=S.pick(e,s,v);
     if(active?.id!==o.id||active.n!==o.n)return true;
     if(o.id==="back")return false;
     const k=o.id==="catch"?(s.docked?"undock":"dock"):o.id==="shoe"?"select":o.id;
     const arg=o.id==="shoe"?T.rims[o.n]:o.n,r=T.act(e,s,k,arg,v);
     if(r==="turning"){AudioM.woodCatch();if(!motion){for(let i=0;i<8;i++)T.step(s,.12);save(s);}return true;}
     if(["picked","seated","recovered","free"].includes(r)){
        if(r==="recovered")AudioM.discover();else AudioM.woodCatch();save(s,r);
     }else if(r==="does-not-seat")AudioM.woodCatch();
     return phrases[r]||true;
   }
   return BellView.open({position:()=>initial,state:()=>state,actor:()=>null,advance(_v,dt){if(T.step(s,dt))save(s);return {};},
     leave(v,asked,lost){if(s.resume)s.resume=null;save(s);leave(asked?.id==="back"&&!lost?T.home:v.room===T.alcove?T.alcove:T.service,lost);}},{
       title:"Receiving Turntable",space,mesh,portrait:true,touchStrafe:true,adaptive:true,
       fallback:"The same platform works in the illustrated view.",use,
       trace:window.__QA__?v=>{
         const o=S.pick(e,s,v);
         window.__receivingNative={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,eyeY:v.eyeY,room:s.room,focus:o?{id:o.id,n:o.n}:null,
           stop:s.stop,docked:s.docked,spare:s.spare,turning:!!s.resume,saved:s.proof};
       }:null
   });
 }
 return Object.freeze({open});
})(ReceivingTurntable,ReceivingTurntableSpace,ReceivingTurntableNativeArt);
