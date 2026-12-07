/* The Usher follows bells in both modes; either staff exit stays ordinary. */
"use strict";
const HushedUsherRoom=(()=>{
 const D=UsherPlay,M=UsherMaze,S=UsherSpace,A=HushedUsherArt,r=D.room,key=D.key,title="The Hushed Usher";
 const q=()=>Settings.get("quality"),here=()=>State.get().room,own=v=>v===r,
   ready=()=>State.flag("fullSurvey")===true&&State.flag(MaskWalk.key)?.collected===true&&!State.get().ending;
 const linked=(from,to)=>own(from)&&Object.values(D.exits).includes(to)||
   from==="quietmask"&&own(to)&&ready();
 const listed=()=>ready()||own(here())?[r]:[];
 const journal=()=>State.flag(key)?.found?'<section class="investigation-journal"><h3>The Hushed Usher</h3><p>The staff bill was never sent. Someone had crossed out the fee for ringing Nell back.</p></section>':"";
 const objective=()=>own(here())&&!State.flag(key)?.found?"The unfiled staff bill":null;
 const hints=["Watch the clappers. Heavy cloth kills the note; bare brass will carry it.",
  "Ring the uncovered bell and go around the other side. The heavy curtain breaks sight.",
  "Take the bill from the counter when the Usher has left it. Neither ordinary exit needs that bill."];
 const reduced=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
 let s=null,root=null,native=false,from=null,frame=0,then=0,painted=0,replacing=false;
 const model=()=>s||(s=D.fresh(State.get().counts.code,State.flag(key),from));
 const active=()=>own(here())&&root?.isConnected&&!replacing;
 const help={hidden:"The lining swallows my breath.",unhidden:"",fold:"The wall has folded over itself.",blocked:"The opening won’t fold while someone is crossing.",bill:"They never sent her the bill.",watched:"The counter is still being watched.",capture:"My coat tore. The mask door is still here."};
 function status(p){
  if(!root)return;
  root.dataset.usherAt=s.player;root.dataset.usherBusy=String(!!s.go);root.dataset.usherFound=String(s.found);
  root.dataset.usherClosed=s.closed||"";
  if(window.__QA__)window.__hushedUsher={where:s.player,hidden:s.hide,closed:s.closed,found:s.found,
    ring:s.pulse&&{...s.pulse},pose:p?{...p}:null,actorPose:D.actor(s),actor:s.actor,aim:s.hear?.room,t:s.t,drops:D.drops(s,q())};
 }
 function mark(x,y){
  return '<g pointer-events="none" transform="translate('+x+' '+y+')"><path d="M-12 7l12-13L12 7 0 15Z" fill="#302b22" stroke="#73614b" opacity=".92"/><path d="m-4 5 4-4 4 4" fill="none" stroke="#bba47a" stroke-width="1.35"/></g>';
 }
 function work(s,hs){
  let draw='<g transform="translate(1164 644)" pointer-events="none"><rect width="50" height="44" rx="5" fill="#1e1c19" stroke="#66533f"/><path d="m11 16 14-7 14 7v13l-14 7-14-7zm0 0 14 7 14-7m-14 7v13" stroke="#d7bb90" stroke-width="2" fill="none"/></g>';
  let hit=hs("hu-world",1164,644,50,44,"Walk the passages in 3D");
  if(s.go)return {draw:"",hit:""};
  const mobile=matchMedia("(max-width:600px)").matches;
  const size=mobile?68:48;
  if(!s.hide&&!s.cover)for(const [id] of M.graph(s.closed)[s.player]||[]){
   const [x,y]=A.point(S.pos(id));draw+=mark(x,y-7);
   hit+=hs("hu-go-"+id,x-size/2,y-size/2,size,size,D.labels[id]?.startsWith("Walk")?D.labels[id]:"Walk to the "+id+" passage");
  }
  if(s.player==="lobby"&&!s.cover&&!s.hide&&UnclaimedRow.ready()){
   const [x,y]=A.point({x:.64,y:.04,z:.77});
   draw+='<g transform="translate('+x+' '+y+')" pointer-events="none"><path d="M-26 1-17-15h35l11 18-3 4h-49Z" fill="#252723" stroke="#72634a" stroke-width="2"/><path d="M-18-4h38m-32-5h24" stroke="#827654"/><ellipse cy="-3" rx="8" ry="3.2" fill="none" stroke="#b19866"/></g>';
   hit+=hs("hu-row",x-28,y-19,55,39,"Lift the grate marked with three seat studs");
  }
  for(const u of D.props(s)){
   const [x,y]=A.point(u.p);hit+=hs("hu-"+u.id,x-size/2,y-size/2,size,size,u.label);
  }
  return {draw,hit};
 }
 function shell(s,hs,preview=false){
  const out=preview?{draw:"",hit:""}:work(s,hs);
  return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-hushed-usher><defs>'+
   A.fixedDefs+'</defs><g id="layer-back"><rect width="1280" height="720" fill="#161719"/><g id="hu-art" pointer-events="none">'+
   A.fixed(s,q(),reduced())+'</g><rect width="1280" height="720" fill="url(#hu-shade)" pointer-events="none"/></g>'+
   '<g id="layer-mid"></g><g id="layer-front"><g id="hu-buttons">'+out.draw+'</g></g><g id="hotspots">'+out.hit+'</g></svg>';
 }
 const scene=hs=>shell(model(),hs),preview=()=>shell(D.fresh(0),()=>"",true);
 function render(focus){
  if(!active())return;
  if(!Rooms.redrawParts(r,["hu-art","hu-buttons","hotspots"],scene))Rooms.render();
  status();
  if(focus)root.querySelector('[data-hs="hu-'+focus+'"]')?.focus({preventScroll:true});
 }
 function go(to){
  if(!active()||Rooms.transitioning()||!linked(r,to))return;
  replacing=true;
  Rooms.goto(to);
  if(own(here())&&!Rooms.transitioning())replacing=false;
 }
 function respond(result,fixed){
  if(!result)return "";
  if(result.to){if(fixed)go(result.to);return "";}
  const k=result.kind||result;
  if(k==="bell"||k==="dull"){AudioM.usherBell(k==="bell");return "";}
  if(k==="fold")AudioM.woodCatch();
  if(k==="hidden"||k==="unhidden")AudioM.softBrush();
  if(k==="capture")AudioM.woodCatch();
  if(k==="bill"){
   State.setFlag(key,D.save(s));State.setCheckpoint("Kept Nell’s staff bill.");
   State.logEvent("survey","Recovered Nell’s unsent staff bill");AudioM.discover();Game.refreshHUD();
  }
  const cue=help[k]||"";
  if(cue&&fixed)RoomFeedback.show(cue);
  return cue;
 }
 function loop(now){
  frame=0;if(!active())return;
  const dt=then?Math.min(.085,(now-then)/1000):0;then=now;
  if(!native&&!document.hidden&&!Rooms.transitioning()&&!Popups.count()){
   const sig=[s.player,s.hide,s.closed,!!s.go,!!s.cover].join(":");
   const o=D.tick(s,s.p,dt,false);if(o)respond(o,true);
   const next=[s.player,s.hide,s.closed,!!s.go,!!s.cover].join(":");
   if(o||sig!==next)render(s.hide?"unhide":null);
   if(now-painted>(q()==="low"?155:92)){
    const art=root.querySelector("#hu-art");
    if(art)art.innerHTML=A.fixed(s,q(),reduced());painted=now;status();
   }
  }
  if(active())frame=requestAnimationFrame(loop);
 }
 function mount(holder,id){
  if(!own(id)){
   from=id;
   if(frame)cancelAnimationFrame(frame);
   frame=0;then=0;painted=0;root=null;s=null;native=false;replacing=false;
   if(window.__QA__)delete window.__hushedUsher;
   return;
  }
  model();A.preload();root=holder.querySelector(":scope > svg");replacing=false;status();
  if(!frame)frame=requestAnimationFrame(loop);
 }
 const fresh=()=>D.initial(s);
 function world(){
  if(s.go||s.cover)return;
  const stance=s.p;
  native=BellView.open({state:()=>s,position:()=>stance,actor:()=>D.actor(s),
   advance(p,dt){
    const o=D.tick(s,p,dt,true);
    return {cue:o?respond(o,false):""};
   },
   leave(p,o,lost){
    native=false;
    if(!active())return;
    s.p={...p,room:r};
    if(o?.to){go(o.to);return;}
    if(lost)RoomFeedback.show("The illustrated passages still work.");
    render("world");
   }
  },{title,space:{fresh,move:D.move,pick:D.pick},
   mesh:A.mesh(q(),reduced()),fallback:"The illustrated passages still work.",
   adaptive:true,portrait:true,touchStrafe:true,
   use(target,p){
    const result=D.use(s,p,target.id,true);
    if(result?.to){target.to=result.to;return false;}
    if(target.to)return "I'm not close enough.";
    return respond(result,false)||true;
   },shelter:()=>!!s.hide,trace:window.__QA__?p=>status(p):null});
 }
 function act(id){
  if(!active()||native||Rooms.transitioning()||Popups.count()||s.go)return;
  if(id==="world"){world();return;}
  if(id==="row"){if(UnclaimedRow.ready()&&s.player==="lobby")Rooms.goto("unclaimedrow");return;}
  if(id.startsWith("go-")){
   if(M.travel(s,id.slice(3)))render();
   return;
  }
  const o=D.use(s,s.p,id,false);
  respond(o,true);
  if(o&&active())render(id==="hide"?"unhide":null);
 }
 const actions=Object.fromEntries(["world","row",...Object.keys(D.labels),...Object.keys(M.room).map(k=>"go-"+k)].map(id=>["hu-"+id,()=>act(id)]));
 return {own,ready,linked,listed,objective,journal,hints,scene,preview,mount,actions};
})();
