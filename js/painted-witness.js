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
  function gallery(rake, canLift = false) {
    const erased = read("erased") === true;
    return `<svg viewBox="0 0 540 206" role="img" aria-label="Oil painting of three night-shift witnesses" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="paint-rake"><stop stop-color="#d3ae7b" stop-opacity=".64"/><stop offset="1" stop-color="#a27d53" stop-opacity=".08"/></linearGradient></defs>
      <rect width="540" height="206" fill="#493b2d"/><rect x="11" y="11" width="518" height="184" rx="4" stroke="#827052" stroke-width="3" fill="#364440"/>
      <path d="M12 150h516v44H12Z" fill="#665343"/><path d="M20 151h500" stroke="#a18c63" stroke-width="2"/>
      ${rake ? '<path d="M12 16 527 93v98H12Z" fill="url(#paint-rake)"/>' : ""}
      ${titles.map((title,i)=>{
        const x=107+i*165;
        if (erased && i===fake()) return `<g transform="translate(${x} 0)"><path d="M-42 143l-12-54 19-46 40-15 41 39-10 34 14 47Z" fill="#b8a281" stroke="#6d5944" stroke-width="2" stroke-dasharray="4 5"/>
          <path d="M-31 106h63m-53-23h44m-33-23h26" stroke="#857353" stroke-width="3"/></g>`;
        return `<g transform="translate(${x} 0)" ${canLift ? `data-paint-act="lift-${i}" class="paint-figure"` : ""}>
          ${canLift ? '<rect x="-55" y="18" width="110" height="140" fill="transparent"/>' : ""}
          ${rake && i!==fake() ? '<path d="M-12 155h29l73 17-76 4-31-15Z" fill="#282922"/>' : ""}
          <path d="M-48 147q8-59 28-68l8-12-5-24 17-12 19 11 3 25-6 11q30 13 34 69Z" fill="${["#7c342b","#36546a","#415e4c"][i]}" stroke="#2d3028" stroke-width="3"/>
          <path d="M-11 51l8 2m9-1l8-2M-2 65h11" stroke="#ceb087" fill="none" stroke-width="2"/>
          <path d="M-29 132l19-34 13 16 14-16 17 34" fill="none" stroke="#ab8c68" stroke-width="3"/>
          <text y="188" text-anchor="middle" fill="#e7d2ab" font-size="16" font-family="Georgia">${title}</text></g>`;
      }).join("")}
    </svg>`;
  }
  function stencil() {
    const reverse = requestedOrder()[0] === "Right";
    const x = side => side === "Left" ? 54 : 186;
    return `<svg class="paint-stencil" viewBox="0 0 240 132" role="img" aria-label="Exposed tracing" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 12h216v108H12Z" fill="#b5a179" stroke="#6c563b" stroke-width="2"/>
      <path d="${reverse ? "M186 82 120 38 54 82m13-3-13 3 8-13" : "M54 82l66-44 66 44m-13-3 13 3-8-13"}" fill="none" stroke="#4e402f" stroke-width="4"/>
      <path d="M${x(chipSide())} 96v18" stroke="#854f39" stroke-width="3"/>
      <rect x="${x(chipSide())-11}" y="94" width="22" height="21" rx="2" fill="#62452f"/>
      ${glyph(chipFace(),x(chipSide()),105)}
    </svg>`;
  }
  function cube(turn) {
    const {Left,Right,Crown}=facets(turn);
    return `<svg class="paint-cube" viewBox="0 0 240 182" role="img" aria-label="Cube: left ${pigments[Left].label}, crown Violet, right ${pigments[Right].label}" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="120" cy="164" rx="94" ry="13" fill="#110f0d" opacity=".64"/>
      <path d="M120 20l79 32-79 33-79-33Z" fill="${pigments[Crown].color}" stroke="#492f2a" stroke-width="3"/>
      <path d="M41 52l79 33v79l-79-36Z" fill="${pigments[Left].color}" stroke="#492f2a" stroke-width="3"/>
      <path d="M120 85l79-33v76l-79 36Z" fill="${pigments[Right].color}" stroke="#492f2a" stroke-width="3"/>
      <path d="M50 64l60 25v62l-60-27Zm80 25 60-25v60l-60 27ZM55 52l65-26 65 26-65 27Z" fill="none" stroke="#261d22" opacity=".33"/>
      ${glyph(Crown,120,51)}${glyph(Left,81,109)}${glyph(Right,159,109)}
    </svg>`;
  }

  function art() {
    if (!applies()) return "";
    return `<g id="v_witnesses">${gallery(false).replace("<svg ","<svg x='348' y='149' width='398' height='164' ")}</g>`;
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
    panel.innerHTML = '<div data-paint-body></div><p class="recorder-feedback" role="status"></p>';
    const view=panel.querySelector("[data-paint-body]"), status=panel.querySelector("[role=status]");
    let rake=false, turn=(turnGoal()+2)%4, choices=[];
    const button = (id,text) => `<button type="button" class="btn small" data-paint-act="${id}">${text}</button>`;
    const title = "THE PAINTED WITNESS";
    function draw() {
      if (spent() === 3) {
        view.innerHTML = "<p>The added varnish has clouded the lamp. The pictures won't take another impression.</p>"+button("rinse","Wipe the lens with the dry edge");
      } else if (!read("erased")) {
        view.innerHTML = `<div class="work-illustration">${gallery(rake,rake && read("tool"))}</div>
          ${rake ? `<details class="recorder-transcript"><summary>Floor description</summary><p data-paint-shadows>${titles.map((title,i)=>`${title}: ${i===fake() ? "no cast shadow" : "a shadow cast toward the gutter"}`).join(". ")}.</p></details>` : ""}
          <div class="paint-controls">${button("light",rake?"Return lamp":"Rake light across the paint")}
          ${!read("tool") ? button("fit","Fit pad to grip") : rake ? titles.map((title,i)=>button("lift-"+i,"Lift "+title)).join("") : ""}</div>`;
      } else {
        const names = facets(turn);
        view.innerHTML = `<p>Use the etched groove to orient the cube, then follow its arrow across the colors.</p>
          <div class="paint-display">${stencil()}${cube(turn)}</div>
          <details class="recorder-transcript"><summary>Tracing and face description</summary>
          <p data-paint-tracing>Put the ${pigments[chipFace()].pattern.toLowerCase()} mark to the ${chipSide().toLowerCase()}. The groove runs ${requestedOrder().join(" → ")}.</p>
          <p data-paint-facets>${Object.entries(names).map(([position,id])=>`${position}: ${pigments[id].label} / ${pigments[id].pattern}`).join(". ")}.</p></details>
          <div class="paint-controls">${button("ccw","Turn left")}${button("cw","Turn right")}</div>
          <div class="paint-controls paint-colors" aria-label="Pigment buttons">${pigments.map((p,i)=>`<button class="btn small" type="button" data-paint-act="color-${i}">
            <svg aria-hidden="true" viewBox="0 0 28 28"><rect width="28" height="28" fill="${p.color}"/>${glyph(i,14,14)}</svg>${p.label}</button>`).join("")}</div>
          <p aria-live="polite">Impression: ${choices.map(id=>pigments[id].label).join(" · ") || "empty"}</p>
          <div class="paint-controls">${button("erase","Clear impression")}${button("file","Press the seal")}</div>`;
      }
    }
    function fail(message) {
      save("strikes",spent()+1); AudioM.error();
      status.textContent = spent()===3 ? "The lens clouds completely. Wipe it before going on." : message + ` (${spent()} of 3 cloud marks.)`;
    }
    panel.addEventListener("click",evt=>{
      const id=evt.target.closest("[data-paint-act]")?.dataset.paintAct;
      if (!id || !pending() || !inFront()) return;
      let focus=id;
      if (spent()===3) {
        if(id!=="rinse")return;
        save("strikes",0); choices=[]; status.textContent="The original layer is intact. The pad is ready again.";
        focus=read("erased")?"cw":"light";
      } else if (id==="light") {
        rake=!rake; status.textContent="";
      } else if(id==="fit") {
        if(!read("pad")||!read("grip")) { status.textContent="The brass grip and a separate dry pad are both needed. Check the shelf under these plates and the Linen Room."; return; }
        save("tool"); status.textContent="The pad and grip click together."; focus="light";
      } else if (id.startsWith("lift-") && rake && read("tool") && !read("erased")) {
        if (Number(id.slice(5))!==fake()) fail("The original pigment holds fast. Check the floor under that figure.");
        else {
          save("erased"); Rooms.render(); AudioM.discover(); status.textContent="The new paint lifts. A scored path comes through the old work."; focus="cw";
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
            State.setFlag("portraitSorted"); State.setFlag("portraitDetour",false);
            State.setCheckpoint("The restored painting puts the West Bedroom back on the Back Landing.");
            AudioM.unlock(); Popups.close(handle); Rooms.render(); Game.refreshHUD();
            Puzzles.paperPopup("THE WEST DOORWAY","<p>The forged figure lifts from the old plan. In the restored corner, the west room finally belongs to the Back Landing again.</p>");
            return;
          }
        } else return;
      } else return;
      if(spent()===3) focus="rinse";
      draw(); view.querySelector(`[data-paint-act="${focus}"]`)?.focus({preventScroll:true});
    });
    draw();
    const handle = Popups.open({title,bodyEl:panel,className:"work-panel",...Game.puzzleGuide({title,hints})});
    return true;
  }
  return { open, art, pending, partArt, partHotspot, linenArt, linenSpots, brass:()=>collect("grip"), pad:()=>collect("pad") };
})();
