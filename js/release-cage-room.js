"use strict";
const ReleaseCageRoom=((D,A)=>{
 const own=r=>r===D.room,here=()=>State.get().room,open=()=>State.flag("fullSurvey")===true;
 const linked=(a,b)=>D.link(a,b,open());
 const edition=()=>D.edition(State.get().counts.code),read=()=>D.safe(State.flag(D.key),edition());
 const point=(hs,preview)=>!preview&&open()?hs("rc-entry",...A.bounds.entry,"Enter the hoist room","v_rc-entry"):"";
 const door=preview=>open()?A.door("entry",D.room,preview):"";
 const scene=hs=>A.draw(Settings.get("quality"),read(),edition(),hs);
 const preview=()=>A.draw(Settings.get("quality"),read(),edition(),()=>"",true);
 const objective=()=>own(here())&&!read().kept?"Raise the cage to the brass landing":null;
 const hints=["Count the weights in the cage. More runs underneath it can carry more weight, but they share the same rope.",
  "The notches beside the rail are the rope's travel limits. Pick a rig strong enough that still reaches the brass stop.",
  "Wind up to the stop, then pull the tray. Release the brake to lower the cage whenever you want to change the rig."];
 const journal=()=>read().kept?'<section class="investigation-journal"><h3>The Release Cage</h3><p>Etta sent the actual release orders up the night hoist. The clerk had been passing off blank deposits as proof that the passengers agreed to stay. Mara’s signed copy was still in the cage.</p></section>':"";
 let moving=null;
 function drawMoving(s,from){
  const root=document.querySelector("#scene-holder>svg[data-release-cage]");
  if(!root||from===s.y||Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const token=moving={},start=performance.now(),duration=620;
  const cage=root.querySelector("[data-rc-cage]"),rope=[...root.querySelectorAll("[data-rc-rope],[data-rc-rope-edge]")],
   crank=root.querySelector("[data-rc-crank]");
  const frame=t=>{
   if(!root.isConnected||moving!==token){if(moving===token)moving=null;return;}
   const f=Math.max(0,Math.min(1,(t-start)/duration)),ease=f*f*(3-2*f),y=from+(s.y-from)*ease;
   cage.setAttribute("transform","translate(0 "+(-y)+")");
   for(const node of rope)node.setAttribute("d",A.ropePath(s.ratio,y));
   crank.setAttribute("transform","rotate("+(s.y>from?720:-360)*ease+" 829 423)");
   if(f<1)requestAnimationFrame(frame);
   else moving=null;
  };
  frame(start);
 }
 const act=(id,which)=>{
  if(!own(here())||moving||Rooms.transitioning()||Popups.count())return;
  const s=read(),from=s.y,result=D.act(s,edition(),id,which);
  if(!result)return;
  const fail={heavy:"The rope strains. The cage does not move.",loaded:"Lower the cage before touching the rope.",
   ratchet:"The brake already holds it.",shut:"The tray catches on the rail."};
  if(fail[result]){RoomFeedback.show(fail[result]);AudioM.woodCatch();return;}
  const focus=document.activeElement?.matches(":focus-visible")?document.activeElement.dataset.hs:null;
  State.setFlag(D.key,s);RoomFeedback.clear();
  if(!Rooms.redrawParts(here(),["rc-live","hotspots"],scene))Rooms.render();
  Game.refreshHUD();drawMoving(s,from);
  if(focus&&result!=="kept"){
   const at=(result==="lowered"?"rc-wind":focus);
   document.querySelector('#scene-holder>svg>#hotspots [data-hs="'+at+'"]')?.focus({preventScroll:true});
  }
  if(result==="short")RoomFeedback.show("The last coil unwinds before the cage reaches the stop.");
  if(result==="kept"){
   AudioM.discover();State.logEvent("survey","Recovered Mara’s signed release order from Etta’s hoist");
   Puzzles.paperPopup("THE RELEASE ORDER",'<p>Found at the night hoist, in Etta’s hand:</p><p><em>Mara never agreed to stay. She signed to leave.</em></p><p>The clerk stamped the blank underneath as though it were the same sheet.</p>');
  }else AudioM.woodCatch();
 };
 function go(to){if(!Rooms.transitioning()&&!Popups.count()&&linked(here(),to))Rooms.goto(to);}
 const actions={"rc-entry":()=>go(D.room),"rc-back":()=>go(D.parent),"rc-wind":()=>act("wind"),
  "rc-brake":()=>act("brake"),"rc-tray":()=>act("tray"),
  ...Object.fromEntries(D.runs.map(n=>["rc-route-"+n,()=>act("route",n)]))};
 return Object.freeze({own,linked,point,door,scene,preview,objective,hints,journal,actions});
})(ReleaseCage,ReleaseCageArt);
