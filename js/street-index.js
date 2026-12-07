/* The paper cannot tell the street where the house once stood. Its pressure can. */
const StreetIndex = (() => {
  const flag = key => State.flag("street-index-" + key);
  const save = (key, value = true) => State.setFlag("street-index-" + key, value);
  const has = key => flag(key) === true;
  const filed = () => has("filed");
  const available = () => State.flag("streetIndexEnabled") === true && SurveyHandoff.done();
  const here = room => State.get().room === room;
  const sites = ["Birch", "Canal", "Market", "Pump"];
  const order = () => {
    const n = Math.abs(Number(State.get().counts?.code) || 0) % 8;
    const shift = n % 4, out = n < 4 ? [0,3,1,2] : [0,1,3,2];
    return out.map(i => (i+shift)%4);
  };
  const read = repaired => {
    const [deep, shallow, stable, blank] = order();
    const marks = [0,0,0,0];
    marks[stable] = 2;
    marks[blank] = 0;
    if (repaired) {
      marks[deep] = 3;
      marks[shallow] = 1;
    }
    return marks;
  };
  const ink = () => order()[3];
  const faults = () => Number(flag("faults")) || 0;

  function doorway(id,x,y,label) {
    return `<g id="v_${id}"><path d="M${x} ${y+194}V${y+59}Q${x} ${y+5} ${x+53} ${y+5}q52 0 52 54v135Z" fill="#1d211d" stroke="#796c55" stroke-width="7"/>
      <path d="M${x+5} ${y+180}l13-79 65-4 16 83Z" fill="#32372e"/><path d="M${x+10} ${y+180}h84m-81-16h78m-74-15h70" stroke="#787359" stroke-width="3"/>
      <text x="${x+52}" y="${y-7}" data-fixed-jamb text-anchor="middle" fill="#b29a74" font-size="11" font-family="monospace">${label}</text></g>`;
  }

  function landingArt() {
    if (!available()) return "";
    return `${FloorHatchArt.draw({id:"index-entry",x:975,y:553,w:185,h:67,label:"INDEX",kind:"stair",rail:true,tone:"iron"})}
      <g id="v_index-chime" transform="translate(-183 -60)"><path d="M887 15v228" stroke="#3b3224" stroke-width="5"/><path d="M886 241q-21 10-20 27l-8 14h56l-8-14q-2-20-20-27Z" fill="#806446" stroke="#34291e" stroke-width="5"/>
        <path d="M867 278h39" stroke="#c0a675" stroke-width="4"/><circle cx="886" cy="291" r="6" fill="#755e3d"/>${faults()===3?'<path d="M891 249l28 21-9 10-23-24Z" fill="#935f47" stroke="#473228" stroke-width="3"/>':""}</g>
      ${has("fork")?"":'<g id="v_index-fork" transform="translate(-19 -54)"><path d="M353 415l19-19 23 2 6 6-20 6-10 8 17 16-9 8-25-19Z" fill="#928b6c" stroke="#392f23" stroke-width="4"/><path d="M376 403l9-1m-23 18 15 16" stroke="#c8b38c" stroke-width="2"/></g>'}`;
  }
  const landingSpots = hs => !available() ? "" : hs("index-entry",962,541,211,91,"Enter the open Street Index bay","v_index-entry")
    + hs("index-chime",672,173,62,67,"Use the inspection chime on the Transfer Landing","v_index-chime") +
    (has("fork")?"":hs("index-fork",321,342,88,57,"Take the split brass fork off the low shelf","v_index-fork"));

  function marksSVG(repaired) {
    const values = read(repaired);
    const paper = `<path d="M24 15h610l-6 162-13 11H34l-10-8Z" fill="#b6a27e" stroke="#554438" stroke-width="4"/>`;
    return `<div class="work-illustration"><svg viewBox="0 0 660 207" role="img" aria-label="${repaired?"Mended":"Splintered"} surface impression, described below"><g>${paper}
      ${sites.map((site,i)=>{
        const x=108+i*147, n=values[i], stain=i===ink()&&!repaired;
        return `<g><path d="M${x-65} 52h130v103h-130Z" fill="#a4906b" stroke="#806b4d" stroke-width="1.5"/>
          <text x="${x}" y="73" fill="#4c3b2d" text-anchor="middle" font-size="18" font-family="Georgia">${site}</text>
          ${stain?`<path d="M${x-37} 119q31-40 73 15m-64-5 44-28" fill="none" stroke="#513d45" opacity=".66" stroke-width="5"/>`:""}
          ${Array.from({length:n},(_,j)=>`<path d="M${x+14*j-13} 100v27" stroke="#5b4938" stroke-width="4"/><path d="M${x+14*j-11} 99v28" stroke="#d0bb8e" stroke-width="1.7"/>`).join("")}</g>`;
      }).join("")}</g></svg></div>
      <p data-index-trace="${values.join(",")}">${sites.map((site,i)=>`${site}: ${values[i]} raised ${values[i]===1?"ridge":"ridges"}${i===ink()&&!repaired?", ink smear":""}`).join(" · ")}</p>`;
  }

  function scene(hs) {
    const mended=has("mended"), faultsNow=faults();
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="index-wood" x2="0%" y2="100%"><stop stop-color="#815e42"/><stop offset=".38" stop-color="#5e422c"/><stop offset="1" stop-color="#37271e"/></linearGradient>
        <radialGradient id="index-lamp"><stop stop-color="#d9aa71" stop-opacity=".54"/><stop offset="1" stop-color="#d9aa71" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="layer-back">
        <rect width="1280" height="720" fill="#272820"/><path d="M119 86h1057v420H119Z" fill="#464638"/>
        <path d="M0 720 119 507h1057l104 213Z" fill="#382d25"/>
        <path d="M0 656h1280M48 603h1183m-1148-48h1118m-820-50-112 214m472-214 61 214m244-214 110 214" fill="none" stroke="#2a241d" stroke-width="6"/>
        <path d="M121 98h1055M121 457h1054m-1054 39h1054" stroke="#71604c" fill="none" stroke-width="6"/>
        ${Settings.get("quality")==="low"?"":Array.from({length:25},(_,i)=>`<path d="M${131+i*42} 106v334" stroke="#a69472" opacity=".16" stroke-width="2"/>`).join("")}
        <rect x="159" y="81" width="969" height="534" fill="url(#index-lamp)"/>
        <path d="M622 0v104m-38 22 12-28h52l14 28Z" fill="#4e3d2c" stroke="#28221b" stroke-width="5"/><path d="M587 128h71" stroke="#dab582" stroke-width="7"/>
        <path d="M371 574q175-17 455-7l82 45q-170 26-536 13l-82-18Z" fill="#1c1814" opacity=".66"/>
      </g>
      <g id="layer-mid">
        ${doorway("index-back",128,302,"TRANSFER")}
        <g id="v_index-tool" transform="translate(105 -6)"><path d="M177 189h210v110H177Z" fill="url(#index-wood)" stroke="#2b2119" stroke-width="7"/><path d="M196 207h174v70H196Z" fill="#3a3128" stroke="#977959" stroke-width="3"/>
          ${has("skin")?"":'<path d="M278 219q32-18 64 9l-5 25q-29-17-60 4l-14-15Z" fill="#a18e6e" stroke="#514431" stroke-width="3"/><path d="M284 228q21-8 44 2" stroke="#d1b88e" fill="none" stroke-width="2"/>'}</g>
        <g id="v_index-press" data-surface-state="${mended?"mended":"splintered"}">
          <path d="M431 401h430l40 58H371Z" fill="url(#index-wood)" stroke="#32251d" stroke-width="6"/>
          <path d="M383 461h506v32H383Zm28 28h23v91h-23Zm427 0h26v91h-26Z" fill="url(#index-wood)" stroke="#2c231b" stroke-width="5"/>
          <path d="M430 479h405m-411 72v-50m421 1v52" stroke="#a2825c" opacity=".49" stroke-width="2"/>
          <g data-furniture-panel><path d="M536 227h233v183H536Z" fill="url(#index-wood)" stroke="#30241b" stroke-width="8"/>
            <path d="M555 244h192v151H555Z" fill="#7d6952" stroke="#483828" stroke-width="4"/>
            <path d="M570 257h161v119H570Z" fill="#b6a078" stroke="#6f5940" stroke-width="3"/>
            ${read(mended).map((r,i)=>`<path d="${Array.from({length:r},(_,j)=>`M${586+i*36+j*6} 299v38`).join(" ")}" stroke="#6c5137" stroke-width="3"/>`).join("")}
            ${mended?"":'<path data-panel-crack d="M621 258l19 21-29 15 22 25-28 27 20 31m8-58 24 15 17-29 25 17" fill="none" stroke="#34271f" stroke-width="5"/><path d="M621 258l19 21-29 15 22 25" fill="none" stroke="#c0a480" stroke-width="1.5"/>'}
          </g>
          <path d="M533 419h238l28 19H516Z" fill="#4a4233" stroke="#2a251c" stroke-width="6"/><path d="M766 243l47 15 4 78" fill="none" stroke="#b69a6d" stroke-width="7"/>
        </g>
        <g id="v_index-ledger"><path d="M945 242h157v271H945Z" fill="url(#index-wood)" stroke="#2b221a" stroke-width="7"/><path d="M960 259h128v46H960Zm0 57h128v47H960Zm0 57h128v51H960Zm0 61h128v60H960Z" fill="#584831" stroke="#9a7a53" stroke-width="2"/>
          <path d="M1005 282h32m-32 58h32m-32 60h32m-32 66h32" stroke="#af996b" stroke-width="4"/>
          ${filed()?'<path d="M966 373h116l14 22h-142Z" fill="#c0a179" stroke="#674a33" stroke-width="4"/><path d="M978 382h87" stroke="#776249" stroke-width="2"/>':""}
        </g>
        ${faultsNow&&!filed()?`<g aria-hidden="true" transform="translate(${[0,902,880,853][faultsNow]} 262)"><path d="M-9 190l6-137q6-33 18-35 21 3 27 38l10 128Z" fill="#211d19" opacity=".83"/><path d="M4 62q14 2 27-2" fill="none" stroke="#8d745a" stroke-width="3"/></g>`:""}
      </g><g id="layer-front"></g><g id="hotspots">
        ${hs("index-back",120,285,123,215,"Return to the Transfer Landing","v_index-back")}
        ${has("skin")?"":hs("index-tool",276,177,220,122,"Take the loose pressure skin from the shelf","v_index-tool")}
        ${hs("index-press",516,218,305,246,"Work the street index pressure press","v_index-press")}
        ${hs("index-ledger",938,236,170,281,filed()?"Read Mara’s street departure sheet":"Read the street index’s pull order","v_index-ledger")}
      </g></svg>`;
  }

  function findPart(key, room, title, text) {
    if (!available() || !here(room) || has(key)) return;
    save(key);
    AudioM.pickup();
    Rooms.render();
    Puzzles.paperPopup(title,`<p>${text}</p>`);
  }

  function ring() {
    if (!available() || !here("handoff")) return;
    if (faults()===3) {
      save("faults",0); AudioM.woodCatch(); Rooms.render();
      Dialogue.say("The bell lever releases the press. Whatever was holding the handle lets go.");
      return;
    }
    if (!has("before")) {
      Dialogue.say("A catch keeps the chime from touching its stop. Without a first pressure impression in the bay, the machine won’t release it.");
      return;
    }
    if (has("mended")) {
      Dialogue.say("The chime has already rung. The board had to be alone when it answered.");
      return;
    }
    save("mended"); AudioM.woodCatch(); Rooms.render();
    Dialogue.say("Behind the brickwork, the splintered panel snaps back into place. That sounded like a seam closing.");
  }

  const evidence = "Mara sent out an unprinted street copy before the test. At the next chime the ink vanished, but its pressure reached the independent street desk. The office copy had already lost the address.";
  function receipt() {
    Puzzles.paperPopup("THE STREET COPY",`<p>${evidence}</p><p>The real register notes it as an unclaimed departure record instead of a vacancy. Number 17 still had an address when the machine started calling it nothing.</p>`);
  }
  function cabinet() {
    if (!available() || !here("streetindex")) return;
    if (filed()) return receipt();
    save("rules");
    Puzzles.paperPopup("A NOTE IN THE INDEX DRAWER","<p>For a reconstruction, lift only what the board <b>grew back</b>. Press the deeper bite first so the softer one doesn’t shear. Ink on a slip carries no weight. Anything that stayed on both records is trim, not part of the repair.</p>");
  }

  function press() {
    if (!available() || !here("streetindex")) return;
    if (filed()) return receipt();
    if (faults()===3) return Puzzles.paperPopup("THE PRESS HAS A VISITOR","<p>It puts its hand over mine. The bell lever on the Transfer Landing releases the press. The impressions stay in the frame.</p>");
    if (!has("fork") || !has("skin")) return Puzzles.paperPopup("THE EMPTY INDEX FRAME","<p>There’s a brass fork on the Transfer Landing shelf and a loose pressure skin in this room. The plate needs both.</p>");
    const panel = document.createElement("div");
    panel.className="survey-workbench";
    panel.dataset.streetIndex="";
    panel.innerHTML='<div data-index-view></div><p role="status" class="work-response"></p>';
    const view=panel.querySelector("[data-index-view]"), status=panel.querySelector("[role=status]");
    let selected=[];
    const btn=(id,label)=>`<button type="button" class="btn small" data-index-act="${id}">${label}</button>`;
    function draw() {
      if(!has("fit")) {
        view.innerHTML=`<p>Keep the raised lip under the split toe of the fork. The smooth side will slip.</p><label>Seat the fork on <select name="edge"><option value="">Choose edge</option><option value="smooth">Smooth edge</option><option value="lip">Raised lip</option></select></label> ${btn("fit","Fit the pressure skin")}`;
        return;
      }
      if(!has("before")) {
        view.innerHTML=`<p>Capture the splintered surface before the room is left alone.</p>${btn("before","Take the first impression")}`;
        return;
      }
      if(!has("mended")) {
        view.innerHTML=`<p>The broken face is held in the skin. Go back to the Transfer Landing and ring the chime, away from the workbench.</p>${marksSVG(false)}`;
        return;
      }
      if(!has("after")) {
        view.innerHTML=`<p>Return the fork to the same pins on the mended board and pull a second impression.</p>${btn("after","Take the mended impression")}`;
        return;
      }
      view.innerHTML=`<details class="work-records"><summary>Compare the two impressions</summary><h3>Splintered board</h3>${marksSVG(false)}<h3>Mended board</h3>${marksSVG(true)}</details>
        <p>Choose two witness pulls in order. A pull is only committed when you press the treadle.</p>
        <div class="work-options" aria-label="Street pulls">${sites.map((name,i)=>`<button type="button" class="btn small" data-index-act="site-${i}" aria-pressed="${selected.includes(i)}">${name}</button>`).join("")}</div>
        <p data-index-order>${selected.map(i=>sites[i]).join(" → ") || "No witness pulls selected"}</p>
        <div class="work-options">${btn("clear","Clear pulls")}${btn("send","Press the treadle")}</div>
        ${faults()?`<p>False pulls: ${faults()} / 3</p>`:""}`;
    }
    const title="THE STREET INDEX PRESS";
    const handle=Popups.open({title,bodyEl:panel,className:"work-panel",...Game.puzzleGuide({title,hints:[
      "Record the broken plate before ringing the bell from the Transfer Landing. Then capture the same surface after the bell.",
      "Compare raised ridges at the same sites. Ignore the ink and any ridge that is unchanged.",
      "The cabinet explains the order: choose the largest new bite first, then the smaller new bite, before pushing the treadle."]})});
    draw();
    panel.addEventListener("click",event=>{
      const act=event.target.closest("[data-index-act]")?.dataset.indexAct;
      if(!act||!available()||!here("streetindex")||filed())return;
      status.textContent="";
      const wasOpen=!!view.querySelector("details[open]");
      if(act==="fit"&&!has("fit")){
        if(view.querySelector("select").value!=="lip"){status.textContent="The smooth edge slips out of the split toe.";return;}
        save("fit");AudioM.woodCatch();
      }else if(act==="before"&&has("fit")&&!has("before")){
        save("before");AudioM.woodCatch();
      }else if(act==="after"&&has("mended")&&!has("after")){
        save("after");AudioM.woodCatch();
      }else if(has("after")&&act.startsWith("site-")){
        const i=Number(act.slice(5));
        if(!Number.isInteger(i)||i<0||i>=sites.length)return;
        if(selected.includes(i)) selected=selected.filter(j=>i!==j);
        else if(selected.length<2) selected.push(i);
        else {status.textContent="Clear a pull before selecting a third.";return;}
      }else if(act==="clear"&&has("after"))selected=[];
      else if(act==="send"&&has("after")){
        if(!has("rules")){status.textContent="The pull order is in the drawer beside the press.";return;}
        if(selected.length!==2){status.textContent="Set exactly two pulls before pressing the treadle.";return;}
        const answer=order().slice(0,2);
        if(!answer.every((v,i)=>selected[i]===v)){
          save("faults",faults()+1);AudioM.error();Rooms.render();
          if(faults()===3){Popups.close(handle);press();return;}
          status.textContent=faults()===1?"The treadle jars. Something raises its head behind the drawer.":"The second wrong pull brings a hand onto the press rail.";
        }else{
          save("faults",0);save("filed");AudioM.discover();
          Popups.close(handle);Rooms.render();Game.refreshHUD();
          State.setCheckpoint("The street copy survived after the ink vanished.");
          receipt();return;
        }
      }else return;
      Game.refreshHUD();
      draw();
      const detail=view.querySelector("details");
      if(detail&&wasOpen)detail.open=true;
      (view.querySelector(`[data-index-act="${act}"]`)||view.querySelector("button"))?.focus({preventScroll:true});
    });
  }

  const actions={
    "index-back":()=>Rooms.goto("handoff"),
    "index-tool":()=>findPart("skin","streetindex","THE PRESSURE SKIN","Cured translucent cloth. Under the fork, its lip can catch the wood’s pressure marks without taking the ink."),
    "index-press":press,"index-ledger":cabinet,
  };
  const landingActions={
    "index-entry":()=>{if(available()&&here("handoff"))Rooms.goto("streetindex");},
    "index-chime":ring,
    "index-fork":()=>findPart("fork","handoff","THE SPLIT BRASS FORK","A thin brass fork with a split toe. It fits over the raised lip of a casting skin."),
  };
  const journal=()=>filed()?`<section class="investigation-journal"><h3>The Street Index</h3><p>${evidence}</p></section>`:"";
  const objective=()=>available()&&here("streetindex")&&!filed()?
    (!has("fit")?"Fit the fork and skin to the broken street index":
      !has("before")?"Take an impression before the board mends":
      !has("mended")?"Ring the chime from the Transfer Landing":
      "Compare the damaged and mended impressions"):null;
  return {available,filed,scene,actions,landingArt,landingSpots,landingActions,journal,objective};
})();
