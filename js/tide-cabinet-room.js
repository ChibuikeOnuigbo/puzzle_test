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
 const actions={
   "tide-entry":()=>go(gallery),"tide-hem":()=>go(home),"tide-cabinet":()=>go(bench),"tide-gallery":()=>go(gallery),
   ...Object.fromEntries(["bead","cup","seat","release","clear"].map(x=>["tide-"+x,()=>use(x)])),
   ...Object.fromEntries(Array.from({length:M.rows},(_,i)=>["tide-flip-"+i,()=>use("flip",i)]))
 };
 return {owns,enabled,listed,linked,objective,journal,hints,actions,
   homeArt:()=>enabled()?A.open():"",
   homeSpot:hs=>enabled()?hs("tide-entry",1105,319,109,172,"Follow the open passage to the tide gallery","v_tide-entry"):"",
   preview:r=>A.scene(r,state(),M.edition(seed()),()=>""),
   scene:hs=>A.scene(State.get().room,state(),M.edition(seed()),hs)};
})();
