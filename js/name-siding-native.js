"use strict";
const NameSidingNative=((M,S,A)=>{
 const spoken={wall:"The card is legible.",guide:"Wall first, then aisle, then window.",brass:"The name matches the brass emblem.",
  moved:"The points clack. The carrier shifts.",blocked:"That transfer catches. The window bend takes singles.",reset:"The shoes are back on the floor marks.",
  mismatch:"The three positions still disagree, or the pull line is occupied.",evidence:"I need the stools, the route and all six emblems.",
  lifted:"The strip comes up whole. I can take it through to the press.",filed:"Three names. The office recorded one blank delivery.",finished:"The names are filed."};
 function open(t,raw,type,commit,leave){
   const reduced=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
   let side=type; t.pick=null;t.motion=null;t.time=0;
   return BellView.open({
     position:()=>S.restore(t,raw,type),state:()=>t,actor:()=>null,
     advance(v,dt){
       const now=S.side(v);
       if(now!==side){t.pick=null;side=now;}
       if(t.motion&&(t.time+=dt)>=.33){t.motion=null;t.time=0;}
       return v.room==="steps"&&v.z< -4.20?{passage:"nightroster"}:{};
     },
     leave(v,requested,lost){
       if(window.__QA__)delete window.__nameSidingWalk;
       const last=S.side(v);
       leave(S.restore(t,v,last),last,requested?.name==="nightroster",lost);
     }
   },{
     space:S,mesh:A.mesh,title:"Walk the Carrier Works",portrait:true,touchStrafe:true,sprint:true,
     fallback:"3D is unavailable. The stools, emblems and working table are still here in room view.",
     use({name},v){
       if(t.motion)return "Let the shoes reach the buffer.";
       if(name.startsWith("pull-")){
         const a=name.split("-"),from=Number(a[1]),count=Number(a[2]);
         if(t.pick?.from===from&&t.pick?.count===count){t.pick=null;return "Coupling released.";}
         t.pick={from,count};return count===1?"One shoe on the coupling.":"A coupled pair.";
       }
       if(name.startsWith("place-")){
         if(!t.pick)return "Take a shoe from the front first.";
         const to=Number(name.slice(6)),{from,count}=t.pick,before=t.s.tracks.map(l=>l.slice());
         const r=M.act(t.s,t.e,"move",{from,to,count});
         if(r==="moved"){
           commit(t.s,r);AudioM.woodCatch();
           if(!reduced()){
             t.motion=before[from].slice(-count).map((id,j)=>({
               id,a:S.slot(from,before[from].length-count+j),b:S.slot(to,t.s.tracks[to].indexOf(id))
             }));
             t.time=0;
           }
           t.pick=null;
         }
         return spoken[r]||true;
       }
       let r,arg=-1;
       if(name.startsWith("seat")){arg=Number(name.at(-1));r=M.act(t.s,t.e,"wall",arg);}
       else if(name==="guide")r=M.act(t.s,t.e,"wall",3);
       else if(name.startsWith("shoe")){arg=Number(name.at(-1));r=M.act(t.s,t.e,"brass",arg);}
       else r=M.act(t.s,t.e,name);
       if(["wall","brass","reset","lifted","filed"].includes(r))commit(t.s,r);
       if(r==="reset")t.pick=null;
       if(r==="wall"&&arg>=0)return ["Wall","Window","Aisle"][arg]+": "+t.e.stools[arg]+".";
       if(r==="wall"&&name==="guide")return spoken.guide;
       if(r==="brass")return t.e.cues[arg].person+": "+t.e.cues[arg].glyph+".";
       return spoken[r]||true;
     },
     trace:window.__QA__?v=>{window.__nameSidingWalk={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,lamp:v.lamp,aspect:v.aspect,
       room:v.room,current:S.pick(t,v)?.name??null,move:t.motion?.length??0,selection:t.pick?{...t.pick}:null,...t.s};}:null
   });
 }
 return Object.freeze({open});
})(NameSiding,NameSidingWalk,NameSidingNativeArt);
