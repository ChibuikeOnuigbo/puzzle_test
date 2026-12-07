/* Second witness: the coat was carried, not left behind by choice. */
"use strict";
const NellRoom=(()=>{
  const M=NellPassage(HouseDirector), key="nell-passage-v1";
  const code=()=>State.get().counts.code;
  const state=()=>M.restore(State.flag(key),code());
  const current=()=>State.get().room;
  const owns=r=>r!==M.home&&Object.hasOwn(M.plan,r);
  const enabled=()=>State.flag("fullSurvey")===true&&BlindRoom.done();
  const done=()=>state().filed;
  const pending=()=>enabled()&&State.flag("nellPassageRequired")===true&&!done()&&!State.flag("finalOpen");
  const listed=()=>enabled()?Object.keys(M.plan).filter(r=>owns(r)&&r!==state().missing):[];
  const linked=(a,b)=>enabled()&&M.linked(a,b,state());
  const entryBox={x:576,y:364,width:140,height:170};
  const homeArt=()=>enabled()?RoomArt.threshold("np-enter",entryBox,NellArt.joinery):"";
  const homeSpot=hs=>enabled()?RoomArt.doorHit(hs,"np-enter",entryBox,"Step through the open ward hatch"):"";
  const account="The coat was on Nell when the office filed the ward as empty. She tore the hem on the original sill. The copy she left behind kept moving.";
  const receipt=()=>done()?"<p>"+account+"</p>":"";
  const journal=()=>done()?'<section class="investigation-journal"><h3>The Returned Hem</h3>'+receipt()+"</section>":"";
  const hints=[
    "Look at both scratched sills. There’s a lift film on the workbench and a frame beside the folding curtain.",
    "Clip the film into the frame. The stitched corner marks the contact face: fit its cuts to the original sill. At the floor controls hook the bay whose cuts do not match.",
    "When the empty copy is gone, speak to Nell at the original sill, wheel the screen across, and lead her out. If the shadow returns, you can make another opening. Hide at the curtain to clear a caught hook."
  ];
  const objective=()=>owns(current())&&!done()?"Follow Nell’s coat trace":null;
  const feedback={
    taken:"Taken.",mounted:"The lift seats in the hinged frame.",
    unready:"Check both sills and the mounted lift before pulling the catch.",
    observed:"You can still see the bays.",held:"The catch is stuck. Get behind the curtain.",
    caught:"A heel strikes stone. Something turns toward the bench.",
    jammed:"The hook jams. Get behind the curtain.",
    hidden:"The steps pass the curtain. The hook relaxes.",
    folded:"The radiator ticks. One bay goes quiet.",
    restored:"The cut in the wall opens.", met:"“It took the ward around me. It couldn’t take what I wore.”",
    covered:"The wheels are quiet against the felt.",
    wait:"Nell stops. The copy can still see the track.",
    escorted:"Nell reaches the workbench. She sets down the torn hem.",
    filed:"Nell’s hem is filed."
  };
  function go(to){
    if(Popups.count()||Rooms.transitioning()||!linked(current(),to))return;
    AudioM.creakDoor();Rooms.goto(to);
  }
  function step(id){
    if(!owns(current())||!enabled()||Rooms.transitioning())return;
    if(id==="copy"){
      const e=M.edition(code()),s=state();
      if(current()!==e.copy||s.missing===current())return;
      Dialogue.say(s.alarm?"The coat leans before its feet move. There’s no breath behind the face."
        :"It wears Nell’s coat. Something dark has set in the seam under its mouth.");
      return;
    }
    if(id==="rag"){
      if(current()!==M.work||Popups.count())return;
      const f=HouseCleanup.liftRag,on=State.flag(f.ajar)!==true,hadFolded=State.flag(f.closed)===true&&!State.flag(f.noticed);
      State.setFlag(f.ajar,on);
      if(hadFolded)State.setFlag(f.noticed,true);
      AudioM.softBrush();
      if(!Rooms.redrawParts(current(),["np-work-cloth","hotspots"],scene))Rooms.render();
      const flap=document.querySelector("#scene-holder [data-nell-rag-fold]");
      if(flap&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
        flap.animate([{transform:"scaleY(.19)",transformOrigin:"446px 419px"},
         {transform:"scaleY(1.025)",transformOrigin:"446px 419px",offset:.76},
         {transform:"scaleY(1)",transformOrigin:"446px 419px"}],
         {duration:305,easing:"cubic-bezier(.2,.7,.34,1)"});
      }
      document.querySelector('#hotspots [data-hs="np-rag"]')?.focus({preventScroll:true});
      if(on)RoomFeedback.show(hadFolded?"I left it propped up. Someone folded it flat.":
        state().nell===3?"The tear in Nell’s coat is newer than these marks.":
        "Oil on top. A much older rust-red print underneath.");
      return;
    }
    const s=state(), result=M.act(s,current(),id,code());
    if(result==="ignored")return;
    State.setFlag(key,s);
    if(result==="folded"||result==="covered"||result==="mounted"||result==="turned")AudioM.woodCatch();
    if(result==="caught"||result==="jammed"||result==="restored")AudioM.footsteps(1);
    if(result==="filed"){
      State.logEvent("survey","Nell came through holding the torn hem of her coat");
      State.setCheckpoint("The Returned Hem · Nell walked out herself");
      AudioM.discover();
    }
    const focus=document.activeElement?.dataset?.hs;
    Rooms.render();
    if(focus)(document.querySelector('#hotspots [data-hs="'+focus+'"]')||document.getElementById("stage")).focus({preventScroll:true});
    if(!Settings.get("reducedMotion")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      if(result==="caught"){
        document.querySelector('[data-nell-resident="copy"] [data-nell-jaw-seep]')?.animate?.([
          {translate:"0 0"},{translate:"1px 2px",offset:.31},{translate:"-.7px .9px",offset:.55},{translate:"0 0"}
        ],{duration:340,easing:"cubic-bezier(.18,.55,.35,1)"});
      }
      if(result==="turned")document.querySelector("[data-nell-turn-leaf]")?.animate?.([
        {transform:"scaleY(.10)",transformOrigin:"697px 337px",opacity:.64},
        {transform:"scaleY(1)",transformOrigin:"697px 337px",opacity:1}
      ],{duration:220,easing:"cubic-bezier(.16,.62,.36,1)"});
      if(result==="covered")document.querySelector("[data-nell-screen=across]")?.animate?.(
        [{translate:"94px 0",opacity:.88},{translate:"0px 0",opacity:1}],{duration:410,easing:"ease-out"});
      if(result==="folded")document.querySelector("[data-nell-void]")?.animate?.(
        [{opacity:.42},{opacity:1}],{duration:460,easing:"ease-out"});
    }
    if(feedback[result])RoomFeedback.show(feedback[result]);
  }
  // Only actively playable local time counts. Inspecting, pause, transitions,
  // tab hide, menu, or leaving the annex do not count towards a return.
  let activeSince=performance.now(), timerActive=false;
  function stopClock(){timerActive=false;activeSince=performance.now();}
  document.addEventListener("visibilitychange",stopClock);
  window.addEventListener("pagehide",stopClock);
  setInterval(()=>{
    const r=current(),now=performance.now();
    const active=owns(r)&&r!==M.hub&&!document.hidden&&!Rooms.transitioning()&&!Popups.count()&&
      !document.getElementById("hud").classList.contains("hidden");
    const elapsed=timerActive&&active?Math.min((now-activeSince)/1000,1):0;
    activeSince=now;timerActive=active;
    if(!elapsed)return;
    const s=state();
    if(!s.missing)return;
    const restored=M.tick(s,r,elapsed,true);
    State.setFlag(key,s);
    if(restored){
      AudioM.footsteps(1);
      Rooms.render();
      RoomFeedback.show(feedback.restored);
    }
  },500);
  function mount(holder,r){
    if(!owns(r)||!enabled())return;
    const clue=holder.querySelector("[data-nell-clue]");
    if(!clue)return;
    const s=state();
    if(M.observe(s,r))State.setFlag(key,s);
    // Keep a single text alternative in reading order without adding a
    // focus stop or a visible button.
    const reading=document.createElement("p");
    reading.className="office-gallery-state";
    reading.dataset.nellReading=clue.dataset.nellClue;
    reading.textContent=clue.dataset.reading;
    clue.closest("svg").after(reading);
  }
  const scene=hs=>NellArt.scene(hs,current(),state(),M.edition(code()),linked);
  const actions={...Object.fromEntries(Object.keys(M.plan).map(r=>["np-go-"+r,()=>go(r)])),
    ...Object.fromEntries(["copy","rag","film","frame","mount","turn","board","restore","cover","fold","speak","screen","escort","file",
      ...M.bays.map(b=>"select-"+b)].map(id=>["np-"+id,()=>step(id)]))};
  return {owns,linked,listed,done,pending,objective,hints,receipt,journal,homeArt,homeSpot,scene,mount,actions,enter:()=>go(M.hub)};
})();
