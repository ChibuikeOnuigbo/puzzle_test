/* Fixed point-and-click and native perspective share the same rehearsal. */
"use strict";
const GhostApronRoom=((D,A)=>{
 const room=D.room,key=D.key,lab="Ghost Apron",here=()=>State.get().room,own=r=>r===room,seed=()=>State.get().counts.code;
 const ready=()=>State.flag("fullSurvey")===true&&State.flag("prompter-pit")?.kept===true&&!State.get().ending;
 const sides=["prompterpit","scenerydock"];
 const linked=(a,b)=>a===room&&(sides.includes(b)||b==="quietmask"&&QuietMaskRoom.ready())||a==="prompterpit"&&b===room&&ready();
 const listed=()=>ready()||own(here())?[room]:[];
 const objective=()=>own(here())&&!State.flag(key)?.read?"Recover the original stage master":null;
 const journal=()=>State.flag(key)?.read?'<section class="investigation-journal"><h3>Ghost Apron</h3><p>The master lists two calls under Nell’s name. One had already been given when she was sent offstage.</p></section>':"";
 const hints=[
  "The cuts on the old stop match a mark on one door. The same mark is mounted next to the release lever.",
  "If the right door shows the wrong room, pull the lever. Look down at the boards, or aim away until the catches settle.",
  "Seat the stop on that door, open it, and take the original stage master. You can always use the staff stairs."
 ];
 const words={apron:lab,storage:"Prop Store",stagewing:"Wardrobe Wing",callroom:"Stage Call Room"};
 const signs={look:"M2 8q13-14 26 0-13 14-26 0zm10 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0",floor:"M4 6h22m-14 0v13m-4-5 4 5 4-5",world:"M3 7 15 1l12 6v13l-12 6-12-6zm0 0 12 6 12-6m-12 6v13",stop:"M10 4v16m9-16v16"};
 let w=null,root=null,f=0,previous=0,lastPaint=0,native=false,from=null,leaving=false;
 const quality=()=>Settings.get("quality"), active=()=>own(here())&&root?.isConnected&&!leaving;
 const fresh=()=>w||(w=D.fresh(seed(),State.flag(key),from));
 function button(out,hs,id,x,y,text){
   out.a+='<g pointer-events="none" transform="translate('+x+' '+y+')"><rect x="0" y="0" width="53" height="42" rx="5" fill="#221d1b" stroke="#614f3c"/><path d="'+signs[id]+'" transform="translate(12 10)" fill="none" stroke="#ddc39a" stroke-width="1.9"/></g>';
   out.b+=hs("ga-"+id,x,y,53,42,text);
 }
 function regions(w,hs){
   const out={a:"",b:""};button(out,hs,"world",1190,651,"Walk through the stage in 3D");
   if(w.job){button(out,hs,"stop",1119,651,"Stop walking");return out;}
   if(w.where==="apron"){
     if(w.rear==="floor")button(out,hs,"floor",39,651,"Look up toward the doors");
     else{
      button(out,hs,"look",39,651,w.rear===true?"Face the stage doors":"Face the backstage door");
      button(out,hs,"floor",108,651,"Look down at the floorboards");
     }
   }
   if(w.where!=="apron")button(out,hs,"look",39,651,w.rear===true?"Face the far stair":"Face the stage return");
   if(w.opening)return out;
   const small=matchMedia("(max-width:600px)").matches;
   for(const q of D.props(w)){
     if(w.where!=="apron"&&(w.rear===true?q.id!=="back":q.id==="back"))continue;
     // These side-jamb openings fall outside the overview's pinhole.
     // Give each protected direction its own non-overlapping control.
     if(w.where==="apron"&&q.to){
      const left=q.id==="pit",x=left?22:1205,y=542,dir=left?-1:1;
      out.a+='<g pointer-events="none" transform="translate('+x+' '+y+')"><rect width="53" height="44" rx="5" fill="#211c19" stroke="#6e5742"/>'+
       '<path d="M'+(27-dir*8)+' 22h'+(dir*17)+'m'+(-dir*7)+'-7 '+(dir*7)+' 7 '+(-dir*7)+' 7" fill="none" stroke="#d7bc8c" stroke-width="2"/></g>';
      out.b+=hs("ga-"+q.id,x,y,53,44,q.label);continue;
     }
     if(!q.to&&w.where==="apron"&&((q.i!=null&&(w.rear==="floor"||(q.i===2)!==(w.rear===true)))||w.rear==="floor"))continue;
     const [x,y]=A.at(q.p,w),wide=q.door?56:q.to?91:small?79:65,
       high=q.door?59:q.to?112:small?63:50;
     const ax=Math.min(1280-wide-5,Math.max(5,x-wide/2)),ay=Math.min(712-high,Math.max(45,y-high/2));
     out.b+=hs("ga-"+q.id,ax,ay,wide,high,q.label);
   }
   return out;
 }
 const art=w=>A.fixed(w,quality());
 function stage(w,hs,preview=false){
    const hits=preview?{a:"",b:""}:regions(w,hs);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-ghost-apron><defs><radialGradient id="ga-dusk"><stop stop-color="#141920" stop-opacity="0"/><stop offset="1" stop-color="#070a0c" stop-opacity=".72"/></radialGradient></defs>'+
      '<g id="layer-back"><rect width="1280" height="720" fill="#171718"/><g id="ga-art" pointer-events="none">'+art(w)+'</g>'+
      '<rect width="1280" height="720" fill="url(#ga-dusk)" pointer-events="none"/></g><g id="layer-mid"></g>'+
      '<g id="layer-front"><g id="ga-actions">'+hits.a+'</g></g><g id="hotspots">'+hits.b+'</g></svg>';
 }
 const scene=hs=>stage(fresh(),hs),preview=()=>stage(D.fresh(seed()),()=>"",true);
 function status(v){
  if(!root)return;
  Object.assign(root.dataset,{apronBay:w.where,apronMoving:String(!!w.opening||w.case.t.pegs.some(p=>!!p.turn)),
    apronCatch:String(w.pulled),apronMaster:String(w.case.t.read)});
  if(window.__QA__)window.__apron={where:w.where,look:w.rear,busy:!!w.job,v:{...v??w.view},
   paths:[...w.case.t.order],state:D.save(w),cue:w.case.t.cue,pegs:w.case.t.pegs.map(p=>({...p})),
   props:D.props(w).map(d=>({id:d.id,foot:d.foot,p:d.p})),target:v?D.pick(w,v)?.id:null};
 }
 function redraw(id){
  if(!active())return;
  if(!Rooms.redrawParts(room,["ga-art","ga-actions","hotspots"],scene))Rooms.render();
  status();
  if(id)root.querySelector('[data-hs="ga-'+id+'"]')?.focus({preventScroll:true});
 }
 function leave(to){
  if(!active()||Rooms.transitioning()||!linked(room,to))return;
  leaving=true;Rooms.goto(to);if(own(here())&&!Rooms.transitioning())leaving=false;
 }
 function respond(o,fixed){
  if(o.to){leave(o.to);return;}
  if(o.save){State.setFlag(key,D.save(w));AudioM.woodCatch();}
  if(o.found){State.setCheckpoint("Kept Nell’s stage master.");State.logEvent("survey","Recovered the original stage master from the Ghost Apron");AudioM.discover();Game.refreshHUD();}
  if(o.say&&fixed)RoomFeedback.show(o.say);
 }
 function paint(now){
  f=0;if(!active())return;
  const dt=previous?Math.min(.07,(now-previous)/1000):0;previous=now;
  if(!native&&!document.hidden&&!Rooms.transitioning()&&!Popups.count()&&(w.opening||w.job||w.pulled)){
   const o=D.advance(w,w.view,dt);
   respond(o,true);
   if(!active())return;
   if(o.refresh)redraw(o.focus);
   else if(o.moving&&now-lastPaint>76){
    const n=root.querySelector("#ga-art");
    if(n)n.innerHTML=art(w);status();lastPaint=now;
   }
  }
  if(active())f=requestAnimationFrame(paint);
 }
 function mount(holder,r){
  if(!own(r)){
    from=r;if(f)cancelAnimationFrame(f);w=null;root=null;f=0;native=false;previous=0;lastPaint=0;leaving=false;
    if(window.__QA__)delete window.__apron;
    return;
  }
  fresh();root=holder.querySelector(":scope > svg");leaving=false;status();if(!f)f=requestAnimationFrame(paint);
 }
 function world(){
  native=BellView.open({state:()=>w,position:()=>w.view,actor:()=>null,
    advance(p,dt){const o=D.advance(w,p,dt,true);respond(o,false);return {cue:o.say};},
    leave(p,o,lost){native=false;if(!active())return;w.view={...p};if(o?.to){leave(o.to);return;}
     if(lost)RoomFeedback.show("The illustrated stage is fully playable.");
     redraw("world");
    }
  },{title:words[w.where],space:{fresh:D.initial,move:D.move,pick:D.pick},mesh:A.mesh(quality()),
    fallback:"The illustrated stage is fully playable.",adaptive:true,portrait:true,touchStrafe:true,
    use(q,p){if(q.to)return false;const o=D.use(w,p,q.id);respond(o,false);return o.say||true;},
    trace:window.__QA__?p=>status(p):null
  });
 }
 function action(id){
  if(!active()||native||Rooms.transitioning()||Popups.count())return;
  if(id==="stop"){w.job=null;redraw("world");return;}
  if(id==="world"){world();return;}
  if(id==="look"){w.rear=w.rear!==true;redraw("look");return;}
  if(id==="floor"){w.rear=w.rear==="floor"?false:"floor";redraw("floor");return;}
  if(!D.queue(w,w.view,id))RoomFeedback.show("The way is obstructed. I can try from the other side.");
  else redraw();
 }
 const ids=["stop","world","look","floor","take","lever","dock","pit","back","witness","mask","pass0","pass1","pass2","pin0","pin1","pin2"];
 return Object.freeze({own,ready,linked,listed,objective,hints,journal,scene,preview,mount,
   actions:Object.fromEntries(ids.map(id=>["ga-"+id,()=>action(id)]))});
})(ApronPlay,GhostApronArt);
