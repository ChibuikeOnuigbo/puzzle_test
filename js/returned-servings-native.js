/* The optional real-time walk uses the very same evidence and wagon state. */
"use strict";
const ReturnedServingsNative=((S,M,A)=>{
 const names={turned:"The brass handle turns.",rolled:"Both guides are clear.",snag:"A handle caught at the guide.",incomplete:"The places do not match the worn shelf.",filed:"They left her supper untouched."};
 function open(e,s,{save=()=>{},leave=()=>{}}={}){
   const runtime={s},quality=Settings.get("quality");
   const reduced=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion:reduce)").matches;
   const rollSeconds=.72;
   let roll=null,z=S.stops[s.station];
   const mesh={practicals:A.lights,sky:[.039,.052,.059],buildMesh:()=>A.model(s,e,quality,z),
    signature:()=>[s.station,s.angles.join(","),s.filed,Math.round(z*60)].join("|")};
   const space={fresh:S.start,move(rt,v,c,dt){
     const before=v.room;
     S.move(s,v,c,dt,roll?.bounds);
     if(v.room!==before){
       const n=v.room===S.N?0:v.room===S.F?1:-1;
       if(n>=0&&!(s.seen&(1<<n))){M.act(s,e,"observe",n);save(s);}
     }
   },pick(rt,v){const p=roll?null:S.pick(rt.s,v);return p?{...p,label:p.name}:null;}};
   return BellView.open({position:S.start,state:()=>runtime,actor:()=>null,advance(_v,dt){
      if(roll){
       const fraction=Math.min(1,(roll.elapsed+=dt)/rollSeconds);
       z=roll.from+(roll.to-roll.from)*(.5-.5*Math.cos(Math.PI*fraction));
       if(fraction===1){z=roll.to;roll=null;}
      }
      return {};
    },
    leave(v,_item,lost){save(s);leave(v.room,lost);}},{
      title:"The Service Return",space,mesh,portrait:true,touchStrafe:true,adaptive:true,
      fallback:"3D is unavailable. Use the room view.",
      use(p,v){
        if(p.room!==v.room)return "That is beyond the partition.";
        if(roll)return true;
        if(p.kind==="roll"&&!S.canRoll(s,v,p.n))return "I need to stand off the rails first.";
        const prev=s.station,outcome=M.act(s,e,p.kind,p.n);
        if(outcome==="rolled"){
          if(reduced())z=S.stops[s.station];
          else roll={from:z,to:S.stops[s.station],elapsed:0,bounds:S.swept(prev,s.station)};
        }
        save(s);
        if(outcome==="filed")AudioM.discover();
        else if(["turned","rolled","snag"].includes(outcome))AudioM.woodCatch();
        return names[outcome]||true;
      },
      trace:window.__QA__?v=>{
       const p=roll?null:S.pick(s,v);
       window.__returnWagonNative={focus:p?{kind:p.kind,n:p.n}:null,x:v.x,z:v.z,eyeY:v.eyeY,yaw:v.yaw,pitch:v.pitch,room:v.room,
        seen:s.seen,angles:s.angles,station:s.station,rolling:!!roll,wagonZ:z,filed:s.filed};
      }:null});
 }
 return Object.freeze({open});
})(ReturnedServingsSpace,ReturnedServings,ReturnedServingsNativeArt);
