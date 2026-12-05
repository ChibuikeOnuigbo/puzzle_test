/* A cold service branch for the uncropped print. Never put the original in a test slot. */
const BlankTrack = (() => {
  const prefix="blank-track-";
  const load="trackload", points="trackpoints", receive="trackreceive";
  const here = name => State.get().room === name;
  const val = key => State.flag(prefix+key);
  const set = (key,value=true) => State.setFlag(prefix+key,value);
  const available = () => State.flag("blankTrackRequired") === true && State.flag("fullSurvey") === true &&
    State.flag("annexProof") === true && State.flag("signalRunComplete") === true;
  const done = () => val("filed") === true;
  const pending = () => available() && !done() && !State.flag("signalReturnComplete") && !State.flag("finalOpen");
  const active = () => available() && [load,points,receive].includes(State.get().room);
  const showEntry = () => pending() || available() && done();
  const labels=["Fork","Loop","Crescent"];
  const endpoints=["Cold tray","Training lamp","Scrap stop"];
  const snap = () => {
    const n = Math.trunc(Number(State.get().counts?.code)) || 0;
    const wrap = (v,m) => (v%m+m)%m;
    const i=wrap(n,6), bump=wrap(Math.floor(n/6),3);
    const upper = i<3 ? [0,1,2] : [0,2,1];
    // The near end brackets and the far-side destinations have independent order.
    const hooks=upper.map(k=>wrap(k+i+bump,3));
    const far=i%2 ? [2,0,1] : [1,0,2];
    const ends=far.map(k=>wrap(k+i,3));
    return {hooks,ends};
  };
  const pressed = () => ["carried","queued","accepted"].includes(val("phase")) ? val("phase") : "";
  const hasProof = () => pressed()==="accepted" || done();
  const hints=[
    "Take the punched blank from the loading table and the spring mask from the points gallery. The real print stays out of the test slot.",
    "Trace the three couplers from the near end to their shared brackets. At the far end, continue from those brackets to the trays. A crossing without a bolt never joins.",
    "Set the dummy to the training lamp and the original's bearer to the cold tray. If a wrong throw brings down the catch bar, wind it back from the loading bay.",
  ];
  const redraw=()=>{Rooms.render();Game.refreshHUD();};
  const title="THE BLANK TRACK";
  const story="Mara ran a punched blank past the training lamp while the uncropped print took the cold rail. Under the lamp, the moving human outline still printed as VACANT. Cold metal kept the true address and the relief mark together.";
  function objective() {
    if(!pending()) return null;
    if(!active()) return "Take Mara’s original around the exposure lamp by the Loading Bay in the Projection Booth";
    if(val("caught")) return "Wind the catch bar back from the Loading Bay";
    if(here(receive)) return "Check what reached the cold tray";
    if(pressed()==="queued") return "Cross on the cold rail while the training lamp follows the dummy";
    return "Prepare a dummy and trace the two rail maps";
  }
  const journal=()=>done()?`<section class="investigation-journal"><h3>The Blank Track</h3><p>${story}</p></section>`:"";
  function gate() {
    Popups.open({title:"THE RETURN CIRCUIT",bodyHTML:"<p>The original would go through the live lamp again. Take the Loading Bay passage beside the stairs to stage a blank and send the original by the cold rail.</p>",
      ...Game.puzzleGuide({title:"The Blank Track",hints})});
  }
  function popup(caption,bodyHTML) {
    Dialogue.clear();
    Popups.open({title:caption,bodyHTML,className:"work-panel",...Game.puzzleGuide({title:caption,hints})});
  }
  function collect(part) {
    if(!active() || val(part) || !here(part==="blank"?load:points)) return;
    set(part);AudioM.pickup();redraw();
    Dialogue.say(part==="blank"?"A punched blank. A moving shadow will register on it, but it carries no address.":"The spring mask has two claws. It will make the blank look loaded to the old lamp.");
  }
  function nearArt(k) {
    return ["M-10 9v-9l-6-9m6 9 6-9","M-18 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0","M-12-9q-12 10 0 18-4-9 0-18Z"][k];
  }
  function routeMap(far) {
    const {hooks,ends}=snap(), y = i => 39+i*47;
    const br = ["one bolt","two bolts","three bolts"];
    const roots = far ? br : labels;
    const tips = far ? endpoints : br;
    const map = far ? ends : hooks;
    return `<div class="work-illustration"><svg viewBox="0 0 450 180" role="img" aria-label="${far?"Far-side track plan":"Near-side track plan"}. A transcript is below.">
      <rect x="5" y="6" width="440" height="166" fill="#a59169" stroke="#655339" stroke-width="5"/>
      ${map.map((j,i)=>`<path d="M124 ${y(i)}H${156+i*28}Q${183+i*25} ${y(i)} ${192+i*29} ${y(j)}H317"
        fill="none" stroke="#342d25" stroke-width="6"/>`).join("")}
      ${map.map((j,i)=>`<path d="M124 ${y(i)}H${156+i*28}Q${183+i*25} ${y(i)} ${192+i*29} ${y(j)}H317"
        fill="none" stroke="${["#c1a973","#7d8b7a","#d5bf99"][i]}" stroke-width="2"/>`).join("")}
      ${roots.map((word,i)=>`<circle cx="124" cy="${y(i)}" r="4" fill="#453526"/><text x="18" y="${y(i)+5}" fill="#2f261e" font-size="15" font-family="Georgia">${word}</text>`).join("")}
      ${tips.map((word,i)=>`<circle cx="317" cy="${y(i)}" r="4" fill="#453526"/><text x="329" y="${y(i)+5}" fill="#2f261e" font-size="15" font-family="Georgia">${word}</text>`).join("")}
    </svg></div><details><summary>Trace description</summary>
      <ul class="notebook-list">${roots.map((word,i)=>`<li data-blank-rail="${i}" data-blank-end="${map[i]}">${word} runs to ${tips[map[i]]}.</li>`).join("")}</ul></details>`;
  }
  function map(far) {
    if(!active() || !here(far?points:load)) return;
    set(far?"far":"near");
    popup(far?"THE FAR-SIDE RAIL PLAN":"THE NEAR-SIDE RAIL PLAN",routeMap(far));
  }
  function recover() {
    if(!active() || !here(load)) return;
    if(!val("caught")) return Dialogue.say("The rewind crank only takes weight when the catch bar falls.");
    set("caught",false);
    set("phase","carried");
    AudioM.woodCatch();redraw();Dialogue.say("The catch bar lifts. The original is still in its cold sheath.");
  }
  function throwPoints() {
    if(!active() || !here(points) || hasProof()) return;
    if(val("caught")) return Dialogue.say("The bar has fallen. The Loading Bay crank can wind it back.");
    if(pressed()==="queued") return Dialogue.say("The lamp is following the dummy. Cross the cold bridge.");
    if(!val("blank")||!val("mask")) return Dialogue.say("The switch needs a punched blank and its spring mask.");
    Dialogue.clear();
    if(!pressed()) {
      const panel=Popups.open({title:"THE DUMMY LEADER",bodyHTML:"<p>Clip the spring mask to the punched blank. The lamp will follow it as if it were the original.</p>",
        buttons:[{label:"Fit the spring mask",cls:"primary",close:false,onClick(){
          if(!here(points)||pressed()) return;
          set("phase","carried");AudioM.woodCatch();Popups.close(panel);redraw(); throwPoints();
        }}]});
      return;
    }
    if(!val("near")||!val("far")) return popup("THE UNTRACED POINTS","<p>The two plans meet at the numbered bolt brackets. Trace both before throwing the points.</p>");
    const {hooks,ends}=snap();
    const body=document.createElement("div");
    const old=val("choice");
    const choices=[Number.isInteger(old?.[0])?old[0]:-1,Number.isInteger(old?.[1])?old[1]:-1];
    body.className="blank-track-board";
    body.innerHTML=`
      <div class="blank-track-points">${["Dummy leader","Original’s carrier"].map((label,row)=>`<fieldset><legend>${label}</legend>
       ${labels.map((name,i)=>`<button type="button" class="btn small" data-blank-pick="${row},${i}" aria-pressed="false">
         <svg viewBox="-23 -13 26 28" aria-hidden="true"><path d="${nearArt(i)}" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>${name}</button>`).join("")}</fieldset>`).join("")}</div>
      <button type="button" class="btn small primary" data-blank-throw>Throw the points</button><p role="status"></p>`;
    const paint=()=>body.querySelectorAll("[data-blank-pick]").forEach(button=>{
      const [row,i]=button.dataset.blankPick.split(",").map(Number);
      button.setAttribute("aria-pressed",String(choices[row]===i));
    });
    paint();
    const handle=Popups.open({title:"THE MANUAL POINTS",bodyEl:body,className:"work-panel",...Game.puzzleGuide({title,hints})});
    body.addEventListener("click",event=>{
      const choice=event.target.closest("[data-blank-pick]");
      if(choice){ const [row,i]=choice.dataset.blankPick.split(",").map(Number);choices[row]=i;paint();return; }
      if(!event.target.closest("[data-blank-throw]") || !here(points) || !active() || val("caught") || pressed()!=="carried") return;
      if(choices.includes(-1)||choices[0]===choices[1]) {
        body.querySelector("[role=status]").textContent="The leaders need two separate tracks.";
        return;
      }
      set("choice",[...choices]);
      const [dummy,original]=choices.map(i=>ends[hooks[i]]);
      Popups.close(handle);
      if(dummy!==1 || original!==0){
        set("caught");
        AudioM.dread();redraw();
        Dialogue.say(dummy===2 ? "The blank hits the scrap stop. Something drops the catch bar. Rewind from the Loading Bay." :
          "The lamp sees the wrong carrier. The catch bar falls. Rewind from the Loading Bay.");
      } else {
        set("phase","queued");AudioM.discover();redraw();
        Dialogue.say("The training lamp follows the blank. The covered bridge to the cold tray has swung in.");
      }
    });
  }
  function cross() {
    if(!active() || !here(points)) return;
    if(val("caught")) return Dialogue.say("The bridge is behind the catch bar. Use the Loading Bay crank.");
    if(pressed()!=="queued" && !hasProof()) return Dialogue.say("The exposed bridge is under the lamp. Set the points first.");
    Rooms.goto(receive);
  }
  function file() {
    if(!active() || !here(receive) || val("caught") || (!hasProof() && pressed()!=="queued")) return;
    if(!done()) {
      set("phase","accepted");set("filed");
      State.setCheckpoint("Mara’s uncropped print reached the cold tray. The Return Circuit can take its clean impression.");
      AudioM.pickup();redraw();
    }
    popup("THE COLD TRAY",`<p>${story}</p>`);
  }
  const enter=()=>{if(here("projection")&&showEntry()) Rooms.goto(load);};
  const loadActions={
    "track-booth":()=>{if(here(load))Rooms.goto("projection");},
    "track-points":()=>{if(here(load))Rooms.goto(points);},
    "track-near":()=>map(false),"track-blank":()=>collect("blank"),"track-crank":recover,
  };
  const pointsActions={
    "track-load":()=>{if(here(points))Rooms.goto(load);},
    "track-far":()=>map(true),"track-mask":()=>collect("mask"),"track-throw":throwPoints,"track-bridge":cross,
  };
  const receiveActions={
    "fold-entry":()=>FoldStair.enter(),
    "track-back":()=>{if(here(receive))Rooms.goto(points);},
    "track-file":file,
    "track-service":()=>{if(here(receive)&&done())Rooms.goto("projection");},
  };
  return { showEntry, active, pending, done, objective, journal, hints, gate, enter, loadActions, pointsActions, receiveActions,
    has:val, phase:pressed, crossed:()=>pressed()==="queued"||hasProof(), snap, nearArt };
})();
