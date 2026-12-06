/* Campaign adapter candidate. A retreat, visit, or renderer switch
 * preserves the two boards and any proof, never deleting the exit. */
"use strict";
const OrchardRunoffRoom=((M,A)=>{
 const home="shiftlistener",own="orchardrunoff";
 const enabled=()=>State.flag("fullSurvey")===true&&!!ShiftDummyRoom.receipt();
 const owns=r=>r===own;
 const linked=(a,b)=>a===own&&b===home||a===home&&b===own&&enabled();
 const listed=()=>enabled()||State.get().room===own?[own]:[];
 const newSession=()=>M.session(State.get().counts.code,State.flag(M.key));
 let t=null,identity=null,held=null,watch=false,hover=false;
 let stamps=0,raf=0,life=null,closing=false;
 const state=()=>{
   if(!t||identity!==State.get().flags){identity=State.get().flags;t=newSession();held=null;watch=false;hover=false;closing=false;}
   return t;
 };
 const done=()=>state().s.filed;
 const pending=()=>State.flag("orchardRunoffRequired")===true&&enabled()&&!done();
 const objective=()=>owns(State.get().room)&&!done()?"Recover the original flood tab":null;
 const plain="The old flood tab places the crossing under water at the hour on the second card. No attendant could have walked it that night.";
 const receipt=()=>done()?"<p>"+plain+"</p>":"";
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Orchard Runoff</h3>'+receipt()+'</section>':"";
 const hints=[
   "The two planks are different lengths. A split saddle won’t hold either one.",
   "After crossing, lift the previous plank from the end you can reach. Use it again past the fork.",
   "The thick reeds give cover. You can get back to shore using the line and reel in boards left across the water."
 ];
 const feedback={split:"That saddle has split.",length:"The board doesn’t reach both seats.",far:"No grip on that end.",missing:"There’s water between the rocks.",
   ashore:"The guide rope caught.",reeled:"Both boards came back.",filed:"The path was underwater.",exposed:"Nothing here will hide me."};
 function save(obj=state().s){State.setFlag(M.key,obj);}
 function leave(){
   if(life)life.abort();life=null;
   if(raf)cancelAnimationFrame(raf);raf=0;stamps=0;hover=false;
 }
 function go(r){
   const from=State.get().room;
   if(!linked(from,r)||Rooms.transitioning()||Popups.count())return;
   if(from===own){leave();t=null;}
   Rooms.goto(r);
 }
 const near=()=>M.hasCover(state().s.n);
 function settle(result){
   if(!result)return;
   if(result==="set"||result==="ashore"||result==="reeled")held=null;
   if(["filed","ashore","reeled","set","lifted","hidden","up","crossed"].includes(result)){
     save();AudioM.woodCatch();
     if(result==="filed"){State.setCheckpoint(plain);State.logEvent("survey","Recovered the original flood tab");AudioM.discover();}
     Rooms.render();Game.refreshHUD();
   }
   if(feedback[result])RoomFeedback.show(feedback[result]);
 }
 function act(op,arg){
   if(!owns(State.get().room)||Rooms.transitioning()||Popups.count())return;
   const s=state().s;
   if(op==="board"){
     if(s.on[arg]!==null)return;
     held=held===arg?null:arg;AudioM.pickup();Rooms.render();return;
   }
   if(op==="watch"){watch=!watch;Rooms.render();return;}
   if(op==="native"){
     leave();
     const opened=OrchardRunoffNative.open(state(),save,()=>{Rooms.render();Game.refreshHUD();});
     if(!opened)Rooms.render();
     return;
   }
   if(op==="span"&&held===null){RoomFeedback.show("Take a board before laying it.");return;}
   const use=op==="rope"?s.n===0?"reel":"retreat":op==="span"?"lay":op;
   if(["lay","remove","cross"].includes(use))watch=false;
   settle(M.act(state(),use,op==="span"?[held,arg]:arg));
 }
 function room(hs,preview=false){
   const t=state(),pts=t.e.nodes.map(A.mark),q=Settings.get("quality"),{n,on}=t.s;
   if(preview)return A.art(t,q,"",true);
   const b=(id,x,y,txt,w=76,h=54)=>hs("orchard-"+id,x-w/2,y-h/2,w,h,txt,"v-orchard-"+id);
   const nav=t.e.spans.flatMap(p=>{
     if(!p.pair.includes(n))return [];
     const dst=p.pair.find(i=>i!==n),[x,y]=pts[dst],board=on.indexOf(p.id);
     if(board<0)return [b("span-"+p.id,x,y,"Lay a plank toward "+M.names[dst])];
     return [b("cross-"+dst,x,y,"Cross to "+M.names[dst]),
      b("remove-"+board,186+board*217,633,"Lift the "+M.boards[board]+" board by its line")];
   }).join("");
   const supplies=on.map((x,i)=>x===null?b("board-"+i,186+i*217,633,"Carry the "+M.boards[i]+" plank",106):"").join("");
   const controls=b("rope",79,624,n===0?"Reel both boards to the bank":"Pull yourself ashore")+
     b("watch",1154,622,watch?"Lower your eyes":"Watch the distant shape")+
     (n===5&&!done()?b("keep",1110,262,"Take the original flood tab"):"")+
     (n===0?b("native",481,639,"Walk the runoff in first person",91)+b("home",1125,508,"Return to the listening booth",105):"")+
     (near()&&n!==0?b("hide",pts[n][0],pts[n][1]+55,t.s.hidden?"Leave cover":n===3?"Shelter behind the fork screen":"Hide under the reeds"):"");
   const native=n===0?'<g id="v-orchard-native"><path d="M452 640l27-13 21 4 4 21-51 5Z" fill="#7e7959" stroke="#373b31" stroke-width="3"/></g><g id="v-orchard-home"><path d="M1079 516l18-68h60l20 68Z" fill="#29362d" stroke="#6f745c" stroke-width="8"/></g>':"";
   return A.art(t,q,nav+supplies+controls,false,A.props(t,held,watch)+native);
 }
 function mount(holder,r){
   leave();if(r!==own)return;
   life=new AbortController();
   const stage=holder.querySelector(":scope>svg[data-runoff-stage]"),sig=life.signal;if(!stage)return;
   stamps=0;
   stage.addEventListener("pointermove",e=>{
     const mat=stage.getScreenCTM()?.inverse();if(!mat)return;
     const at=new DOMPoint(e.clientX,e.clientY).matrixTransform(mat),v=Math.min(1,state().heat/3.5);
     hover=Math.abs(at.x-(1040-v*171))<62&&Math.abs(at.y-(303+v*112))<113;
   },{signal:sig});
   stage.addEventListener("pointerleave",()=>hover=false,{signal:sig});
   const tick=now=>{
     raf=0;if(!stage.isConnected||r!==State.get().room)return;
     const active=!document.hidden&&!Popups.count()&&!Rooms.transitioning();
     const o=state(),result=active&&stamps?M.tick(o,(now-stamps)/1000,hover||watch):null;
     stamps=active?now:0;
     if(result==="retreat"){closing=false;settle("ashore");return;}
     if(active){
       if(result==="closing"&&!closing)RoomFeedback.show("The reeds are moving. Watch the face.",true);
       closing=result==="closing";
     }
     const v=Math.min(1,o.heat/3.5),w=stage.querySelector("[data-runoff-watcher]");
     if(w){
       w.setAttribute("transform",`translate(${1040-v*171} ${303+v*112+Math.sin(v*2.6)*21}) scale(${.58+v*.33})`);w.setAttribute("opacity",String(.3+v*.64));
       const gait=w.querySelector("[data-runoff-gait]"),frame=A.watcherFrame(v);
       if(gait&&gait.dataset.runoffGait!==String(frame)){gait.innerHTML=OrchardWatcherArt.svg(frame,Settings.get("quality"));gait.dataset.runoffGait=String(frame);}
     }
     raf=requestAnimationFrame(tick);
   };
   raf=requestAnimationFrame(tick);
 }
 const actions={"orchard-entry":()=>go(own),"orchard-home":()=>go(home),
  ...Object.fromEntries(["rope","watch","native","keep","hide"].map(k=>["orchard-"+k,()=>act(k)])),
  ...Object.fromEntries([0,1].flatMap(i=>[["orchard-board-"+i,()=>act("board",i)],["orchard-remove-"+i,()=>act("remove",i)]])),
  ...Object.fromEntries(M.names.flatMap((_,i)=>[["orchard-cross-"+i,()=>act("cross",i)],["orchard-span-"+i,()=>act("span",i)]]))};
 function entry(hs,preview){
   if(preview||!enabled())return {art:"",hit:""};
   const id="orchard-entry",x=937,y=632,w=169,h=49;
   return {art:FloorHatchArt.draw({id,x,y,w,h,label:"DRAIN WALK",kind:"stair",tone:"iron",rail:true}),
    hit:hs(id,x-10,y-9,w+20,h+18,"Take the open drain walk to the Orchard Runoff","v_"+id)};
 }
 return {owns,linked,listed,entry,room,actions,objective,hints,receipt,pending,journal,mount,leave,preview:()=>room(()=>"",true)};
})(OrchardRunoff,OrchardRunoffArt);
