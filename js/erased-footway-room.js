"use strict";
const ErasedFootwayRoom=((F,A)=>{
  const owns=id=>id===F.room||id===F.yard,seed=()=>State.get().counts.code;
  const saved=()=>F.session(seed(),State.flag(F.key));
  const gate=()=>State.flag("entered")===true&&State.flag("fullSurvey")===true&&
    !State.flag("finalOpen")&&!State.get().ending&&SurveyUnderprintRoom.filed();
  const open=()=>saved().s.open;
  const linked=(a,b)=>F.linked(a,b,gate(),open());
  const listed=()=>gate()?[F.room,...(open()?[F.yard]:[])]:[];
  const objective=()=>owns(State.get().room)&&!saved().s.filed?
    State.get().room===F.yard?"Check the chalk tally":"Find the old way out":null;
  const journal=()=>saved().s.filed?`<section class="investigation-journal"><h3>The Erased Footway</h3><p>Three people marked the underside of the sill. Beside the tallest mark: Ring twice before you cross. Someone in the yard was waiting for them.</p></section>`:"";
  const hints=[
    "Stand at both chalk marks. The angle makes some slits close behind the first boards.",
    "Tap the boards on each side of a visible gap. Watch or listen for a return from the other side.",
    "The scratched plaque shows the yard chain with two returns. Try the retaining ring below the gap that stays open and answers twice."
  ];
  let t,svg,raf=0,last=0;
  const init=()=>t??=saved();
  const still=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
  const yardScene=hs=>A.scene(init(),hs,Settings.get("quality"),true);
  const preview=(yard=false)=>()=>A.scene(saved(),()=>"",Settings.get("quality"),yard,true);
  const fromPress=hs=>gate()?{
    art:`<g id="v-ef-entry"><path d="M1108 180h65v116h-65Z" fill="#51493b" stroke="#282b29" stroke-width="4"/><path d="M1117 190h47v77h-47Z" fill="#435b5d" stroke="#8b8c75" stroke-width="1.2"/><path d="M1124 200h32m-32 14h23v24h11m-32 45h29m-7-6 7 6-7 6" fill="none" stroke="#b5c8b0" stroke-width="1.6"/></g>`,
    hot:hs("ef-entry",1102,171,77,133,"Follow the recovered plan to the boarded passage","v-ef-entry")
  }:{art:"",hot:""};
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;t=null;svg=null;}
  function view(){
    if(!svg?.isConnected||!t)return;
    svg.dataset.efSide=String(t.s.side);svg.dataset.efOpen=String(t.s.open);
    svg.dataset.efViews=String(t.s.views);svg.dataset.efFiled=String(t.s.filed);
    if(t.pulse){svg.dataset.efRings=String(t.pulse.rings);svg.dataset.efPulse=t.pulse.time.toFixed(3);}
    else{delete svg.dataset.efRings;delete svg.dataset.efPulse;}
    for(const chain of svg.querySelectorAll('#ef-props [data-ef-chain]')){
      const pulse=t.pulse,n=Number(chain.dataset.efChain);
      const time=pulse?.i===n&&!pulse.static?pulse.time:0;
      const [x,y]=chain.dataset.pivot.split(",");
      const angle=Math.sin(time*25)*Math.exp(-3.1*time)*18;
      chain.setAttribute("transform",`rotate(${angle.toFixed(2)} ${x} ${y})`);
    }
  }
  function mount(holder,id){if(!owns(id)){stop();return;}if(svg?.dataset.erasedFootway!==(id===F.yard?"step":"boards"))stop();init();svg=holder.querySelector(":scope > svg");view();}
  function redraw(focus){
    const id=State.get().room;
    if(!Rooms.redrawParts(id,["ef-props","hotspots"],id===F.yard?yardScene:scene))Rooms.render();
    view();
    if(focus&&svg){
      const old=svg.querySelector(`#hotspots [data-hs="${focus}"]`);
      (old||svg.querySelector('#hotspots [data-hs="ef-in"]')||document.getElementById("stage"))?.focus({preventScroll:true});
    }
  }
  function frame(now){
    raf=0;
    if(!owns(State.get().room)||!svg?.isConnected||!t?.pulse)return;
    const active=!document.hidden&&!Rooms.transitioning()&&!Popups.count();
    if(active){
      F.tick(t,last?(now-last)/1000:0);
      const target=svg.querySelector("[data-ef-rings]");
      if(target)target.innerHTML=A.rings(t);
      view();
    }
    last=active?now:0;if(t.pulse&&!raf)raf=requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange",()=>{last=0;});
  function run(id){
    const r=State.get().room;
    if(!owns(r)||(id==="file")!==(r===F.yard)||Popups.count()||Rooms.transitioning())return;
    const focus=document.activeElement?.closest("#scene-holder [data-hs^='ef-']")?.dataset.hs;
    init();const result=F.act(t,id);
    if(!result)return;
    RoomFeedback.clear();
    if(result==="stuck"){AudioM.woodCatch();RoomFeedback.show("The timber holds.");return;}
    if(result==="knock"){
      last=0;
      if(raf)cancelAnimationFrame(raf);raf=0;
      t.pulse.static=still();
      AudioM.knockShort();
      for(let i=0;i<t.pulse.rings;i++)AudioM.footwayChain(.11+i*.29);
      const word=["No reply from this angle.","One return from the gap.","Two returns from the gap."][t.pulse.rings];
      RoomFeedback.show(word);
      if(!t.pulse.static)raf=requestAnimationFrame(frame);
    }
    State.setFlag(F.key,t.s);
    if(result==="open"){
      // The newly available projected portal must be mounted, not just painted.
      Rooms.render();
      if(focus)svg?.querySelector('[data-hs="ef-in"]')?.focus({preventScroll:true});
      AudioM.creakDoor();Game.refreshHUD();RoomFeedback.show("The yard side gave way.");
    }else redraw(focus);
    if(result==="filed"){
      State.logEvent("survey","Recovered the night beds' chalk tally");
      AudioM.discover();Game.refreshHUD();RoomFeedback.show("They were waiting for someone.");
    }
  }
  const go=r=>{if(linked(State.get().room,r)&&!Popups.count()&&!Rooms.transitioning())Rooms.goto(r);};
  const fromChalk=hs=>linked(F.chalk,F.yard)?A.bank(hs,Settings.get("quality")):{art:"",hot:""};
  const actions={"ef-to-chalk":()=>go(F.chalk),"ef-to-step":()=>go(F.yard),"ef-entry":()=>go(F.room),"ef-in":()=>go(F.yard),"ef-out":()=>go(F.home),"ef-back":()=>go(F.room),
    ...Object.fromEntries(["left","right","file","knock0","knock1","knock2","pull0","pull1","pull2"].map(x=>["ef-"+x,()=>run(x)]))};
  return {owns,linked,listed,objective,journal,hints,scene,yardScene,preview,fromPress,fromChalk,mount,stop,actions};
})(ErasedFootway,ErasedFootwayArt);
