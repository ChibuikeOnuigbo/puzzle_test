"use strict";
const WaitingPlatformRoom=((D,A)=>{
 const here=()=>State.get().room,raw=()=>D.save(State.flag(D.key)),own=r=>r===D.room;
 const available=()=>State.flag("fullSurvey")===true&&ReturnTicketRoom.state().filed;
 const linked=(a,b)=>D.links(a,b,available());
 const ready=()=>!Rooms.transitioning()&&!Popups.count(),q=()=>Settings.get("quality");
 let t=null,v=null,root=null,from=null,native=false,job=null,last=0,frame=0,repaint=0,mode="";
 const state=()=>t??=D.fresh(raw()),view=()=>v??=D.start();
 const stamp=()=>State.setFlag(D.key,D.save(state()));
 const objective=()=>own(here())&&!raw().kept?"Recover the waiting platform’s recording":null;
 const hints=[
  "The recorder’s other face points the ticking toward the far wall. There’s a hatch in front of the bench.",
  "Slide the screen from the middle footplate or go around it. Keep the conductor in your torch. The bench breaks his line of sight if you crouch.",
  "The wax cylinder is on the far luggage rack. You can always climb back out. The conductor cannot take the cylinder out of your hands."
 ];
 const journal=()=>raw().kept?'<section class="investigation-journal"><h3>The Waiting Platform</h3><p>On the cylinder, Mara calls out one seat and waits for the answer. The recorder’s copy contains the same reply twice.</p></section>':"";
 const preview=()=>A.fixed(D.fresh(raw()),D.start(),q(),()=>" ",true);
 const scene=hs=>A.fixed(state(),view(),q(),hs);
 const attach=preview=>available()?A.clue(raw(),preview):"";
 const anchor=(hs,preview)=>!preview&&available()?hs("wp-turn",...A.turn,raw().turned?"Turn the clock outward":"Turn the clock toward the wall","v_wp-turn")+
    hs("wp-entry",...A.hatch,"Climb down to the waiting platform","v_wp-entry"):"";
 function go(to){if(ready()&&linked(here(),to))Rooms.goto(to);}
 function turn(){
  if(here()!==D.parent||!available()||!ready())return;
  const next=raw();next.turned=!next.turned;
  const keyFocus=document.activeElement?.matches(":focus-visible");
  State.setFlag(D.key,next);AudioM.woodCatch();Rooms.render();
  if(keyFocus)document.querySelector('#scene-holder>svg>#hotspots [data-hs="wp-turn"]')?.focus({preventScroll:true});
 }
 function refresh(focus=null){
  if(!root?.isConnected)return;
  if(!Rooms.redrawParts(D.room,["layer-mid","hotspots"],scene))Rooms.render();
  if(focus)root.querySelector('[data-hs="'+focus+'"]')?.focus({preventScroll:true});
 }
 function proof(s,p){
  if(!window.__QA__)return;
  window.__waitingPlatform={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,eyeY:p.eyeY,lamp:p.lamp,crouched:s.crouched,
   actor:D.actor(s),cover:D.cover(s,p),frozen:s.unit.frozen,focus:D.pick(s,p)?.id,screen:D.placement(s),stops:s.stops,
   kept:s.kept,catchCount:s.catchCount};
 }
 function cue(s,p,step){
  const previous=mode;mode=step;
  if(step==="retreat"){
   stamp();job=null;AudioM.woodCatch();
   return s.kept?"Back by the ladder. The cylinder’s safe.":"Back by the ladder. I can try again.";
  }
  if(previous!==step&&step==="quickening"){AudioM.distantKnock();return "Those steps are speeding up.";}
  return "";
 }
 function used(id,p,finishHere){
  const t=state(),response=D.use(t,id,p);
  if(response==="exit"){if(finishHere)go(D.parent);return false;}
  if(response==="kept"){
   stamp();AudioM.pickup();
   State.logEvent("survey","Kept Mara’s original passenger announcement on the wax cylinder");
   if(finishHere){refresh();Game.refreshHUD();}
   return "Only one reply. The other was stamped in.";
  }
  if(response==="sliding"){AudioM.woodCatch();return true;}
  if(response==="blocked")return "Something’s still in the rail.";
  if(response==="reach")return "I can’t reach that from here.";
  return true;
 }
 function crouch(p){
  const s=state();s.crouched=!s.crouched;p.eyeY=s.crouched?.71:1.56;return s.crouched;
 }
 function walk(){
  if(!own(here())||!ready()||native)return;
  const s=state();
  const w=BellView.open({position:()=>({...view()}),state:()=>s,actor:()=>D.actor(s),
    advance(p,dt){const step=D.tick(s,p,dt);if(!s.slide&&State.flag(D.key)?.stops!==s.stops)stamp();const say=cue(s,p,step);return say?{cue:say}:{};},
    leave(p,o,lost){native=false;v={...p};stamp();
     if(o?.id==="back"){go(D.parent);return;}
     if(lost)RoomFeedback.show("You can still cross in room view.");
     refresh("wp-world");Game.refreshHUD();}},
   {title:"The Waiting Platform",space:{fresh:D.start,move:(_s,p,k,dt)=>D.move(s,p,k,dt),pick:(_s,p)=>D.pick(s,p)},
    mesh:A.mesh(q()),adaptive:true,portrait:true,fitControls:true,touchStrafe:true,sprint:true,
    extraControl:{label:"Crouch",icon:"duck",key:"KeyC",pressed:s.crouched,keysHelp:" Press C to crouch.",toggle:crouch},
    shelter:p=>D.cover(s,p),fallback:"You can still cross in room view.",
    use:(hit,p)=>used(hit.id,p,false),trace:window.__QA__?p=>proof(s,p):null});
  native=w===true;
 }
 function draw(now){
  frame=0;if(!root?.isConnected||!own(here()))return;
  const dt=last?Math.min(.07,(now-last)/1000):0;last=now;
  if(!native&&ready()&&!document.hidden&&!document.querySelector("#modal-shade.active")){
   const s=state(),p=view(),hadJob=Boolean(job),hadSlide=Boolean(s.slide);
   if(job){
    const dx=job.x-p.x,dz=job.z-p.z,n=Math.hypot(dx,dz);
    if(n<.04){p.x=job.x;p.z=job.z;job=null;p.yaw=.02;}
    else if(D.walk(s,p,job)){
     const pace=Math.min(n,(s.crouched?1.16:2.36)*dt)/n;p.x+=dx*pace;p.z+=dz*pace;
     p.yaw=Math.atan2(dx,dz);
    }else{job=null;p.yaw=.02;}
   }
   const step=D.tick(s,p,dt),result=cue(s,p,step);
   if(result)RoomFeedback.show(result);
   if(!s.slide&&State.flag(D.key)?.stops!==s.stops)stamp();
   if(hadJob&&!job||hadSlide&&!s.slide||step==="retreat"){
    const focus=document.activeElement?.matches(":focus-visible")?document.activeElement.dataset.hs:null;
    refresh(focus);
   }
   if(now-repaint>110){
    repaint=now;const live=root.querySelector("#wp-motion");if(live)live.innerHTML=A.motion(s,p);
    proof(s,p);
   }
  }
  if(root?.isConnected)frame=requestAnimationFrame(draw);
 }
 function mount(holder,r){
  if(r!==from){from=r;cancelAnimationFrame(frame);frame=0;t=v=job=null;root=null;last=0;native=false;mode="";}
  if(!own(r))return;
  root=holder.querySelector(":scope>[data-waiting-platform]");
  if(root&&!frame)frame=requestAnimationFrame(draw);
 }
 function act(id){
  if(!own(here())||!ready()||native)return;
  const p=view(),s=state();
  if(id==="world"){if(!job)walk();return;}
  if(id==="lamp"){p.lamp=!p.lamp;refresh("wp-lamp");return;}
  if(id==="cover"){crouch(p);refresh("wp-cover");return;}
  if(job)return;
  if(id.startsWith("pad-")){
   const aim=D.pads[Number(id.at(-1))];if(aim&&D.walk(s,p,aim)){job=aim;refresh();}
   return;
  }
  const answer=used(id,p,true);if(typeof answer==="string")RoomFeedback.show(answer);
 }
 const actions={"wp-entry":()=>go(D.room),"wp-turn":turn,...Object.fromEntries(
  ["world","back","lamp","cover","slide","take",...D.pads.map((_,i)=>"pad-"+i)].map(id=>["wp-"+id,()=>act(id)]))};
 return Object.freeze({own,available,linked,objective,hints,journal,preview,scene,attach,anchor,actions,mount});
})(WaitingPlatform,WaitingPlatformArt);
