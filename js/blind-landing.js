/* The house only takes the unobserved recess; a real draft always returns. */
const BlindRoom=(()=>{
  const M=BlindLanding(HouseDirector),A=BlindLandingArt(M),key="blind-landing";
  const ids={stair:"quietward",landing:"blindlanding",left:"blindrecessleft",right:"blindrecessright"};
  const byId=Object.fromEntries(Object.entries(ids).map(([k,v])=>[v,k]));
  const state=()=>State.flag(key)||{...M.fresh(),view:"front"};
  const room=()=>byId[State.get().room], edition=()=>State.get().counts.code;
  const enabled=()=>State.flag("fullSurvey")===true&&BreathRoom.done();
  const owns=r=>r!==ids.stair&&Object.hasOwn(byId,r);
  const listed=()=>enabled()?[ids.landing,ids.left,ids.right].filter(id=>M.graph(state(),edition())?.rooms.has(byId[id])):[];
  const done=()=>state().filed, pending=()=>enabled()&&State.flag("blindLandingRequired")===true&&!done()&&!State.flag("finalOpen");
  const linked=(from,to)=>{
    if(!enabled()||!byId[from]||!byId[to])return false;
    const m=M.graph(state(),edition(),byId[from]);
    return !!m&&[...m.edges.values()].some(e=>(e.from===byId[from]&&e.to===byId[to])||(!e.oneWay&&e.to===byId[from]&&e.from===byId[to]));
  };
  const verdict="A mended coat tab names the second witness as Nell. The house removed an empty recess while she was still moving on the other side; Mara marked the surviving jamb by touch.";
  const receipt=()=>done()?"<p>"+verdict+"</p>":"";
  const journal=()=>done()?'<section class="investigation-journal"><h3>The Mended Tab</h3>'+receipt()+"</section>":"";
  const objective=()=>owns(State.get().room)&&!done()?(state().selected?"Follow the sill with the draft":"Match the shutter to the original bracket"):null;
  const hints=[
    "Check both recesses before calibrating. The left peg holds the loose shutter and the right wall shows the real bracket’s position.",
    "Fit the shutter to the stand. Find the angle that puts the moving tooth under the fixed bracket. Look down at the stand before lowering the shutter.",
    "The real opening casts a low jamb shadow and pulls its ribbon inward. The empty one does neither. The stair back is always safe.",
  ];
  const messages={plate:"An old shutter.",anchor:"One bracket still has its tooth.",
    fitted:"The shutter sits on the axle.",unready:"Look at both ends of the stand first.",
    misaligned:"The tooth catches above the bracket.",
    "still-observed":"The arches are still in view.",shifted:"One arch has gone still.",
    filed:"Nell’s tab is filed."};
  function repaint(focus,msg){
    Rooms.render();Game.refreshHUD();
    if(focus)(document.querySelector('#scene-holder .hotspot[data-hs="'+focus+'"]')||document.getElementById("stage")).focus({preventScroll:true});
    if(msg)RoomFeedback.show(msg);
  }
  function action(id,value){
    if(!owns(State.get().room)||!enabled())return;
    const s=state();
    if(id==="look"){
      s.view=value;
      M.apply(s,edition(),room(),"look",value==="down"?[]:["left-arch","right-arch"]);
    }else{
      const result=M.apply(s,edition(),room(),id,value);
      if(result==="ignored")return;
      if(result==="shifted"){
        s.view="front";
        AudioM.woodCatch();
      }
      if(result==="filed"){
        State.setCheckpoint("The coat tab gives the second witness a name: Nell.");
        State.logEvent("survey","Nell’s coat tab was kept");
        AudioM.discover();
      }
      State.setFlag(key,s);
      repaint(document.activeElement?.dataset?.hs,messages[result]);
      return;
    }
    State.setFlag(key,s);
    repaint(document.activeElement?.dataset?.hs);
  }
  const go=r=>{if(linked(State.get().room,ids[r]))Rooms.goto(ids[r]);};
  const homeArt=()=>enabled()?'<g id="v_blind-entry"><path d="M99 454V283l27-29h122l14 200Z" fill="#26242a" stroke="#755b50" stroke-width="7"/><path d="M102 450l40-43h83l32 43Z" fill="#534439"/></g>':"";
  const homeSpot=hs=>enabled()?hs("blind-entry",97,251,171,207,"Step onto the open blind landing","v_blind-entry"):"";
  function scene(hs){
    const s=state(),r=room(),n=edition(),d=M.edition(n);
    const near=r==="landing", down=near&&s.view==="down"&&!s.selected;
    let art="",spots="";
    const hit=(id,x,y,w,h,label)=>{spots+=hs("blind-"+id,x,y,w,h,label,"v_blind-"+id);};
    const obj=(id,x,y,w,h,label,draw)=>{
      art+='<g id="v_blind-'+id+'">'+draw+'</g>';
      hit(id,x,y,w,h,label);
    };
    const door=(id,x,y,w,h,label)=>{
      obj(id,x,y,w,h,label,'<path d="M'+x+' '+(y+h)+'V'+(y+25)+'l22-25h'+(w-49)+'l27 25v'+(h-25)+'Z" fill="#24202a" stroke="#735f59" stroke-width="6"/><path d="M'+(x+9)+' '+(y+h-7)+'l30-40h'+(w-78)+'l30 40Z" fill="#514036"/>');
    };
    if(near&&!down){
      for(const [side,x] of [["left",185],["right",845]]){
        art+='<g id="v_blind-'+side+'">'+A.arch(s,n,side)+'</g>';
        if(linked(ids.landing,ids[side]))hit(side,x,198,267,286,"Step into the "+side+" recess");
      }
      door("stair",19,471,150,203,"Return to the Quiet Ward");
      art+=LintelRoom.homeArt()+NellRoom.homeArt();spots+=LintelRoom.homeSpot(hs)+NellRoom.homeSpot(hs);
      if(!s.selected)obj("down",514,406,235,170,"Look down at the shutter stand",
        '<path d="M527 476l36-67h151l26 66v74H527Z" fill="#5a4439" stroke="#312831" stroke-width="7"/><path d="M545 475h171m-161 22h157" stroke="#9b7e64" stroke-width="5"/>');
    }else if(down){
      door("front",77,362,178,238,"Lift your eyes towards the arches");
      if(!s.fitted)obj("fit",364,340,415,190,"Fit the loose shutter to the stand",
        '<path d="M390 450l55-105h254l70 107v64H390Z" fill="#695346" stroke="#332935" stroke-width="9"/><path d="M416 449h325m-302-32h93" stroke="#a58870" stroke-width="4"/>');
      if(s.fitted){
        art+=A.marks(n,s.pose??0,s.anchor);
        for(let i=0;i<3;i++){
          const x=367+i*158,y=347;
          obj("pose-"+i,x,y,131,115,"Tilt shutter to stop "+(i+1),
            '<path d="M'+x+' '+y+'h114l14 13v79H'+x+'Z" fill="'+(s.pose===i?"#866c50":"#5a4c45")+'" stroke="#3c3034" stroke-width="6"/>'+
            '<path d="M'+(x+25)+' 424l35-'+(14+i*13)+' 34 '+(11+i*8)+'" fill="none" stroke="#c2a278" stroke-width="7"/>');
        }
        obj("shift",904,401,158,171,"Lower the calibrated shutter",
          '<path d="M927 454h76v90h-76Z" fill="#594238" stroke="#33282f" stroke-width="8"/><path d="M963 463l53-34" stroke="#b08766" stroke-width="11"/>');
      }
    }else{
      door("landing",r==="left"?943:84,216,199,246,"Return to the landing");
      if(!s.selected&&r==="left"&&!s.plate)obj("plate",420,283,322,198,"Lift the shutter plate",
        '<path d="M437 299h279l-25 158-251 3Z" fill="#786452" stroke="#352a30" stroke-width="8"/><path d="M466 330h222m-203 78h178" stroke="#af9075" stroke-width="4"/>');
      if(!s.selected&&r==="right")obj("anchor",498,265,271,209,"Inspect the original bracket",
        '<path d="M517 279h233l-10 160H521Z" fill="#6f5c4e" stroke="#342a2f" stroke-width="7"/>'
        +(s.anchor?'<path d="M'+(548+57*d.anchor)+' 358l22-24 25 24" fill="none" stroke="#c5a887" stroke-width="6"/>':''));
      if(s.selected&&!s.filed)obj("receipt",474,282,340,195,"Take Nell’s mended coat tab",
        '<path d="M487 377l32-81 250-8 29 94v82H487Z" fill="#5d4841" stroke="#393034" stroke-width="7"/><path d="M557 338l112-10 22 43-126 19Z" fill="#a9896c"/><path d="M575 347l83-10m-82 20 88-10m-83 19 65-7" stroke="#664e44" stroke-width="3"/>');
    }
    const grain=Array.from({length:60},(_,i)=>'<path d="M'+(87+i*173%1083)+' '+(115+i*61%529)+'l'+(5+i%11)+' '+(i%6-2)+'"/>').join("");
    return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-blind-room="'+r+'" data-blind-view="'+(down?"down":"front")+'">'+
      '<defs><radialGradient id="blind-lamp"><stop stop-color="#c9976d" stop-opacity=".37"/><stop offset="1" stop-color="#a47e60" stop-opacity="0"/></radialGradient>'+
      '<pattern id="blind-plaster" patternUnits="userSpaceOnUse" width="341" height="341"><image href="art/blind-landing/plaster.webp" width="341" height="341" style="image-rendering:pixelated"/></pattern></defs>'+
      '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#2e2730"/><path d="M67 103h1144v386H67Z" fill="#50443e"/>'+
      '<path d="M67 103h1144v386H67Z" fill="url(#blind-plaster)" opacity=".69" style="mix-blend-mode:soft-light"/>'+
      '<path d="M0 720l68-231h1143l69 231Z" fill="#3d3036"/>'+
      '<path d="M91 119h26v72H91Z" fill="#534038" stroke="#2f2630" stroke-width="6"/><path d="M112 144h72m-21-13h52l12 29h-75Z" fill="#88654a" stroke="#352830" stroke-width="6"/>'+
      '<path d="M153 159h74" stroke="#bfa174" stroke-width="4"/>'+
      '<ellipse cx="645" cy="260" rx="579" ry="229" fill="url(#blind-lamp)"/><path d="M77 175h1128m-1128 110h1130M33 589h1214m-1240 68h1266" stroke="#352b34" stroke-width="6"/>'+
      '<g stroke="#bd9173" opacity=".24">'+grain+'</g></g><g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
  }

  const actions={
    "blind-stair":()=>go("stair"),"blind-left":()=>go("left"),"blind-right":()=>go("right"),"blind-landing":()=>go("landing"),
    "blind-down":()=>action("look","down"),"blind-front":()=>action("look","front"),
    ...Object.fromEntries(["plate","anchor","fit","shift","receipt"].map(id=>["blind-"+id,()=>action(id)])),
    ...Object.fromEntries([0,1,2].map(i=>["blind-pose-"+i,()=>action("turn",i)])),
  };
  return {ids,enabled,owns,listed,done,pending,linked,objective,hints,receipt,journal,homeArt,homeSpot,enter:()=>go("landing"),scene,actions};
})();
