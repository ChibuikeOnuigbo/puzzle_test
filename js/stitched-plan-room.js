"use strict";
const StitchedPlanRoom=((M,A)=>{
 const here=()=>State.get().room,e=()=>M.edition(State.get().counts.code);
 const state=()=>M.state(State.flag(M.key),e());
 const enabled=()=>State.flag("fullSurvey")===true&&(M.owns(here())||ThirdLandingRoom.listed().includes(M.parent));
 const linked=(a,b)=>M.links(a,b,enabled()),listed=()=>enabled()?[M.office,M.room]:[];
 const active=()=>!Rooms.transitioning()&&!Popups.count();
 let index=0,spot=[0,0],was=null,listener=false;
 const scene=id=>hs=>A.draw(id,e(),state(),index,Settings.get("quality"),hs);
 const preview=id=>()=>A.draw(id,e(),state(),index,Settings.get("quality"),()=>"",true);
 const objective=()=>M.owns(here())&&!state().kept?"Print the torn survey plan":null;
 const hints=[
  "The plaque pairs the two holes on each strip. The brass studs repeat those shapes.",
  "Select a strip; turn it so both holes sit over their matching studs. The occupied corners need room beside one another.",
  "When all three strips are flat, pull the printing lever and lift the finished plan."
 ];
 const journal=()=>state().kept?'<section class="investigation-journal"><h3>The Stitched Plan</h3><p>The return rooms were built around a blind passage. The original survey marked it before someone erased the line.</p></section>':"";
 const marks=["circle and square","diamond and triangle","cross and plus"];
 const selector=(x,y)=>'[data-hs="sp-put-'+x+'-'+y+'"]';
 const layer=()=>document.querySelector("#scene-holder>[data-stitched-plan]");
 function trim(node){
  if(!node)return;
  for(const cell of node.querySelectorAll(':scope > #hotspots [data-hs^="sp-put-"]')){
   cell.setAttribute("tabindex",cell.matches(selector(...spot))?"0":"-1");
   const [, , x,y]=cell.dataset.hs.split("-");
   cell.setAttribute("aria-label",A.names[index]+", "+marks[index]+". Row "+(+y+1)+", column "+(+x+1)+". Use arrows to choose a position.");
  }
 }
 function mount(holder,r){
  if(r!==was){was=r;spot=[0,0];index=0;}
  if(r!==M.room)return;
  const n=holder.querySelector(":scope > [data-stitched-plan]");
  trim(n);
  if(listener)return;
  listener=true;
  holder.addEventListener("keydown",event=>{
   if(here()!==M.room||!event.target.matches('[data-hs^="sp-put-"]')||!active())return;
   const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];if(!d)return;
   event.preventDefault();event.stopPropagation();
   spot=[Math.min(M.W-1,Math.max(0,spot[0]+d[0])),Math.min(M.H-1,Math.max(0,spot[1]+d[1]))];
   const n=layer();trim(n);n?.querySelector(selector(...spot))?.focus({preventScroll:true});
  });
 }
 function go(r){if(linked(here(),r)&&active())Rooms.goto(r);}
 const comments={blocked:"The paper catches against the edge.",loose:"There’s a strip still out of the bed.",miss:"One strip is riding over a stud.",ink:"The dark lines join."};
 function draw(focus){
  if(!Rooms.redrawParts(here(),["sp-live","hotspots"],scene(here())))Rooms.render();
  trim(layer());Game.refreshHUD();
  if(focus)layer()?.querySelector('[data-hs="'+focus+'"]')?.focus({preventScroll:true});
 }
 function action(id,x,y){
  if(here()!==M.room||!active())return;
  const focus=document.activeElement?.matches(":focus-visible")?document.activeElement.dataset.hs:null;
  if(id==="piece"){
   if(x>2||x<0)return;
   index=x;draw(focus);return;
  }
  const edition=e(),s=state();
  if(id==="put")spot=[x,y];
  const r=M.adjust(s,edition,id,index,x,y);
  if(!r)return;
  if(comments[r])RoomFeedback.show(comments[r]);else RoomFeedback.clear();
  if(["blocked","loose","miss"].includes(r)){trim(layer());AudioM.woodCatch();return;}
  State.setFlag(M.key,s);
  if(r==="kept"){Rooms.render();Game.refreshHUD();}else draw(r==="ink"&&focus?"sp-take":focus);
  if(r==="kept"){
   State.logEvent("survey","Printed the original survey and found a blind passage behind the return rooms");
   AudioM.discover();
   Puzzles.paperPopup("THE BLIND PASSAGE",'<p>The old plan runs behind the return rooms. Someone erased the passage, but the brushmarks lead through three walls.</p>');
  }else AudioM.woodCatch();
 }
 const actions={"sp-entry":()=>go(M.office),"sp-back":()=>go(here()===M.room?M.office:M.parent),
  "sp-forward":()=>go(M.room),...Object.fromEntries(["press","turn","lift","take"].map(i=>["sp-"+i,()=>action(i)]))};
 for(let i=0;i<3;i++)actions["sp-piece-"+i]=()=>action("piece",i);
 for(let y=0;y<M.H;y++)for(let x=0;x<M.W;x++)actions["sp-put-"+x+"-"+y]=()=>action("put",x,y);
 return Object.freeze({owns:M.owns,enabled,linked,listed,scene,preview,objective,hints,journal,actions,mount});
})(StitchedPlan,StitchedPlanArt);
