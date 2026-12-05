/* These are two views of the same staircase, not another order-of-witnesses puzzle. */
"use strict";
const HandoffRoom=(()=>{
  const M=WitnessHandoff,A=HandoffArt,key="second-crossing-v1";
  const here=()=>State.get().room;
  const seed=()=>State.get().counts.code;
  const state=()=>M.restore(State.flag(key),seed());
  const enabled=()=>State.flag("fullSurvey")===true&&WitnessRoom.done();
  const owns=r=>r!==M.home&&Object.hasOwn(M.graph,r);
  const linked=(a,b)=>enabled()&&M.linked(a,b);
  const listed=()=>enabled()?Object.keys(M.graph).filter(owns):[];
  const done=()=>state().filed;
  const pending=()=>enabled()&&State.flag("witnessHandoffRequired")===true&&!done()&&!State.flag("finalOpen");
  const objective=()=>owns(here())&&!done()?"Reconcile the two stair views":null;
  const hints=[
    "Find the contact paper and the hinged roller jaw. At the crossing, move the vane to tell live glass from the old impression.",
    "Lift the wheel profile from the frozen glass. Turn the lift over at the bench; the glass faces the track from the other side. Compare that face to both rails.",
    "Point the fork toward the matching rail. In the live glass, the worn groove shows where to seat the roller before releasing the trolley. If the porter comes close, hide below the covered bench."
  ];
  const account="Nell kept the patient with her. The second sighting came from the other side of the landing as the trolley took its weight. Only the old pane shows it arriving empty.";
  const receipt=()=>done()?"<p>"+account+"</p>":"";
  const journal=()=>done()?'<section class="investigation-journal"><h3>The Second Crossing</h3>'+receipt()+"</section>":"";
  const feedback={
    taken:"Taken.",joined:"The paper holds in the jaws.",printed:"The glass face has lifted.",
    unready:"Check both views, the lifted print, and both rails.",
    wrong:"Iron strikes the dead rail. A heel answers from the stair.",
    jammed:"The porter reaches the fork. Get under the covered bench.",
    hidden:"The porter passes. The brake lets go.",
    sent:"One rail takes the weight.",
    filed:"The original handoff stays with the report."
  };
  function go(to){
    if(Popups.count()||Rooms.transitioning()||!linked(here(),to))return;
    AudioM.creakDoor();Rooms.goto(to);
  }
  function action(id){
    if(Popups.count()||Rooms.transitioning()||!enabled()||!owns(here()))return;
    const s=state(),r=M.act(s,here(),id,seed());
    if(r==="ignored")return;
    const active=document.activeElement?.dataset?.hs;
    const departing=r==="sent"?document.querySelector("[data-handoff-cart]")?.cloneNode(true):null;
    State.setFlag(key,s);
    if(r==="sent"||r==="turned"||r==="tested"||r==="joined")AudioM.woodCatch();
    else if(r==="wrong"||r==="jammed"||r==="hidden")AudioM.footsteps(1);
    if(r==="filed"){
      State.setCheckpoint("The Second Crossing · the rail took Nell’s patient");
      State.logEvent("survey","The live stair held the trolley; the frozen glass did not.");
      AudioM.discover();
    }
    Rooms.render();
    if(active)(document.querySelector('#hotspots [data-hs="'+active+'"]')||document.getElementById("stage")).focus({preventScroll:true});
    if(!Settings.get("reducedMotion")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      if(r==="tested"){
        const moving=[...document.querySelectorAll("[data-handoff-vane]")][M.edition(seed()).live];
        if(moving){
          const motion=document.createElementNS("http://www.w3.org/2000/svg","animateTransform");
          motion.setAttribute("attributeName","transform");motion.setAttribute("type","rotate");
          motion.setAttribute("from",(s.vane?"0":"-90")+" 45 47");
          motion.setAttribute("to",(s.vane?"-90":"0")+" 45 47");
          motion.setAttribute("dur",".28s");motion.setAttribute("fill","freeze");moving.append(motion);motion.beginElement?.();
        }
      }
      if(departing){
        const layer=document.querySelector("#scene-holder #layer-mid");
        const wrapper=document.createElementNS("http://www.w3.org/2000/svg","g");
        wrapper.setAttribute("aria-hidden","true");
        wrapper.setAttribute("data-handoff-motion","departing");
        wrapper.style.pointerEvents="none";
        wrapper.append(departing);
        layer?.insertBefore(wrapper,layer.querySelector("#v_wh-test"));
        const dx=s.sent===M.west?-151:212;
        const flight=wrapper.animate?.([{translate:"0 0",opacity:1},{translate:(dx*.65)+"px -31px",opacity:1,offset:.72},{translate:dx+"px -54px",opacity:0}],{duration:550,easing:"ease-in"});
        if(flight)flight.finished.then(()=>wrapper.remove(),()=>wrapper.remove());
        else wrapper.remove();
      }
      if(r==="wrong"||r==="jammed")document.querySelector("[data-handoff-porter]")?.animate?.(
        [{translate:"32px -5px",opacity:.56},{translate:"0px 0px",opacity:1}],{duration:440,easing:"ease-out"});
    }
    if(feedback[r])RoomFeedback.show(feedback[r]);
  }
  const enter=()=>go(M.crossing);
  const scene=hs=>A.scene(hs,here(),state(),M.edition(seed()));
  const homeArt=()=>enabled()?RoomArt.threshold("wh-enter",A.entrance,A.opts):"";
  const homeSpot=hs=>enabled()?RoomArt.doorHit(hs,"wh-enter",A.entrance,"Take the open stair behind the two accounts"):"";
  const actions={...Object.fromEntries(Object.keys(M.graph).map(v=>["wh-go-"+v,()=>go(v)])),
    ...Object.fromEntries(["paper","jaw","join","flip","test","pane0","pane1","print0","print1","send","sill","hide","file",
      ...M.tracks.map(v=>"fork-"+v),...["0","1","2"].map(v=>"shoe-"+v)].map(v=>["wh-"+v,()=>action(v)]))};
  return {owns,linked,listed,done,pending,objective,hints,receipt,journal,homeArt,homeSpot,scene,actions,enter};
})();
