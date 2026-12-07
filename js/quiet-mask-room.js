/* Nell's cast slip stays with the fitted cradle, never with a menu. */
"use strict";
const QuietMaskRoom=(()=>{
 const D=MaskWalk,A=QuietMaskArt,room=D.room,key=D.key,name="The Quiet Mask Table",here=()=>State.get().room,
  own=r=>r===room,seed=()=>State.get().counts.code,quality=()=>Settings.get("quality");
 const exits=["ghostapron","scenerydock"];
 const ready=()=>State.flag("fullSurvey")===true&&State.flag("ghost-apron")?.read===true&&!State.get().ending;
 const linked=(a,b)=>own(a)&&exits.includes(b)||a==="ghostapron"&&own(b)&&ready();
 const listed=()=>ready()||own(here())?[room]:[];
 const objective=()=>own(here())&&!State.flag(key)?.collected?"Keep Nell’s casting slip":null;
 const journal=()=>State.flag(key)?.collected?'<section class="investigation-journal"><h3>The Quiet Mask Table</h3><p>The cast was made from Nell, not from the replacement named on the later bill.</p></section>':"";
 const hints=[
   "Look at the two torn copper marks in the tilted mirror. Look for those scars on a hanging face.",
   "Return a wrong face to its own hook. The controls at the edges of the cradle turn the neck.",
   "Press the face in only when both brass points line up, then lift the casting slip."
 ];
 let w=null,root=null,frame=0,t=0,drawAt=0,from=null,native=false,leaving=false;
 const model=()=>w||(w=D.fresh(seed(),State.flag(key),from));
 const active=()=>own(here())&&root?.isConnected&&!leaving;
 const chars={world:"M5 11 17 5 30 11v12l-13 5L5 23Z M5 11l12 5 13-5m-13 5v12",
  stop:"M15 7v19m7-19v19",back:"M24 10l-10 9 10 8 M14 19h15",next:"M13 10l10 9-10 8 M8 19h15"};
 function plaque(id,x,y){return '<g transform="translate('+x+' '+y+')" pointer-events="none"><rect width="46" height="41" rx="5" fill="#1e1c19" stroke="#66533f"/><path transform="translate(3 0)" d="'+chars[id]+'" stroke="#d7bb90" stroke-width="2" fill="none"/></g>';}
 function interact(s,hs){
   let side=plaque(s.job?"stop":"world",1200,654),hit=hs("qm-"+(s.job?"stop":"world"),1200,654,46,41,s.job?"Stop walking":"Walk through the mask room in 3D");
   if(s.job)return {side,hit};
   if(HushedUsherRoom.ready()){
    side+='<g transform="translate(1073 618)" pointer-events="none"><path d="M0 0h99l15 37H-13Z" fill="#292722" stroke="#776950" stroke-width="3"/><path d="M0 6h95l7 21H-6Z" fill="#1a211f"/><path d="M14 8l-4 17m20-17-2 17m19-17v17m16-17 2 17m17-17 5 17" stroke="#55584b"/><ellipse cx="49" cy="14" rx="12" ry="4" fill="none" stroke="#ad9064" stroke-width="2"/><path d="M16 32h74" stroke="#896d49"/></g>';
    hit+=hs("qm-usher",1056,606,133,55,"Lift the staff hatch");
   }
   const mobile=matchMedia("(max-width:600px)").matches;
   for(const q of D.props(s)){
    if(q.to){
     const left=q.to==="ghostapron",x=left?23:1200;
     side+=plaque(left?"back":"next",x,534);hit+=hs("qm-"+q.id,x,534,46,41,q.label);continue;
    }
    if(q.id==="angle"||q.id==="angleback"||q.id==="fit"){
     const [x,y]=A.project(q.p);
     hit+=hs("qm-"+q.id,x-22,y-17,44,34,q.label);continue;
    }
    const [x,y]=A.project(q.p),size=mobile?68:54;
    hit+=hs("qm-"+q.id,x-size/2,y-size/2,size,size,q.label);
   }
   return {side,hit};
 }
 function shell(w,hs,passive){
   const o=passive?{side:"",hit:""}:interact(w,hs);
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-quiet-mask><defs><radialGradient id="qm-shade"><stop stop-color="#1c1510" stop-opacity="0"/><stop offset="1" stop-color="#0b0e10" stop-opacity=".68"/></radialGradient></defs>'+
     '<g id="layer-back"><rect width="1280" height="720" fill="#211b18"/><g pointer-events="none" id="qm-art">'+A.fixed(w,quality())+'</g>'+
     '<rect width="1280" height="720" fill="url(#qm-shade)" pointer-events="none"/></g><g id="layer-mid"></g>'+
     '<g id="layer-front"><g id="qm-buttons">'+o.side+'</g></g><g id="hotspots">'+o.hit+'</g></svg>';
 }
 const scene=hs=>shell(model(),hs,false),preview=()=>shell(D.fresh(seed()),()=>"",true);
 function status(p){
   if(!root)return;
   Object.assign(root.dataset,{maskBusy:String(!!w.job||!!w.core.rotation),maskFitted:String(w.core.fitted),maskHeld:String(w.core.held!==null)});
   if(window.__QA__)window.__quietMask={state:D.save(w),v:{...p??w.view},slots:[...w.core.e.arrangement],required:w.core.e.proper,angle:w.core.e.angle};
 }
 function refresh(focus){
    if(!active())return;
    if(!Rooms.redrawParts(room,["qm-art","qm-buttons","hotspots"],scene))Rooms.render();
    status();if(focus)root.querySelector('[data-hs="qm-'+focus+'"]')?.focus({preventScroll:true});
 }
 function leave(to){
    if(!active()||Rooms.transitioning()||!linked(room,to))return;
    leaving=true;Rooms.goto(to);if(own(here())&&!Rooms.transitioning())leaving=false;
 }
 function respond(o,fixed){
    if(o.to)leave(o.to);
    if(o.save){State.setFlag(key,D.save(w));if(!w.core.rotation)AudioM.woodCatch();}
    if(o.found){State.setCheckpoint("Kept Nell’s casting slip.");State.logEvent("survey","Kept the signed casting slip from the mask table");AudioM.discover();Game.refreshHUD();}
    if(fixed&&o.say)RoomFeedback.show(o.say);
 }
 function paint(now){
    frame=0;if(!active())return;
    const dt=t?Math.min(.07,(now-t)/1000):0;t=now;
    if(!native&&!document.hidden&&!Rooms.transitioning()&&!Popups.count()&&(w.job||w.core.rotation)){
      const o=D.advance(w,w.view,dt);respond(o,true);
      if(!active())return;
      if(o.refresh)refresh(o.focus);
      else if(o.moving&&w.core.held!==null&&(w.core.rotation||w.job)&&now-drawAt>111){
        const node=root.querySelector("#qm-art");
        if(node)node.innerHTML=A.fixed(w,quality());
        drawAt=now;
      }
    }
    if(active())frame=requestAnimationFrame(paint);
 }
 function mount(holder,r){
    if(!own(r)){from=r;if(frame)cancelAnimationFrame(frame);frame=0;t=0;root=null;w=null;native=false;leaving=false;if(window.__QA__)delete window.__quietMask;return;}
    model();root=holder.querySelector(":scope > svg");leaving=false;status();
    if(!frame)frame=requestAnimationFrame(paint);
 }
 function world(){
   native=BellView.open({state:()=>w,position:()=>w.view,actor:()=>null,
    advance(p,dt){w.nativeEye={x:p.x,eyeY:p.eyeY,z:p.z,yaw:p.yaw};const o=D.advance(w,p,dt);respond(o,false);return {cue:o.say};},
    leave(v,o,lost){native=false;if(!active())return;w.nativeEye=null;w.view={...v};
      if(o?.to){leave(o.to);return;}
      if(lost)RoomFeedback.show("The illustrated room still works.");
      refresh("world");
    }
   },{title:name,space:{fresh:D.initial,move:D.move,pick:D.pick},mesh:A.mesh(quality()),
     fallback:"The illustrated room still works.",adaptive:true,portrait:true,touchStrafe:true,
     use(q,p){if(q.to)return false;const o=D.use(w,p,q.id);respond(o,false);return o.say||true;},
     trace:window.__QA__?p=>status(p):null});
 }
 function act(id){
    if(!active()||native||Rooms.transitioning()||Popups.count())return;
    if(id==="world"){world();return;}
    if(id==="usher"){if(HushedUsherRoom.ready())Rooms.goto("hushedusher");return;}
    if(id==="stop"){w.job=null;refresh("world");return;}
    if(!D.queue(w,w.view,id))RoomFeedback.show("I can’t reach it from here.");
    else refresh();
 }
 const ids=["apron","wardrobe","peg0","peg1","peg2","angle","angleback","fit","take","world","stop","usher"];
 return {own,ready,linked,listed,objective,journal,hints,scene,preview,mount,actions:Object.fromEntries(ids.map(id=>["qm-"+id,()=>act(id)]))};
})();
