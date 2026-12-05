/* New Full Surveys restore the wall image rather than discarding a text statement. */
const PaintedWitness = (() => {
  const read = key => State.flag("paint-" + key);
  const save = (key,value=true) => State.setFlag("paint-" + key,value);
  const applies = () => State.flag("fullSurvey") === true && State.flag("paintedWitnessRequired") === true;
  const pending = () => applies() && !State.flag("portraitSorted");
  const inFront = () => State.get().room === "frontbedroom";
  const version = () => Number(State.get().counts?.code) || 0;
  const fake = () => version()%3;
  const turnGoal = () => (Math.floor(version()/3)+1)%4;
  const requestedOrder = () => (Math.floor(version()/12)%2) ? ["Right","Crown","Left"] : ["Left","Crown","Right"];
  const pigments = [
    { label:"Vermilion", pattern:"Circle", color:"#bf4f41" },
    { label:"Cobalt", pattern:"Bars", color:"#507cb5" },
    { label:"Jade", pattern:"Leaf", color:"#459278" },
    { label:"Ochre", pattern:"Cross", color:"#c99b46" },
    { label:"Violet", pattern:"Eye", color:"#9564a2" },
  ];
  const titles = ["Custodian","Surveyor","Bearer"];
  function facets(turn) {
    const tint = (turn + version()%4)%4;
    return { Left:tint, Right:(tint+1)%4, Crown:4 };
  }
  const chipSide = () => version()%2 ? "Right" : "Left";
  const chipFace = () => facets(turnGoal())[chipSide()];
  const spent = () => Math.min(3,Math.max(0,Number(read("strikes")) || 0));
  const hints = [
    "The linen keeper carried a dry lifting pad. Bring it from the Linen Room and fit it to the small brass grip beneath the bedroom plates.",
    "Use the lamp to rake across the floor of the image. The original witnesses have cast shadows; added pigment cannot cast one in the original layer.",
    "Lift only the added figure. On the exposed impression, match the chipped mark to the correct side of the cube. Follow the etched arrow across the faces to read the pigments in order.",
  ];
  function glyph(i,x,y,color="#f7dec2") {
    const shapes = ['<circle r="8" fill="none" stroke-width="2.5"/>','<path d="M-8-6H8M-8 0H8m-16 6H8" stroke-width="2.3"/>',
      '<path d="M-8 7q0-14 16-15 0 15-16 15Zm3-2 9-9" stroke-width="2"/>','<path d="M0-9v18m-9-9H9" stroke-width="2.7"/>',
      '<path d="M-11 0Q0-15 11 0 0 15-11 0Z" stroke-width="2"/><circle r="2.5" fill="currentColor"/>'];
    return `<g transform="translate(${x} ${y})" fill="none" stroke="${color}" color="${color}" stroke-linecap="round">${shapes[i]}</g>`;
  }
  const partArt = () => pending() ? '<g id="v_paint-grip"><path d="M548 326h98v27h-98Z" fill="#51412f"/><path d="M570 328h26q15-6 26 4l-3 8h-49Z" fill="#af894e"/><path d="M578 332h32" stroke="#81633e" stroke-width="2"/></g>' : "";
  const partHotspot = hs => pending() ? hs("paint-grip",546,322,105,39,"Inspect the brass lifting grip","v_paint-grip") : "";
  const linenArt = () => pending() ? '<g id="v_paint-pad"><path d="M572 465l84-20 32 22-86 21Z" fill="#595b4a"/><path d="M582 462l67-15 28 19-70 16Z" fill="#b6a781"/><path d="M599 467l67-16m-58 23 66-15" stroke="#7a7155" stroke-width="2"/></g>' : "";
  const linenSpots = () => pending() ? [["paint-pad",565,445,116,54,"Inspect the dry restoration pad"]] : [];

  function collect(part) {
    if (!pending() || (part === "pad" ? State.get().room !== "linenroom" : !inFront())) return;
    if (!read(part)) { save(part); AudioM.pickup(); Game.refreshHUD(); }
    if (part === "pad") Puzzles.paperPopup("THE DRY LIFTING PAD", "<p>The folded pad is stitched onto a stiff backing. Its loose corners can be pressed into the brass grip.</p><p><i>Lift the skin they painted over the body. Leave the old work where it belongs.</i></p>");
    else Puzzles.paperPopup("THE BRASS GRIP", "<p>Two small jaws hold nothing. The restorer's initials are on the thumb lever. The pad was kept with the clean linen, away from the oils.</p>");
  }
  function gallery(rake, canLift = false, surface = "inspect") {
    return PaintedWitnessArt.gallery({rake,canLift,erased:read("erased") === true,forged:fake(),titles,surface});
  }
  const faceDescription = turn => Object.entries(facets(turn)).map(([position,id])=>`${position}: ${pigments[id].label} / ${pigments[id].pattern}`).join(". ") + ".";
  function stencil() {
    return PaintedWitnessArt.stencil(requestedOrder()[0] === "Right",chipSide() === "Left" ? 54 : 186,chipFace(),glyph);
  }
  function cube(turn) {
    return PaintedWitnessArt.cube(facets(turn),pigments,glyph,turn);
  }
  function art() {
    if (!applies()) return "";
    return `<g id="v_witnesses">${gallery(false,false,"room").replace("<svg ","<svg x='348' y='149' width='398' height='164' ")}</g>`;
  }
  function open() {
    if (!applies() || !inFront()) return false;
    if (!pending()) {
      Puzzles.paperPopup("THE RESTORED WITNESSES", "<p>Only the original witnesses remain. Mara's direction seal aligns with the West Bedroom off the Back Landing.</p>");
      return true;
    }
    const panel = document.createElement("div");
    panel.className = "survey-workbench paint-board";
    panel.dataset.paintedWitness = "";
    panel.innerHTML = '<p class="puzzle-glance"></p><div data-paint-body></div><p class="recorder-feedback" role="status"></p>';
    const view=panel.querySelector("[data-paint-body]"), status=panel.querySelector("[role=status]");
    const snapshot=read("cube-draft");
    const hasDraft=snapshot?.edition===version()&&Number.isInteger(snapshot.turn)&&snapshot.turn>=0&&snapshot.turn<4;
    let rake=false,turn=hasDraft?snapshot.turn:(turnGoal()+2)%4;
    let choices=hasDraft&&Array.isArray(snapshot.choices)?snapshot.choices.filter(v=>Number.isInteger(v)&&v>=0&&v<pigments.length).slice(0,3):[];
    let drag=null,tap=null,handledTouch=null;
    const saveDraft=()=>save("cube-draft",{edition:version(),turn,choices:choices.slice()});
    const button = (id,text) => `<button type="button" class="btn small" data-paint-act="${id}">${text}</button>`;
    const title = "THE PAINTED WITNESS";
    function draw() {
      panel.querySelector(".puzzle-glance").textContent = spent() === 3
        ? "Clear the lens before looking again."
        : read("erased") ? "Drag the cube to turn it." : "Notice where the light falls on the floor.";
      if (spent() === 3) {
        view.innerHTML = "<p>Lamp clouded.</p>"+button("rinse","Wipe the lens with the dry edge");
      } else if (!read("erased")) {
        view.innerHTML = `<div class="work-illustration">${gallery(rake,rake && read("tool"))}</div>
          ${rake ? `<details class="recorder-transcript"><summary>Floor description</summary><p data-paint-shadows>${titles.map((title,i)=>`${title}: ${i===fake() ? "no cast shadow" : "a shadow cast toward the gutter"}`).join(". ")}.</p></details>` : ""}
          <div class="paint-controls">${button("light",rake?"Return lamp":"Rake light across the paint")}
          ${!read("tool") ? button("fit","Fit pad to grip") : rake ? titles.map((title,i)=>button("lift-"+i,"Lift "+title)).join("") : ""}</div>`;
      } else {
        const tracingOpen = view.querySelector("[data-paint-tracing]")?.closest("details")?.open;
        view.innerHTML = `<div class="paint-display">${stencil()}<button type="button" class="paint-cube-grip" data-paint-cube-grip aria-label="Turn cube with the left and right arrow keys">${cube(turn)}</button></div>
          <details class="recorder-transcript" ${tracingOpen ? "open" : ""}><summary>Read the tracing</summary>
          <p data-paint-tracing>Put the ${pigments[chipFace()].pattern.toLowerCase()} mark to the ${chipSide().toLowerCase()}. The groove runs ${requestedOrder().join(" → ")}.</p>
          <p data-paint-facets>${faceDescription(turn)}</p></details>
          <div class="paint-controls">${button("ccw","Turn left")}${button("cw","Turn right")}</div>
          <div class="paint-controls paint-colors" aria-label="Pigment buttons">${pigments.map((p,i)=>`<button class="btn small puzzle-glyph-control" type="button" aria-label="${p.label}" title="${p.label}" data-paint-act="color-${i}">
            <svg aria-hidden="true" viewBox="0 0 28 28"><rect width="28" height="28" fill="${p.color}"/>${glyph(i,14,14)}</svg></button>`).join("")}</div>
          <div class="puzzle-stamp-rail" role="img" aria-label="Impression: ${choices.map(id=>pigments[id].label).join(", ") || "empty"}">
            ${Array.from({length:3},(_,i)=>`<span class="puzzle-stamp-cell" aria-hidden="true">${choices[i]===undefined ? "" : `<svg viewBox="0 0 28 28"><rect width="28" height="28" fill="${pigments[choices[i]].color}"/>${glyph(choices[i],14,14)}</svg>`}</span>`).join("")}</div>
          <div class="paint-controls">${button("erase","Clear impression")}${button("file","Press the seal")}</div>`;
      }
    }
    function fail(message) {
      save("strikes",spent()+1); AudioM.error();
      status.textContent = spent()===3 ? "Lamp clouded. Wipe the lens." : message + ` (${spent()} of 3 cloud marks.)`;
    }
    function activate(id){
      if (!id || !pending() || !inFront()) return;
      let focus=id;
      if (spent()===3) {
        if(id!=="rinse")return;
        save("strikes",0); choices=[]; status.textContent="Lens clear.";
        focus=read("erased")?"cw":"light";
      } else if (id==="light") {
        rake=!rake; status.textContent="";
      } else if(id==="fit") {
        if(!read("pad")||!read("grip")) { status.textContent="The brass grip and a separate dry pad are both needed. Check the shelf under these plates and the Linen Room."; return; }
        save("tool"); status.textContent="Pad fitted."; focus="light";
      } else if (id.startsWith("lift-") && rake && read("tool") && !read("erased")) {
        if (Number(id.slice(5))!==fake()) fail("The original pigment holds fast. Check the floor under that figure.");
        else {
          save("erased"); Rooms.render(); AudioM.discover(); status.textContent="Tracing exposed."; focus="cw";
        }
      } else if (read("erased")) {
        if (id==="cw" || id==="ccw") { turn=(turn+(id==="cw"?1:3))%4; AudioM.woodCatch(); }
        else if (id.startsWith("color-")) {
          if (choices.length===3) { status.textContent="Three pigments fit. Clear the impression to start again."; return; }
          choices.push(Number(id.slice(6))); status.textContent="";
        } else if (id==="erase") { choices=[]; status.textContent=""; }
        else if (id==="file") {
          if (choices.length!==3) { status.textContent="The seal has three cells. Fill all of them before pressing."; return; }
          const key=requestedOrder().map(side=>facets(turnGoal())[side]);
          if (turn!==turnGoal() || choices.some((value,index)=>value!==key[index])) {
            fail("The seal does not follow the groove at the chipped mark."); choices=[];
          } else {
            save("cube-draft",false);State.setFlag("portraitSorted"); State.setFlag("portraitDetour",false);
            State.setCheckpoint("The restored painting puts the West Bedroom back on the Back Landing.");
            AudioM.unlock(); Popups.close(handle); Rooms.render(); Game.refreshHUD();
            Puzzles.paperPopup("THE WEST DOORWAY","<p>The forged figure lifts from the old plan. In the restored corner, the west room finally belongs to the Back Landing again.</p>");
            return;
          }
        } else return;
      } else return;
      if(spent()===3) focus="rinse";
      if(read("erased"))saveDraft();
      draw(); view.querySelector(`[data-paint-act="${focus}"]`)?.focus({preventScroll:true});
    }
    panel.addEventListener("click",evt=>{
      const id=evt.target.closest("[data-paint-act]")?.dataset.paintAct;
      // Repainting the board on pointerup replaces controls. The subsequent
      // touch compatibility click may target a different button in that spot.
      const touchClick=evt.pointerType==="touch"||evt.sourceCapabilities?.firesTouchEvents;
      if(handledTouch&&evt.detail>0&&touchClick&&performance.now()-handledTouch.at<500&&
          (evt.pointerId===handledTouch.id||distance(evt,handledTouch)<=18)){
        handledTouch=null;evt.preventDefault();return;
      }
      activate(id);
    });
    function nudge(step){
      if(!read("erased")||spent()===3||!pending()||!inFront())return;
      const grip=view.querySelector("[data-paint-cube-grip]");
      if(!grip)return;
      turn=(turn+step+4)%4;AudioM.woodCatch();saveDraft();
      // Keep the button receiving pointer capture mounted until native touchend.
      // Replacing the entire board on pointerup can suppress the next tap's click.
      grip.innerHTML=cube(turn);
      view.querySelector("[data-paint-facets]").textContent=faceDescription(turn);
      grip.focus({preventScroll:true});
    }
    panel.addEventListener("pointerdown",event=>{
      if(!event.isPrimary||event.button!==0)return;
      const action=event.target.closest("[data-paint-act]");
      if(event.pointerType==="touch")handledTouch=null;
      if(event.pointerType==="touch"&&action){
        tap={id:event.pointerId,action,x:event.clientX,y:event.clientY};
        return;
      }
      const grip=event.target.closest("[data-paint-cube-grip]");
      if(!grip)return;
      drag={grip,id:event.pointerId,x:event.clientX,y:event.clientY,armed:false};
    });
    const distance=(event,from)=>Math.hypot(event.clientX-from.x,event.clientY-from.y);
    panel.addEventListener("pointermove",event=>{
      if(tap?.id===event.pointerId&&distance(event,tap)>12)tap=null;
      if(!drag||event.pointerId!==drag.id)return;
      const x=event.clientX-drag.x,y=event.clientY-drag.y;
      if(!drag.armed&&Math.abs(y)>Math.abs(x)+10){drag=null;return;}
      if(Math.abs(x)<8&&!drag.armed)return;
      if(!drag.armed){drag.grip.setPointerCapture(event.pointerId);drag.armed=true;}
      if(!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
        drag.grip.style.setProperty("--paint-turn",Math.max(-14,Math.min(14,x*.34))+"deg");
      }
    });
    const cancelDrag=()=>{
      if(drag)drag.grip.style.removeProperty("--paint-turn");drag=null;
    };
    panel.addEventListener("pointercancel",event=>{
      if(tap?.id===event.pointerId)tap=null;
      if(drag?.id===event.pointerId)cancelDrag();
    });
    panel.addEventListener("lostpointercapture",event=>{
      if(tap?.id===event.pointerId)tap=null;
      if(drag?.id===event.pointerId)cancelDrag();
    });
    panel.addEventListener("pointerup",event=>{
      if(tap?.id===event.pointerId){
        const current=tap;tap=null;
        // A real thumb tap can finish without a compatibility click immediately
        // after the browser interprets the preceding horizontal swipe.
        const target=document.elementFromPoint(event.clientX,event.clientY);
        if(distance(event,current)<=12&&target?.closest("[data-paint-act]")===current.action){
          const button=current.action.dataset.paintAct;
          handledTouch={id:event.pointerId,x:event.clientX,y:event.clientY,at:performance.now()};
          activate(button);
        }
        return;
      }
      if(!drag||event.pointerId!==drag.id)return;
      const current=drag;cancelDrag();
      const dx=event.clientX-current.x,dy=event.clientY-current.y;
      if(current.armed&&Math.abs(dx)>=27&&Math.abs(dx)>Math.abs(dy))nudge(Math.sign(dx));
    });
    panel.addEventListener("keydown",event=>{
      if(!event.target.matches("[data-paint-cube-grip]")||!["ArrowLeft","ArrowRight"].includes(event.key))return;
      event.preventDefault();event.stopPropagation();nudge(event.key==="ArrowRight"?1:-1);
    });
    draw();
    const handle = Popups.open({title,bodyEl:panel,className:"work-panel quiet-puzzle",...Game.puzzleGuide({title,hints})});
    return true;
  }
  return { open, art, pending, partArt, partHotspot, linenArt, linenSpots, brass:()=>collect("grip"), pad:()=>collect("pad") };
})();
