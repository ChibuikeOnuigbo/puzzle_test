"use strict";
const FixedLandingRoom=((F,A)=>{
  const owns=r=>r===F.room||r===F.proof,current=()=>State.get().room,seed=()=>State.get().counts.code;
  const restore=()=>F.session(seed(),State.flag(F.key));
  const enabled=()=>State.flag("fullSurvey")===true&&PrintmakerRoom.done()&&!State.flag("finalOpen")&&!State.get().ending;
  const linked=(a,b)=>F.linked(a,b,enabled(),restore().s.open);
  const listed=()=>enabled()?[F.room,...(restore().s.open?[F.proof]:[])]:[];
  const objective=()=>owns(current())&&!restore().s.filed?(current()===F.proof?"Recover the night tally":"Settle both sight glasses"):null;
  const journal=()=>restore().s.filed?`<section class="investigation-journal"><h3>Mara’s Fixed Landing</h3><p>The tally under the plates counts people, not impressions. Mara marked one name at a time as the press workers came down. A line at the bottom reads: “Nobody goes through alone.”</p></section>`:"";
  const hints=[
    "The paired scratches on each glass mark the level the latch needs. The water surface, not the colour, gives the reading.",
    "The two outer wheels change their own feed. The middle wheel joins the two glasses. Leave it shut if their levels need to stay farther apart.",
    "When both surfaces sit between the copper scratches, pull the latch. Nothing is lost if a miss leaves it shut."
  ];
  let t,root,raf=0,last=0;
  const init=()=>t??=restore();
  const make=(hs,proof)=>A.scene(init(),hs,Settings.get("quality"),proof,false,proof?BlindIntervalRoom.entry(hs):null);
  const scene=hs=>make(hs,false),witness=hs=>make(hs,true);
  const preview=proof=>()=>A.scene(restore(),()=>"",Settings.get("quality"),proof,true);
  function entry(h){
    if(!enabled())return {art:"",hot:""};
    const shape=[974,200,162,311],cut="pm-landing-aperture";
    return {art:`<g id="v-fl-entry" data-wall-frame="${shape.join(",")}"><defs><clipPath id="${cut}"><rect x="986" y="212" width="138" height="299"/></clipPath></defs>
      <rect x="974" y="200" width="162" height="311" fill="#6a6152" stroke="#2e2d27" stroke-width="6"/>
      <rect x="985" y="211" width="140" height="300" fill="#323535" stroke="#8b7b60" stroke-width="3"/>
      ${DoorwayView.slot(F.room,{x:986,y:212,width:138,height:299},{cut})}
      <path d="M974 510h162m-157-7V205h151v298" fill="none" stroke="#93836b" stroke-width="2"/></g>`,
      hot:h("fl-entry",...shape,"Take the fixed stair below the uncropped plan","v-fl-entry")};
  }
  function stop(){
    if(raf)cancelAnimationFrame(raf);raf=0;last=0;t=null;root=null;
  }
  function display(){
    if(!root?.isConnected||!t)return;
    root.dataset.flBusy=String(!!t.flow);root.dataset.flOpen=String(t.s.open);root.dataset.flFiled=String(t.s.filed);
    const drawn=F.drawn(t);
    root.dataset.flReadings=drawn.map(n=>n.toFixed(5)).join(",");
    for(const [i,x]of A.gauges.entries()){
      const y=A.levelY(drawn[i]),r=root.querySelector(`#fl-props [data-fl-water="${i}"]`);
      if(r){
        r.setAttribute("y",y.toFixed(2));r.setAttribute("height",(A.waterMin-y).toFixed(2));
        root.querySelector(`#fl-props [data-fl-meniscus="${i}"]`).setAttribute("d",`M${x-30} ${y.toFixed(2)}h60`);
      }
    }
    for(const el of root.querySelectorAll('svg > #hotspots [data-hs^="fl-"]:not([data-hs="fl-out"])')){
      if(el.dataset.hs==="fl-release"){
        const words=t.flow?"Water is settling.":t.e.witness.map((v,i)=>`${i?"Right":"Left"}: ${Math.abs(v-drawn[i])<.011?"on the mark":v>drawn[i]?"below its mark":"above its mark"}`).join(". ");
        el.setAttribute("aria-label","Pull the landing latch. "+words);
      }
      el.setAttribute("aria-disabled",String(!!t.flow));
    }
  }
  function mount(holder,id){
    if(!owns(id)){stop();return;}
    if(root?.dataset.fixedLanding!==(id===F.proof?"witness":"valves"))stop();
    init();root=holder.querySelector(":scope > svg");display();
  }
  function redraw(){
    const r=current(),focus=document.activeElement?.closest("#scene-holder [data-hs^='fl-']")?.dataset.hs;
    if(!Rooms.redrawParts(r,["fl-props","hotspots"],r===F.proof?witness:scene))Rooms.render();
    display();
    if(focus)(root?.querySelector(`#hotspots [data-hs="${focus}"]`)||document.getElementById("stage"))?.focus({preventScroll:true});
  }
  const persist=()=>State.setFlag(F.key,t.s);
  function advance(at){
    raf=0;
    if(!owns(current())||!root?.isConnected||!t?.flow)return;
    const active=!document.hidden&&!Popups.count()&&!Rooms.transitioning();
    if(active){
      if(F.tick(t,last?(at-last)/1000:0)){persist();redraw();}
      display();
    }
    last=active?at:0;if(t.flow&&!raf)raf=requestAnimationFrame(advance);
  }
  document.addEventListener("visibilitychange",()=>{last=0;});
  function run(id){
    const r=current();
    if(!owns(r)||(id==="record")!==(r===F.proof)||Popups.count()||Rooms.transitioning())return;
    init();const result=F.act(t,id);
    if(!result)return;
    RoomFeedback.clear();
    if(result==="flow"){
      AudioM.woodCatch();last=0;
      if(Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches){
        while(t.flow)F.tick(t,.12);
        persist();redraw();return;
      }
      display();if(!raf)raf=requestAnimationFrame(advance);return;
    }
    if(result==="miss"){AudioM.woodCatch();RoomFeedback.show("The latch still carries weight.");return;}
    persist();
    if(result==="open"){
      Rooms.render();AudioM.creakDoor();Game.refreshHUD();RoomFeedback.show("The stair isn’t moving this time.");return;
    }
    redraw();
    if(result==="record"){Rooms.render();State.logEvent("survey","Recovered the names counted on Mara’s landing");AudioM.discover();Game.refreshHUD();RoomFeedback.show("She counted everyone.");}
    if(result==="scrape")RoomFeedback.show("The cloth tore against the tread.");
  }
  const go=r=>{if(linked(current(),r)&&!Popups.count()&&!Rooms.transitioning())Rooms.goto(r);};
  function openNative(){
    const currentRoom=current();
    if(!owns(currentRoom)||Popups.count()||Rooms.transitioning()||t?.flow)return;
    return FixedLandingNative.open(restore(),State.flag("fixed-landing-walk-pose"),currentRoom===F.proof?"tally":"glass",
      (state,id)=>{
        State.setFlag(F.key,state);
        if(id==="open")AudioM.creakDoor();
        if(id==="record"){State.logEvent("survey","Recovered the names counted on Mara’s landing");AudioM.discover();}
      },
      (pose,type,crossed,lost)=>{
        stop();
        if(lost){Rooms.render();Game.refreshHUD();RoomFeedback.show("3D closed. The valves keep their settings.");return;}
        State.setFlag("fixed-landing-walk-pose",crossed?null:pose);
        const target=crossed&&currentRoom===F.room?F.home:type==="tally"?F.proof:F.room;
        if(currentRoom!==target)go(target);
        else{Rooms.render();Game.refreshHUD();}
      });
  }
  const actions={"fl-world":openNative,"fl-entry":()=>go(F.room),"fl-back":()=>go(F.room),"fl-in":()=>go(F.proof),"fl-out":()=>go(F.home),
    ...Object.fromEntries([...F.settings,"release","scrape","record"].map(id=>["fl-"+id,()=>run(id)]))};
  return {owns,linked,listed,objective,journal,hints,scene,witness,preview,entry,mount,stop,actions};
})(FixedLanding,FixedLandingArt);
