"use strict";
const SecondHeadcountRoom=((W,A)=>{
 const here=()=>State.get().room,edition=()=>W.edition(State.get().counts.code);
 const available=()=>State.flag("fullSurvey")===true&&(W.owns(here())||CountercopyRoom.listed().includes(W.parent));
 const owns=W.owns,linked=(a,b)=>W.linked(a,b,available());
 const listed=()=>available()?[W.outer,W.inner]:[];
 const state=e=>W.restore(State.flag(W.key),e);
 const go=r=>{if(linked(here(),r)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(r);};
 const entry=(hs,dimensions)=>available()?hs("sc-entry",...dimensions,"Go toward Etta’s north window","v_sc-entry"):"";
 const scene=room=>hs=>{const e=edition();return A.render(room,state(e),e,Settings.get("quality"),hs);};
 const preview=room=>()=>{const e=edition();return A.render(room,state(e),e,Settings.get("quality"),()=>"",true);};
 const objective=()=>owns(here())&&!state(edition()).filed?"Put back the names of the families who came home":null;
 const hints=[
  "Etta kept count from the north window. Only fresh, wet tracks tell you who came in this time.",
  "The broad end is the toe. Follow its direction, then compare the shape of the little heel to the marks on the name cards.",
  "Select the two returning families and pull the recorder’s lever. Picking the wrong cards doesn’t ruin the receipt."
 ];
 const journal=()=>state(edition()).filed?'<section class="investigation-journal"><h3>The Second Headcount</h3><p>Etta’s recorder still worked. Someone had left two families off the list after they crossed the threshold.</p></section>':"";
 function act(id){
  if(here()!==W.inner||Rooms.transitioning()||Popups.count())return;
  const e=edition(),s=state(e),v=W.act(s,e,id);
  if(!v)return;
  if(v==="incomplete"||v==="wrong"){
   AudioM.woodCatch();RoomFeedback.show(v==="wrong"?"Those names don’t match the tracks.":"Two fresh trails lead in.");
   return;
  }
  const focused=document.activeElement?.matches(":focus-visible");
  State.setFlag(W.key,s);Rooms.render();Game.refreshHUD();RoomFeedback.clear();
  AudioM[v==="filed"?"pickup":"woodCatch"]();
  if(v==="filed"){
   const matched=W.names.filter((_,i)=>s.selected&(1<<i)).join(" and ");
   State.logEvent("survey","Restored the names excluded from Etta’s headcount");
   Puzzles.paperPopup("THE SECOND HEADCOUNT","<p>"+matched+" came home after we closed the books. Write them back in. If the House changes the number, keep the names.</p><p><em>Etta</em></p>");
  } else if(focused)document.querySelector('#scene-holder #hotspots [data-hs="'+(v==="stamped"?"sc-paper":"sc-card-"+id)+'"]')?.focus({preventScroll:true});
 }
 const actions={"sc-entry":()=>go(W.outer),"sc-out":()=>go(W.parent),"sc-clock":()=>go(W.inner),"sc-back":()=>go(W.outer),
  "sc-stamp":()=>act("stamp"),"sc-paper":()=>act("paper")};
 for(let i=0;i<W.names.length;i++)actions["sc-card-"+i]=()=>act(i);
 return Object.freeze({owns,linked,listed,available,entry,scene,preview,objective,hints,journal,actions});
})(SecondHeadcount,SecondHeadcountArt);
