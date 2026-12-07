/* The memorial route and its reflected substitute share one physical track. */
const ProcessionRoom=(()=>{
  const M=LastProcession(HouseDirector),G=ProcessionGeometry,k="last-procession";
  const home="lintelplate";
  const ids={gallery:"processiongallery",anchor:"processionanchor",brake:"processionbrake",
    port:"processionport",starboard:"processionstarboard",loading:"processionloading"};
  const byId=Object.fromEntries(Object.entries(ids).map(([k,v])=>[v,k]));
  const current=()=>byId[State.get().room];
  const edition=()=>State.get().counts.code;
  const data=()=>M.normalize(State.flag(k),edition(),current()||"gallery");
  const active=()=>State.flag("fullSurvey")===true&&LintelRoom.done();
  const owns=id=>Object.hasOwn(byId,id);
  const done=()=>State.flag(k)?.proof===true;
  const pending=()=>active()&&State.flag("lastProcessionRequired")===true&&!done()&&!State.flag("finalOpen");
  const listed=()=>{
    if(!active())return [];
    const s=data(),h=M.director(s);
    return h?Object.entries(ids).filter(([room])=>h.rooms.has(room)&&(room!=="loading"||s.shifted||s.proof)).map(([,id])=>id):[];
  };
  const linked=(from,to)=>{
    if(!active())return false;
    if(from===home||to===home)return (from===home?to:from)===ids.gallery;
    return owns(from)&&owns(to)&&M.linked({...data(),room:byId[from]},byId[to]);
  };
  const verdict="The casting on the loaded rail proves they carried the memorial through the service gallery before the official bell. The banner on the other side carried no weight.";
  const receipt=()=>done()?"<p>"+verdict+"</p>":"";
  const journal=()=>done()?'<section class="investigation-journal"><h3>The Loaded Rail</h3>'+receipt()+"</section>":"";
  const objective=()=>current()&&!done()?(data().shifted?"Follow the weighted rail":"Find the rail that bore the load"):null;
  const hints=[
    "The anchor abrasion shows which rail carried the load when seen from the loading room. The pulley at the brake shows whether that sightline crosses.",
    "Splice the line at its original wall hook. Change its slack until the two abrasion marks lie one above the other. Inspecting does not alter the house.",
    "Look down at the load and pull its rail. A wrong pull trips the reachable brake. The gallery and fixed back stair always remain."
  ];
  const homeArt=()=>active()?'<g id="v-procession-enter"><path d="M1042 508V362l21-24h110l30 24v146Z" fill="#24222a" stroke="#745b51" stroke-width="7"/><path d="M1049 500l78-39 65 39Z" fill="#6b5146"/><path d="M1065 487h108m-83-13h60" stroke="#302431" stroke-width="5"/></g>':"";
  const homeSpot=hs=>active()?hs("procession-enter",1040,336,167,175,"Take the stair under the memorial rail","v-procession-enter"):"";
  const go=r=>Rooms.goto(r==="home"?home:ids[r]);
  const messages={taken:"The old tool still holds.",read:"One edge shows the abrasion.",parts:"The line still needs its weight.",
    drawn:null,spliced:"The line can now carry a weight.",observed:"The track will not move in sight.",
    "caught-by-brake":null,jammed:"The brake caught. Free it from the side station.",reset:"The empty platform returns.",released:"The empty platform returns. The loaded rail stays put.",
    "route-protected":"Something still rests on that platform.",crossing:"The loaded rail holds.",filed:"The original casting is filed.",
    unready:"Read both ends of the rails and splice the line first."};
  function act(id,v){
    if(!active()||!current()||Rooms.transitioning()||Popups.count())return;
    const s=data(),result=M.apply(s,id,v,edition());
    if(result==="ignored")return;
    if(result==="filed"){
      State.setCheckpoint("The loaded rail fixes the memorial’s true route.");
      State.logEvent("survey","The loaded rail casts the original route");
      AudioM.discover();
    }else if(result==="crossing"||result==="reset"||result==="released"||result==="caught-by-brake")AudioM.woodCatch();
    State.setFlag(k,s);
    if(result==="caught-by-brake"){go("brake");return;}
    Rooms.render();Game.refreshHUD();
    if(messages[result])RoomFeedback.show(messages[result]);
  }
  function backstop(to){
    if(to==="loading"&&data().shifted&&!data().crossed){
      const s=data();
      if(M.apply(s,"travel",to,edition())==="arrived")State.setFlag(k,s);
    }
    go(to);
  }
  function engrave(ed,s){
    const make=(pos,key,y)=>'<path data-rail-'+key+'="'+pos+'" d="M'+(494+pos*104)+' '+y+'l17-15 17 15" fill="none" stroke="#d0ac83" stroke-width="6"/>';
    const reach=(ed.oppositePeg+s.tension)%3;
    const label=[s.anchorSeen?"The fixed notch is at "+["left","middle","right"][ed.anchorPeg]+".":"The fixed notch has not been read.",s.brakeSeen&&s.spliced?"The loaded line falls at "+["left","middle","right"][reach]+".":"The witness line is not set."].join(" ");
    return '<g data-procession-compare role="img" aria-label="'+label+'">'+
      '<path d="M472 471h335l21 109H450Z" fill="url(#procession-boards)" stroke="#3a2830" stroke-width="7"/>'+
      '<path d="M489 498h275m-281 32h310" stroke="#422d31" stroke-width="5"/>'+
      (s.anchorSeen?make(ed.anchorPeg,"anchor",510):"")+
      (s.brakeSeen&&s.spliced?make((ed.oppositePeg+s.tension)%3,"line",545):"")+'</g>';
  }
  function scene(hs){
    const r=current(),s=data(),ed=M.edition(edition());
    const working=r==="gallery"&&s.view==="down",staged=working||r==="gallery";
    let art="",hits="";
    const button=(name,x,y,w,h,label,body,attrs="")=>{
      art+='<g id="v-procession-'+name+'" '+attrs+'>'+body+'</g>';
      hits+=hs("procession-"+name,x,y,w,h,label,"v-procession-"+name);
    };
    const door=(name,x,y,w,h,label,style="")=>button(name,x,y,w,h,label,
      '<path d="M'+x+' '+(y+h)+'v-'+(h-33)+'l25-33h'+(w-52)+'l27 33v'+(h-33)+'Z" fill="#252027" stroke="#735b50" stroke-width="8"/>'+
      '<path d="M'+(x+10)+' '+(y+h-2)+'l19-35h'+(w-58)+'l20 35Z" fill="#6a5444"/>'+style,
      'data-door-width="'+w+'" data-door-height="'+h+'"');
    const object=(id,x,y,w,h,label,inner)=>button(id,x,y,w,h,label,
      '<path d="M'+x+' '+(y+h-5)+'l18-'+(h-19)+'h'+(w-38)+'l20 '+(h-19)+'Z" fill="url(#procession-boards)" stroke="#372b2e" stroke-width="7"/>'+inner);
    if(staged){
      art+='<g data-procession-painted>'+G.scene(s)+'</g>';
      if(!working){
        door("home",21,329,156,239,"Return to Nell’s plate");
        door("anchor",191,155,135,182,"Visit the anchor station");
        door("brake",1014,167,165,222,"Visit the service brake");
        object("look",732,587,271,104,"Lean over the procession rail",
          '<path d="M791 617h142m-101 22h67m-50-30v49" stroke="#b39170" stroke-width="6"/>');
        for(const name of ["port","starboard"]){
          if(s.shifted&&!s.released&&s.loadedSide!==name)continue;
          const marker=G.project([name==="port"?-2.5:2.5,.1,-1.3]);
          const x=Math.round(marker.x)-66,y=Math.round(marker.y)-31;
          button(name,x,y,132,74,"Step onto the "+name+" platform",
            '<path d="M'+(x+19)+' '+(y+61)+'l23-32h63l24 31Z" fill="#614536" stroke="#aa8b6b" stroke-width="5"/>');
        }
      }else{
        button("look",34,489,170,109,"Look up from the rail",
          '<path d="M44 556l44-46h88l17 47-21 27H56Z" fill="#604938" stroke="#36293a" stroke-width="9"/><path d="M71 554h81l-27-26" fill="none" stroke="#b99370" stroke-width="7"/>');
        art+=engrave(ed,s);
        if(s.spliced&&!s.shifted){
          for(let i=0;i<3;i++){
            const x=457+i*114;
            button("tension-"+i,x,588,100,88,"Adjust the slack to the "+["shortest","middle","longest"][i]+" reach",
              '<path d="M'+x+' 603h91l-8 51h-74Z" fill="'+(s.tension===i?"#997658":"#65483e")+'" stroke="#3a2830" stroke-width="6"/>'+
              '<path d="M'+(x+19)+' 632h'+(31+i*13)+'" stroke="#c2a171" stroke-width="6"/>');
          }
          for(const [i,name] of ["port","starboard"].entries()){
            const x=i===0?118:980;
            object("pull-"+name,x,361,175,101,"Pull the "+name+" rail",
              '<path d="M'+(x+34)+' 429l110-40 9 12-111 41Z" fill="#b6926b" stroke="#302529" stroke-width="5"/>');
          }
        }
      }
    }else if(r==="anchor"||r==="brake"){
      const isAnchor=r==="anchor";
      door("gallery",55,256,200,300,"Back to the main gallery");
      if(isAnchor&&!s.cord)object("cord",390,370,210,163,"Take the braided cord",
        '<path d="M445 473q-1-61 53-58t47 37q-9 40-52 29t-20-44q20-19 35 10" fill="none" stroke="#c3a17b" stroke-width="9"/>');
      if(!isAnchor&&!s.hook)object("hook",397,365,205,167,"Lift the iron hook weight",
        '<path d="M487 395v59q23 52 60 18l-4-21" fill="none" stroke="#b9906b" stroke-width="12"/>');
      object(isAnchor?"sight":"pulley",667,211,312,216,isAnchor?"Inspect the scratch left by the loaded rail on the far wall":"Inspect which way the pulley throws; look at its abrasion",
        '<path d="M706 330h216m-186 49h155" stroke="#544135" stroke-width="7"/>'+
        '<path data-procession-notation="'+(isAnchor?ed.sight:ed.reflection)+'" d="'+
        (isAnchor?(ed.sight?"M764 308l96 0-24-22m24 22-25 24":"M859 308h-96l25-22m-25 22 24 24"):
          (ed.reflection?"M747 284l152 83m0-83-152 83":"M748 289h154m-154 68h154"))+'" fill="none" stroke="#bc9c7d" stroke-width="7"/>'+
        '<path d="M'+(727+(isAnchor?ed.anchorPeg:ed.oppositePeg)*76)+' 382l12-17 13 17" fill="none" stroke="#d6af87" stroke-width="5"/>');
      if(isAnchor&&!s.spliced)object("splice",791,456,212,139,"Thread the cord through the hook close to the wall",
        '<path d="M842 520h106m-51-29v56m-19-49 41-11" stroke="#9e7f6a" stroke-width="9"/>');
      if(!isAnchor&&(s.jammed||(s.shifted&&!s.released)))object("reset",807,473,222,134,"Release the safety brake and restore the empty track",
        '<path d="M860 533l102-25m-33-17 30 17-19 26" stroke="#a56557" stroke-width="11" fill="none"/>');
      if(s.jammed&&!isAnchor)art+='<path d="M1000 397l-53 32 79-19-24 43 82-56" stroke="#b67c62" stroke-width="7" fill="none"/>';
    }else if(r==="loading"){
      art+=BellRoom.homeArt();hits+=BellRoom.homeSpot(hs);
      const side=s.loadedSide;
      if(side)door(side,66,257,198,283,"Return by the weighted platform");
      const cast='<path d="M508 279l249-49 209 131-197 138-247-45Z" fill="url(#procession-boards)" stroke="#533c39" stroke-width="9"/>'+
        '<path d="M588 352l81-53 89-17 134 79-78 53-140 29-82-35Z" fill="#776659" stroke="#30272d" stroke-width="7"/>'+
        '<path d="M620 358l49 28 56-48 48 21 53-19" fill="none" stroke="#b19b78" stroke-width="9"/>';
      if(!s.proof&&s.crossed)button("proof",517,240,447,254,"Preserve the cast from the loaded route",cast);
      else art+=cast;
    }else{
      door("gallery",73,301,202,263,"Return to the gallery");
      if(s.shifted&&s.loadedSide===r)door("loading",678,196,264,298,"Follow the loaded platform to the casting");
      else art+='<path d="M683 484V241l42-55h174l43 55v243Z" fill="#26202a" stroke="#7d6156" stroke-width="8"/><path d="M695 465h237m-209-83h188" stroke="#46323a" stroke-width="11"/>';
      art+='<path d="M302 616l163-170h153l76 171Z" fill="url(#procession-boards)" stroke="#372c36" stroke-width="8"/><path d="M341 576h310m-268-43h230m-193-43h176" stroke="#614a3f" stroke-width="7"/>';
    }
    const grain=Array.from({length:91},(_,i)=>'<path d="m'+(38+i*127%1213)+' '+(23+i*79%650)+' '+(5+i%13)+' '+(i%6-2)+'"/>').join("");
    return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-procession="'+r+'" data-procession-view="'+(working?"down":"room")+'">'+
      '<defs><pattern id="procession-material" width="269" height="269" patternUnits="userSpaceOnUse"><image href="art/blind-landing/plaster.webp" width="269" height="269"/></pattern>'+
      '<radialGradient id="procession-glow" cx=".56" cy=".39"><stop stop-color="#b78660" stop-opacity=".31"/><stop offset="1" stop-color="#1e1721" stop-opacity=".47"/></radialGradient>'+
      '<linearGradient id="procession-boards" x2=".15" y2="1"><stop stop-color="#89624b"/><stop offset=".53" stop-color="#5d463e"/><stop offset="1" stop-color="#3d2f36"/></linearGradient></defs>'+
      '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#27212a"/>'+
      '<path d="M145 91h1007v407H145Z" fill="#53433f"/><path d="M145 91h1007v407H145Z" fill="url(#procession-material)" opacity=".45" style="mix-blend-mode:soft-light"/>'+
      '<path d="M0 720l145-224h1007l128 224Z" fill="#3a2e37"/><path d="M0 683h1280M62 598h1149m-1082-74h1010M458 498l-88 221m278-221v221m177-221 119 221" stroke="#2c232c" stroke-width="6"/>'+
      '<path d="M0 0h1280v720H0Z" fill="url(#procession-glow)"/><g stroke="#b1a087" opacity=".22">'+grain+'</g></g>'+
      '<g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+hits+'</g></svg>';
  }
  let gpu=null,cv=null,restore=null,renderTimer=0,unsupported=false;
  function suspend(){
    clearTimeout(renderTimer);renderTimer=0;
    gpu?.close();gpu=null;cv=null;restore=null;unsupported=false;
  }
  function mount(holder,r){
    clearTimeout(renderTimer);renderTimer=0;
    if(r!==ids.gallery){delete holder.dataset.processionRender;suspend();return;}
    holder.dataset.processionRender="svg";
    if(!active()||Settings.get("quality")==="low"){suspend();return;}
    if(unsupported)return;
    const painted=holder.querySelector('[data-procession-painted]');
    if(!painted)return;
    function enhance(){
      if(!painted.isConnected||current()!=="gallery")return;
      const canvas=cv||document.createElement("canvas");
      if(!cv){
        canvas.width=640;canvas.height=360;
        canvas.style.cssText="display:block;width:100%;height:100%;image-rendering:pixelated;pointer-events:none";
        canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();restore?.();suspend();unsupported=true;},{once:true});
      }
      const slot=document.createElementNS("http://www.w3.org/2000/svg","foreignObject");
      slot.setAttribute("width","1280");slot.setAttribute("height","720");
      slot.setAttribute("pointer-events","none");slot.setAttribute("aria-hidden","true");
      slot.appendChild(canvas);painted.after(slot);
      restore=()=>{painted.removeAttribute("visibility");slot.remove();holder.dataset.processionRender="svg";};
      const render=gpu||ProcessionWebGL.open(canvas,G);
      if(!render||!render.draw(data())){render?.close();restore();gpu=null;cv=null;unsupported=true;return;}
      gpu=render;cv=canvas;painted.setAttribute("visibility","hidden");
      holder.dataset.processionRender="webgl";
    }
    // Render the usable fallback before a software GPU is allowed to compile.
    // This task must never block or postpone the room's input/event transition.
    if(gpu)enhance();
    else renderTimer=setTimeout(enhance,325);
  }
  const actions={
    "procession-enter":()=>go("gallery"),"procession-look":()=>act("look",data().view==="down"?"room":"down"),
    ...Object.fromEntries(["home","gallery","anchor","brake","port","starboard","loading"].map(r=>["procession-"+r,()=>backstop(r)])),
    ...Object.fromEntries(["cord","hook","splice","reset","proof"].map(id=>["procession-"+id,()=>act(id)])),
    "procession-sight":()=>act("anchor"),"procession-pulley":()=>act("brake"),
    ...Object.fromEntries(["port","starboard"].map(r=>["procession-pull-"+r,()=>act("pull",r)])),
    ...Object.fromEntries([0,1,2].map(i=>["procession-tension-"+i,()=>act("tension",i)]))
  };
  return {owns,active,listed,linked,done,pending,objective,hints,receipt,journal,homeArt,homeSpot,actions,mount,suspend,scene};
})();
