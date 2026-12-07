"use strict";
const ThirdLandingRoom=((D,A)=>{
 const here=()=>State.get().room,enabled=()=>State.flag("fullSurvey")===true&&(D.owns(here())||SpeakingTubeRoom.listed().includes(D.parent));
 const seed=()=>State.get().counts.code,data=()=>D.restore(State.flag(D.key),D.edition(seed()));
 const linked=(a,b)=>D.links(a,b,enabled());
 const listed=()=>enabled()?[D.office,D.room]:[];
 const descriptions=["ring","square","triangle"];
 const markText=n=>descriptions[n[0]]+" and "+(n[1]+1)+" stitches";
 const scene=id=>hs=>A.draw(id,D.setup(seed(),data()),Settings.get("quality"),hs);
 const preview=id=>()=>A.draw(id,D.setup(seed(),data()),Settings.get("quality"),()=>"",true);
 const objective=()=>D.owns(here())&&!data().kept?"Find the case that stayed on the landing":null;
 const hints=[
  "The cloth scrap on the dispatch desk shares two features with one case: an embossed shape and its stitching.",
  "Look at the case labels, not the lock faces. One wrong case shares the seam; the other shares the embossing.",
  "In 3D, hold the watchman in your light or use the tall racks and low bench as cover. Take the slip back to the dispatch desk."
 ];
 const journal=()=>data().kept?'<section class="investigation-journal"><h3>The Third Landing</h3><p>The luggage wasn’t lost. Someone on the landing crossed out the names before the cases were delivered back downstairs.</p></section>':"";
 const save=t=>State.setFlag(D.key,t.s);
 function go(r){if(linked(here(),r)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(r);}
 function stamp(t){
  save(t);Rooms.render();Game.refreshHUD();AudioM.discover();
  State.logEvent("survey","Recovered the freight slip with the crossed-out family name");
  Puzzles.paperPopup("THE UNCLAIMED CASE",'<p>Take the slip off before it goes back down. If they see the name sewn inside, they’ll know where we kept it.</p>');
 }
 function walk(){
  if(here()!==D.room||Rooms.transitioning()||Popups.count())return;
  const t=D.setup(seed(),data()),q=Settings.get("quality");
  const still=Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
  const practicals=[DreamPracticalLight.config({x:.02,y:2.58,z:.39,zone:[-3.74,3.74,-3.83,3.86],
   axis:[.13,-1,.3],level:.62,steady:true,phase:0,tint:[.97,.65,.44]})];
  let pace="";
  const practicalBlockers=D.racks.slice(0,3).map(b=>({...b,y0:0,y1:b.h}));
  const mesh={buildMesh:()=>A.mesh(t,q),signature:()=>t.s.tag,practicals,practicalBlockers,sky:[.03,.04,.05],
   sprite:i=>WardGiant.sprite(i,q),angle:(v,o)=>WardGiant.frameIndex(v,o,still),
   spriteSize:[.673,2.36],contactShadow:true,shadowSize:[.37,.21]};
  const space={fresh:D.start,move:(_s,p,k,dt)=>D.move(t,p,k,dt),pick(_s,v){
   const hit=D.target(t,v);
   return hit&&hit.id.startsWith("case-")?{...hit,label:"Check the case with a "+markText(t.e.order[Number(hit.id.slice(-1))])}:hit;
  }};
  BellView.open({position:D.start,state:()=>t,actor:()=>{
   return D.actor(t)||(!t.s.kept?{room:D.room,position:D.home,distance:0,facing:Math.PI}:null);
  },advance(v,dt){
   const step=D.tick(t,v,dt);
   if(step==="retreat"){pace=step;AudioM.woodCatch();return {cue:"Back at the door. I still have the slip."};}
   if(step!==pace){pace=step;if(step==="quickening"){AudioM.distantKnock();return {cue:"The boots are picking up."};}}
   return {};
  },leave(_p,requested){
   save(t);
   if(requested?.id==="plans"&&StitchedPlanRoom.linked(here(),StitchedPlan.office))Rooms.goto(StitchedPlan.office);
   else if(requested?.id==="back")go(D.office);
   else if(here()===D.room){Rooms.render();Game.refreshHUD();}
  }},{title:"The Third Landing",space,mesh,portrait:true,adaptive:true,fitControls:true,touchStrafe:true,sprint:true,
   fallback:"3D is unavailable. The same cases are here in the room view.",
   extraControl:{label:"Crouch",icon:"duck",key:"KeyC",pressed:false,keysHelp:" Press C to crouch.",
    toggle(v){t.crouch=!t.crouch;v.eyeY=t.crouch?.72:1.58;return t.crouch;}},
   shelter:v=>D.refuge(t,v),use(o,v){
    if(o.id==="back"||o.id==="plans")return false;
    if(D.target(t,v)?.id!==o.id)return "The case is out of reach.";
    const response=D.use(t,o.id,true);
    if(response==="tagged"){save(t);AudioM.woodCatch();return "I have the slip. Those boots moved.";}
    return response==="empty"?"Nothing under this label.":true;
   },trace:window.__QA__?p=>{window.__thirdLanding={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,eyeY:p.eyeY,lamp:p.lamp,
    actor:D.actor(t),cover:D.refuge(t,p),focus:D.target(t,p)?.id,pace:t.w.unit.pace,tag:t.s.tag,catchCount:t.caught};}:null});
 }
 function action(id){
  if(!D.owns(here())||Rooms.transitioning()||Popups.count())return;
  const at=here(),t=D.setup(seed(),data());
  if(id==="back"){go(at===D.room?D.office:D.parent);return;}
  if(id==="forward"&&at===D.office){go(D.room);return;}
  if(id==="world"&&at===D.room){walk();return;}
  if(id==="file"&&at===D.office){if(D.use(t,id)==="filed")stamp(t);return;}
  if(at===D.room&&id.startsWith("case-")){
   const r=D.use(t,id);
   if(r==="tagged"){save(t);Rooms.render();Game.refreshHUD();RoomFeedback.show("The original freight slip.");AudioM.pickup();}
   if(r==="empty"){RoomFeedback.show("Nothing under this label.");AudioM.woodCatch();}
  }
 }
 const actions={"tl-entry":()=>go(D.office),...Object.fromEntries(["back","forward","world","file","case-0","case-1","case-2"].map(i=>["tl-"+i,()=>action(i)]))};
 return Object.freeze({owns:D.owns,enabled,linked,listed,scene,preview,objective,hints,journal,actions});
})(ThirdLanding,ThirdLandingArt);
