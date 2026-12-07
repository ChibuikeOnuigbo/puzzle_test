/* Printed clues live on the projector housing and on the three slips.
 * Fixed view approaches real props. Native view uses the same floor plan. */
"use strict";
const SceneryDockRoom=((D,A)=>{
 const room=D.room,loft="dressingloft",siding="glasssiding",title="Scenery Dock";
 const current=()=>State.get().room,seed=()=>State.get().counts.code;
 const open=()=>State.flag("fullSurvey")===true&&DressingLoftRoom.receipt()&&!State.get().ending;
 const own=k=>k===room;
 const linked=(a,b)=>a===room&&(b===loft||b===siding)||a===loft&&b===room&&open();
 const listed=()=>open()||current()===room?[room]:[];
 const kept=()=>D.restore(seed(),State.flag(D.key)).kept;
 const objective=()=>current()===room&&!kept()?"Follow Nell’s mark on the projector":null;
 const hints=[
  "The brass projector has a stamp on the back. The slips in the rack use the same set of marks.",
  "Switch the projector on. Push the loaded flat from its brass end, along the rails. The cutout carries the light along the rack.",
  "Light the slip that matches Nell’s stamp, then lift it out. Either doorway still leads back."
 ];
 const journal=()=>kept()?'<section class="investigation-journal"><h3>Scenery Dock</h3><p>Nell signed for the understudy at the second bell. The slip was turned backward in the rack. Someone wanted it counted as a blank.</p></section>':"";
 const dialogue={
  lit:"That little cut is throwing a square of light.",off:"The square went with the lamp.",
  blank:"This one’s only painted wood.",dim:"I can’t see where the slip lifts.",
  kept:"Nell signed as the understudy. Someone turned her name to the wall.",
  stop:"The wheel caught in its notch.",
  "rag-up":"Stage blood. There’s an actual handprint beneath it.",
  "rag-down":"It sticks to the wood."
 };
 const glyph={world:"M5 7 20 2 35 7v14l-15 5-15-5Zm0 0 15 5 15-5m-15 5v14",
   wait:"M14 4v18m11-18v18"};
 const quality=()=>Settings.get("quality"),reduced=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
 let t=null,v=null,root=null,raf=0,last=0,nextPaint=0,dirty=false,native=false,task=null,leaving=false;
 function reset(){t=D.fresh(seed(),{...State.flag(D.key),raised:State.flag(HouseCleanup.stageCloth.ajar)});v=D.initial();task=null;last=0;nextPaint=0;dirty=false;}
 const get=()=>{if(!t)reset();return t;};
 function persist(){
   const {x,lit,kept}=t.s;State.setFlag(D.key,{x,lit,kept});dirty=false;
 }
 function perform(id){
   if(id==="push-right"||id==="push-left"){
     if(D.fixedPush(t,v,id==="push-right"?1:-1))AudioM.woodCatch();
     return;
   }
   const out=D.act(t,v,id,reduced());reaction(out,true);
 }
 function reaction(out,fixed){
   if(!out)return;
   if(out==="loft"||out==="siding"||out==="fly"){travel(out);return;}
   if(out==="rag-up"||out==="rag-down"){
     const f=HouseCleanup.stageCloth;
     State.setFlag(f.ajar,out==="rag-up");
     AudioM.woodCatch();
     if(out==="rag-up"&&State.flag(f.closed)===true&&!State.flag(f.noticed)){
       State.setFlag(f.noticed,true);
       const line="The House folded it back over the hand.";
       if(fixed)RoomFeedback.show(line);
       return line;
     }
   }
   if(out==="lit"||out==="off"){persist();AudioM.woodCatch();}
   if(out==="kept"){
     persist();State.setCheckpoint("Recovered Nell’s understudy slip.");
     State.logEvent("survey","Recovered Nell’s understudy slip from the scenery rack");AudioM.discover();Game.refreshHUD();
   }
   if(fixed&&dialogue[out])RoomFeedback.show(dialogue[out]);
   return dialogue[out];
 }
 function travel(out){
   if(leaving||Popups.count()||Rooms.transitioning())return;
   const target=out==="loft"?loft:out==="siding"?siding:out==="fly"?"flyloft":out;
   if(!linked(current(),target)&&!FlyLoftRoom.linked(current(),target))return;
   if(dirty)persist();
   leaving=true;Rooms.goto(target);
   if(current()===room&&!Rooms.transitioning())leaving=false;
 }
 function overlays(s,u,hs,passive){
   if(passive)return {hits:"",art:""};
   let hits="",art="";
   const busy=s.walk||s.push;
   const ctl=(id,x,y,k,label)=>{
     art+='<g id="v_sd-'+id+'" transform="translate('+x+' '+y+')"><rect width="58" height="40" rx="4" fill="#241e1a" stroke="#806c50"/><path d="'+glyph[k]+'" transform="translate(9 7)" fill="none" stroke="#dfcda9" stroke-width="2.1"/></g>';
     hits+=hs("sd-"+id,x,y,58,40,label,"v_sd-"+id);
   };
   if(busy){ctl("pause",1154,655,"wait","Stop moving");return {art,hits};}
   const hit=(id,p,w,h,name)=>{
     const [x,y]=A.at2(p);
     hits+=hs("sd-"+id,x-w/2,y-h/2,w,h,name);
   };
   const [front,back]=D.exits;
   const f=A.at2(front,.010),v=A.at2(back,1.12);
   art+='<g pointer-events="none"><path d="M'+(f[0]-22)+' '+(f[1]+12)+'l18 8-16 6m-8-11 23 5" fill="none" stroke="#c9b78b" stroke-width="3" opacity=".82"/></g>';
   hits+=hs("sd-loft",Math.max(7,f[0]-70),f[1]-15,102,62,"Return to the dressing loft");
   hits+=hs("sd-siding",Math.max(2,v[0]-59),v[1]-135,116,221,"Go down to the Glass Siding");
   const markName={seam:"seamed patch",stitch:"three crossed stitches",tear:"jagged tear"};
   hit("lamp",D.switcher,64,66,(s.s.lit?"Switch off":"Switch on")+" the brass projector marked with "+markName[s.s.e.proof]);
   if(s.s.kept&&FlyLoftRoom.ready())hit("fly",D.fly,124,168,D.fly.label);
   hit("rag",D.rag,65,60,s.ragMotion?.to===1||!s.ragMotion&&s.s.rag>.5?"Lower the stained canvas":"Lift the stained canvas");
   if(!s.s.kept)for(let i=0;i<3;i++)hit("slot"+i,{...D.holders[i],z:D.wall-.082},62,66,"Reach for the slip marked with "+markName[s.s.e.order[i]]);
   if(D.nextStop(s.s.x,1)!==undefined)hit("push-right",{x:s.s.x-.37,y:1.24,z:D.panel.z-.098},47,100,"Push the scenery flat right");
   if(D.nextStop(s.s.x,-1)!==undefined)hit("push-left",{x:s.s.x+.391,y:1.24,z:D.panel.z-.097},47,100,"Push the scenery flat left");
   ctl("world",1154,655,"world","Explore the scenery dock in first person");
   return {art,hits};
 }
 function view(s,u,hs,passive=false){
   const p=overlays(s,u,hs,passive);
   return `<svg xmlns="http://www.w3.org/2000/svg" data-scenery-dock viewBox="0 0 1280 720">
    <defs><radialGradient id="sd-vignette"><stop stop-color="#29251f" stop-opacity="0"/><stop offset="1" stop-color="#0a1015" stop-opacity=".69"/></radialGradient></defs>
    <g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#15181b"/><g id="sd-picture" pointer-events="none">${A.fixed(s,u,quality())}</g>
      <path d="M0 0h1280v720H0Z" fill="url(#sd-vignette)" pointer-events="none"/></g>
    <g id="layer-mid"></g><g id="layer-front"><g id="sd-controls">${p.art}</g></g><g id="hotspots">${p.hits}</g></svg>`;
 }
 const scene=hs=>view(get(),v,hs),preview=()=>view(D.fresh(seed()),D.initial(),()=>"",true);
 function status(){
   if(!root)return;
   Object.assign(root.dataset,{sdLit:String(t.s.lit),sdFinished:String(t.s.kept),sdBusy:String(!!(t.walk||t.push)),sdLocation:t.loc});
   if(window.__QA__)window.__sceneryDockFixed={x:v.x,z:v.z,position:t.s.x,canvas:t.s.rag,lamp:t.s.lit,pushing:!!t.push,task,pick:t.s.e.proof};
 }
 function refresh(){
   if(!Rooms.redrawParts(room,["sd-picture","sd-controls","hotspots"],scene))Rooms.render();
   status();
   // Keep focus on useful scene controls after re-rendering a key action.
   if(!t.walk&&!t.push&&root?.isConnected&&root.dataset.sdFocused){
     const id=root.dataset.sdFocused;delete root.dataset.sdFocused;
     (root.querySelector('#hotspots [data-hs="sd-'+id+'"]')||root.querySelector("#hotspots [data-hs]"))?.focus({preventScroll:true});
   }
 }
 function frame(now){
   raf=0;if(!root?.isConnected||!t||current()!==room)return;
   const dt=last?Math.min(.083,(now-last)/1000):0;last=now;
   if(!native&&!Popups.count()&&!Rooms.transitioning()&&!document.hidden&&(t.walk||t.push||t.ragMotion)){
     const out=D.fixedStep(t,v,dt);
     if(out==="moving")dirty=true;
     if(out==="stop"){
       if(dirty){persist();AudioM.woodCatch();}
       refresh();
     }else if(out==="rag-settled"){refresh();
     }else if(out==="land"){
       const id=task;task=null;if(id)perform(id);
       if(root?.isConnected&&t)refresh();
     }else if(now>=nextPaint){
       nextPaint=now+75;
       const k=root.querySelector("#sd-picture");if(k)k.innerHTML=A.fixed(t,v,quality());status();
     }
   }
   if(!raf)raf=requestAnimationFrame(frame);
 }
 function mount(holder,id){
   if(id!==room){
     if(raf)cancelAnimationFrame(raf);raf=0;
     if(window.__QA__){delete window.__sceneryDockFixed;delete window.__sceneryDock;}
     t=null;v=null;root=null;native=false;task=null;leaving=false;return;
   }
   get();root=holder.querySelector(":scope > svg");last=0;leaving=false;status();
   if(!raf)raf=requestAnimationFrame(frame);
 }
 function walk(){
   if(native)return;
   let when=0;
   const space={fresh:D.initial,pick:D.pick,move(s,k,input,dt){if(D.nativeMove(s,k,input,dt))dirty=true;}};
   const result=BellView.open({position:()=>v,state:()=>t,actor:()=>null,
    advance(k,dt){
      D.advanceDressing(t,dt);
      if(dirty){when+=dt;if(when>.27){persist();when=0;}}
      return {};
    },
    leave(k,o,lost){
      native=false;
      if(window.__QA__)delete window.__sceneryDock;
      if(current()!==room)return;
      if(dirty)persist();
      v={...v,...k,aspect:16/9};t.loc=D.nearest(t,v);
      if(o?.id==="loft"||o?.id==="siding"||o?.id==="fly"){travel(o.id);return;}
      if(lost)RoomFeedback.show("The illustrated scenery dock is still playable.");
      refresh();
    }},{space,mesh:A.mesh(quality()),title,portrait:true,adaptive:true,touchStrafe:true,
     fallback:"The illustrated scenery dock is still playable.",
     use(o,k){if(o.id==="loft"||o.id==="siding"||o.id==="fly")return false;
       const out=D.act(t,k,o.id,reduced());return reaction(out,false)||true;},
     trace:window.__QA__?k=>{window.__sceneryDock={x:k.x,z:k.z,yaw:k.yaw,pitch:k.pitch,eyeY:k.eyeY,
      position:t.s.x,canvas:t.s.rag,lamp:t.s.lit,kept:t.s.kept,lit:D.holders.map((_,i)=>D.illuminated(t,i)),control:D.pick(t,k)?.id||null};}:null
   });
   if(result)native=true;
 }
 function interaction(id){
   if(leaving||current()!==room||Rooms.transitioning()||Popups.count())return;
   get();
   if(id==="pause"){t.push=null;t.walk=null;task=null;t.loc=D.nearest(t,v);if(dirty)persist();refresh();return;}
   if(t.walk||t.push)return;
   if(id==="world"){walk();return;}
   const forced=id==="loft"?"start":id==="siding"?"back":id==="lamp"?"light":id==="push-right"?"west":id==="push-left"?"east":id;
   if(root?.contains(document.activeElement))root.dataset.sdFocused=id;
   if(D.fixedMove(t,v,forced)){task=id;refresh();}
   else RoomFeedback.show("I can’t get to that side from here.");
 }
 const actions=Object.fromEntries(["loft","siding","fly","lamp","rag","push-right","push-left","slot0","slot1","slot2","pause","world"].map(id=>["sd-"+id,()=>interaction(id)]));
 return Object.freeze({own,linked,listed,open,objective,hints,journal,preview,scene,mount,actions,arrive:()=>travel(room)});
})(SceneryDock,SceneryDockArt);
