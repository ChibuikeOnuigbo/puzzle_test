/* Optional story in two physically intersecting heights. Save evidence
 * separately from camera pose, the wandering actor, and the carried prop. */
"use strict";
const FlyLoftRoom=((S,C,A)=>{
 const title="Nell’s Fly Loft",room=S.room,key=S.key;
 const here=()=>State.get().room,seed=()=>State.get().counts.code,is=r=>r===room;
 const ready=()=>State.flag("fullSurvey")===true&&State.flag("scenery-dock")?.kept===true&&!State.get().ending;
 const linked=(a,b)=>a===room&&(b==="scenerydock"||b==="glasssiding")||a==="scenerydock"&&b===room&&ready();
 const listed=()=>ready()||here()===room?[room]:[];
 const journal=()=>State.flag(key)?.kept?'<section class="investigation-journal"><h3>Nell’s Fly Loft</h3><p>The original call slip records the understudy giving the second bell. The official card claims she wasn’t there. The cut in the scenery was how she got past the usher.</p></section>':"";
 const objective=()=>here()===room&&!State.flag(key)?.kept?"Recover Nell’s original cue slip":null;
 const hints=[
   "The staff’s brass repair matches exactly one of the three rests on the raised fly deck.",
   "Carry it lengthwise up the actual stairs. Turn it across the deck after the last step, where there’s space beside the rail.",
   "Once it’s seated, read the original slip above. Watch the figure with a lit beam or leave by either ground doorway."
 ];
 const replies={held:"The repair on the brass is the mark to match.",seated:"The tray opened. Something’s on the stairs.",
   loose:"That repair doesn’t fit this rest.",blocked:"I can’t bring the staff through at that angle.",
   kept:"Nell gave the cue. They struck her name from the record.","set down":"The staff is back on its stand."};
 const tier=()=>Settings.get("quality");
 let root,run,v,frameId,last=0,paint=0,leaving=false,native=false,rotateTo=null;
 const active=()=>here()===room&&root?.isConnected;
 function reset(){run=S.fresh(seed(),State.flag(key));v=S.initial();rotateTo=null;last=0;paint=0;}
 function current(){if(!run)reset();return run;}
 const state=(k)=>({x:k.x,y:k.y,z:k.z,yaw:k.yaw,pitch:k.pitch,eyeY:k.eyeY,aspect:k.aspect,lamp:k.lamp});
 function status(){
  if(!root||!run)return;
  Object.assign(root.dataset,{flyBusy:String(!!run.job),flyHeight:Number(v.y).toFixed(3),
    flyHeld:String(!!run.case.held),flyFit:String(run.case.seated),flyReceipt:String(run.case.kept)});
  if(window.__QA__)window.__flyLoftFixed={...state(v),watch:v.watch,job:run.job?.id??null,carried:run.case.held,
      chosen:run.case.e.correct,actor:S.actor(run),fit:run.case.seated,kept:run.case.kept};
 }
 const glyph={
  climb:"M9 23h10v-7h9V8h10m-6-5 6 5-6 5",world:"M5 7 20 2 35 7v14l-15 5-15-5Zm0 0 15 5 15-5m-15 5v14",
  eye:"M4 14q15-19 32 0-17 18-32 0Zm12 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  wait:"M14 4v19m11-19v19",down:"M8 7h10v7h10v7h10m-6-5 6 5-6 5",
  dock:"M7 23V5h20v18M13 22V10h9v12m5-5h11m-5-5 5 5-5 5",
  loader:"M5 19h20v-8H5zm20-4h6m-2-4 5 4-5 4M10 8V5m10 3V5",
  auditorium:"M8 22V5h25v17M13 19V8h15v11M17 16h7m-3-3 3 3-3 3",
  cradle:"M5 7v12h31V7M8 13h23",lamp:"M8 4h14l5 8H3zm-2 13h19m-10-4v11"
 };
 function overlays(t,u,hs,passive){
  if(passive)return ["",""];
  let art="",hit="";
  const button=(id,x,y,icon,desc)=>{
   art+='<g transform="translate('+x+' '+y+')"><rect width="57" height="40" rx="4" fill="#211c18" stroke="#75614d"/><path transform="translate(8 7)" d="'+glyph[icon]+'" fill="none" stroke="#dbbe91" stroke-width="2.2"/></g>';
   hit+=hs("fly-"+id,x,y,57,40,desc);
  };
  const at=(id,p,desc,w=56,h=64)=>{
   const [x,y]=A.at(p);
   hit+=hs("fly-"+id,x-w/2,y-h/2,w,h,desc);
  };
  if(t.job){
   button("stop",1166,650,"wait","Stop walking");
   if(t.case.seated&&!t.case.kept)button("watch",90,650,"eye",u.watch?"Look away from the figure":"Watch and light the moving figure");
  }else{
   const top=u.y>1.55;
   const hint=(!top||u.z<1.7)&&!t.case.kept;
   if(hint)button("climb",90,650,"climb","Walk up the real stairs");
   if(top)button("down",90,650,"down","Walk down from the fly deck");
   if(t.case.seated&&!t.case.kept){
    button("watch",173,650,"eye",u.watch?"Look away from the figure":"Watch and light the moving figure");
    button("lamp",255,650,"lamp",u.lamp?"Switch off the torch":"Switch on the torch");
   }
   if(t.case.held)button("drop",338,650,"cradle","Return the staff to its stand");
   button("world",1166,650,"world","Explore the Fly Loft in first person");
   if(top){
    button("dock",423,650,"dock","Return to the Scenery Dock");
    button("loader",504,650,"loader","Take the loading exit to the Glass Siding");
    if(AudienceGalleryRoom.ready())button("audience",585,650,"auditorium","Enter the Audience Gallery");
   }
   for(const k of S.controls(t)){
    if(k.id==="dock"&&!top){
     const p={...k.p,y:.12},[x,y]=A.at(p);
     art+='<g transform="translate('+Math.round(x-17)+' '+Math.round(y-16)+')" pointer-events="none"><path d="'+glyph.dock+'" fill="none" stroke="#bca272" stroke-opacity=".82" stroke-width="2.8"/></g>';
     at(k.id,p,k.label,124,85);
    }
    else if(k.id==="loader"&&!top)at(k.id,k.p,k.label,99,142);
    else if(k.id==="audience"&&!top&&AudienceGalleryRoom.ready())at(k.id,k.p,k.label,135,150);
    else if(k.id==="take"&&!top)at(k.id,k.p,k.label,110,112);
    else if(k.id.startsWith("slot")&&top){
      const i=Number(k.id.slice(4)),shape=t.case.e.order[i],narrow=matchMedia("(max-width:600px)").matches;
      if(narrow){
       const x=490+i*174,y=451;
       const mark=shape==="copper loop"?"M67 39h24v24H67Z":shape==="twin rivets"?"M69 52a4 4 0 1 0 8 0 4 4 0 1 0-8 0m16 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0":"M65 40v24m14-24v24m14-24v24";
       art+='<g transform="translate('+x+' '+y+')" pointer-events="none"><path d="M7 11h144l9 100H0Z" fill="#332921" stroke="#8a6d4b" stroke-width="4"/><path d="M15 20h129l6 76H9Z" fill="#63564a" stroke="#302922" stroke-width="3"/><path d="'+mark+'" fill="none" stroke="#ecd6a3" stroke-width="4"/></g>';
       hit+=hs("fly-"+k.id,x,y,160,116,k.label);
      }else at(k.id,{...k.p,z:2.331,y:k.p.y+.02},k.label,25,59);
    }
    else if(k.id==="note"&&top)at(k.id,k.p,k.label,70,76);
   }
  }
  return [art,hit];
 }
 function draw(t,u,hs,passive=false){
  const [art,hits]=overlays(t,u,hs,passive);
  return `<svg xmlns="http://www.w3.org/2000/svg" data-fly-loft viewBox="0 0 1280 720"><defs>
  <radialGradient id="fly-v"><stop stop-color="#211d19" stop-opacity="0"/><stop offset="1" stop-color="#0a1014" stop-opacity=".67"/></radialGradient>
  </defs><g id="layer-back"><rect width="1280" height="720" fill="#171b1d"/><g id="fly-picture" pointer-events="none">${A.fixed(t,u,tier())}</g>
  <rect pointer-events="none" width="1280" height="720" fill="url(#fly-v)"/></g><g id="layer-mid"></g><g id="layer-front"><g id="fly-commands">${art}</g>
  </g><g id="hotspots">${hits}</g></svg>`;
 }
 const scene=hs=>draw(current(),v,hs),preview=()=>draw(S.fresh(seed(),null),S.initial(),()=>"",true);
 function refresh(focus){
  if(!active())return;
  if(!Rooms.redrawParts(room,["fly-picture","fly-commands","hotspots"],scene))Rooms.render();
  status();
  if(focus&&root?.isConnected)(root.querySelector('[data-hs="fly-'+focus+'"]')||root.querySelector("#hotspots [data-hs]"))?.focus({preventScroll:true});
 }
 function settle(k){
  const target=k==="dock"?"scenerydock":k==="audience"?"audiencegallery":"glasssiding";
  if(!active()||leaving||Rooms.transitioning()||Popups.count()||!(target==="audiencegallery"?AudienceGalleryRoom.linked(room,target):linked(room,target)))return;
  leaving=true;Rooms.goto(target);
  if(here()===room&&!Rooms.transitioning())leaving=false;
 }
 function result(out,fixed=false){
  if(out==="dock"||out==="loader"||out==="audience"){settle(out);return;}
  if(out==="seated"||out==="kept"){
   State.setFlag(key,C.save(run.case));
   if(out==="kept"){State.setCheckpoint("Recovered Nell’s real stage cue.");
    State.logEvent("survey","Filed Nell’s original backstage call slip");AudioM.discover();}
   else AudioM.woodCatch();
   Game.refreshHUD();
  }
  const reply=replies[out];if(fixed&&reply)RoomFeedback.show(reply);return reply;
 }
 function caught(){
  reset();AudioM.woodCatch();
  RoomFeedback.show("I’m back at the entrance. The fitted staff stayed where I left it.");
  refresh();
 }
 function frame(now){
  frameId=0;if(!active()||!run)return;
  const dt=last?Math.min(.062,(now-last)/1000):0;last=now;
  if(!native&&!Popups.count()&&!document.hidden&&!Rooms.transitioning()&&!leaving){
   const was=run.job,job=S.pathStep(run,v,dt),event=S.tick(run,v,dt);
   if(event.caught)caught();
   else{
    if(event.ring)AudioM.footwayChain();
    if(event.cue)RoomFeedback.show(event.cue);
    if(job){
     if(was?.done)result(S.act(run,v,job),true);
     else if(job==="blocked")result(job,true);
     refresh(was?.focus?job:null);
    }else if((run.job||S.actor(run))&&now-paint>92){
     paint=now;const g=root?.querySelector("#fly-picture");if(g)g.innerHTML=A.fixed(run,v,tier());status();
    }
   }
  }
  if(active()&&!frameId)frameId=requestAnimationFrame(frame);
 }
 function mount(holder,id){
  if(id!==room){
   if(frameId)cancelAnimationFrame(frameId);
   if(window.__QA__){delete window.__flyLoftFixed;delete window.__flyLoftNative;}
   root=null;run=null;v=null;frameId=0;native=false;leaving=false;return;
  }
  current();root=holder.querySelector(":scope > svg");last=0;leaving=false;status();
  if(!frameId)frameId=requestAnimationFrame(frame);
 }
 function nativeWalk(){
  if(!run||native)return;
  v.watch=false;
  const extraControl={label:"Turn the staff a quarter",icon:"hand",key:"KeyR",keysHelp:" Press R to turn the cue staff a quarter.",pressed:false,
   toggle(){if(!run.case.held)return false;
     rotateTo=Math.abs(run.case.held.angle-Math.PI/2)<.20?0:Math.PI/2;return rotateTo!==0;}};
  native=BellView.open({
   position:()=>v,state:()=>run,actor:()=>S.actor(run),
   advance(p,dt){
    if(rotateTo!==null&&run.case.held){
     if(S.turnStaff(run,p,rotateTo,dt*1.74)&&Math.abs(rotateTo-run.case.held.angle)<.014)rotateTo=null;
    }else rotateTo=null;
    const event=S.tick(run,p,dt);
    if(event.ring)AudioM.footwayChain();
    return event;
   },
   leave(p,o,lost){
    native=false;rotateTo=null;
    if(window.__QA__)delete window.__flyLoftNative;
    if(here()!==room)return;
    if(run.caught){caught();return;}
    v={...p,watch:false};
    if(o?.id==="dock"||o?.id==="loader"||o?.id==="audience"){settle(o.id);return;}
    if(lost)RoomFeedback.show("The illustrated fly loft is still playable.");
    refresh();
   }
  },{title,space:{fresh:S.initial,move:S.move,pick:S.pick},mesh:A.mesh(tier()),extraControl,portrait:true,adaptive:true,touchStrafe:true,
   fallback:"The illustrated fly loft is still playable.",
   use(o,p){if(o.id==="dock"||o.id==="loader"||o.id==="audience")return false;return result(S.act(run,p,o.id))||true;},
   trace:window.__QA__?(p,actor)=>{window.__flyLoftNative={...state(p),actor,carried:run.case.held,
      chosen:run.case.e.correct,fit:run.case.seated,kept:run.case.kept,control:S.pick(run,p)?.id||null};}:null});
 }
 function use(id){
  if(!active()||native||leaving||Rooms.transitioning()||Popups.count())return;
  if(id==="watch"){v.watch=!v.watch;if(v.watch)v.lamp=true;refresh(id);return;}
  if(id==="lamp"){v.lamp=!v.lamp;if(!v.lamp)v.watch=false;refresh(id);return;}
  if(id==="stop"){run.job=null;refresh(id);return;}
  if(run.job)return;
  if(id==="world"){nativeWalk();return;}
  if(id==="drop"){result(S.act(run,v,id),true);refresh(id);return;}
  if(id==="audience"&&!AudienceGalleryRoom.ready())return;
  const item=S.controls(run).find(k=>k.id===id),focus=root?.contains(document.activeElement)===true;
  // Stashing the long staff on an exit's approach never gates an ordinary exit.
  if((id==="dock"||id==="loader"||id==="audience"||id==="down")&&run.case.held)C.release(run.case);
  const dest=id==="climb"?S.turnClear:id==="down"?S.takePlace:item?.stand;
  if(!dest||!S.queue(run,v,id,dest)){result("blocked",true);return;}
  run.job.done=!!item;run.job.focus=focus;refresh();
 }
 const actions=Object.freeze(Object.fromEntries(["climb","down","dock","loader","audience","world","watch","lamp","stop","drop","take","slot0","slot1","slot2","note"]
    .map(id=>["fly-"+id,()=>use(id)])));
 return Object.freeze({own:is,linked,listed,ready,objective,hints,journal,scene,preview,mount,actions});
})(FlyLoftSpace,FlyLoftCase,FlyLoftArt);
