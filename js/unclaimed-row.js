/* Nell's old matinee: the empty seats are read from the floor, not a grid. */
"use strict";
const UnclaimedRow=(()=>{
 const R=SeatRope,W=SeatRopeWalk,A=UnclaimedRowVisual,r="unclaimedrow",key="unclaimed-row";
 const title="The Unclaimed Row",self=id=>id===r,state=()=>State.get(),q=()=>Settings.get("quality"),
  available=()=>State.flag("fullSurvey")===true&&State.flag(UsherPlay.key)?.found===true&&!state().ending;
 const linked=(from,to)=>self(from)&&["hushedusher","audiencegallery"].includes(to)||
  from==="hushedusher"&&self(to)&&available();
 const listed=()=>available()||self(state().room)?[r]:[];
 const objective=()=>self(state().room)&&!State.flag(key)?.kept?"The matinee that wasn’t sold":null;
 const journal=()=>State.flag(key)?.kept?'<section class="investigation-journal"><h3>The Unclaimed Row</h3><p>The three seats were held for people who never came. The names on Nell’s handwritten slip were added only after the house had shut its doors.</p></section>':"";
 const hints=["Look at the floor just in front of the bench seats once the stage lamp is switched on. Count the slits under each seat.",
   "Bring the old spool along the aisle. A single slit ends at a single-cut ring. Two slits end at the double-cut ring. Start near the spool.",
   "Tension the cord at the far drawer. A snag means a wrong ring; release at the drawer, then unhook back to the mistake."];
 const ready=()=>self(state().room)&&root?.isConnected&&!leaving;
 let model=null,root=null,frame=0,last=0,drawn=0,from=null,native=false,leaving=false;
 const world=()=>model||(model=W.setup(R.prototype(state().counts.code,State.flag(key)),from));
 function artHit(o,hs,m){
  const [x,y]=A.point(o.p),w=o.kind==="lash"?(m?55:36):(m?66:54),h=o.kind==="lash"?(m?51:31):(m?57:46);
  return hs("ur-"+o.id,x-w/2,y-h/2,w,h,o.title);
 }
 function controls(g,hs){
  if(g.job)return {ink:"",hits:""};
  const size=matchMedia("(max-width:600px)").matches, x=1181,y=654;
  let ink='<g transform="translate('+x+' '+y+')" pointer-events="none"><rect width="54" height="43" fill="#23221d" rx="5" stroke="#625643"/><path d="m12 14 15-7 15 7v15l-15 7-15-7zm0 0 15 7 15-7m-15 7v15" fill="none" stroke="#d1b68a" stroke-width="2"/></g>';
  let hits=hs("ur-world",x,y,54,43,"Walk the unclaimed row in first person");
  for(const o of W.objects(g.s))hits+=artHit(o,hs,size);
  return {ink,hits};
 }
 function room(g,hs,passive=false){
  const c=passive?{ink:"",hits:""}:controls(g,hs),s=g.s;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-unclaimed-row><defs>'+A.defs+'</defs>'+
   '<g id="layer-back"><rect width="1280" height="720" fill="#171719"/><g id="ur-room" pointer-events="none">'+A.tableau(s,q())+'</g></g>'+
   '<g id="layer-mid" pointer-events="none">'+A.hardware(s)+'<g id="ur-sole">'+A.sole(g.v)+'</g></g>'+
   '<g id="layer-front"><rect width="1280" height="720" fill="url(#ur-light)" pointer-events="none"/><g id="ur-controls">'+c.ink+'</g></g><g id="hotspots">'+c.hits+'</g></svg>';
 }
 const scene=hs=>room(world(),hs),preview=()=>room(W.setup(R.prototype(0)),()=>"",true);
 const words={snag:"The wire caught somewhere short of the drawer.",slack:"It won’t pull with so much slack.",dark:"There’s no light through the blind.",crossing:"It needs to lead away from the spool.",aligned:"The drawer moved with the line.",taken:"These names weren’t printed on the original bill.",blocked:"I can’t get around the chairs here."};
 function status(v){
  if(!root)return;
  root.dataset.rowBusy=String(!!model.job);
  root.dataset.rowLit=String(model.s.lit);root.dataset.rowGot=String(model.s.kept);
  // Exposes authored effective cues without a compulsory second Inspect.
  const text=model.s.lit?R.frame.map((a,i)=>{const g=R.gobo(model.s,i);return g.kind==="painted"?"No light":g.kind==="single"?"One slit":"Two slits";}).join(". "):"";
  let alt=root.parentElement.querySelector(":scope > [data-row-reader]");
  if(!alt){alt=document.createElement("p");alt.dataset.rowReader="";alt.className="office-gallery-state";root.after(alt);}
  if(text!==alt.textContent)alt.textContent=text;
  if(window.__QA__)window.__unclaimedRow={v:{...v??model.v},s:R.snapshot(model.s),cue:text};
 }
 function render(focus){
  if(!ready())return;
  if(!Rooms.redrawParts(r,["ur-room","ur-physical-rig","ur-sole","ur-controls","hotspots"],scene))Rooms.render();
  status();
  if(focus)root.querySelector('[data-hs="ur-'+focus+'"]')?.focus({preventScroll:true});
 }
 function travel(result){
  if(!ready()||Rooms.transitioning())return;
  const to=result==="apron"?"hushedusher":result==="gallery"?"audiencegallery":null;
  if(!to||!linked(r,to))return false;
  leaving=true;Rooms.goto(to);
  if(self(state().room)&&!Rooms.transitioning())leaving=false;
  return true;
 }
 function apply(result,show){
  if(!result||result==="moving"||result==="unavailable")return "";
  if(result==="apron"||result==="gallery"){if(show)travel(result);return "";}
  if(["spool","hook","unhook","released","snag","aligned","lit","dark","taken"].includes(result)){
   // Failed tests do not overwrite unrelated evidence or move existing clues.
   State.setFlag(key,R.snapshot(model.s));
   AudioM.woodCatch();
  }
  if(result==="taken"){
   State.setCheckpoint("Kept the names from the spare row.");State.logEvent("survey","Recovered the names from Nell’s unclaimed row");
   AudioM.discover();Game.refreshHUD();
  }
  const cue=words[result]||"";
  if(show&&cue)RoomFeedback.show(cue);
  return cue;
 }
 function play(now){
  frame=0;if(!ready())return;
  const dt=last?Math.min(.085,(now-last)/1000):0;last=now;
  if(!native&&model.job&&!document.hidden&&!Popups.count()&&!Rooms.transitioning()){
   const focus=model.job.obj.id,o=W.step(model,dt);
   if(o==="moving"){
    if(now-drawn>43){
     const foot=root.querySelector("#ur-sole");if(foot)foot.innerHTML=A.sole(model.v);
     drawn=now;status();
    }
   }else{apply(o,true);if(ready())render(focus);}
  }
  if(ready())frame=requestAnimationFrame(play);
 }
 function mount(holder,k){
  if(!self(k)){
   from=k;if(frame)cancelAnimationFrame(frame);frame=0;last=0;drawn=0;root=null;native=false;model=null;leaving=false;
   if(window.__QA__)delete window.__unclaimedRow;
   return;
  }
  world();root=holder.querySelector(":scope > svg");leaving=false;status();if(!frame)frame=requestAnimationFrame(play);
 }
 function startNative(){
  native=BellView.open({position:()=>model.v,state:()=>model.s,actor:()=>null,advance(){return {};},
   leave(v,o,lost){
    native=false;if(!ready())return;model.v={...v};if(o?.result){travel(o.result);return;}
    if(lost)RoomFeedback.show("The illustrated row still works.");render("world");
   }},{title,mesh:A.mesh(q()),
    space:{fresh:()=>W.setup(model.s,from).v,move:W.move,pick:W.aim},
    portrait:true,touchStrafe:true,adaptive:true,fallback:"The illustrated row still works.",
    use(o,p){const z=R.act(model.s,p,o.kind,o.slot);if(z==="apron"||z==="gallery"){o.result=z;return false;}return apply(z,false)||true;},
    trace:window.__QA__?v=>status(v):null});
 }
 function act(id){
  if(!ready()||native||Rooms.transitioning()||Popups.count()||model.job)return;
  if(id==="world"){startNative();return;}
  if(W.queue(model,id))render();
  else RoomFeedback.show(words.blocked);
 }
 const properties=["world","in","out","pull","release","bill","spool","lamp",...Array.from({length:10},(_,j)=>"ring"+j)];
 return {own:self,ready:available,linked,listed,objective,hints,journal,scene,preview,mount,actions:Object.fromEntries(properties.map(id=>["ur-"+id,()=>act(id)]))};
})();
