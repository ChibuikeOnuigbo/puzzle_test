/* A physical route out of the street image, not out of the investigation. */
const SluiceEscape = (() => {
  const flag = key => State.flag("sluice-" + key);
  const set = (key, value = true) => State.setFlag("sluice-" + key, value);
  const done = () => flag("escaped") === true;
  const available = () => State.flag("fullSurvey") === true && State.flag("sluiceEscapeRequired") === true
    && State.flag("gate-negative-filed") === true && State.flag("basementPower") === true && !State.flag("finalOpen");
  const pending = () => available() && !done();
  const room = () => State.get().room;
  const inside = () => room() === "sluice";
  const stage = () => ["intake","bend","grille","caught"].includes(flag("stage")) ? flag("stage") : "intake";
  const edition = () => (Number(State.get().counts?.code) || 0) % 4;
  const face = () => edition() % 2 ? "right" : "left";
  const channels = ["Round", "Square", "Fork"];
  const outlet = () => edition() % channels.length;
  const hints = [
    "Bring the ringing coil from the basement wall and inspect the iron shoe in the sluice. Keep the polished edge clear or it will not slide.",
    "At the bend, look for wet tracks crossing the broken iron lip. Match that culvert's stamp on the coil board. The maintenance diagram shows the same outlet.",
    "Send the noise down that line before crossing. Close the grille behind you before climbing to the porch. If the follower reaches you, the low recess leads back to the bend.",
  ];
  const objective = () => !pending() ? null : !inside() ? "Trace the real street drain from the basement"
    : stage() === "grille" ? "Latch the grille and climb to the porch"
    : stage() === "caught" ? "Retreat through the low recess"
    : stage() === "bend" ? "Send a decoy down the open gutter and cross the sluice"
    : "Fit the ringing coil to the iron shoe in the sluice";

  // Draw only the props of this side chapter. No changes to existing windows, light loops, or crop recordings.
  function basementArt() {
    if (!available()) return "";
    return `${BasementArt.opening({id:"sluice-inlet",x:681,y:581,w:240,h:71,label:"SLUICE"})}
      ${flag("coil") || done() ? "" : '<g id="v_sluice-coil" transform="translate(948 509)"><path d="M-29 49H36l8 7h-78Z" fill="#513a26"/><circle cx="1" cy="23" r="20" stroke="#8d623d" stroke-width="5" fill="#332d23"/><circle cx="1" cy="23" r="13" stroke="#b48c57" stroke-width="3" fill="none"/><path d="M1 44v7h14" stroke="#a67b48" fill="none" stroke-width="3"/></g>'}`;
  }
  const basementHotspots = hs => !available() ? "" :
    hs("sluice-inlet",679,563,247,95,"Climb into the street sluice","v_sluice-inlet") +
    (!flag("coil") && !done() ? hs("sluice-coil",925,515,70,47,"Take the ringing coil","v_sluice-coil") : "");
  function porchArt() {
    return available() && done() ? FloorHatchArt.draw({id:"sluice-porch",x:188,y:609,w:185,h:29,kind:"grate"}) : "";
  }
  const porchHotspot = hs => available() && done() ? hs("sluice-porch",189,606,185,62,"Take the drain back to the basement","v_sluice-porch") : "";
  function enter(from) {
    if (!available() || room() !== from || (from === "porch" && !done())) return;
    set("stage", from === "porch" ? "grille" : "intake");
    if (!done()) { set("lured",false); set("latched",false); }
    AudioM.creakDoor();
    Rooms.goto("sluice");
  }
  function redraw() { Rooms.render(); Game.refreshHUD(); }
  const port=i=>`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="#312b22" stroke="#a38357" stroke-width="2"/>
    <g transform="translate(24 24)" fill="none" stroke="#f0d4a0" stroke-width="3" stroke-linecap="round">${SluiceFauna.marks[i]}</g></svg>`;
  function shoeArt(exposed,sample=false) {
    const glow=exposed==="left"?27:123;
    return `<svg viewBox="0 0 150 70" aria-hidden="true">
      <path d="M14 17h122l11 43H3Z" fill="#574c3b" stroke="#2e2c26" stroke-width="3"/>
      <path d="M${glow} 24 v30" stroke="#ebc893" stroke-width="6" stroke-linecap="round"/>
      <path d="M${glow-7} 51l14-19m-14 13 12-16" fill="none" stroke="#f8d9a0" stroke-width="1.5"/>
      <path d="M${150-glow} 24 v30" stroke="#756452" stroke-width="6" stroke-linecap="round"/>
      ${sample?"":`<path d="M${exposed==="left"?69:38} 35h43" stroke="#4b3328" stroke-width="21" stroke-linecap="round"/>
       <path d="M${exposed==="left"?68:40} 31h39" stroke="#bd8961" stroke-width="14" stroke-linecap="round" stroke-dasharray="3 2"/>`}
    </svg>`;
  }
  function collect(part) {
    if (!pending() || (part === "coil" ? room() !== "basement" : !inside() || stage() !== "intake")) return;
    if (!flag(part)) { set(part); AudioM.pickup(); redraw(); }
    if (part === "coil") Puzzles.paperPopup("THE RINGING COIL", "<p>A loose spring whines against the wall hook. Mara scratched a reminder on its core: <i>Seat it in the shoe. It will sing wherever the line ends, not where you hold it.</i></p>");
    else Popups.open({title:"The iron shoe",className:"quiet-puzzle sluice-panel",
      bodyHTML:`<div class="sluice-sample" role="img" aria-label="The ${face()} rail is polished">${shoeArt(face(),true)}</div>
        <details><summary>Describe the wear</summary><p>The <b data-sluice-face>${face()}</b> rail is worn bright. Keep it open.</p></details>`});
  }
  function fit() {
    if (!inside() || !pending() || stage() !== "intake") return;
    if (flag("assembled")) return Dialogue.say("The coil is already riding on the shoe.");
    if (!flag("coil") || !flag("shoe")) return Puzzles.paperPopup("THE EMPTY LINE", "<p>The fixed shoe cannot ring on its own. There is a loose coil on a hook by the basement inlet.</p>");
    const board = document.createElement("div");
    board.className = "sluice-board";
    board.dataset.sluiceFit = "";
    board.innerHTML=`<p class="puzzle-glance">Keep the polished rail clear.</p>
      <div class="sluice-fit-options">${["left","right"].map(side=>`<button type="button" class="sluice-physical" data-sluice-seat="${side}" aria-label="Seat the coil with the ${side} rail open">${shoeArt(side)}</button>`).join("")}</div>
      <details><summary>Help</summary><p>Match the exposed rail to the polished edge on the original shoe. The coil sits on the other side.</p></details>
      <p role="status" class="sluice-feedback"></p>`;
    board.addEventListener("click",event=>{
      const button=event.target.closest("[data-sluice-seat]");
      if(!button||!inside()||stage()!=="intake"||!pending()||!flag("shoe")||!flag("coil"))return;
      if(button.dataset.sluiceSeat!==face()){
        board.querySelector("[role=status]").textContent="The coil binds against the worn rail.";return;
      }
      set("assembled"); AudioM.woodCatch(); Popups.close(handle); redraw();
      document.querySelector('#scene-holder [data-hs="sluice-bend"]')?.focus({preventScroll:true});
    });
    const title = "The travelling coil";
    const handle = Popups.open({title,bodyEl:board,className:"quiet-puzzle sluice-panel",...Game.puzzleGuide({title,hints})});
  }

  function routes(bench) {
    // Geometry tells the whole story. Each symbol originates just once. Return lines U-turn before the wall.
    const drawing = `<svg viewBox="0 0 400 160" role="img" aria-label="Scratched plan of the drain" xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="160" fill="#3b3b31"/><path d="M281 11v132M19 134h255" stroke="#b5a078" stroke-width="3" stroke-dasharray="7 5"/>
      <text x="285" y="150" font-size="11" fill="#dbca9c">STREET GUTTER</text>
      ${channels.map((name,i)=>{
        const y = 28 + 42*i;
        const path = i === outlet() ? `M85 ${y}h156l24 12h107m-9-6 9 6-9 6` :
          `M85 ${y}h133q24 0 24 11t-24 10h-96m7-5-7 5 7 5`;
        return `<text x="15" y="${y+5}" font-size="14" fill="#d7bd95">${name}</text><g transform="translate(73 ${y}) scale(.62)" fill="none" stroke="#d7bd95" stroke-width="2.8">${SluiceFauna.marks[i]}</g><path d="${path}" stroke="#c1aa7f" stroke-width="4" fill="none"/>`;
      }).join("")}</svg>`;
    const body = `<div class="work-illustration">${drawing}</div><details class="recorder-transcript"><summary>Diagram description</summary>
      ${channels.map((name,i)=>`<p>${name}: ${i === outlet() ? "crosses the foundation and opens into the street gutter." : "turns back toward the intake before reaching the wall."}</p>`).join("")}</details>`;
    if (!bench) { Puzzles.paperPopup("THE SCORED GUTTER PLAN", `<p>The old scratches show the real drainage route, not what shows on the screens.</p>${body}`); return; }
    const panel = document.createElement("div");
    panel.className = "sluice-board";
    panel.dataset.sluiceDeck = "";
    panel.innerHTML = `<p class="puzzle-glance">Which mouth reaches the street?</p>
      <div class="sluice-ports">${channels.map((name,i)=>`<button class="sluice-physical" type="button" aria-label="${name} spur" data-sluice-route="${i}">${port(i)}</button>`).join("")}</div>
      <details><summary>Read the tracks and plan</summary>
      <p>Wet tracks cross the broken iron lip at the ${channels[outlet()].toLowerCase()} culvert.</p>${drawing}
      ${channels.map((name,i)=>`<p>${name}: ${i===outlet()?"crosses the foundation and opens into the street gutter.":"turns back toward the intake before reaching the wall."}</p>`).join("")}</details>`;
    panel.addEventListener("click",event => {
      const id = event.target.closest("[data-sluice-route]")?.dataset.sluiceRoute;
      if (id === undefined || !inside() || !pending() || stage() !== "bend" || !flag("assembled") || flag("lured")) return;
      Popups.close(handle);
      if (Number(id) !== outlet()) return caught("The coil rings back under the bridge. Something answers from the dark.");
      set("lured"); AudioM.woodCatch(); redraw();
      Dialogue.say("The rattle moves toward the gutter. The creature turns; the rats come back out.");
    });
    const title = "THE COIL LINE";
    const handle = Popups.open({title,bodyEl:panel,className:"quiet-puzzle sluice-panel",...Game.puzzleGuide({title,hints})});
  }

  const passage = (target, line) => { set("stage",target); AudioM.creakDoor(); Rooms.goto("sluice", line); };
  function caught(message) {
    set("lured",false); set("latched",false);
    AudioM.error();
    passage("caught",message);
  }
  function native(){
    if(!inside()||!available()||Rooms.transitioning()||Popups.count())return false;
    return SluiceNative.enter({
     seed:()=>edition(),
     get:()=>({stage:stage(),escaped:done(),assembled:flag("assembled"),coil:flag("coil"),
       shoe:flag("shoe"),lured:flag("lured"),closed:flag("latched")}),
     sync(t){
        if(!inside())return;
        const firstExit=t.escaped&&!done(),next={stage:t.stage,assembled:t.assembled,shoe:t.shoe,lured:t.lured,latched:t.closed,escaped:t.escaped};
        for(const [k,v] of Object.entries(next))if(flag(k)!==v)set(k,v);
        if(firstExit){
          State.setCheckpoint("The real street gutter still connects the basement and the porch. Only the recorder lost the address.");
          AudioM.discover();
        }
     },
     leave(destination,lost){
       if(window.__QA__)delete window.__sluiceNative;
       if(!inside())return;
       if(destination==="porch"&&done()){
         Rooms.goto("porch","Rain is hitting the real drain beneath the porch. The recorder cut out the address, not the street.");return;
       }
       if(destination==="basement"){Rooms.goto("basement");return;}
       redraw();
       if(lost)RoomFeedback.show("The illustrated sluice still works.");
       document.querySelector('[data-hs="sluice-world"]')?.focus({preventScroll:true});
     }
    });
  }
  const actions = {
    "sluice-world":native,
    "sluice-out"() {
      if (inside() && stage() === "intake") Rooms.goto("basement");
    },
    "sluice-shoe"() { collect("shoe"); },
    "sluice-fit": fit,
    "sluice-bend"() {
      if (!inside() || stage() !== "intake") return;
      if (done()) return passage("grille");
      if (!flag("assembled")) return Dialogue.say("Two heavy bars bar the bend. I need Mara’s ringing coil fitted to the slide to open the service path.");
      // Let the scorpion and the runner introduce the bend without putting
      // a dialogue strip across the tracks during the one moving pass.
      passage("bend");
    },
    "sluice-back"() {
      if (!inside() || stage() !== "bend") return;
      set("lured",false);
      passage("intake");
    },
    "sluice-plan"() { if (inside() && stage() === "bend" && pending()) routes(false); },
    "sluice-line"() {
      if (inside() && stage() === "bend" && pending() && !flag("lured")) routes(true);
    },
    "sluice-cross"() {
      if (!inside() || stage() !== "bend" || !pending()) return;
      if (!flag("lured")) return caught("The shadow has not moved. It reaches the bridge before I do.");
      set("latched",false);
      passage("grille","One landing from the street. Behind me, a pincer feels for the bars.");
    },
    "sluice-latch"() {
      if (!inside() || stage() !== "grille" || !pending() || flag("latched")) return;
      set("latched"); AudioM.woodCatch(); redraw();
      Dialogue.say("The locking weight falls. The pincer withdraws.");
    },
    "sluice-ladder"() {
      if (!inside() || stage() !== "grille") return;
      if (pending() && !flag("latched")) return caught("The grille swings open against my boot. The ladder is out of reach.");
      if (!done()) {
        set("escaped");
        State.setCheckpoint("The real street gutter still connects the basement and the porch. Only the recorder lost the address.");
        AudioM.discover();
      }
      Rooms.goto("porch","Rain is hitting the real drain beneath the porch. The recorder cut out the address, not the street.");
    },
    "sluice-shortcut"() {
      if (inside() && stage() === "grille" && done()) Rooms.goto("basement");
    },
    "sluice-lantern"() {
      if(!inside()||stage()!=="bend")return;
      const right=flag("lantern-up")!==true;
      set("lantern-up",right);AudioM.woodCatch();redraw();
      document.querySelector('#scene-holder [data-hs="sluice-lantern"]')?.focus({preventScroll:true});
      Dialogue.say(right?"The glass has been crushed inwards. No flame left, just a wick glued to the bottom."
        :"The whole bend heard that. I leave the lantern down.");
    },
    "sluice-smear"() {
      if(!inside()||stage()!=="bend")return;
      Dialogue.say(flag("lured")?"The fresh smear goes downhill with the noise. I think it dragged its tail over the same plank."
        : "The damp has a skin on it. Under the broken crate, the red is almost dry. I leave it alone.");
    },
    "sluice-recover"() {
      if (inside() && stage() === "caught") passage("bend","I crawl below the rail. The follower waits on the other side. The coil is back on its return hook.");
    },
  };

  function scene(hs) {
    const view = stage();
    const bend = view === "bend", quality=Settings.get("quality");
    const floorY=bend?520:482;
    const fitted=(id,x,y,w,h)=>{
      const spring=y+68,bottom=y+h,mid=x+w/2;
      const shape=`M${x} ${bottom}V${spring}C${x} ${y+30} ${x+41} ${y} ${mid} ${y}S${x+w} ${y+30} ${x+w} ${spring}V${bottom}Z`;
      return `<g id="v_${id}" data-wall-frame="${[x-5,y-5,w+10,h+5].join(",")}">
       <path d="${shape}" fill="url(#sluice-reveal)" stroke="#394137" stroke-width="9"/>
       <path d="M${x+15} ${bottom-3}V${spring+9}Q${mid} ${y-42} ${x+w-15} ${spring+9}V${bottom-3}Z" fill="none" stroke="#6b6c50" stroke-width="2" opacity=".87"/>
       <path d="M${x+9} ${spring+5}l24 18v${h-145}l-24 51Z" fill="#737360" opacity=".24"/>
       <path d="M${x+19} ${bottom-4}l43-79h63l42 79Z" fill="#393e32" stroke="#515748" stroke-width="2"/>
       <path d="M${x+30} ${bottom-15}h127m-115-22h103m-90-22h76" stroke="#828575" fill="none" opacity=".48" stroke-width="2"/>
       <path d="M${x-5} ${bottom}h${w+10}l6 8H${x-11}Z" fill="#514f41" stroke="#2a3229" stroke-width="2"/>
      </g>`;
    };
    const opening = (id,x,y,w,h) => `<g id="v_${id}"><path d="M${x} ${y+h}V${y+h*.25}Q${x+w*.5} ${y-h*.22} ${x+w} ${y+h*.25}v${h*.75}Z" fill="#121613" stroke="#5f6554" stroke-width="9"/></g>`;
    const prop = (id,x,y,w,h,inside) => `<g id="v_${id}" transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="3" fill="#6b583f" stroke="#26281f" stroke-width="6"/>${inside}</g>`;
    const hit = (id,x,y,w,h,label) => hs(id,x,y,w,h,label,"v_"+id);
    let objects = "", clicks = "";
    if (view === "intake") {
      objects = opening("sluice-out",95,193,240,330) + opening("sluice-bend",945,193,240,330) + SluiceFauna.rat(395,606,.55);
      if (!done()) {
        objects += prop("sluice-shoe",395,323,134,78,'<path d="M21 56V19h15v21h64V19h15v37Z" fill="#a29578" stroke="#3c382c" stroke-width="4"/>')
          + prop("sluice-fit",621,406,188,85,`<path d="M25 53h141" stroke="#a49779" stroke-width="11"/>${flag("assembled") ? '<circle cx="101" cy="45" r="24" fill="none" stroke="#a77a40" stroke-width="6"/>' : ""}`);
        clicks += hit("sluice-shoe",385,311,152,101,"Inspect the iron shoe") + hit("sluice-fit",610,398,217,101,"Fit the coil on the work ledge");
      }
      clicks += hit("sluice-out",93,190,246,336,"Back to the basement") + hit("sluice-bend",943,190,248,336,done() ? "Take the route to the porch grate" : "Move into the bend");
    } else if (bend) {
      objects = fitted("sluice-back",89,217,187,303) + fitted("sluice-cross",879,198,187,322)
        + SluiceTracesArt.serviceDebris(quality,flag("lantern-up")===true)
        + SluiceTracesArt.bend(quality,!!flag("lured"))
        + prop("sluice-plan",333,194,168,96,'<path d="M22 23h94l20 10h19M22 50h94l18 9-18 9H55" fill="none" stroke="#bb9f73" stroke-width="5"/>')
        + prop("sluice-line",510,392,176,96,SluiceFauna.marks.map((mark,i)=>`<g transform="translate(${38+i*50} 48)">
          <circle r="21" fill="#393429" stroke="#827151" stroke-width="3"/>
          <g stroke="#dac090" stroke-width="3" fill="none">${mark}</g>
        </g>`).join(""))
        + SluiceFauna.culverts(outlet())
        + SluiceBridgeArt.art(quality)
        + (flag("lured") ? SluiceFauna.scorpion(...SluiceBridgeArt.specs.away,"away")+SluiceFauna.rat(554,582,.50)+SluiceFauna.rat(600,609,.37,true) : SluiceFauna.scorpion(...SluiceBridgeArt.specs.guard,"guard"));
      clicks = hit("sluice-back",81,207,203,323,"Back to the intake") + hit("sluice-smear",...Object.values(SluiceTracesArt.bounds),"Look beneath the splintered crate")
        + hit("sluice-lantern",...Object.values(SluiceTracesArt.lanternBounds),flag("lantern-up")?"Set down the broken lantern":"Right the broken lantern") + hit("sluice-plan",325,185,182,118,"Read the scored gutter plan")
        + (flag("lured") ? "" : hit("sluice-line",506,384,200,111,"Thread the coil to a spur"))
        + hit("sluice-cross",869,188,209,345,flag("lured") ? "Cross the bridge while the watcher faces the gutter" : "Cross the exposed bridge while the watcher faces it");
    } else if (view === "grille") {
      objects = opening(done() ? "sluice-shortcut" : "sluice-latch",99,167,340,350)
        + prop("sluice-ladder",850,166,219,376,'<path d="M50 0v350M168 0v350M50 35h118m-118 64h118m-118 64h118m-118 64h118m-118 64h118" stroke="#b3a07a" stroke-width="10"/>');
      if (!done()) {
        objects += flag("latched") ? '<path d="M100 367h340" stroke="#b19e74" stroke-width="19"/>' : SluiceFauna.scorpion(255,334,.90,"strike");
        if (!flag("latched")) clicks += hit("sluice-latch",90,160,355,365,"Drop the locking weight to close the grille");
      } else clicks += hit("sluice-shortcut",90,160,355,365,"Return to the basement along the safe route");
      objects += '<path d="M121 208v296m49-301v301m51-301v301m52-301v301m51-301v301m52-296v296M99 414h340" data-sluice-grate stroke="#686850" stroke-width="10"/>';
      clicks += hit("sluice-ladder",837,158,250,394,"Climb to the porch");
    } else {
      objects = opening("sluice-recover",96,404,352,143) + SluiceFauna.scorpion(843,208,2.03,"strike");
      clicks = hit("sluice-recover",88,399,373,160,"Crawl through the low recess back to the bend");
    }
    objects+='<g id="v_sluice-world" transform="translate(1198 654)" pointer-events="none"><rect width="49" height="42" rx="4" fill="#252920" stroke="#817558"/><path d="M12 14l13-7 13 7v14l-13 7-13-7zm0 0 13 7 13-7m-13 7v14" fill="none" stroke="#d7c698" stroke-width="1.9"/></g>';
    clicks+=hit("sluice-world",1198,654,49,42,"Explore the sluice in first person");
    const mortar=[143,211,281,354,428,483].map((y,i)=>{
      const offset=i%2===0?23:94;
      return `<path d="M94 ${y}q210 ${i%2?2:-2} 405 0t686 0" stroke="#121a16" stroke-width="3" opacity=".58"/>
        ${Array.from({length:7},(_,j)=>`<path d="M${offset+156*j+103} ${y}l${2+j%5} ${52-i*2}" stroke="#181e19" stroke-width="2" opacity=".55"/>`).join("")}`;
    }).join("");
    const seep=Array.from({length:85},(_,i)=>{
      const x=101+(i*163)%1080,y=199+(i*101)%288;
      return `<path d="M${x} ${y}l${i%4-1} ${3+(i*7)%16}" stroke="${i%3===0?"#818b72":"#171f19"}" opacity="${i%3===0?".14":".34"}" stroke-width="${1+i%3*.4}"/>`;
    }).join("");
    const marks = Array.from({length:7},(_,i)=>`<path d="M${i*213-73} ${floorY+2}l${(i-3)*83} ${716-floorY}"/>`).join("");
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-sluice-view="${view}" ${bend?'data-door-wall="30,135,1250,520"':""}>
      <defs>${SluiceFauna.material(quality)}${bend?SluiceBridgeArt.defs():""}
      <linearGradient id="sluice-reveal" x2="0%" y2="100%"><stop stop-color="#101812"/><stop offset=".61" stop-color="#1d261f"/><stop offset="1" stop-color="#3d4438"/></linearGradient>
      ${bend&&quality!=="low"?'<pattern id="sluice-surface" width="380" height="213" patternUnits="userSpaceOnUse"><image href="art/wet-fixtures/bath-glazed-'+quality+'.webp" width="380" height="213" preserveAspectRatio="none"/></pattern>':""}
      <radialGradient id="sluice-light"><stop stop-color="#d3af73" stop-opacity=".27"/><stop offset="1" stop-color="#121612" stop-opacity="0"/></radialGradient></defs>
      <g id="layer-back"><rect width="1280" height="720" fill="#202822"/><path d="M0 0h1280l-93 135H89ZM0 720h1280L1161 ${floorY}H115Z" fill="#2e3229"/>
        ${bend&&quality!=="low"?'<path d="M30 135h1220v385H30Z" fill="url(#sluice-surface)" style="mix-blend-mode:soft-light" opacity=".56"/>':""}
        <path d="M0 119h1280M0 177h1280M0 240h1280M0 309h1280M0 389h1280M0 483h1280M56 576h1168M23 658h1234" stroke="#30392e" stroke-width="6"/>
        ${mortar}${seep}<g stroke="#242820" stroke-width="4">${marks}</g><ellipse cx="579" cy="310" rx="562" ry="385" fill="url(#sluice-light)"/>
        <path d="M0 118q330 15 471 0h809" fill="none" stroke="#373e34" stroke-width="25"/><path d="M0 114q330 15 471 0h809" fill="none" stroke="#566053" stroke-width="7"/>
        ${FixtureLight.hang("sluice-practical",573,172,{roof:121,wide:.72,enamel:"#565b49",spill:[592,557,216]})}
        <path d="M136 563l124-24 179 5 53 17-144 12-115-9-37 19 215 21-134 19-203-34Zm526 40 160-18 167 29 207 0 84 35-194-10-89 12-136-32-96 20-121-8Z"
          fill="#445951" opacity=".24"/>
        <path d="M149 566h94m20-17h74m-137 34h98m435 28h101m60 14h173m-314-4h74m133 28h60"
          fill="none" stroke="#99a98d" stroke-width="2" opacity=".33"/>
        <path d="M178 185h108m43 14h83m85 50h51m231 9h65m-782 87h99m303 14h91m490 34h112" stroke="#657462" stroke-width="2" opacity=".2"/>
      </g><g id="layer-mid">${objects}</g><g id="layer-front"></g><g id="hotspots">${clicks}</g>
    </svg>`;
  }
  return { available, done, pending, hints, objective, scene, actions, basementArt, basementHotspots, porchArt, porchHotspot, enter, coil: () => collect("coil") };
})();
