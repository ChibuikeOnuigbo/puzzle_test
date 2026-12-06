"use strict";
const NameSidingRoom=((M,A)=>{
 const ids=["nightroster","namegallery","namedepot","nameoffice"],key="name-siding";
 const labels=["Press rail","Window siding","Wall siding","Pull line"],here=()=>State.get().room;
 const owns=r=>ids.indexOf(r)>0,enabled=()=>State.flag("fullSurvey")===true&&State.flag("nameSidingRequired")===true
   &&NightRoster.done()&&!State.flag("finalOpen");
 const ed=()=>M.edition(State.get().counts.code),read=()=>M.restore(State.flag(key),ed());
 const pending=()=>enabled()&&!read().filed;
 const listed=()=>enabled()?ids.slice(1):[];
 const link=(a,b)=>{const u=ids.indexOf(a),v=ids.indexOf(b);return enabled()&&u>=0&&v>=0&&Math.abs(u-v)===1;};
 const homeArt=()=>enabled()?FloorHatchArt.draw({id:"ns-entry",x:163,y:566,w:148,h:34,kind:"grate"}):"";
 const homeSpot=hs=>enabled()?hs("ns-entry",157,552,162,88,"Go down the carrier-works steps","v_ns-entry"):"";
 const objective=()=>owns(here())&&pending()?"Recover the carrier that names the three returning workers":null;
 const hints=[
   "Read the three stools and the order scratched into the break table. The shoes in the workshop carry the matching signs.",
   "In the workshop, move one shoe or a coupled pair from the open end. All transfers pass through the pull line. Pairs turn end for end. The window bend only takes singles.",
   "Fill the press rail with the three workers’ shoes, wall end first, and clear the pull line. Lift the full strip and deliver it in the press room."
 ];
 const receipt=()=>read().filed?"<p>Three workers returned together. The ledger has their names beside the carrier, where the office recorded a single blank delivery.</p>":"";
 const journal=()=>read().filed?'<section class="investigation-journal"><h3>The Siding of Names</h3>'+receipt()+"</section>":"";
 function go(to){if(link(here(),to)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(to);}
 const store=s=>State.setFlag(key,s);
 function see(kind,i){
   const location=kind==="brass"?"namedepot":"namegallery";
   if(here()!==location||!enabled()||Rooms.transitioning()||Popups.count())return;
   const s=read(),e=ed(),r=M.act(s,e,kind,i);
   if(r==="ignore"||r==="finished")return;
   store(s);
   if(kind==="wall"){
      if(i===3){RoomFeedback.show("Wall first, then aisle, then window.");return;}
      RoomFeedback.show(e.stools[i]+". The name was pinned here, not written in the register.");
   }else{
      const m=e.cues[i],n=document.querySelector(`#v-ns-shoe${i} [data-siding-brass]`);
      if(n)n.classList.add("ns-brass-read");
      RoomFeedback.show(m.person+": "+m.glyph+".");
   }
 }
 function board(){
   if(here()!=="namedepot"||!enabled()||Popups.count()||Rooms.transitioning())return;
   const e=ed(),s=read(),root=document.createElement("div");
   root.className="ns-bench";
   root.dataset.nameSidingBench="";
   root.innerHTML='<div class="ns-tracks"></div><div class="ns-controls"><button type="button" data-ns-action="reset">Reset the rails</button><button type="button" data-ns-action="lift">Lift the carrier</button></div><p class="ns-line" role="status"></p>';
   const slots=root.querySelector(".ns-tracks"),line=root.querySelector("[role=status]");
   let current=null;
   function render(){
      slots.innerHTML=s.tracks.map((track,r)=>{
        const connected=current&&current.rail!==r&&(current.rail===M.throat||r===M.throat);
        const available=!!(connected&&track.length+current.count<=M.capacity[r]),start=r===M.throat?"Fan end":r===1?"Singles · tight bend":"Wall end";
        const cells=Array.from({length:M.capacity[r]},(_,i)=>{
          const n=track[i],count=track.length-i;
          if(n===undefined)return '<span class="ns-empty" aria-hidden="true"></span>';
          if(s.carried||count>2||r===1&&count>1)return `<span class="ns-shoe" role="img" aria-label="${M.glyphs[n]}" data-ns-piece="${n}" data-ns-symbol="${M.glyphs[n]}">${A.sketched(M.glyphs[n])}</span>`;
          const selected=current?.rail===r&&count<=current.count;
          return `<button type="button" class="ns-shoe" aria-label="Select ${count===1?"the front shoe":"the coupled pair up to"} ${M.glyphs[n]} on ${labels[r]}" data-ns-select="${r}" data-ns-count="${count}" data-ns-piece="${n}" data-ns-symbol="${M.glyphs[n]}" aria-pressed="${selected}">${A.sketched(M.glyphs[n])}</button>`;
        }).join("")+(M.capacity[r]===2?'<span class="ns-buffer" aria-hidden="true"></span>':"");
        return `<section class="ns-rail" data-ns-track="${r}" aria-label="${labels[r]}"><header><b>${labels[r]}</b><small>${start}</small></header>
          <div class="ns-cells">${cells}</div><button type="button" class="ns-points" data-ns-receive="${r}" aria-label="Roll to ${labels[r]}" aria-disabled="${!available}"><svg viewBox="0 0 32 20" aria-hidden="true"><path d="M2 5h11l6 6H30M2 15h11l6-4" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></button></section>`;
      }).join("");
      for(const button of root.querySelectorAll("[data-ns-action]"))button.disabled=s.carried;
   }
   const tell=t=>{line.textContent=t;};
   const bounds=el=>{
      const r=el.getBoundingClientRect();return {x:(r.left+r.right)*.5,y:(r.top+r.bottom)*.5};
   };
   const animated=()=>!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
   function roll(shoes,from,to){
     if(!shoes.length)return;
     const a=root.querySelector(`[data-ns-receive="${from}"]`),b=root.querySelector(`[data-ns-receive="${to}"]`);
     if(!a||!b)return;
     const p=bounds(a),q=bounds(b),fan=Math.max(p.x,q.x)-10;
     for(const [n,start]of shoes){
       const piece=root.querySelector(`[data-ns-piece="${n}"]`);
       if(!piece?.animate)continue;
       const end=bounds(piece),offset=(x,y)=>`translate(${(x-end.x).toFixed(1)}px,${(y-end.y).toFixed(1)}px)`;
       piece.dataset.nsRolling="";
       const motion=piece.animate([
         {transform:offset(start.x,start.y)},
         {transform:offset(fan,p.y),offset:.34},
         {transform:offset(fan,q.y),offset:.67},
         {transform:"translate(0,0)"}
       ],{duration:315,easing:"cubic-bezier(.24,.51,.40,1)"});
       motion.finished.then(()=>delete piece.dataset.nsRolling,()=>{});
     }
   }
   root.addEventListener("click",event=>{
     if(Popups.top()!==handle||here()!=="namedepot")return;
     const select=event.target.closest("[data-ns-select]"),target=event.target.closest("[data-ns-receive]"),
        cmd=event.target.closest("[data-ns-action]")?.dataset.nsAction;
     if(select){
       const rail=Number(select.dataset.nsSelect),count=Number(select.dataset.nsCount);
       current=current?.rail===rail&&current.count===count?null:{rail,count};
       render();root.querySelector(`[data-ns-select="${rail}"][data-ns-count="${count}"]`)?.focus({preventScroll:true});
       tell(current?(count===1?"Shoe caught.":"Pair coupled."):"Coupling released.");
       return;
     }
     if(target){
       if(!current){tell("Take a shoe from the front first.");return;}
       const to=Number(target.dataset.nsReceive),from=current.rail;
       const shoes=animated()?s.tracks[from].slice(-current.count).flatMap(n=>{
          const piece=root.querySelector(`[data-ns-piece="${n}"]`);
          return piece?[[n,bounds(piece)]]:[];
       }):[];
       const r=M.act(s,e,"move",{from,to,count:current.count});
       if(r!=="moved"){tell("The points won’t line up, the bend takes singles, or that rail is full.");return;}
       store(s);current=null;AudioM.woodCatch();render();roll(shoes,from,to);
       root.querySelector(`[data-ns-select="${to}"][data-ns-count="1"]`)?.focus({preventScroll:true});
       tell("The shoes roll into the new rail.");
       return;
     }
     if(cmd==="reset"){
       current=null;M.act(s,e,"reset");store(s);render();tell("Back to the marks on the floor.");return;
     }
     if(cmd!=="lift")return;
     const r=M.act(s,e,"lift");
     if(r==="mismatch"){tell("The press rail or pull line is not clear in the right order.");return;}
     if(r==="evidence"){tell("The shoe names and the three stools need to agree. Look at the plaques and the order by the break table.");return;}
     if(r==="lifted"){
       store(s);AudioM.pickup();Popups.close(handle);Rooms.render();Game.refreshHUD();
       RoomFeedback.show("The names lift as one strip. The press is through the open doorway.");
     }
   });
   render();
   const title="THE SIDING TABLE",handle=Popups.open({title,bodyEl:root,className:"work-panel quiet-puzzle",...Game.puzzleGuide({title,hints})});
 }
 function send(){
   if(here()!=="nameoffice"||!enabled()||Popups.count()||Rooms.transitioning())return;
   const s=read(),r=M.act(s,ed(),"send");
   if(r==="filed"){
     store(s);AudioM.discover();State.setCheckpoint("The real carrier brings back the three workers’ names.");
     State.logEvent("survey","Filed the carrier naming the three returning workers");Rooms.render();Game.refreshHUD();
   }
   if(s.filed)Puzzles.paperPopup("THREE NAMES",receipt());
   else RoomFeedback.show("A strip fits this bed. It hasn’t been lifted from the siding table.");
 }
 function walk(){
   const room=here();
   if(!owns(room)||!enabled()||Popups.count()||Rooms.transitioning())return;
   const zone={namegallery:"hall",namedepot:"depot",nameoffice:"office"},keyOf={hall:"namegallery",depot:"namedepot",office:"nameoffice"};
   return NameSidingNative.open({e:ed(),s:read()},State.flag("name-siding-native-pose"),zone[room],(s,event)=>{
     store(s);
     if(event==="filed"){
       AudioM.discover();State.setCheckpoint("The real carrier brings back the three workers’ names.");
       State.logEvent("survey","Filed the carrier naming the three returning workers");
     }else if(event==="lifted")AudioM.pickup();
   },(pose,last,stairs,lost)=>{
     if(lost){Rooms.render();Game.refreshHUD();RoomFeedback.show("3D closed. The original carrier is safe.");return;}
     State.setFlag("name-siding-native-pose",stairs?null:pose);
     const target=stairs?"nightroster":keyOf[last];
     if(target===room){Rooms.render();Game.refreshHUD();return;}
     if(!link(room,target))State.setRoom(stairs?"namegallery":"namedepot");
     Rooms.goto(target);
   });
 }
 const actions={"ns-world":walk,"ns-entry":()=>go("namegallery"),"ns-back":()=>go(ids[ids.indexOf(here())-1]),
   "ns-next":()=>go(ids[ids.indexOf(here())+1]),"ns-bench":board,"ns-send":send,"ns-guide":()=>see("wall",3),
   ...Object.fromEntries(Array.from({length:3},(_,i)=>["ns-seat"+i,()=>see("wall",i)])),
   ...Object.fromEntries(Array.from({length:6},(_,i)=>["ns-shoe"+i,()=>see("brass",i)]))};
 const scene=r=>hs=>A.scene(r,{s:read(),e:ed()},hs,Settings.get("quality"));
 const preview=r=>()=>A.scene(r,{s:read(),e:ed()},()=>"",Settings.get("quality"),true);
 return {owns,pending,listed,link,homeArt,homeSpot,objective,receipt,journal,hints,actions,scene,preview};
})(NameSiding,NameSidingArt);
