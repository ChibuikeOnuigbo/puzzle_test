/* The old panel remains available before arming; physical play never forks the rule clock. */
"use strict";
const ChimeRoom=(()=>{
  const M=ChimeHall(ServiceChime(HouseDirector,PardonMeter)),R=M.rooms;
  const home="servicepassage",key="service-chime-physical-v1",modalKey="service-chime-panel-choice";
  const nodes=Object.values(R).filter(r=>r!==R.escaped);
  const owns=r=>nodes.includes(r);
  const here=()=>State.get().room;
  const enabled=()=>State.flag("serviceChimePhysicalRequired")===true&&State.flag("fullSurvey")===true&&
    State.flag("serviceWingRequired")===true&&State.flag("serviceChimeTimerRequired")===true&&
    State.flag("act2")===true&&State.flag("service-wing-joined")===true&&!State.flag("service-wing-crossed")&&
    !State.flag("finalOpen")&&!State.flag(modalKey);
  const completed=()=>State.flag("service-wing-crossed")===true;
  let instance=null,savedRef=null,saveOwner=null,stamp=0,activeBefore=false;
  const load=()=>State.flag(key);
  function resetLocal(){instance=null;savedRef=null;saveOwner=null;stamp=0;activeBefore=false;}
  function run(){
    const saved=load(),owner=State.get();
    if(!saved)return null;
    if(savedRef===saved&&saveOwner===owner&&instance)return instance;
    const edition=ServiceWing.routeChoices().findIndex(r=>r.live);
    const correct=[0,1,2].includes(saved?.timer?.correct)?saved.timer.correct:edition;
    const p=typeof saved.pardon==="number"?saved.pardon:100;
    instance=M.create(correct,p,saved);savedRef=saved;saveOwner=owner;
    return instance;
  }
  function saveRun(next,more={}){
    const saved={...next.snapshot(),pardon:next.pardon()};
    instance=next;savedRef=saved;saveOwner=State.get();
    State.setFlags({[key]:saved,"service-wing-chime":saved.timer,...more});
  }
  const parent=()=>completed()?R.escaped:run()?.room()||R.ready;
  function linked(from,to){
    if(from===R.cover&&to===R.escaped)return completed();
    if(owns(from)&&to===home)return true; // fixed emergency return; no path through the real lock is replaced
    if(from===home&&to===R.ready)return enabled();
    if(!enabled()||!owns(from)||!owns(to))return false;
    if(to===R.ready)return from===R.retry&&!load()||from===R.escape;
    return to===parent()&&(
      from===R.ready||from===R.escape||to===R.retry||from===R.landing||from===R.cover);
  }
  function go(to){
    if(Rooms.transitioning()||Popups.count()||!linked(here(),to))return false;
    Rooms.goto(to);return true;
  }
  function enter(){
    if(!enabled()||here()!==home)return false;
    return go(R.ready);
  }
  const listed=()=>enabled()?[R.ready,...(run()?[run().room()]:[])]:[];
  const hints=[
    "The soot rubbing and iron stencil must share the V notch and the round pin.",
    "Ring the chime at the service clock. Inspect a stone sill and tap the same door’s jamb. Both marks must fit the sight card; the real door has a shadow and a thread pulled by air.",
    "Close the leaf behind you on the linen landing, then round the linen press and take cover. The tether returns you to safety if the room goes dark."
  ];
  const focus=()=>document.activeElement?.dataset?.hs;
  function detail(title,bodyHTML){
    Popups.open({title,bodyHTML,pausesClock:true,className:"quiet-puzzle",...Game.puzzleGuide({title,hints})});
  }
  function repaint(){
    const id=focus();Rooms.render();Game.refreshHUD();
    if(id)(document.querySelector('#hotspots [data-hs="'+id+'"]')||document.getElementById("stage")).focus({preventScroll:true});
  }
  function fail(next){
    if(load()?.failed)return;
    const reason=next.snapshot().failed;
    saveRun(next,{"service-wing-pardon":next.pardon(),"service-wing-void":true,"service-wing-void-reason":reason,
      "service-wing-attempts":(Number(State.flag("service-wing-attempts"))||0)+1,"service-wing-chime":false});
    AudioM.error();
    if(!go(R.retry))repaint();
  }
  function ring(){
    if(!enabled()||here()!==R.ready||Popups.count()||Rooms.transitioning())return;
    let next=run();
    if(!next){
      const expected=ServiceWing.routeChoices().findIndex(r=>r.live);
      const before=State.flag("service-wing-pardon");
      next=M.create(expected,typeof before==="number"?before:100);
      saveRun(next,{"service-wing-void":false});
      AudioM.receiverCall();
    }
    go(next.room());
  }
  function panel(){
    if(here()!==R.ready||run()||Popups.count()||Rooms.transitioning())return;
    State.setFlag(modalKey);
    Rooms.goto(home);
  }
  function card(){
    const [wear,knock]=ServiceWing.sightMarks();
    detail("The sight card",ChimeArt.card(wear,knock));
  }
  function recovery(){
    if(here()!==R.retry||!load()?.failed||Popups.count()||Rooms.transitioning())return;
    State.setFlags({[key]:false,"service-wing-chime":false,"service-wing-void":false});
    resetLocal();
    AudioM.woodCatch();go(R.ready);
  }
  function choose(action,i){
    if(Rooms.transitioning()||Popups.count()||!enabled())return;
    const next=run();if(!next||next.room()!==here())return;
    const result=next.act(action,i);
    if(result==="blocked")return;
    if(result==="need-tells"){
      RoomFeedback.show("Read the sill and tap this jamb first.");return;
    }
    if(result==="failed"){fail(next);return;}
    if(result==="escaped"){
      State.setFlags({[key]:false,"service-wing-chime":false,"service-wing-void":false,
        "service-wing-chime-cleared":true,"service-wing-crossed":true});
      resetLocal();
      State.setCheckpoint("Crossed the true service door and hid at the linen press.");
      AudioM.discover();
      go(R.escaped);return;
    }
    saveRun(next);
    if(result==="crossed"){AudioM.creakDoor();go(R.landing);return;}
    if(result==="latched"){RoomArt.trigger("chime-linen-leaf");AudioM.woodCatch();repaint();return;}
    if(result==="moved"){go(R.cover);return;}
    if(result==="sill"||result==="tap"){
      const route=ServiceWing.routeChoices()[i];
      if(result==="tap")ServiceWing.playJamb(route.knock);
      repaint();
      detail(result==="sill"?"The stone sill":"The jamb",ChimeArt.observation(result,route));
    }
  }
  function updateDial(){
    const node=document.querySelector("[data-chime-seconds]");
    if(!node)return;
    const c=run()?.clock();if(!c)return;
    node.dataset.remaining=c.remaining.toFixed(3);
    const readout=node.querySelector("text");if(readout)readout.textContent=Math.ceil(c.remaining);
    node.setAttribute("aria-label","Service chime: "+Math.ceil(c.remaining)+" seconds left");
  }
  function tick(){
    const now=performance.now(),r=here();
    const roomVisible=owns(r)&&document.querySelector("[data-chime-room]")&&!document.hidden&&
      !document.getElementById("hud").classList.contains("hidden");
    const next=roomVisible?run():null;
    if(roomVisible&&!Rooms.transitioning()&&!Popups.count()){
      // Recover the exact spot after a reload during the room transition.
      const desired=parent();
      if(r!==R.ready&&r!==desired&&linked(r,desired))go(desired);
      if(completed()&&r===R.cover)go(R.escaped);
    }
    const active=roomVisible&&!Rooms.transitioning()&&!Popups.count()&&next&&r===next.room()&&
      [R.escape,R.landing,R.cover].includes(r);
    const elapsed=active&&activeBefore?Math.min(.42,Math.max(0,(now-stamp)/1000)):0;
    activeBefore=!!active;stamp=now;
    if(!elapsed)return;
    const then=Math.floor(next.clock().remaining);
    if(next.tick(elapsed)==="failed"){fail(next);return;}
    if(Math.floor(next.clock().remaining)!==then)saveRun(next);
    updateDial();
  }
  const suspend=()=>{activeBefore=false;stamp=0;};
  document.addEventListener("visibilitychange",suspend);
  window.addEventListener("pagehide",()=>{
    if(enabled()&&owns(here())&&run()&&!load()?.failed)saveRun(run());
    suspend();
  });
  setInterval(tick,125);
  const scene=hs=>{
    const next=run(),snapshot=next?.snapshot();
    const r=here(),artRoom=r===R.ready?r:parent()===R.escaped?R.cover:parent();
    return ChimeArt.draw(hs,artRoom,{clock:next?.clock(),snap:snapshot,linked,actual:r,
      closed:next?.closed(),completed:completed(),mat:ServiceWing.routeChoices()});
  };
  const actions={"chime-ring":ring,"chime-card":card,"chime-panel":panel,"chime-retreat":recovery,
    "chime-back":()=>go(home),"chime-foyer":()=>go(R.ready),"chime-recover":()=>go(R.retry),
    "chime-latch":()=>choose("latch"),"chime-walk":()=>choose("walk"),"chime-hide":()=>choose("hide"),
    "chime-linen":()=>go(R.escaped),
    ...Object.fromEntries([0,1,2].flatMap(i=>["sill","tap","cross"].map(kind=>["chime-"+kind+"-"+i,()=>choose(kind,i)])))};
  return {enabled,enter,owns,listed,linked,hints,scene,actions};
})();
