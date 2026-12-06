"use strict";
const SurveyUnderprintRoom=((F,A)=>{
  const owns=id=>id===F.room,seed=()=>State.get().counts.code;
  const meridian=()=>FalseMeridian.session(seed(),State.flag(FalseMeridian.key)).s.filed;
  const available=()=>State.flag("entered")===true&&State.flag("fullSurvey")===true&&
    State.flag(GreenSill.key)?.filed===true&&meridian()&&!State.get().finalOpen&&!State.get().ending;
  const linked=(a,b)=>!!F.linked(a,b,available()),listed=()=>available()?[F.room]:[];
  const read=()=>F.session(seed(),State.flag(F.key));
  const objective=()=>owns(State.get().room)&&!read().s.filed?"Recover the original survey print":null;
  const journal=()=>read().s.filed?`<section class="investigation-journal"><h3>Survey Underprint</h3><p>The old sheet records a passage from the night beds to the yard. The clean copy shows a wall. They did not just leave the beds off the plan. They erased the way out.</p></section>`:"";
  const hints=[
    "The ink enters at the bright dot. Each cylinder changes which groove it runs into.",
    "The pinned strip names three waypoints by shape. Read it along the arrow. At each seam the triangle is high, the square is in the middle, and the diamond is low.",
    "Start with the left cylinder. On the printed groove it leaves, follow the next cylinder to the next waypoint. Pull the brass tracer to test the whole route."
  ];
  let t,svg,raf=0,last=0;
  const init=()=>t??=read();
  const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
  const preview=()=>A.scene(F.session(seed()),()=>"",Settings.get("quality"),true);
  function fromMeridian(hs){
    if(!available())return {art:"",hot:""};
    return {art:`<g id="v_up-entry"><rect x="1070" y="431" width="79" height="62" rx="4" fill="#554f44" stroke="#2a2925" stroke-width="4"/><path d="M1084 444h40l8 31h-40Z" fill="#46595a" stroke="#98876a" stroke-width="2"/><path d="M1095 455h24m-11-5v11m-10 4h16" fill="none" stroke="#b2b9a1" stroke-width="1.4"/><path d="M1106 480l9 3 9-3" fill="none" stroke="#c4ad85" stroke-width="2"/></g>`,
      hot:hs("up-entry",1065,424,91,76,"Go to the survey printing room","v_up-entry")};
  }
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;t=null;svg=null;}
  function view(){
    if(!svg?.isConnected||!t)return;
    svg.dataset.upMoving=String(!!t.flow);svg.dataset.upPositions=t.s.positions.join(",");
    svg.dataset.upOpened=String(t.s.opened);svg.dataset.upFiled=String(t.s.filed);
    if(t.mark)svg.dataset.upProgress=t.mark.progress.toFixed(3);else delete svg.dataset.upProgress;
    svg.querySelectorAll('#hotspots [data-hs^="up-"]:not([data-hs="up-out"])').forEach(el=>el.setAttribute("aria-disabled",String(!!t.flow)));
  }
  function mount(holder,id){if(!owns(id)){stop();return;}init();svg=holder.querySelector(":scope > svg");view();}
  function redraw(){
    const focus=document.activeElement?.closest("#scene-holder [data-hs^='up-']")?.dataset.hs;
    if(!Rooms.redrawParts(F.room,["up-press","hotspots"],scene))Rooms.render();
    view();
    if(focus&&svg){
      const target=svg.querySelector(`#hotspots [data-hs="${focus}"]`)||
        (focus==="up-trace"?svg.querySelector('#hotspots [data-hs="up-take"]'):null);
      (target||document.getElementById("stage"))?.focus({preventScroll:true});
    }
  }
  const persist=()=>State.setFlag(F.key,t.s);
  function end(result){
    if(result==="miss"){
      AudioM.woodCatch();
      RoomFeedback.show(["It stopped at the first seam.","It stopped at the middle seam.","It stopped at the last seam."][t.mark.miss]);
    }else if(result==="opened"){
      persist();redraw();AudioM.discover();RoomFeedback.show("There was a path to the yard.");
    }
  }
  function frame(now){
    raf=0;
    if(!owns(State.get().room)||!svg?.isConnected||!t?.flow)return;
    const active=!document.hidden&&!Rooms.transitioning()&&!Popups.count();
    if(active){
      const result=F.tick(t,last?(now-last)/1000:0);
      svg.querySelector("[data-up-trace]").innerHTML=A.display(t);
      view();if(result)end(result);
    }
    last=active?now:0;if(t.flow&&!raf)raf=requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange",()=>{last=0;});
  function run(id){
    if(!owns(State.get().room)||Popups.count()||Rooms.transitioning())return;
    init();const result=F.act(t,id);
    if(!result)return;
    RoomFeedback.clear();
    if(result==="flow"){
      last=0;AudioM.woodCatch();
      if(Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches){
        let done="";while(t.flow)done=F.tick(t,.1);redraw();end(done);return;
      }
      redraw();if(!raf)raf=requestAnimationFrame(frame);return;
    }
    persist();redraw();
    if(result==="filed"){
      State.logEvent("survey","Recovered the erased route from the night beds");
      Rooms.render();Game.refreshHUD();AudioM.discover();RoomFeedback.show("They erased the way out.");
    }
    if(result==="rag")RoomFeedback.show("Someone wiped only the wet side.");
    if(result==="turned")AudioM.woodCatch();
  }
  const go=r=>{if(linked(State.get().room,r)&&!Popups.count()&&!Rooms.transitioning())Rooms.goto(r);};
  const actions={"up-entry":()=>go(F.room),"up-out":()=>go(F.home),...Object.fromEntries(["0","1","2","trace","take","rag"].map(x=>["up-"+x,()=>run(x)]))};
  return {owns,linked,listed,filed:()=>read().s.filed,objective,journal,hints,scene,preview,fromMeridian,mount,stop,actions};
})(SurveyUnderprint,SurveyUnderprintArt);
