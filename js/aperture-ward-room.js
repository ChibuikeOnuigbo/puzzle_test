"use strict";
const ApertureRoom=(()=>{
 const M=ApertureWard,A=ApertureWardArt,key="aperture-ward",home="ejarchive";
 const ids={landing:"apland",store:"apstore",inspection:"apinspect",landingwell:"apwell",gantry:"apgantry",recess:"aprecess",record:"aprecord"};
 const lookup=Object.fromEntries(Object.entries(ids).map(([r,id])=>[id,r]));
 const here=()=>lookup[State.get().room],owns=id=>Object.hasOwn(lookup,id),edition=()=>State.get().counts.code;
 const enabled=()=>State.flag("fullSurvey")===true&&EchoJointRoom.done();
 const done=()=>State.flag(key)?.filed===true;
 let reveal=false;
 const pending=()=>enabled()&&State.flag("apertureWardRequired")===true&&!done()&&!State.flag("finalOpen");
 const data=(room=here())=>({...M.fresh(),...State.flag(key),room:room||"landing"});
 const listed=()=>enabled()?Object.entries(ids).filter(([r])=>!["recess","record"].includes(r)||data().opened).map(([,id])=>id):[];
 const linked=(from,to)=>enabled()&&(from===home?to===ids.landing:owns(from)&&
   M.linked(data(lookup[from]),to===home?"home":lookup[to]));
 const proof="The wall held a second shutter record. Mara closed it to keep the copy outside, not to lock the original visitor in.";
 const receipt=()=>done()?"<p>"+proof+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Uncopied Shutter</h3>'+receipt()+"</section>":"";
 const objective=()=>here()&&!done()?"Trace the grille’s shadow":"";
 const hints=[
  "Check the lens store, the inspection sketch and the cooler stone landing.",
  "Read the shadow from the correct side. The shoe’s notch shows how the shadow turns after it enters.",
  "Work backward from the three worn marks. Undo the carrier’s turn first, then undo the glass reflection if the card says to use it."
 ];
 const homeArt=()=>enabled()?A.homeArt():"";
 const homeSpot=hs=>enabled()?hs("ap-enter",506,463,271,80,"Go down through the sloped low passage","v-ap-enter"):"";
 function go(r){
   if(Popups.count()||Rooms.transitioning())return;
   const b=r==="home"?home:ids[r];
   if(b&&linked(State.get().room,b))Rooms.goto(b);
 }
 const descriptions={take:"Keep it.",join:"The wedge seats in the shoe.",cooled:"The frame lets go.",filed:proof};
 function apply(action,v){
   if(!enabled()||!here()||Rooms.transitioning())return {result:"ignored",s:data()};
   const s=data(),result=M.act(s,action,v,edition());
   if(["take","join","filed","card","carrier","cooled","set","wrong","heat","opened"].includes(result))State.setFlag(key,s);
   if(["take","join","cooled"].includes(result))AudioM.woodCatch();
   if(result==="opened")AudioM.creakDoor();
   if(result==="filed"){
    State.setCheckpoint(proof);State.logEvent("survey","The uncopied shutter was kept.");AudioM.discover();
   }
   return {result,s};
 }
 function inspect(n){
   if(Popups.count())return;
   const {result}=apply(n),d=M.diagram(edition());
   if(!["card","carrier"].includes(result))return;
   const diag=A.diagram(d);
   const body=document.createElement("div");
   body.className="aperture-evidence";
   if(result==="card"){
    body.innerHTML='<div data-ap-face="'+(d.facing?"mirror":"straight")+'">'+diag.gridSvg+'</div><p>'+
      (d.facing?"The seam runs toward the mirror. Reverse the incoming face.":"The seam runs toward the lamp. Keep the incoming face.")+'</p>';
   }else{
    const text=["No turn","One quarter clockwise","Half-turn","Three quarters clockwise"];
    const deg=d.clocking*90;
    body.innerHTML='<svg viewBox="0 0 224 224" role="img" aria-label="'+text[d.clocking]+'"><rect width="224" height="224" fill="#2c2524"/>'+
      '<circle cx="112" cy="112" r="72" fill="#79644e" stroke="#ac9372" stroke-width="5"/><path d="M112 27v24m61 61h24m-85 61v24m-85-85h24" stroke="#c7a989" stroke-width="5"/>'+
      '<path data-ap-clocking="'+d.clocking+'" d="M112 68l15 23h-10v56h-10V91H97Z" transform="rotate('+deg+' 112 112)" fill="#342527"/></svg><p>'+text[d.clocking]+'.</p>';
   }
   Popups.open({title:result==="card"?"Inspection plate":"The carrier mark",bodyEl:body,...Game.puzzleGuide({title:"The aperture ward",hints})});
   Game.refreshHUD();
 }
 function act(n){
   if(Popups.count())return;
   const {result}=apply(n);if(result==="ignored")return;
   Rooms.render();Game.refreshHUD();
   if(descriptions[result])RoomFeedback.show(descriptions[result]);
 }
 function bench(){
   if(!enabled()||here()!=="gantry"||Popups.count())return;
   let s=data();
   if(!s.joined||s.opened)return;
   const d=M.diagram(edition()),b=document.createElement("div");
   b.className="aperture-bench";b.dataset.apBench="";
   let selected=0,focus=12;
   b.innerHTML='<div class="aperture-tools" aria-label="Pins">'+A.names.map((n,i)=>'<button type="button" class="btn small" data-ap-pin="'+i+'" aria-pressed="false">'+n+'</button>').join("")+
    '<button type="button" class="btn small" data-ap-lift>Lift</button></div><div data-ap-grid role="group" aria-label="Shadow grille">'+
    Array.from({length:M.SIZE*M.SIZE},(_,n)=>'<button type="button" data-ap-cell="'+n+'" tabindex="-1"></button>').join("")+'</div>'+
    '<button type="button" class="btn primary" data-ap-show>Expose the grille</button><p role="status"></p>';
   const cells=[...b.querySelectorAll("[data-ap-cell]")],tokens=[...b.querySelectorAll("[data-ap-pin]")];
   const message=b.querySelector("[role=status]"),expose=b.querySelector("[data-ap-show]"),lift=b.querySelector("[data-ap-lift]");
   function draw(){
    const locked=s.hot||s.opened;expose.disabled=locked;
    tokens.forEach((el,i)=>{el.setAttribute("aria-pressed",String(i===selected));el.disabled=locked;});
    lift.disabled=locked||!s.pin[selected];
    cells.forEach((el,n)=>{
     const x=n%M.SIZE,y=Math.floor(n/M.SIZE),index=s.pin.findIndex(p=>p?.[0]===x&&p?.[1]===y);
     el.innerHTML=index<0?"":'<svg viewBox="-18 -18 36 36" aria-hidden="true">'+A.icon(index)+'</svg>';
     el.disabled=locked;el.tabIndex=n===focus?0:-1;
     el.setAttribute("aria-label","Row "+(y+1)+", column "+(x+1)+(index>=0?", "+A.names[index]:""));
    });
   }
   b.addEventListener("click",e=>{
    const button=e.target.closest("button");
    if(!button)return;
    if(button.hasAttribute("data-ap-pin")){selected=Number(button.dataset.apPin);draw();return;}
    if(button.hasAttribute("data-ap-cell")){
     focus=Number(button.dataset.apCell);
     const value={i:selected,cell:[focus%M.SIZE,Math.floor(focus/M.SIZE)]};
     const out=apply("pin",value);s=out.s;
     message.textContent=out.result==="set"?"":"Lift the pin that already occupies that cell.";
    }else if(button===lift){s=apply("lift",selected).s;}
    else if(button===expose){
     const out=apply("expose");s=out.s;
     const words={incomplete:"Read both marks and place all three pins first.",wrong:"The shadow does not fit. "+s.strikes+"/3.",heat:"The glass is too hot. Cool it in the stone trough."};
     message.textContent=words[out.result]||"";
     if(out.result==="opened"){
      reveal=!Settings.get("reducedMotion")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      Popups.close(handle);reveal=false;RoomFeedback.show("A dark panel gives way.");
     }
    }
    draw();
   });
   b.addEventListener("keydown",e=>{
    if(!e.target.hasAttribute("data-ap-cell"))return;
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!step)return;
    e.preventDefault();e.stopPropagation();
    const cl=n=>Math.max(0,Math.min(M.SIZE-1,n));
    focus=cl(focus%M.SIZE+step[0])+M.SIZE*cl(Math.floor(focus/M.SIZE)+step[1]);draw();cells[focus].focus();
   });
   draw();
   const handle=Popups.open({title:"The projection grille",className:"work-panel",bodyEl:b,...Game.puzzleGuide({title:"The aperture ward",hints}),
     onClose(){Rooms.render();Game.refreshHUD();}});
 }
 function scene(hs){
   const raw=A.scene(here(),data(),M.diagram(edition()),hs,{enabled:enabled(),reveal,link:r=>linked(State.get().room,r==="home"?home:ids[r])});
   return here()==="record"&&CallerRoom.enabled()?raw.replace('<g id="hotspots">',CallerRoom.homeArt()+'<g id="hotspots">'+CallerRoom.homeSpot(hs)):raw;
 }
 const actions={"ap-enter":()=>go("landing"),"ap-card":()=>inspect("card"),"ap-carrier":()=>inspect("carrier"),"ap-bench":bench,
   ...Object.fromEntries(["home",...Object.keys(ids)].map(r=>["ap-to-"+r,()=>go(r)])),
   ...Object.fromEntries(["wedge","shoe","join","rest","file"].map(n=>["ap-"+n,()=>act(n)]))};
 return {enabled,owns,linked,listed,done,pending,objective,hints,receipt,journal,homeArt,homeSpot,actions,scene};
})();
