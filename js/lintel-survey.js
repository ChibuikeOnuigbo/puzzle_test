/* A continuous, bounded search in the rooms behind Nell's tab. */
const LintelRoom=(()=>{
  const M=LintelSurvey(EntityAI), A=LintelSurveyArt(M), key="lintel-survey";
  const home="blindlanding";
  const ids={threshold:"lintelthreshold",bay:"lintelbay",recess:"lintelrecess",hall:"lintelhall",plate:"lintelplate"};
  const byId=Object.fromEntries(Object.entries(ids).map(([k,v])=>[v,k]));
  const edition=()=>State.get().counts.code;
  const enabled=()=>State.flag("fullSurvey")===true&&BlindRoom.done();
  const owns=r=>Object.hasOwn(byId,r);
  const done=()=>State.flag(key)?.proof===true;
  const pending=()=>enabled()&&State.flag("lintelSurveyRequired")===true&&!done()&&!State.flag("finalOpen");
  const current=()=>byId[State.get().room];
  let live,keeper,raw,last=0,frame=0,view,parts=null,prior,returnNotice=false;
  const data=()=>State.flag(key)||M.fresh();
  const listed=()=>enabled()?Object.values(ids).filter(id=>![ids.plate,ids.hall].includes(id)||data().open):[];
  const linked=(from,to)=>{
    if(!enabled())return false;
    if(from===home||to===home)return (from===home?to:from)===ids.threshold;
    return owns(from)&&owns(to)&&M.legal({...data(),room:byId[from]},byId[to]);
  };
  const hints=[
    "The lamp holds the Attendant still only while you face it. The curtain does not let it see you.",
    "Take the cap from the bay and the collar from the curtained room. Look through the torn cloth at the pipe cut, then compare the track on the bay stand.",
    "Slip behind the curtain and knock into the fitted pipe. Watch for the far grille to move, return to the stand, and catch the beam in the worn notch."
  ];
  const objective=()=>current()&&!done()?(data().open?"Step beyond the lifted frame":"Follow Nell’s sightline"):null;
  const verdict="Nell saw the memorial lowered through the far gate before the announcement said everybody had left. The blackened rear face preserves her true line of sight.";
  const receipt=()=>done()?"<p>"+verdict+"</p>":"";
  const journal=()=>done()?'<section class="investigation-journal"><h3>The Far Face</h3>'+receipt()+"</section>":"";
  const homeArt=()=>enabled()?'<g id="v-lintel-enter"><path d="M1034 493V401l29-58h135l45 54v96Z" fill="#1d191d" stroke="#68534b" stroke-width="9"/><path d="M1053 480l18-51h142l17 51Z" fill="#6b5549"/><path d="M1057 455h157" stroke="#3b2e30" stroke-width="6"/></g>':"";
  const homeSpot=hs=>enabled()?hs("lintel-enter",1035,342,212,157,"Follow the stairs behind Nell’s tab","v-lintel-enter"):"";
  const go=id=>Rooms.goto(id==="home"?home:ids[id]);
  function save(){
    raw={...live,arrival:0,actor:M.store(keeper)};
    State.setFlag(key,raw);
  }
  function sync(r){
    const saved=State.flag(key);
    if(!live||saved!==raw){
      live={...M.fresh(),...saved,arrival:0};
      keeper=M.agent(saved?.actor);
      raw=saved;
      prior=null;
    }
    if(live.room!==r){
      M.action(live,keeper,"travel",r,edition());
      live.room=r;
      live.hidden=false;
      live.inspect=false;
      if(r==="bay"){live.lit=true;live.watch=true;}
      save();
    }
  }
  const feedback={
    cap:"The cap fits in your palm.",collar:"The slit follows a seam under the paint.",wear:"One stop has been worn deeper than the others.",
    mark:"The collar turns the beam off-centre.",parts:"The cap needs its split collar.",fit:"The pipe is connected.",
    muffled:"The sound stops in the wall.","carried-knock":"The knock travels to the far grille.",unready:"The beam is not ready.",
    watched:"The weight at the far end holds the latch.","wrong-angle":"The beam catches the wrong face.",
    jammed:"The shutter has jammed. The brass pipe can shake it free.",opened:"The original frame lifts.",
    filed:"Nell’s sightline is filed."
  };
  function activate(id,value){
    if(!enabled()||!current()||Rooms.transitioning()||Popups.count())return;
    sync(current());
    const s=live;
    let result;
    if(id==="inspect")s.inspect=!s.inspect;
    else if(id==="turn")s.setting=value;
    else if(id==="hide"&&s.hidden)s.hidden=false;
    else if(id==="lure"&&!s.hidden){RoomFeedback.show("The opening is exposed. Step behind the curtain.");return;}
    else{
      result=M.action(s,keeper,id,value,edition());
      if(result==="ignored")return;
      if(id==="seal"&&result==="opened")s.inspect=false;
      if(result==="carried-knock")AudioM.woodCatch();
      if(result==="filed"){
        State.setCheckpoint("Nell saw the memorial taken through the far gate.");
        State.logEvent("survey","Nell’s original sightline was kept");
        AudioM.discover();
      }
    }
    save();Rooms.render();Game.refreshHUD();
    if(result&&feedback[result])RoomFeedback.show(feedback[result]);
  }
  function setAttr(el,key,value){
    if(el&&el.getAttribute(key)!==value)el.setAttribute(key,value);
  }
  function actorPose(r,s,e,snap){
    if(!parts)return;
    const {actor,body,grille,audible,motion}=parts;
    const sees=s.watch&&(r==="bay"||r==="hall")&&!s.inspect&&(e.room==="bay"||e.room==="hall");
    setAttr(actor,"visibility",sees?"visible":"hidden");
    if(actor&&sees){
      const d=Math.max(.18,e.position.x-M.pos[r].x), y=565-d*57;
      const moved=prior?.x!==e.position.x||prior?.z!==e.position.z;
      const lean=moved?Math.sin(e.position.x*14)*3:0, scale=.95/(1+d*.52);
      setAttr(actor,"transform","translate("+Math.round(727+e.position.z*56)+" "+Math.round(y)+") scale("+scale.toFixed(3)+")");
      setAttr(actor,"data-frozen",String(!!snap?.frozen));
      const still=Settings.get("reducedMotion")||motion.matches;
      setAttr(body,"transform","skewX("+((still||snap?.frozen)?0:lean.toFixed(1))+")");
    }
    setAttr(grille,"data-position",e.room==="bypass"?"aside":"shut");
    // The visible grille and the live region report the same event on mute.
    const status=e.room==="bypass"?"The far grille moves. The aisle is clear.":"";
    if(audible&&audible.textContent!==status)audible.textContent=status;
    prior=e.position;
  }
  function tick(now){
    frame=0;
    if(!view?.isConnected||!current()||!enabled())return;
    const dt=last?Math.min(.1,(now-last)/1000):0;
    last=now;
    if(!document.hidden&&!Popups.count()&&!Rooms.transitioning()&&!view.closest("[inert], .hidden")){
      sync(current());
      const result=M.advance(live,keeper,dt,{inspecting:live.inspect});
      if(result.recovered){
        returnNotice=true;
        save();go("threshold");
      }else actorPose(current(),live,keeper,result.snapshot);
    }
    frame=requestAnimationFrame(tick);
  }
  function suspend(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;last=0;view=null;parts=null;
  }
  function mount(holder,r){
    suspend();
    if(!owns(r)||!enabled())return;
    view=holder.querySelector("[data-lintel]");
    if(!view)return;
    const audible=document.createElement("span");
    audible.className="office-gallery-state";
    audible.dataset.lintelStatus="";
    audible.setAttribute("aria-live","polite");
    holder.appendChild(audible);
    parts={actor:view.querySelector("[data-lintel-actor]"),body:view.querySelector("[data-lintel-limbs]"),
      grille:view.querySelector("[data-lintel-grille]"),audible,motion:window.matchMedia("(prefers-reduced-motion: reduce)")};
    sync(byId[r]);
    actorPose(byId[r],live,keeper,live.inspect?null:M.sense(live,keeper,0));
    if(returnNotice&&r===ids.threshold){
      returnNotice=false;
      RoomFeedback.show("Back at the threshold. Nothing was lost.");
    }
    frame=requestAnimationFrame(tick);
  }
  const tr=(id)=>()=>go(id), act=(id,v)=>()=>activate(id,v);
  const actions={
    "lintel-enter":tr("threshold"),"lintel-home":tr("home"),"lintel-threshold":tr("threshold"),
    "lintel-bay":tr("bay"),"lintel-recess":tr("recess"),"lintel-hall":tr("hall"),"lintel-plate":tr("plate"),
    ...Object.fromEntries(["cap","collar","wear","mark","fit","hide","lure","inspect","proof"].map(x=>["lintel-"+x,act(x)])),
    "lintel-watch":act("lamp","watch"),"lintel-away":act("lamp","away"),"lintel-dark":act("lamp","dark"),
    ...Object.fromEntries([0,1,2,3].map(i=>["lintel-turn-"+i,act("turn",i)])),
    "lintel-seal":()=>activate("seal",live?.setting??0)
  };
  function scene(hs){
    const r=current();
    sync(r);
    return A.scene(r,live,edition(),hs,r==="plate"?{art:ProcessionRoom.homeArt()+CampaignWing.cinderArt(),spots:ProcessionRoom.homeSpot(hs)+CampaignWing.cinderSpot(hs)}:{});
  }
  return {enabled,owns,listed,linked,done,pending,objective,hints,receipt,journal,homeArt,homeSpot,actions,mount,suspend,scene};
})();
