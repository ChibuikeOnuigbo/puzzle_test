/* The preserved witness leads to a different physical assignment. */
"use strict";
const LongWardRoom=(()=>{
 const G=LongWardGeometry,M=LongWard(PardonMeter,G),key="long-ward",home="tetherdispatch";
 const rooms={entry:"longward",east:"longrub",west:"longhinge",linen:"longlinen",press:"longbed",lower:"longshadow",record:"longrecord"};
 const lookup=Object.fromEntries(Object.entries(rooms).map(([r,id])=>[id,r]));
 const owns=id=>Object.hasOwn(lookup,id),here=()=>lookup[State.get().room],seed=()=>State.get().counts.code;
 const enabled=()=>State.flag("fullSurvey")===true&&TetherRoom.done();
 const done=()=>State.flag(key)?.proof===true;
 const pending=()=>enabled()&&State.flag("longWardRequired")===true&&!done()&&!State.flag("finalOpen");
 function data(room){
  const s=M.restore(State.flag(key));s.room=room||"entry";return s;
 }
 const listed=()=>enabled()?Object.entries(rooms).filter(([r])=>!["lower","record"].includes(r)||data(here()).crossed).map(([,id])=>id):[];
 function linked(from,to){
  if(!enabled())return false;
  if(from===home||to===home)return (from===home?to:from)===rooms.entry;
  return owns(from)&&owns(to)&&M.linked(data(lookup[from]),lookup[to]);
 }
 const verdict="Nell’s patient was moved on a bed. The mark beneath its rail matches the empty assignment, not the public ward list.";
 const receipt=()=>done()?"<p>"+verdict+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Empty Assignment</h3>'+receipt()+"</section>":"";
 const objective=()=>here()&&!done()?"Follow the patient’s bed":null;
 const hints=[
   "The paper is a reversed impression. Count its notches after looking at which way the physical hinge gives.",
   "Bring the hinged slat and felt strap to the bed. Set the cradle under the stop where the old bed was actually moved.",
   "The lower rail shows a shadow through the battens. Crouch under the bed while it passes. The fixed approach always stays open."
 ];
 const homeArt=()=>enabled()?LongWardArt.homeArt():"";
 const homeSpot=hs=>enabled()?hs("lw-enter",982,266,192,253,"Enter the ward from the returned ledger","v-lw-enter"):"";
 let live=null,snapshot=null,identity=null,holder=null,frame=0,last=0,alarm=0,hoverState="";
 function sync(r){
  const current=State.flag(key);
  if(!live||identity!==State.get().flags||current!==snapshot){snapshot=current;identity=State.get().flags;live=data(r);}
  else if(live.room!==r){live.room=r;live.covered=false;alarm=0;}
  return live;
 }
 function save(){
  if(!live)return;
  snapshot=M.pack(live);State.setFlag(key,snapshot);
 }
 function travel(r){
  const to=r==="home"?home:rooms[r];
  if(!linked(State.get().room,to))return;
  if(here()){
    if(here()==="lower"&&r==="record"&&live?.covered&&live.stalker.near)live.pardon.record("survivedChase",{id:"ward-bay"});
    save();
  }
  Rooms.goto(to);
 }
 const cues={
  occupied:"Get out from under the bed first.",misaligned:"The bed slips off the wrong support.",jammed:"The rail jams. Cover lets the pressure off.",
  "weight-set":"The cradle catches the weight.",filed:"You kept Nell’s patient record."
 };
 function act(id,v){
  if(!enabled()||!here()||Popups.count()||Rooms.transitioning())return;
  const s=sync(here()),result=M.act(s,id,v,seed()),l=M.clues(seed());
  if(result==="ignored")return;
  let msg=cues[result]||"";
  if(id==="look")msg="The rubbing starts at the "+LongWardArt.names[l.inside]+". "+l.turn+" "+(l.turn===1?"notch.":"notches.");
  if(id==="hinge")msg="The physical hinge turns "+(l.strap>0?"clockwise.":"counterclockwise.");
  if(result==="misaligned"||result==="weight-set"||result==="moved")AudioM.woodCatch();
  if(result==="filed"){State.setCheckpoint(verdict);State.logEvent("survey","The ward assignment was recovered.");AudioM.discover();}
  save();Rooms.render();Game.refreshHUD();
  if(msg)RoomFeedback.show(msg);
 }
 function paint(scan){
  const figure=holder?.querySelector("[data-lw-shadow]");if(!figure)return;
  const on=scan?.near??live.stalker.near;
  figure.setAttribute("visibility",on?"visible":"hidden");
  if(on)figure.setAttribute("transform","translate("+Math.floor(347+live.stalker.phase*375)+" 109)");
 }
 function tick(now){
  frame=0;if(!holder?.isConnected||!here()||!live)return;
  const dt=last?Math.min(.12,(now-last)/1e3):0;last=now;
  if(!document.hidden&&!Popups.count()&&!Rooms.transitioning()&&!holder.closest("[inert],.hidden")){
   const s=sync(here()),scan=M.tick(s,dt);
   if(scan?.world==="danger"){
    if(alarm===0)AudioM.woodCatch();
    alarm+=dt;
    if(alarm>=1.25){
      alarm=0;hoverState="Back at the bed. Your cradle and evidence are safe.";save();travel("press");return;
    }
   }else alarm=0;
   paint(scan);
  }
  frame=requestAnimationFrame(tick);
 }
 function suspend(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;holder=null;}
 function mount(el,r){
  suspend();if(!enabled()||!owns(r))return;
  holder=el;sync(lookup[r]);paint();
  if(hoverState){RoomFeedback.show(hoverState);hoverState="";}
  frame=requestAnimationFrame(tick);
 }
 function scene(hs){
  const s=enabled()?sync(here()):data(here());
  return LongWardArt.scene(here(),s,M.clues(seed()),G,hs,{enabled:enabled(),link:r=>linked(State.get().room,r==="home"?home:rooms[r])});
 }
 const recordPreview=()=>LongWardArt.scene("record",{...data("record"),proof:true},M.clues(seed()),G,()=>"",
    {enabled:false,preview:true,link:()=>false});
 function walk(){
  if(!enabled()||here()!=="press"||Rooms.transitioning()||Popups.count())return;
  const s=sync("press");
  LongWardView.open({
    G,M,s,seed,returnTo(v,item,lost,retreat){
      const r=v.z>2.84&&s.crossed?"lower":"press";s.room=r;s.covered=G.shelter(s,v);save();
      State.setRoom(rooms[r]);Annex.visit(rooms[r]);Rooms.render();Game.refreshHUD();
      if(lost)RoomFeedback.show("Back in the room view. Your bed position is unchanged.");
      else if(retreat)RoomFeedback.show("Back at the bed. Your cradle and evidence are safe.");
      if(item?.name==="seat")act("seat");
    }});
 }
 window.addEventListener("pagehide",()=>{if(here()&&live&&identity===State.get().flags)save();});
 const actions={"lw-enter":()=>travel("entry"),"lw-world":walk,
   ...Object.fromEntries(["home",...Object.keys(rooms)].map(r=>["lw-to-"+r,()=>travel(r)])),
   ...Object.fromEntries(["felt","slat","hinge","look","polite","cradle","cover","seat","proof"].map(id=>["lw-"+id,()=>act(id)])),
   ...Object.fromEntries([0,1,2].map(i=>["lw-slide-"+i,()=>act("bed",i)]))};
 return {enabled,owns,linked,listed,done,pending,objective,hints,receipt,journal,homeArt,homeSpot,actions,scene,mount,suspend,recordPreview};
})();
