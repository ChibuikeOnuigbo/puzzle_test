/* One observed resonance per mouth on a real horn. A silent playthrough
 * gets the same elastic foil and time marks without changing the puzzle. */
"use strict";
const PrompterPitRoom=((D,A)=>{
 const room=D.room,key=D.key,title="Prompter’s Pit",own=r=>r===room,here=()=>State.get().room,seed=()=>State.get().counts.code;
 const ready=()=>State.flag("fullSurvey")===true&&State.flag("audience-gallery")?.read===true&&!State.get().ending;
 const linked=(a,b)=>a===room&&(b==="scenerydock"||b==="audiencegallery"||b==="ghostapron"&&GhostApronRoom.ready())||a==="audiencegallery"&&b===room&&ready();
 const objective=()=>own(here())&&!State.flag(key)?.kept?"Find which tube carried the real call":null;
 const listed=()=>ready()||own(here())?[room]:[];
 const journal=()=>State.flag(key)?.kept?'<section class="investigation-journal"><h3>Prompter’s Pit</h3><p>The second throat returned Rusk’s own voice to the witness cabinet. The two parts were never two people.</p></section>':"";
 const hints=["The three cuts on the call sheet show the spacing of the real cue. Compare those dents with the foil at each horn.",
  "The two tubes seem to agree. Cover the return that carries the same stepped tally cut and try them again.",
  "One horn still moves its foil at the original moments. Clip that horn’s sheet and collect it at the front desk."];
 let t,v,node,raf=0,previous=0,next=0,native=false,leaving=false,beatAt=0,prior=null;
 const quality=()=>Settings.get("quality");
 const active=()=>own(here())&&node?.isConnected&&!leaving;
 function current(){if(!t){t=D.fresh(seed(),State.flag(key));v=D.initial(prior==="ghostapron"?2:0);}return t;}
 const glyph={world:"M5 7 20 2 35 7v14l-15 5-15-5zm0 0 15 5 15-5m-15 5v14",stop:"M14 4v19m10-19v19",eye:"M2 13q16-18 32 0-16 18-32 0zm12 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  lamp:"M7 3h22l6 12H2zm4 16h27"};
 function overlay(t,v,hs,passive){
  let art="",hit="";
  if(passive)return [art,hit];
  function button(id,x,y,text){
    art+='<g transform="translate('+x+' '+y+')" pointer-events="none"><rect width="56" height="40" rx="4" fill="#231d19" stroke="#6d5740"/><path transform="translate(8 7)" d="'+glyph[id]+'" stroke="#d9bc84" fill="none" stroke-width="2.2"/></g>';
    hit+=hs("pp-"+id,x,y,56,40,text);
  }
  if(D.actor(t)){
   button("eye",89,650,v.watch?"Look away from the Mouth":"Watch the Mouth with the torch");
   button("lamp",157,650,v.lamp?"Turn off the torch":"Turn on the torch");
  }
  if(t.job){button("stop",1172,650,"Stop walking");return [art,hit];}
  button("world",1172,650,"Walk through the prompter’s pit");
  const phone=matchMedia("(max-width:600px)").matches;
  for(const item of D.props(t)){
   const isExit=item.next!=null,p=item.id==="gallery"?{...item.p,y:.17}:item.p,
      [x,y]=A.at(p),w=isExit?112:phone?68:49,
      h=isExit?109:item.id.startsWith("clip")?40:phone?64:43;
   if(item.id==="gallery")art+='<g transform="translate('+Math.round(x-18)+' '+Math.round(y-9)+')" pointer-events="none"><path d="M4 0h36l-4 18H0Z" fill="#514432"/><path d="M8 9h22m-4-5 5 5-5 5" fill="none" stroke="#d3b682" stroke-width="2"/></g>';
   hit+=hs("pp-"+item.id,Math.max(0,x-w/2),y-h/2,w,h,item.label);
  }
  return [art,hit];
 }
 function svg(t,u,hs,passive=false){
  const [art,hit]=overlay(t,u,hs,passive);
  return '<svg xmlns="http://www.w3.org/2000/svg" data-prompter-pit viewBox="0 0 1280 720"><defs><radialGradient id="prompt-v"><stop stop-color="#1a1518" stop-opacity="0"/><stop offset="1" stop-color="#080d14" stop-opacity=".69"/></radialGradient></defs>'+
   '<g id="layer-back"><rect width="1280" height="720" fill="#171b1c"/><g id="pp-picture" pointer-events="none">'+A.fixedBase(t,quality())+'</g><g id="pp-effect" pointer-events="none">'+A.fixedDynamic(t,u,quality())+'</g>'+
   '<rect pointer-events="none" width="1280" height="720" fill="url(#prompt-v)"/></g><g id="layer-mid"></g><g id="layer-front"><g id="pp-buttons">'+art+'</g></g><g id="hotspots">'+hit+'</g></svg>';
 }
 const scene=hs=>svg(current(),v,hs),preview=()=>svg(D.fresh(seed()),D.initial(),()=>"",true);
 function status(){
  if(!node||!t)return;
  Object.assign(node.dataset,{promptBusy:String(!!t.job),promptPulse:String(!!t.model.pulse),promptKept:String(t.kept)});
  if(window.__QA__)window.__prompterFixed={x:v.x,z:v.z,cover:t.model.covered,pulse:!!t.model.pulse,
    mouth:D.actor(t),watch:v.watch,lamp:v.lamp,caught:t.mouther.fault,next:t.job?.nodes[0]??null,traces:t.trace.map(x=>x?.slice()||[]),filed:t.model.done,kept:t.kept,choice:t.model.e.dry,returnId:t.model.e.felt};
 }
 function redraw(focus){
  if(!active())return;
  if(!Rooms.redrawParts(room,[...(t.kept?["pp-picture"]:[]),"pp-effect","pp-buttons","hotspots"],scene))Rooms.render();status();
  if(focus)node.querySelector('[data-hs="pp-'+focus+'"]')?.focus({preventScroll:true});
 }
 function leave(to){
  if(!active()||Rooms.transitioning()||Popups.count()||!linked(room,to))return;
  leaving=true;Rooms.goto(to);if(own(here())&&!Rooms.transitioning())leaving=false;
 }
 function respond(o,fixed){
  if(o.to){leave(o.to);return;}
  if(o.keep){State.setFlag(key,D.save(t));AudioM.woodCatch();}
  if(o.filed){State.setCheckpoint("Filed the backed call sheet.");State.logEvent("survey","Recovered the true tape cue from the prompter’s pit");AudioM.discover();Game.refreshHUD();}
  if(o.say&&fixed)RoomFeedback.show(o.say);
  return o.say;
 }
 function tick(v,dt){
  const e=D.advance(t,v,dt);
  for(const a of e.events)AudioM.promptReed(a.amp,a.reflect===2);
  if(e.heard)State.setFlag(key,D.save(t));
  if(e.pursuing&&t.mouther.tick>=beatAt){AudioM.pitHeartbeat();beatAt=t.mouther.tick+.82;}
  return e;
 }
 function recover(){
  v=D.recover(t);beatAt=0;AudioM.woodCatch();
  RoomFeedback.show("I’m back at the gallery. The sheet is still in its tray.");
  redraw("world");
 }
 function pulseFrame(now){
  raf=0;if(!active())return;
  const dt=previous?Math.min(.075,(now-previous)/1000):0;previous=now;
  if(!native&&!Popups.count()&&!Rooms.transitioning()&&!document.hidden){
   const e=tick(v,dt);
   if(e.caught){recover();}
   else if(e.use){respond(D.use(t,v,e.use),true);redraw(e.focus?e.use:null);}
   else if(e.blocked){RoomFeedback.show("The board is in the way.");redraw(e.focus?"world":null);}
   else if(e.heard)redraw();
   else if((e.pulse||e.moving||D.actor(t))&&now>=next){
    next=now+58;const p=node.querySelector("#pp-effect");if(p)p.innerHTML=A.fixedDynamic(t,v,quality());status();
   }
   if(e.cue)RoomFeedback.show(e.cue);
  }
  if(active())raf=requestAnimationFrame(pulseFrame);
 }
 function mount(holder,r){
  if(!own(r)){
   prior=r;
   if(raf)cancelAnimationFrame(raf);raf=0;previous=0;beatAt=0;leaving=false;native=false;v=null;t=null;node=null;
   if(window.__QA__){delete window.__prompterFixed;delete window.__prompterNative;}
   return;
  }
  current();node=holder.querySelector(":scope > svg");leaving=false;status();
  if(!raf)raf=requestAnimationFrame(pulseFrame);
 }
 function world(){
  v.watch=false;
  native=BellView.open({state:()=>t,position:()=>v,actor:()=>D.actor(t),
   advance(v,dt){
    t.nativeCamera={x:v.x,z:v.z,eyeY:v.eyeY,yaw:v.yaw,pitch:v.pitch,walkSeconds:v.walkSeconds,lamp:v.lamp};
    const a=tick(v,dt);return {cue:a.cue||(a.heard?"The foil settles.":null),caught:a.caught};
   },
   leave(p,o,lost){native=false;if(!active())return;t.nativeCamera=null;v={...p,watch:false};
    if(t.mouther.fault)return recover();
    if(o?.next){leave(o.next);return;}
    if(lost)RoomFeedback.show("The illustrated pit is fully playable.");
    redraw("world");
   }
  },{title,space:{fresh:D.initial,move:D.move,pick:D.pick},mesh:A.mesh(quality()),adaptive:true,portrait:true,touchStrafe:true,
   fallback:"The illustrated pit is fully playable.",
   use(o,p){return o.next?false:respond(D.use(t,p,o.id),false)||true;},
   trace:window.__QA__?(p)=>{window.__prompterNative={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,control:D.pick(t,p)?.id||null,
     pulse:!!t.model.pulse,cover:t.model.covered,kept:t.kept,mouth:D.actor(t),lamp:p.lamp,watch:p.watch};}:null});
 }
 function use(id){
  if(!active()||native||Popups.count()||Rooms.transitioning())return;
  if(id==="stop"){t.job=null;redraw("world");return;}
  if(id==="eye"&&D.actor(t)){v.watch=!v.watch;if(v.watch)v.lamp=true;else{v.yaw=(v.yaw+Math.PI)%(Math.PI*2);v.pitch=-.12;}redraw("eye");return;}
  if(id==="lamp"&&D.actor(t)){v.lamp=!v.lamp;if(!v.lamp)v.watch=false;redraw("lamp");return;}
  if(t.job)return;
  if(id==="world"){world();return;}
  const had=node.contains(document.activeElement)&&document.activeElement.dataset.hs==="pp-"+id;
  if(!D.queue(t,v,id,had))RoomFeedback.show("The board is in the way.");
  else redraw();
 }
 const ids=["world","stop","eye","lamp","gallery","dock","apron","felt","return0","return1","receipt",...D.props(D.fresh(0)).filter(x=>x.id.startsWith("horn")).map(x=>x.id),...Array.from({length:4},(_,i)=>"clip"+i)];
 return Object.freeze({ready,linked,own,scene,preview,listed,objective,hints,journal,mount,actions:Object.fromEntries(ids.map(id=>["pp-"+id,()=>use(id)]))});
})(PrompterPitSpace,PrompterPitArt);
