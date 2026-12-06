/* The illustrated and first-person views use the same chapter and receipt. */
"use strict";
const LevelTableNative=((L,S,A)=>{
 const descriptions={marked:"The copper stopped on a stamp.",wash:"The float is clean again.",caught:"The original catch held.",
   drained:"The old pipe returns the ball, clean.",halt:"The rail holds.",file:"Mara’s mark held."};
 function open(e,s,raw,commit,leave){
   const timeline={e,s,time:0,track:null};
   return BellView.open({
      position:()=>S.restore(raw),state:()=>timeline,actor:()=>null,
      advance(v){
        timeline.time=Number.isFinite(v.walkSeconds)?v.walkSeconds:timeline.time;
        if(timeline.track&&timeline.time>=timeline.track.end)timeline.track=null;
        return S.leaving(v)?{passage:L.bench}:{};
      },
      leave(v,request,lost){
        if(window.__QA__)delete window.__nativeLevelTable;
        leave(v,request,lost);
      }
    },{
      title:"Walk around the Level Table",space:S,mesh:A.world,touchStrafe:true,portrait:true,sprint:true,
      fallback:"3D is unavailable. Use the same illustrated table.",
      use({name}){
       if(timeline.track&&timeline.time<timeline.track.end)return true;
       const d=name.startsWith("roll-")?Number(name.slice(5)):null;
       const event=L.act(e,s,L.bench,d===null?name:"roll",d);
       if(!event)return true;
       if(event.pts&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
         const dt=Math.min(.39,.12+event.pts.length*.045);
         timeline.track={points:event.pts,start:timeline.time,end:timeline.time+dt};
       }
       if(event.kind!=="halt")commit(s,event.kind);
       if(event.kind==="caught"||event.kind==="file")AudioM.discover();
       else if(event.kind!=="roll")AudioM.woodCatch();
       return descriptions[event.kind]||true;
      },
      trace:window.__QA__?v=>{
        window.__nativeLevelTable={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,eyeY:v.eyeY,
         at:s.at,stamp:s.stamp,caught:s.caught,filed:s.filed,rolling:!!timeline.track,focus:S.pick(timeline,v)?.name??null};
      }:null
    });
 }
 return {open};
})(LevelTable,LevelTableSpace,LevelTableNativeArt);
