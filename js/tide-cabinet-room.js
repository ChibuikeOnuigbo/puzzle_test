"use strict";
const TideCabinetRoom=(()=>{
 const M=TideCabinet,A=TideCabinetArt,key="tide-cabinet",home="hemhall",gallery="tidegallery",bench="tidecabinet";
 const seed=()=>State.get().counts.code;
 const owns=r=>r===gallery||r===bench;
 const state=()=>M.restore(State.flag(key),seed());
 const enabled=()=>State.flag("fullSurvey")===true&&HemExchangeRoom.done()&&!State.get().ending;
 const listed=()=>enabled()?[gallery,bench]:[];
 const linked=(a,b)=>enabled()&&(a===gallery&&(b===home||b===bench)||b===gallery&&(a===home||a===bench));
 const objective=()=>owns(State.get().room)&&!state().filed?"Recover the washed-out name":null;
 const journal=()=>state().filed?'<section class="investigation-journal"><h3>The Tide Cabinet</h3><p>Nell was logged as a service delivery, not an arrival. The porter hid her witness ribbon in the flood tester before the office could destroy it.</p></section>':"";
 const hints=[
   "Take the porcelain witness in the tide gallery and the sprung cradle beside the cabinet. Seat both at the top of the cabinet.",
   "The two mounted plates are complementary. A crossed hole drops the witness out of the cabinet. The blank rows on each plate belong to the other plate.",
   "Each deflector shifts the witness one lane left or right. Trace a route from the circle at the top to the circle on the catch bowl. If it jams, empty the bowl and keep working."
 ];
 function go(r){if(linked(State.get().room,r)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(r);}
 let effect=0;
 function rolling(result){
   const host=document.querySelector("[data-tide-roll]");
   if(!host||!result.cells?.length)return;
   const seq=++effect,positions=[A.peg(0,M.start),...result.cells.map((j,i)=>A.peg(i+1,j))];
   const make=(type,attributes)=>{
     const node=document.createElementNS("http://www.w3.org/2000/svg",type);
     for(const [k,v] of Object.entries(attributes))node.setAttribute(k,v);
     return node;
   };
   const marker=make("circle",{r:11,fill:"url(#tidePearl)",stroke:"#efe0b7","stroke-width":3,"aria-hidden":"true"});
   host.append(marker);
   function place(x,y){marker.setAttribute("cx",x);marker.setAttribute("cy",y);}
   function finish(){
     if(result.type!=="filed")marker.setAttribute("stroke","#bc755e");
     place(...positions.at(-1));
   }
   if(matchMedia("(prefers-reduced-motion: reduce)").matches||Settings.get("reducedMotion")){finish();return;}
   const begin=performance.now(),speed=138;
   const step=now=>{
     if(effect!==seq||!host.isConnected)return;
     const t=(now-begin)/speed,i=Math.floor(t);
     if(i>=positions.length-1){finish();return;}
     const a=positions[i],b=positions[i+1],p=t-i;
     place(a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p);
     requestAnimationFrame(step);
   };
   requestAnimationFrame(step);
 }
 const feedback={bead:"The porcelain witness is still dry inside.",cup:"The sprung cradle closes around a thumb.",seated:"The bead seats in the cradle.",
  miss:"The bead drops out of the track.",jam:"The catch bowl has stuck.",clear:"The catch bowl slides free.",
  filed:"The hidden ribbon runs into the center bowl."};
 function use(id,n){
   const r=State.get().room;
   if(!enabled()||!owns(r)||Rooms.transitioning()||Popups.count())return;
   const s=state(),result=M.act(s,seed(),r,id,n);
   if(result.type==="ignored")return;
   const focus=document.activeElement?.dataset?.hs;
   State.setFlag(key,s);
   Rooms.render();Game.refreshHUD();
   if(focus)document.querySelector('#hotspots [data-hs="'+focus+'"]')?.focus({preventScroll:true});
   if(result.type==="filed"){State.logEvent("survey","Returned Nell’s missing name from the tide cabinet");AudioM.discover();}
   else AudioM.woodCatch();
   if(feedback[result.type])RoomFeedback.show(feedback[result.type]);
   rolling(result);
 }
 function firstPerson(arrival){
   const r=State.get().room,S=TideCabinetSpatial,N=TideCabinetNative;
   if(!enabled()||!owns(r)||Rooms.transitioning()||Popups.count())return;
   const s={...state(),board:M.edition(seed()),edition:seed()};
   let result=null,elapsed=0,elapsedSave=0;
   const reduce=()=>Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
   const district=v=>v.room==="threshold"?(v.x<4?gallery:bench):v.room;
   const snapshot=v=>({x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,lamp:v.lamp!==false,room:district(v)});
   let last=State.flag(key+"-view");
   const save=(v,closed=false)=>{
     const next={...snapshot(v),origin:closed?district(v):r,open:!closed};
     if(!closed&&last&&last.open&&last.room===next.room&&Math.hypot(next.x-last.x,next.z-last.z)<.045
       &&Math.abs(next.yaw-last.yaw)<.07&&Math.abs(next.pitch-last.pitch)<.07&&next.lamp===last.lamp)return;
     last=next;
     State.setFlag(key+"-view",next);
   };
   if(arrival)save(arrival);
   BellView.open({
     position:()=>arrival||S.resume(s,r,State.flag(key+"-view")),state:()=>s,
     actor:()=>result?N.pellet(result.cells,reduce()?100:elapsed):s.seated&&!s.filed?N.pellet([],0):null,
     advance(v,dt){
       elapsed+=dt;elapsedSave+=dt;
       if(S.crossing(s,v))return {passage:"unheard-walk"};
       if(elapsedSave>=1.1&&v.room){save(v);elapsedSave=0;}
       return {};
     },
     leave(v,request,lost){
       if(window.__QA__)delete window.__tideView;
       if(request?.name==="unheard-walk"&&!lost&&UnheardFloorRoom.enabled()){
         const into={x:.80,z:UnheardFloor.passage.center+v.z-S.passage.center,
           yaw:v.yaw,pitch:v.pitch,lamp:v.lamp,room:"entry"};
         save({...v,x:7.57,room:bench},true);
         const continueWalk=()=>Rooms.goto("unheardfloor",null,null,()=>UnheardFloorRoom.resumeNative(into));
         if(r===gallery){Rooms.goto(bench,null,null,continueWalk);return;}
         continueWalk();return;
       }
       save(v,true);
       const room=district(v);
       if(room!==r&&linked(r,room)){Rooms.goto(room);return;}
       Rooms.render();Game.refreshHUD();
     }
   },{space:S,mesh:N.mesh,portrait:true,touchStrafe:true,title:"Walk the tide rooms",
     fallback:"3D is unavailable. The illustrated cabinet is fully playable.",
     use(pick,v){
       if(pick.name==="exit")return false;
       if(pick.name==="grip-mark")return "Those fingers were losing their grip.";
       if(pick.name==="runoff")return "The drain’s on the other side. They washed this in a hurry.";
       const id=pick.name.startsWith("flip-")?"flip":pick.name,n=Number(pick.name.at(-1));
       const outcome=M.act(s,seed(),v.room,id,n);
       if(outcome.type==="ignored")return true;
       if(outcome.cells){result=outcome;elapsed=0;}else result=null;
       const {board,edition,...progress}=s;
       State.setFlag(key,progress);save(v);
       if(outcome.type==="filed"){State.logEvent("survey","Returned Nell’s missing name from the tide cabinet");AudioM.discover();}
       else AudioM.woodCatch();
       return feedback[outcome.type]||true;
     },
     trace:window.__QA__?(v,p)=>{window.__tideView={...snapshot(v),physicalRoom:v.room,tilt:s.tilt.slice(),bead:s.bead,cup:s.cup,seated:s.seated,filed:s.filed,misses:s.misses,pellet:p?.position};}:null
   });
 }
 const actions={
   "tide-world":firstPerson,
   "tide-entry":()=>go(gallery),"tide-hem":()=>go(home),"tide-cabinet":()=>go(bench),"tide-gallery":()=>go(gallery),
   ...Object.fromEntries(["bead","cup","seat","release","clear"].map(x=>["tide-"+x,()=>use(x)])),
   ...Object.fromEntries(Array.from({length:M.rows},(_,i)=>["tide-flip-"+i,()=>use("flip",i)]))
 };
 return {owns,enabled,listed,linked,objective,journal,hints,actions,done:()=>state().filed,resumeNative:firstPerson,
   homeArt:()=>enabled()?A.open():"",
   homeSpot:hs=>enabled()?hs("tide-entry",1105,319,109,172,"Follow the open passage to the tide gallery","v_tide-entry"):"",
   preview:r=>A.scene(r,state(),M.edition(seed()),()=>""),
   scene:hs=>A.scene(State.get().room,state(),M.edition(seed()),hs)};
})();
