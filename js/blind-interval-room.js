"use strict";
const BlindIntervalRoom=((F,A)=>{
  const owns=r=>r===F.main||r===F.witness;
  const current=()=>State.get().room, restore=()=>F.session(State.get().counts.code,State.flag(F.key));
  const enabled=()=>State.flag("fullSurvey")===true&&State.flag(FixedLanding.key)?.filed===true&&!State.flag("finalOpen")&&!State.get().ending;
  let t,root,raf=0,last=0;
  const init=()=>t??=restore();
  const linked=(a,b)=>F.linked(a,b,enabled(),owns(current())&&t?t:restore());
  const listed=()=>enabled()?[F.main,...(restore().s.crossed?[F.witness]:[])]:[];
  const objective=()=>owns(current())&&!restore().s.filed?(current()===F.witness?"Look around the workers’ shelter":"Find a way across the gap"):null;
  const journal=()=>restore().s.filed?`<section class="investigation-journal"><h3>The Blind Interval</h3><p>The workers put their hands on this wall because the factory didn’t put their names in its book. They could sit here for a minute without losing pay. Mara left the way back intact.</p></section>`:"";
  const hints=[
    "Watch the brass sill and the bottom of the shutter when the reel moves. They do not line up at the same stop.",
    "When the shutter is all the way up, compare the worn cutout on its side with the three braces on the rack.",
    "Seat the matching brace while the shutter is raised. Then wind backward until the deck meets the brass sill."
  ];
  const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
  const witness=hs=>A.scene(init(),hs,Settings.get("quality"),true,false,ThirdFootfallRoom.entry(hs));
  const preview=shelter=>()=>A.scene(restore(),()=>"",Settings.get("quality"),shelter,true);
  const entry=hs=>enabled()?A.entry(hs):{art:"",hot:""};
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;t=null;root=null;}
  function draw(){
    if(!t||!root?.isConnected)return;
    const {phase,gate,deck}=F.draw(t),busy=!!t.motion;
    Object.assign(root.dataset,{biBusy:String(busy),biPhase:String(t.s.phase),biHeld:String(t.s.hold),biCrossed:String(t.s.crossed),biFiled:String(t.s.filed)});
    const set=(query,attr,value)=>root.querySelector("#bi-props "+query)?.setAttribute(attr,value);
    set("[data-bi-dial]","transform",`translate(${(phase*54).toFixed(2)} 0)`);
    set("[data-bi-shutter]","transform",`translate(0 ${(-gate*357).toFixed(2)})`);
    set("[data-bi-deck]","transform",`translate(0 ${((1-deck)*75).toFixed(2)})`);
    set("[data-bi-sill]","stroke",deck>.99?"#cdbd93":"#6e624e");
    for(const el of root.querySelectorAll('svg > #hotspots [data-hs^="bi-"]')){
      const id=el.dataset.hs.slice(3);
      el.setAttribute("aria-disabled",String(busy&&id!=="return"));
      if(id==="brace"){
        const shape={short:"short square",fork:"forked",long:"long hooked"}[t.e.pin];
        el.setAttribute("aria-label",`Try the brace. A worn ${shape} cutout in the socket. ${t.s.pin?"Held: "+t.s.pin+" brace.":"Hands empty."}`);
      }
      if(id==="cross")el.setAttribute("aria-label",`Cross to the workers’ shelter. ${gate>.99?"Shutter raised":"Shutter low"}, ${deck>.99?"deck meets the sill":"deck sits below the sill"}.`);
      if(id==="feed"||id==="rewind")el.setAttribute("aria-label",`${id==="feed"?"Advance":"Rewind"} one stop. Stop ${t.s.phase+1} of 5.`);
      if(F.pins.some(v=>v.id===id))el.setAttribute("aria-pressed",String(t.s.pin===id));
    }
  }
  function mount(holder,id){
    if(!owns(id)){stop();return;}
    if(root?.dataset.blindInterval!==(id===F.witness?"shelter":"press"))stop();
    init();root=holder.querySelector(":scope > svg");draw();
  }
  const persist=()=>State.setFlag(F.key,t.s);
  const say=line=>RoomFeedback.show(line);
  function advance(at){
    raf=0;
    if(!t?.motion||!owns(current())||!root?.isConnected)return;
    const active=!document.hidden&&!Popups.count()&&!Rooms.transitioning();
    if(active&&F.tick(t,last?(at-last)/1000:0))persist();
    draw();last=active?at:0;
    if(t.motion&&!raf)raf=requestAnimationFrame(advance);
  }
  document.addEventListener("visibilitychange",()=>{last=0;});
  const go=r=>{if(linked(current(),r)&&!Popups.count()&&!Rooms.transitioning())Rooms.goto(r);};
  function run(id){
    if(!owns(current())||Popups.count()||Rooms.transitioning())return;
    init();
    if(id==="sit"){if(current()===F.witness)say("This side has worn soft.");return;}
    const result=F.act(t,id,current());
    if(!result)return;
    RoomFeedback.clear();
    if(result==="motion"){
      AudioM.woodCatch();last=0;
      if(Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches){
        while(t.motion)F.tick(t,.1);
        persist();draw();return;
      }
      draw();if(!raf)raf=requestAnimationFrame(advance);return;
    }
    if(result==="end"||result==="floor"||result==="low"||result==="misfit"){
      AudioM.woodCatch();
      if(result==="misfit"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)
        root?.querySelector("#bi-props [data-bi-loose]")?.animate([{translate:"0px 0px"},{translate:"-9px 0px"},{translate:"0px 0px"}],{duration:230});
      say(({end:"The reel won’t turn any farther.",floor:"The deck is too low to step across.",low:"The shutter still has weight on it.",misfit:"It doesn’t seat."})[result]);return;
    }
    persist();
    if(result==="cross"){go(F.witness);return;}
    if(result==="file"){State.logEvent("survey","Read the workers’ note beyond the interval chamber");AudioM.discover();Game.refreshHUD();}
    else if(result==="braced")AudioM.creakDoor();else AudioM.woodCatch();
    const nextFocus=result==="braced"?"bi-rewind":result==="file"?"bi-sit":null;
    const focused=document.activeElement?.closest("#scene-holder [data-hs^='bi-']");
    Rooms.render();
    if(focused&&nextFocus)root?.querySelector(`#hotspots [data-hs="${nextFocus}"]`)?.focus({preventScroll:true});
    if(result==="file")say("They kept a place for the next shift.");
    if(result==="braced")say("It caught.");
  }
  function walk(){
    const here=current();
    if(!owns(here)||Popups.count()||Rooms.transitioning()||t?.motion)return;
    return BlindIntervalNative.open(restore(),State.flag("blind-interval-walk-pose"),here===F.witness?"shelter":"press",
      (state,id)=>{
        State.setFlag(F.key,state);
        if(id==="pin")AudioM.woodCatch();
        if(id==="braced")AudioM.creakDoor();
        if(id==="file"){
          State.logEvent("survey","Read the workers’ note beyond the interval chamber");
          AudioM.discover();
        }
      },
      (pose,type,toTally,lost)=>{
        stop();
        if(lost){Rooms.render();Game.refreshHUD();RoomFeedback.show("3D closed. The reel keeps its settled stop.");return;}
        State.setFlag("blind-interval-walk-pose",toTally?null:pose);
        if(toTally&&here===F.witness&&linked(here,F.main)){
          State.setRoom(F.main);Rooms.render();
        }
        const target=toTally?F.home:type==="shelter"?F.witness:F.main;
        if(target!==current())go(target);else{Rooms.render();Game.refreshHUD();}
      });
  }
  const actions={"bi-walk":walk,"bi-entry":()=>go(F.main),"bi-return":()=>go(current()===F.witness?F.main:F.home),
    ...Object.fromEntries([...F.pins.map(v=>v.id),"rewind","feed","cross","brace","file","sit"].map(id=>["bi-"+id,()=>run(id)]))};
  return {owns,linked,listed,objective,journal,hints,scene,witness,preview,entry,mount,stop,actions};
})(BlindInterval,BlindIntervalArt);
