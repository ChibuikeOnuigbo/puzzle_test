"use strict";
const SiltNurseryRoom=((N,A)=>{
 const here=()=>State.get().room,owns=id=>id===N.room,seed=()=>State.get().counts.code;
 const available=()=>LowerCisternRoom.available();
 const linked=(a,b)=>N.linked(a,b,available());
 const listed=()=>available()?[N.room]:[];
 const done=()=>N.restore(State.flag(N.key),N.edition(seed())).filed;
 const objective=()=>owns(here())&&!done()?"Follow the dry gutter":null;
 const hints=[
   "Paw marks show which near hole the rat uses. Two middle gutters carry water; look for the dry one.",
   "The first plate directs the rat to the middle gutters. The second directs it toward the far cages. Follow the connected tracks to the brass spindle.",
   "Hang the felt so the rat will come out, then raise the grate. If it goes back, keep the shade and change the route."
 ];
 const journal=()=>done()?'<section class="investigation-journal"><h3>The Silt Nursery</h3><p>Nell left the spindle above its wet cage. The rat took the same dry track she used.</p></section>':"";
 let t=null,root=null,raf=0,last=0,previousX=0,face=1;
 const init=()=>t||(t=N.session(seed(),State.flag(N.key)));
 const scene=hs=>A.scene(init(),hs,Settings.get("quality"));
 const preview=()=>A.scene(N.session(seed()),()=>"",Settings.get("quality"),true);
 const entrance=(hs,passive)=>available()?A.enter(hs,passive):{art:"",hot:""};
 function view(){
   if(!root||!t)return;
   const [x,y]=N.position(t),m=t.motion,rat=root.querySelector("[data-sn-rat]");
   const d=x-previousX; if(Math.abs(d)>.03)face=d<0?-1:1;
   previousX=x;
   const movement=m&&!Settings.get("reducedMotion"),phase=movement?m.seconds*38:0,hop=movement?Math.abs(Math.sin(phase))*3:0;
   rat?.setAttribute("transform","translate("+x.toFixed(2)+" "+(y+5-hop).toFixed(2)+") scale("+face+" 1)");
   rat?.querySelector("[data-sn-tail]")?.setAttribute("d","M-9-5q-13-3-20 2t-14 "+(6+Math.sin(phase)*3).toFixed(2));
   rat?.querySelector("[data-sn-legs]")?.setAttribute("d","M-9-1l"+(Math.cos(phase)*2).toFixed(1)+" 5h4m14-5 "+(2-Math.cos(phase)*2).toFixed(1)+" 5h3");
   for(const [k,v] of [["origin",t.e.origin],["dry",t.e.dry],["spindle",t.e.spindle],["a",t.s.a],["b",t.s.b],["running",!!m],["out",t.s.out],["filed",t.s.filed]])
     root.setAttribute("data-sn-"+k,String(v));
   for(const node of root.querySelectorAll('#hotspots [data-hs^="sn-"]:not([data-hs="sn-out"])'))node.setAttribute("aria-disabled",String(!!m));
 }
 function redraw(){
   if(!Rooms.redrawParts(N.room,["sn-work","hotspots"],scene))Rooms.render();
   view();
 }
 function frame(now){
   raf=0;if(!root?.isConnected||!owns(here())||!t?.motion)return;
   const active=!document.hidden&&!Popups.count()&&!Rooms.transitioning();
   if(active){
     const why=N.tick(t,last?(now-last)/1000:0);
     if(why==="open"){State.setFlag(N.key,t.s);AudioM.woodCatch();redraw();RoomFeedback.show("It’s lifted the spindle. I think the cage used to be its home.");}
     else if(why==="wet"||why==="blind"){RoomFeedback.show(why==="wet"?"It won’t set a foot in that water.":"It took the dry bend, but that cage is empty.");}
     view();
   }
   last=active?now:0;if(t.motion&&!raf)raf=requestAnimationFrame(frame);
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;root=null;t=null;previousX=0;face=1;}
 function mount(holder,room){if(!owns(room)){stop();return;}init();root=holder.querySelector(":scope > svg");previousX=N.position(t)[0];last=0;view();if(t.motion&&!raf)raf=requestAnimationFrame(frame);}
 document.addEventListener("visibilitychange",()=>{last=0;});
 function go(room){if(!Rooms.transitioning()&&!Popups.count()&&linked(here(),room))Rooms.goto(room);}
 function use(id){
   if(!owns(here())||Popups.count()||Rooms.transitioning())return;
   const s=init(),why=N.act(s,id);
   if(why==="gate"||why==="cloth"||why==="filed"){
     State.setFlag(N.key,s.s);AudioM.woodCatch();redraw();
     if(why==="filed"){State.logEvent("survey","Filed Nell’s spindle from the nursery cage");RoomFeedback.show("Nell must have come back to feed it, even after they closed the drains.");Game.refreshHUD();}
   }
   if(why==="bright")RoomFeedback.show("Two eyes and nothing else. It won’t leave with the lamp on its hole.");
   if(why==="start"){RoomFeedback.clear();AudioM.woodCatch();last=0;view();if(!raf)raf=requestAnimationFrame(frame);}
 }
 const actions={"sn-in":()=>go(N.room),"sn-out":()=>go(N.home),
   ...Object.fromEntries(["a","b","lift","cloth","take"].map(id=>["sn-"+id,()=>use(id)]))};
 return {owns,linked,listed,scene,preview,entrance,objective,hints,journal,mount,stop,actions};
})(SiltNursery,SiltNurseryArt);
