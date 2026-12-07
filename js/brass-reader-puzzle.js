/* New Full Survey close-up for the specialist sealed door. Separate from
   every ordinary-key path, with the existing release callback intact. */
"use strict";
const BrassReaderPuzzle=(()=>{
 const R=BrassReader,A=BrassReaderArt,key="brass-reader";
 const enabled=()=>State.flag("fullSurvey")===true&&State.flag("brassReaderRequired")===true;
 const pending=()=>enabled()&&!State.flag("keypadSolved")&&!State.flag("finalOpen");
 const save=()=>R.clean(State.flag(key));
 const edition=()=>R.edition(Number(State.get().counts.code),Array.from(PUZZLE_CONFIG.keypad817.code,Number));
 const track=[1,2,3];
 const items={shoe:{name:"caliper shoe",room:"hallway"},lug:{name:"stepped lug",room:"basement"}};
 const now=()=>State.get().room;
 const hints=[
  "Check the Hallway clock and the Study service sketch. The brass shoe is under the stopped clock; the stepped lug is by the basement door.",
  "Fit both parts. The scars mark the idle stop and cam direction. Advance one stop for each stroke shown on the service sketch; four steps return you to the same stop.",
  "At the correct stop, seat a pin on the raised ridge of each rail, then press the reader. If the safety catch jams, ease it back without losing any work."
 ];
 const objective=()=>!State.flag("clue_gclock")?"Check the stopped Hallway clock":
  !State.flag("backplate-service-note")?"Find the service sketch in the Study drawer":"Reassemble the sealed door reader";
 function apply(action,value){
  const result=R.apply(edition(),save(),action,value);State.setFlag(key,result.state);return result;
 }
 function note(){
  if(!pending()||now()!=="study")return false;
  apply("look","service");
  const groups=track.map((times,i)=>`<g transform="translate(${72+i*125} 48)"><circle r="24" fill="#56463a" stroke="#765d46" stroke-width="2"/>
   <text y="7" text-anchor="middle" fill="#e0c498" font-size="19" font-family="serif">${["I","II","III"][i]}</text>
   ${Array.from({length:times},(_,j)=>`<path d="M${-12+j*13} 47v15" stroke="#a48057" stroke-width="3" stroke-linecap="round"/>`).join("")}</g>`).join("");
  Puzzles.paperPopup("LATCH SERVICE NOTE",`<svg viewBox="0 0 402 128" class="reader-service-sketch" role="img" aria-label="Clock digit one makes one stroke. Digit two makes two strokes. Digit three makes three strokes.">
    <path d="M11 13h379v102H11Z" fill="#c8ad83" stroke="#6e5940" stroke-width="3"/><path d="M132 24v79m129-79v79" stroke="#8e7453" stroke-width="1" opacity=".6"/>${groups}</svg>
    <p>Each stroke moves the reader one stop from the screw scars. A full turn brings it back.</p>`);
  return true;
 }
 function clockSeen(){if(pending()&&!save().seen.includes("clock"))apply("look","clock");}
 function prop(which,hs){
  if(!pending()||!State.flag("act2")||save().taken.includes(which))return "";
  if(which==="shoe"){
   if(hs)return hs("brass-shoe",298,524,74,51,"Lift the caliper shoe under the clock","v_brass-shoe");
   return '<g id="v_brass-shoe"><ellipse cx="336" cy="553" rx="29" ry="5" fill="#292019" opacity=".62"/><path d="M313 550h48l-8-13h-31Z" fill="#8d795b" stroke="#473728" stroke-width="1.6"/><path d="M322 539h29m-38 11h48" stroke="#b79b72" stroke-width="1.1" opacity=".72"/></g>';
  }
  if(which==="lug"){
   if(hs)return hs("brass-lug",1005,205,65,56,"Lift the stepped lug from its bracket","v_brass-lug");
   return '<g id="v_brass-lug" transform="translate(-70 -329)"><path d="M1079 539h59v34h-59Z" fill="#36362e" stroke="#201f19" stroke-width="2"/><path d="M1084 544h49v23h-49Zm-4 25h58l-3 4h-53Z" fill="#514a3a" stroke="#302b20"/><circle cx="1083" cy="543" r="2" fill="#887859"/><circle cx="1134" cy="543" r="2" fill="#887859"/><path d="M1088 561v-6h14v-5h12v-5h14v16Z" fill="#7f7055" stroke="#27271d" stroke-width="1.25"/><path d="M1087 559v-6h14v-5h12v-5h14v16Z" fill="#a49676" stroke="#544a39" stroke-width="1.2"/><path d="M1089 557h35" fill="none" stroke="#c1b18b" stroke-width="1.15"/></g>';
  }
  return "";
 }
 function take(which){
  if(!pending()||items[which]?.room!==now()||save().taken.includes(which))return;
  apply("take",which);AudioM.pickup();Rooms.render();Game.refreshHUD();
 }
 const feedback={incomplete:"The setup is incomplete.",held:"The safety catch seized. Ease it back.", "no-contact":"The current failed to return.",released:"The catch is clear."};
 function open(onSolve){
  if(!pending()||now()!=="basement"||!Investigation.ready())return false;
  if(State.flag("clue_gclock")&&!save().seen.includes("clock"))apply("look","clock");
  if(State.flag("backplate-service-note")&&!save().seen.includes("service"))apply("look","service");
  const e=edition(),body=document.createElement("div");
  body.className="brass-reader";
  const handle=Popups.open({title:"THE BRASS READER",bodyEl:body,className:"work-panel quiet-puzzle brass-reader-panel"});
  if(!save().seen.includes("scar"))apply("look","scar");
  function draw(n="",focus=null){
   const s=save(),open=body.querySelector("details")?.open;
   body.innerHTML=`<div class="work-illustration">${A.drawing(e,s)}</div>
    <p role="status" class="puzzle-feedback">${feedback[n]||""}</p>
    <details${open?" open":""}><summary>Help</summary>
     <p>${State.flag("clue_gclock")?`Clock: <span data-reader-clock>${e.ticks[0]}:${e.ticks.slice(1).join("")}</span>.`:"Check the stopped Hallway clock."}
        ${State.flag("backplate-service-note")?"Read first digit once, second twice and third three times. Follow the direction cut beside the screw scars.":"Find the service sketch in the Study drawer."}</p></details>`;
   if(focus)(body.querySelector(`[data-reader-action="${focus.id}"][data-reader-value="${focus.value}"]:not(:disabled):not([aria-disabled="true"])`)||body.querySelector('[data-reader-action="read"],[data-reader-action="release"]'))?.focus({preventScroll:true});
  }
  function activate(ev){
   if(Popups.top()!==handle)return;
   const button=ev.target.closest("[data-reader-action]");if(!button||button.disabled||button.getAttribute("aria-disabled")==="true")return;
   const id=button.dataset.readerAction,value=button.dataset.readerValue;
   let notice="";
   if(id==="stop")notice=apply(id,+value).notice;
   else if(id==="pin"){const [rail,tooth]=value.split(":").map(Number);notice=apply(id,{rail,tooth}).notice;}
   else notice=apply(id,value).notice;
   if(notice==="accepted"){Popups.close(handle);AudioM.unlock();onSolve();return;}
   if(notice==="held"||notice==="no-contact")AudioM.error();
   else if(id==="mount"||notice==="released"||id==="stop")AudioM.woodCatch();
   draw(notice,{id,value});
  }
  body.addEventListener("click",activate);
  body.addEventListener("keydown",ev=>{
   if(ev.target.matches(".reader-hardware")&&(ev.key==="Enter"||ev.key===" ")){
    ev.preventDefault();ev.stopPropagation();if(!ev.repeat)activate(ev);
   }
  });
  draw();return true;
 }
 return {enabled,pending,clockSeen,prop,take,note,hints,objective,open};
})();
