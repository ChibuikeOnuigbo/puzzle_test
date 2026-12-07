"use strict";
const OutlineWalkRoom=((B,W,A)=>{
 function open(s,ed,active,leave){
  const work={s,ed,v:W.spawn(s)};
  return BellView.open({
   state:()=>work,position:()=>work.v,actor:()=>null,
   advance(v){work.v=v;return {};},
   leave(v,o,lost){
    if(window.__QA__)delete window.__outlineWalk;
    leave(o?.exit||null,lost);
   }
  },{
   title:"Walk the lantern dais",
   mesh:A.mesh(Settings.get("quality")),portrait:true,touchStrafe:true,adaptive:true,fixtureControlsOnly:true,
   space:{fresh:()=>W.spawn(s),move:(w,v,input,dt)=>W.move(w.s,v,input,dt),pick:(w,v)=>W.pick(w.s,v)},
   fallback:"The illustrated lantern dais still works.",
   use(o,v){
    work.v=v;
    const result=W.use(s,ed,v,o);
    if(result===B.home||result===B.wash)return false;
    if(result)active(result,s);
    if(result==="filed")return "They wouldn’t look at her. The lamp did.";
    if(result==="open")return "The two stitches caught. The tray is open.";
    if(result==="blocked")return "The lip is in the way.";
    if(result==="move")return true;
    if(result==="light"||result==="stance")return true;
    return true;
   },
   trace:window.__QA__?v=>{window.__outlineWalk={...v,mask:s.mask,low:s.low,slot:s.slot,open:s.open,filed:s.filed};}:null
  });
 }
 return {open};
})(BorrowedOutline,OutlineWalk,OutlineWalkArt);
