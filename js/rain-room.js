/* The court changes what is load-bearing, not which matching key works. */
"use strict";
const RainRoom=(()=>{
 const M=MileOfRain(HouseDirector),key="mile-of-rain";
 const ids={gallery:"raingallery",workshop:"rainworkshop",gutter:"raingutter",west:"rainwest",east:"raineast",basin:"rainbasin",archive:"rainarchive"};
 const byId=Object.fromEntries(Object.entries(ids).map(([r,id])=>[id,r]));
 const current=()=>byId[State.get().room], owns=id=>Object.hasOwn(byId,id),seed=()=>State.get().counts.code;
 const home=()=>BellRoom.rainDoor();
 const data=(r=current())=>({...M.fresh(),...State.flag(key),room:r||"gallery"});
 const done=()=>State.flag(key)?.proof===true;
 const enabled=()=>State.flag("fullSurvey")===true&&BellRoom.done();
 const pending=()=>enabled()&&State.flag("mileOfRainRequired")===true&&!done()&&!State.flag("finalOpen");
 const listed=()=>enabled()?Object.values(ids).filter(id=>id!==ids.archive||data().crossed):[];
 function linked(from,to){
   if(!enabled())return false;
   if(from===home()||to===home())return (from===home()?to:from)===ids.gallery;
   return owns(from)&&owns(to)&&M.linked(data(byId[from]),byId[to]);
 }
 const verdict="The rain line runs inward from the courtyard, not outward. The copy of the receipt was prepared inside after the memorial arrived.";
 const receipt=()=>done()?"<p>"+verdict+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Inward Rain Line</h3>'+receipt()+(State.flag(key)?.watermark?'<p>The canopy also held the older, woodcut impression of the crossed gutter.</p>':'')+"</section>":"";
 const objective=()=>current()&&!done()?"Trace the original rain line":null;
 const hints=[
   "Take the scoop from the workshop and the cracked float from the gutter. Use both views of the current, not the printed receipt.",
   "At the gutter, notice which way the spray bends. An upturned tread reverses that direction. Set the catch so the wet line reaches the actual notch.",
   "A wrong pour only floods the unsound edge. Step into the dry workshop, shelter, and drain it. The back door and both approach ledges stay reachable."
 ];
 const homeArt=r=>enabled()&&r===home()?(r==="bellstairs"?
   '<g id="v-rain-enter" data-rain-culvert><path d="M1028 497V406q80-91 173 0v91Z" fill="#201f24" stroke="#6d7268" stroke-width="8"/><path d="M1035 495l42-36h81l36 36Z" fill="#4f514b"/><path d="M1051 482h129m-118-9h110m-91-9h75" fill="none" stroke="#8b8576" stroke-width="3"/><path d="M1023 495h183" stroke="#3c3839" stroke-width="8"/></g>':
   '<path id="v-rain-enter" d="M1029 497V379l20-38h134l29 38v118Z" fill="#2a282e" stroke="#6c7772" stroke-width="8"/>'):"";
 const homeSpot=(r,hs)=>enabled()&&r===home()?hs("rain-enter",1020,338,196,165,
   r==="bellstairs"?"Take the open rain culvert":"Open the unlatched courtyard door","v-rain-enter"):"";
 function go(r){
  const to=r==="home"?home():ids[r],from=State.get().room;
  if(!linked(from,to))return;
  if(owns(from)&&owns(to)){
    const s=data();
    if(M.action(s,"move",r,seed())!=="arrived")return;
    State.setFlag(key,s);
  }
  Rooms.goto(to);
 }
 const messages={fit:"The float sits in the scoop.",unready:"The dry edge and wet tread have not both been checked.",
  "drain-first":"Open the fixed workshop drain first.","cover-first":"Use the apron before opening the drain.",splashed:"Water spills across the unusable edge.",drained:"The dry exit clears.",
  crossing:"The water takes the weight of the tread.",filed:"The inward rain line is filed.",saved:"You kept the older watermark."};
 function act(id,val){
  if(!enabled()||!current()||Rooms.transitioning()||Popups.count())return;
  const s=data();
  const out=M.action(s,id,id==="route"?{side:val,height:s.height}:val,seed());
  if(out==="ignored")return;
  if(out==="crossing"||out==="splashed")s.view="court";
  State.setFlag(key,s);
  if(out==="crossing"||out==="splashed"||out==="drained")AudioM.woodCatch();
  if(out==="filed"){
    State.setCheckpoint("The inward rain line shows the receipt was copied after arrival.");
    State.logEvent("survey","The authentic inward rain line was kept");
    AudioM.discover();
  }
  Rooms.render();Game.refreshHUD();
  if(messages[out])RoomFeedback.show(messages[out]);
 }
 function walk(){
  if(!enabled()||!MileOfRainSpatial.spawn[current()]||Rooms.transitioning()||Popups.count())return;
  const S=MileOfRainSpatial,s=data(),initial=s.room,e=M.edition(seed());
  const start={...S.spawn[initial],room:initial,pitch:0};
  let last={...start};
  const focus={name:null,seconds:0};
  BellView.open({
    position:()=>start,state:()=>({...s,edition:e}),actor:()=>null,
    advance(v,dt){
      if(v.room!==s.room&&M.action(s,"move",v.room,seed())!=="arrived"){Object.assign(v,last);return {};}
      if(last.room!==v.room)State.setFlag(key,s);
      const still=Math.hypot(v.x-last.x,v.z-last.z)<=.15*dt;
      const evidence=S.observe(s,v,focus,still?dt:0);
      if(evidence&&M.action(s,evidence,null,seed())==="marked")State.setFlag(key,s);
      last={...v};
      return {caught:false};
    },
    leave(v,pick,lost){
      if(window.__QA__)delete window.__rainWalk;
      State.setFlag(key,s);State.setRoom(ids[s.room]);Annex.visit(ids[s.room]);Rooms.render();Game.refreshHUD();
      if(lost){RoomFeedback.show("3D view ended. The current crossing is unchanged.");return;}
      if(pick?.name==="rain-record"&&s.room==="basin")go("archive");
      if(pick?.name==="back-to-bells"&&s.room==="gallery")go("home");
    }
  },{space:S,mesh:RainSpatialArt.world,title:"Walk the Mile of Rain",sprint:true,
     use(pick,v){
       if(!pick.fixture)return false;
       if(s.room!==v.room||pick.room!==s.room)return true;
       const out=M.action(s,pick.name,pick.value,seed());
       if(out==="ignored")return true;
       State.setFlag(key,s);
       if(["crossing","splashed","drained","fit"].includes(out))AudioM.woodCatch();
       return messages[out]||({covered:"The apron catches the spray.",set:"The float seats in another notch."})[out]||true;
     },
     fallback:"3D is unavailable. All crossings still work in the illustrated view.",
     trace:window.__QA__?v=>{window.__rainWalk={x:v.x,z:v.z,yaw:v.yaw,room:v.room,pitch:v.pitch,crossed:s.crossed,scoop:s.scoop,float:s.float,fitted:s.fitted,crest:s.crest,drop:s.drop,height:s.height,gate:s.gate,covered:s.covered};}:null});
 }
 let motionUntil=0,motionFrom=0,rackUntil=0,rackStart=1;
 const reduced=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
 function proofDisplay(){
   return {raised:State.flag(HouseCleanup.shedProof.ajar)===true,prior:rackStart,
      motion:liveDrawer()&&rackUntil>performance.now()&&Settings.get("quality")!=="low"&&!reduced(),
      rain:liveDrawer()&&Settings.get("quality")==="high"&&!reduced()};
 }
 function raiseProof(){
   if(!enabled()||!liveDrawer()||Rooms.transitioning()||Popups.count())return;
   const f=HouseCleanup.shedProof,raised=!proofDisplay().raised,first=raised&&!State.flag("rain-shed-rack-seen"),
     returned=raised&&State.flag(f.closed)===true&&!State.flag(f.noticed);
   const leaf=document.querySelector("#scene-holder [data-shed-print-leaf]"),y=leaf?.transform?.animVal?.numberOfItems?
      leaf.transform.animVal.getItem(0).matrix.d:raised?1:.24;
   rackStart=Number.isFinite(y)?Math.max(.24,Math.min(1,y)):1;
   rackUntil=performance.now()+80;State.setFlag(f.ajar,raised);
   if(first)State.setFlag("rain-shed-rack-seen");
   if(returned)State.setFlag(f.noticed);
   AudioM.woodCatch();Rooms.render();
   if(returned)RoomFeedback.show("The House clipped it back before it could dry.");
   else if(first)RoomFeedback.show("The rain went straight through the top print. The other sheet is dry.");
 }
 function drawer(){
   return {open:State.flag(HouseCleanup.drawer.ajar)===true,previous:motionFrom,
      swing:liveDrawer()&&motionUntil>performance.now()&&Settings.get("quality")!=="low"&&
      !Settings.get("reducedMotion")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches};
 }
 const liveDrawer=()=>current()==="archive";
 function pullDrawer(){
   if(!enabled()||!liveDrawer()||Rooms.transitioning()||Popups.count())return;
   const keys=HouseCleanup.drawer,opens=!drawer().open,first=opens&&!State.flag("rain-shed-drawer-seen");
   const noticed=opens&&State.flag(keys.closed)===true&&!State.flag(keys.noticed);
   const face=document.querySelector("#scene-holder>svg>#layer-mid [data-shed-drawer-face]");
   const offset=face?.transform?.animVal?.numberOfItems?face.transform.animVal.getItem(0).matrix.f:opens?0:48;
   motionFrom=Number.isFinite(offset)?Math.max(0,Math.min(48,offset)):opens?0:48;
   motionUntil=performance.now()+80;State.setFlag(keys.ajar,opens);
   if(first)State.setFlag("rain-shed-drawer-seen");
   if(noticed)State.setFlag(keys.noticed);
   AudioM.woodCatch();Rooms.render();Game.refreshHUD();
   if(noticed)RoomFeedback.show("I left that open.");
   else if(first)RoomFeedback.show("The nib is dry. Someone closed this before the rain got in.");
 }
 function scene(hs){return RainArt.scene(current(),data(),M.edition(seed()),enabled(),hs);}
 const actions={"rain-drawer":pullDrawer,"rain-rack":raiseProof,"rain-backing":()=>ServiceTraces.finish("shed"),"rain-world":walk,"rain-enter":()=>go("gallery"),"rain-home":()=>go("home"),
   "rain-look":()=>act("look",data().view==="bench"?"court":"bench"),
   ...Object.fromEntries(Object.keys(ids).map(r=>["rain-"+r,()=>go(r)])),
   ...Object.fromEntries(["scoop","float","fit","crest","drop","cover","drain","proof","watermark"].map(x=>["rain-"+x,()=>act(x)])),
   ...Object.fromEntries([1,2,3].map(n=>["rain-height-"+n,()=>act("height",n)])),
   "rain-pour-west":()=>act("route","west"),"rain-pour-east":()=>act("route","east")};
 return {enabled,owns,linked,listed,done,pending,objective,hints,receipt,journal,homeArt,homeSpot,actions,scene,drawer,proofDisplay,
   basinPreview:()=>RainArt.scene("basin",data("basin"),M.edition(seed()),false,()=>"")};
})();
