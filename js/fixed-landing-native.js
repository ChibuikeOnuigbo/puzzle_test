"use strict";
const FixedLandingNative=((F,S,A)=>{
  function open(t,raw,type,report,leave){
    const pos=()=>S.restore(t,raw,type);
    const reduced=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
    const done={open:"The shutter lifted. The far landing is solid.",miss:"The latch still carries weight.",record:"She counted everyone."};
    return BellView.open({
      position:pos,state:()=>t,actor:()=>null,
      advance(v,dt){if(F.tick(t,dt))report(t.s,"settled");
        return v.room==="return"&&v.z<-3.31?{passage:"archive"}:{};
      },
      leave(v,request,lost){
        if(window.__QA__)delete window.__fixedLandingWalk;
        const across=v.room==="tally"||v.room==="sill"&&v.z>=2.83;
        const next=across?"tally":"glass";
        leave(S.restore(t,v,next),next,request?.name==="archive",lost);
      }
    },{
      mesh:A.mesh,space:S,title:"Walk the fixed landing",portrait:true,touchStrafe:true,sprint:true,
      fallback:"3D is unavailable. Use the same two gauges in this view.",
      use(item){
        const res=F.act(t,item.name);
        if(res==="flow"){
          AudioM.woodCatch();
          if(reduced()){while(t.flow)F.tick(t,.12);report(t.s,"settled");}
        }else if(res==="open"||res==="record")report(t.s,res);
        if(res==="miss")AudioM.woodCatch();
        return done[res]||true;
      },
      trace:window.__QA__?v=>{
        window.__fixedLandingWalk={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,room:v.room,aspect:v.aspect,lamp:v.lamp,
          readings:F.drawn(t),targets:t.e.witness,moving:!!t.flow,pick:S.pick(t,v)?.name??null,...t.s};
      }:null
    });
  }
  return {open};
})(FixedLanding,FixedLandingWalk,FixedLandingNativeArt);
