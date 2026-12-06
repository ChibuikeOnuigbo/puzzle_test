/* The closing inspection follows the original street survey back to the porch. */
const ReturnDelivery = (() => {
  const { length, westGate, eastGate } = SurveyDelivery.frontagePlan;
  const eastInner = length - eastGate;
  const xAt = cm => 34 + 592 * cm / length;
  const gates = {
    16: { width: westGate, punches: [2, 0, 1], flag: "returnGate16", end: "west" },
    18: { width: eastGate, punches: [1, 3, 0], flag: "returnGate18", end: "east" },
  };
  const dispatches = {
    register: {
      title: "The public street plate",
      result: "Mara Hale signed the original route card. Her note is still in the clear margin. ‘When the survey is finished, put the number back on the street.’ The public plate now carries her signature beside 17.",
      receipt: "Mara Hale’s signature is legible on the street plate beside the brass number. The office has filed her original route.",
      file: "File the public receipt",
    },
    sleeve: {
      title: "The sealed evidence sleeve",
      result: "Mara Hale’s name is pressed on the inside of the seal. Her custody note sends the original to the window archive. The address will travel with that proof, inside the sleeve.",
      receipt: "Mara Hale’s custody note reached the window archive with the original impression.",
      file: "Take the sealed sleeve",
    },
  };
  const destination = () => State.flag("dispatchDestination");
  const active = () => State.flag("returnDelivery") === true && !State.get().ending;
  const accepted = () => {
    const proof = State.flag("returnDeliveryProof");
    return Object.hasOwn(dispatches, proof) ? dispatches[proof] : null;
  };
  const marked = () => State.flag("returnFrameFiled") === true;
  const corrected = () => State.flag("returnDocketFiled") === true;
  const progress = () => Number(marked()) + Number(corrected()) + Number(!!accepted())
    + Number(WindowCustody.seated()) + Number(WindowCustody.filed());
  const target = () => destination() === "sleeve" && (active() || WindowCustody.filed()) ? 5 : 3;
  const missingGates = () => Object.keys(gates).filter(number => !State.flag(gates[number].flag));

  function start() {
    if (!Survey.enabled() || !Object.hasOwn(dispatches, destination())) return false;
    if (active()) return true;
    State.setFlag("returnDelivery");
    State.setCheckpoint("The master is turning again. A second delivery is waiting on the porch.");
    HouseTricks.resetTimers();
    Popups.closeAll();
    Dialogue.clear();
    Rooms.render();
    Game.refreshHUD();
    AudioM.tapeStart();
    Dialogue.say([
      "The next frame comes through. The steel latch opens on my side.",
      "From the basement, the street receiver rings once. My return has reached the office, and something has come back.",
    ]);
    return true;
  }

  function objective() {
    if (!active()) return null;
    const custody = WindowCustody.lead();
    if (custody) return custody;
    const room = State.get().room;
    if (room === "memory") return "Take the open steel door back to the basement";
    if (room === "basement") return marked() ? "Climb the hatch and return to the porch" : "Review CAM 05 on the low monitor";
    if (room !== "porch") return "Follow the hallway back to the porch";
    if (!marked()) return "Check the street recording on the basement’s low monitor";
    const [gate] = missingGates();
    if (gate) return `Read the survey tag at gate ${gate}`;
    if (accepted()) return destination() === "sleeve" ? "Take the verified sleeve from the doormat" : "File the public receipt at the doormat";
    if (StreetCarrier.active()) return "Align and pin the street plate on the porch carrier";
    return corrected() ? "Check the dispatch proof at the doormat" : "Compare the new delivery with both gate tags at the doormat";
  }

  function journal() {
    if (!active()) return "";
    return `<section class="investigation-journal"><h3>The second delivery</h3>
      <p>${progress()} of ${target()} closing checks filed</p>
      ${marked() ? "<p>CAM 05 showed a copied 18 at 6:51 PM. The original plate read 17 when the envelope arrived at 6:52.</p>" : ""}
      ${Object.entries(gates).filter(([, gate]) => State.flag(gate.flag)).map(([id, gate]) =>
        `<p>Gate ${id} · ${gate.width} cm from the ${gate.end} end post. Three punch groups read ${gate.punches.join(" / ")}.</p>`).join("")}
      ${corrected() ? `<p>The two inside posts read ${westGate} cm and ${eastInner} cm from the west end. The delivery belongs to the gap between them.</p>` : ""}
      ${WindowCustody.journal()}
    </section>`;
  }

  function streetFeed() {
    State.foundSecret("cam05");
    const frames = [
      { minute: "50", number: "17", caption: "The mat is clear. The brass plate reads 17." },
      { minute: "51", number: "18", caption: "The same door now reads 18. The mat is still clear." },
      { minute: "52", number: "17", caption: "A folded envelope lies beside the mat. The brass plate reads 17 again." },
    ];
    const body = document.createElement("div");
    body.className = "return-replay";
    body.innerHTML = `<p>Tomorrow’s return strip holds three exposures of the same front door. Compare the plate and the mat. Flag the inserted copy.</p>
      <div class="return-feed"><div data-return-image></div><span data-return-time></span></div>
      <div class="work-options" aria-label="Exposure controls">
        ${frames.map(({ minute }, i) => `<button class="btn small" type="button" data-return-frame="${i}" aria-pressed="false">6:${minute} PM</button>`).join("")}
        <button class="btn small" type="button" data-return-replay>Replay strip</button>
        <button class="btn small" type="button" data-return-zoom aria-pressed="false">Zoom the plate</button>
      </div><details class="work-records"><summary>Read the frame description</summary><p data-return-caption></p></details>
      <button class="btn small primary" type="button" data-mark-copy>Flag the selected copy</button>
      <p class="work-response" role="status">${marked() ? "The copied exposure is on file." : ""}</p>`;
    const frame = Rooms.cameraFrame("porch", "second-delivery");
    const plate = frame.querySelector('[id$="-v_numplate"] text');
    const packet = frame.querySelector('[id$="-v_secondpacket"]');
    const frameHost = body.querySelector("[data-return-image]");
    const stamp = body.querySelector("[data-return-time]");
    const status = body.querySelector("[role=status]");
    const caption = body.querySelector("[data-return-caption]");
    const buttons = [...body.querySelectorAll("[data-return-frame]")];
    const submit = body.querySelector("[data-mark-copy]");
    const zoom = body.querySelector("[data-return-zoom]");
    const viewed = new Set();
    let index = 0, near = false, timer = 0;
    const stop = () => clearInterval(timer);
    function select(i) {
      index = i;
      viewed.add(i);
      const { number, minute } = frames[i];
      plate.textContent = number;
      packet.style.display = i === frames.length - 1 ? "" : "none";
      frame.setAttribute("viewBox", near ? "470 178 340 191" : "169 140 942 530");
      stamp.textContent = `CAM 05 · 6:${minute} PM`;
      caption.textContent = frames[i].caption;
      buttons.forEach((button, j) => button.setAttribute("aria-pressed", String(i === j)));
    }
    frameHost.appendChild(frame);
    select(0);
    buttons.forEach((button, i) => button.addEventListener("click", () => { stop(); AudioM.click(); select(i); }));
    body.querySelector("[data-return-replay]").addEventListener("click", () => {
      stop();
      AudioM.tapeStart();
      select(0);
      timer = setInterval(() => {
        select(index + 1);
        if (index === frames.length - 1) stop();
      }, 1150);
    });
    zoom.addEventListener("click", () => {
      near = !near;
      zoom.setAttribute("aria-pressed", String(near));
      zoom.textContent = near ? "Full frame" : "Zoom the plate";
      select(index);
    });
    submit.disabled = marked();
    submit.addEventListener("click", () => {
      stop();
      if (viewed.size < frames.length || index !== 1) {
        AudioM.error();
        status.textContent = viewed.size < frames.length ? "Compare all three exposures before filing." : "Look for the one plate that differs from the exposures on either side.";
        return;
      }
      State.setFlag("returnFrameFiled");
      State.setCheckpoint("The street feed caught a copied number 18 at 6:51 PM.");
      Game.refreshHUD();
      AudioM.discover();
      submit.disabled = true;
      status.textContent = "6:51 PM is the copied exposure. Check the delivery against the two gates outside.";
    });
    const title = "CAM 05 · EVENING RETURN";
    Popups.open({ title, bodyEl: body, className: "work-panel return-feed-panel", onClose: stop,
      ...Game.puzzleGuide({ title, hints: ["Use the three timestamps to compare the same door.", "The envelope only enters the frame at the end.", "At 6:51 PM the plate briefly reads 18. Flag that frame."] }) });
  }

  function porchGates(showTags) {
    const quality=Settings.get("quality"), detailed=quality!=="low", high=quality==="high";
    function gate(number,cx,n){
      const id="porch-gate-"+number, dx=n*4;
      const lines=Array.from({length:high?28:12},(_,i)=>{
        const x=-62+(i*29)%127, y=-87+(i*31)%75;
        return `<path d="M${x} ${y}l${i%2?1:-1} ${4+i%8}" fill="none" stroke="${i%3?"#0e191b":"#a29c7c"}" opacity=".28"/>`;
      }).join("");
      const pickets=Array.from({length:8},(_,i)=>{
        const x=-54+i*14, y=-63-((i*17)%9), bottom=-13+(i*7)%3;
        return {x,y,bottom,face:`M${x} ${bottom}V${y}l3 -${i%3===2?3:7} 2 3 1 -2 2 5v${bottom-y+1}Z`};
      });
      const skin=pickets.map(p=>p.face).join(" ");
      const slats=pickets.map(({x,y,bottom,face},i)=>`<g data-fence-picket>
          <path d="${face}" fill="url(#${id})" stroke="#192623" stroke-width="1.25"/>
          <path d="M${x+7} ${y+3}l2 2 0 ${bottom-y-5}-2 1Z" fill="#293a31"/>
          ${detailed?`<path d="M${x+2} ${y+3}v${bottom-y-8}m0-19 2 4" stroke="#afaf89" opacity=".33" fill="none"/>
          <path d="M${x+2} ${y+9}l2 6-1 7-1-3Z" fill="#9e8960" opacity="${i%3?.56:.81}"/>`:""}
        </g>`).join("");
      const nails=pickets.map(({x},i)=>`<g data-fence-fixing transform="translate(${x+4} ${i%3?-48:-32})"><circle r="1.55" fill="#695945" stroke="#292b21" stroke-width=".6"/><path d="M-.8 .6l1.7-1.2" stroke="#b79b6e" stroke-width=".65"/></g>`).join("");
      const face="M-72 2v-85l10-11 10 8V2Z M56 2v-90l10-10 10 9V3Z";
      return `<g id="v_returngate${number}" data-porch-gate="${number}" transform="translate(${cx} 623)">
        <defs><linearGradient id="${id}" x2="1" y2=".23"><stop stop-color="#324a47"/><stop offset=".41" stop-color="#56695c"/><stop offset=".64" stop-color="#3a4c44"/><stop offset="1" stop-color="#293933"/></linearGradient><clipPath id="${id}-posts"><path d="${face}"/></clipPath><clipPath id="${id}-pickets"><path d="${skin}"/></clipPath></defs>
        <path d="M-78-4q40-8 77-4t78 3q-16 19-80 16t-75-15Z" fill="#101514" opacity=".7"/>
        <g data-fence-fixed-section transform="translate(${n<0?-69:-65} -11)">
          <path d="M0-46l-60-7v7L0-38Zm0 26l-60-7v6L0-13Z" fill="#3b4e43" stroke="#202d27" stroke-width="1.1"/>
          ${Array.from({length:n<0?5:4},(_,i)=>{
            const x=-10-i*12,y=-50-i*1.8,foot=-1-i*1.1;
            return `<path d="M${x} ${foot}V${y}l3-7 4 3v${foot-y+4}Z" fill="url(#${id})" stroke="#222e28" stroke-width="1.3"/>`;
          }).join("")}
          <path d="M-62-7v-53l5-5 5 3v55Z" fill="#4d5d51" stroke="#27352d" stroke-width="1.6"/>
        </g>
        <g transform="rotate(${dx} 0 -40)">
        <path d="M-54-62H59l3 4H-52Zm0 33H59l3 4H-52Z" fill="#627764" opacity=".8"/>
        <path d="M-53-59H63v9H-53Zm0 32H63v9H-53Z" fill="#3b513f" stroke="#26382f" stroke-width="1.3"/>
        ${slats}
        ${detailed?`<image data-fence-grain href="art/porch-grounds/flaking-picket-${quality}.webp" x="-56" y="-81" width="112" height="72" clip-path="url(#${id}-pickets)" preserveAspectRatio="none" opacity=".61" style="mix-blend-mode:soft-light"/>${nails}`:""}
        <path d="M-52 2v-86l7-1v84ZM76 3v-92l6 6v82Z" fill="#21302a"/>
        <path d="${face}" fill="url(#${id})" stroke="#28372d" stroke-width="1.65"/>
        ${detailed?`<g clip-path="url(#${id}-posts)">${lines}${[-73,55].map(x=>`<image href="art/porch-grounds/post-${quality}.webp" x="${x}" y="-97" width="23" height="103" opacity="${n===-1?.48:.35}" preserveAspectRatio="none" style="mix-blend-mode:soft-light"/>`).join("")}</g>`:""}
        <path d="M-70-83l8-8 8 7m112-5 8-7 8 8M-69-78v68M58-82v68" fill="none" stroke="#8f9c7e" opacity=".54" stroke-width="1.2"/>
        <path d="M-74-2q12-7 24 1m104-3q8-6 24 1" stroke="#192a25" fill="none" opacity=".8" stroke-width="2.2"/>
        <path d="M-56-57h9v6h-9m6 21h7v5h-8m109-28h-8v6h9m1 22h-10v6h10" fill="#4d473b" stroke="#272b24"/>
        ${detailed?`<g transform="translate(${n===-1?-64:65} 0)"><path d="M-1 2q10-19-4-34t8-32" fill="none" stroke="#273f33" stroke-width="1.35"/>
          ${[[-4,-17,1],[3,-27,-1],[-3,-37,1],[-1,-49,-1],[4,-56,1]].map(([x,y,w],i)=>`<path d="M0 0q-4-5-10-5-1 8 10 5Zm0 0q3-7 8-8 2 6-8 8Z" transform="translate(${x} ${y}) scale(${w} 1)" fill="${i%2?"#53604a":"#344d3c"}"/>`).join("")}</g>`:""}
        ${showTags?`<g data-gate-plaque="${number}"><rect x="-22" y="-75" width="44" height="28" rx="2" fill="#4b4236" stroke="#252b25" stroke-width="2.2"/><rect x="-19" y="-73" width="38" height="24" rx="1" fill="#76694d" stroke="#b8a780" stroke-width="1.15"/>
        <path d="M-16-70h31m-27 19 14-1" stroke="#c6b28f" opacity=".55"/>
        <circle cx="-16" cy="-60" r="1.4" fill="#3b3a30"/><circle cx="16" cy="-60" r="1.4" fill="#3b3a30"/>
        <text x="0" y="-55" text-anchor="middle" fill="#eee0b8" font-family="Georgia" font-size="18">${number}</text></g>`:""}
        </g>
      </g>`;
    }
    return gate(16,241,-1)+gate(18,1048,1);
  }
  function porchArt(camera) {
    return `      ${camera || !WindowCustody.carried() ? `<g id="v_secondpacket" transform="${!camera && registerReady() ? "translate(145 -27) " : ""}rotate(-9 650 562)">
        <path d="M612 552h80l9 23h-93Z" fill="#171917" opacity=".59"/>
        <path d="M610 547h79l7 24h-90Z" fill="#cfb48b" stroke="#6f5b47" stroke-width="1.6"/>
        <path d="M610 548l40 14 39-14" fill="none" stroke="#9d815f"/>
        <circle cx="651" cy="562" r="4.2" fill="${!camera && corrected() ? "#52745a" : "#955247"}"/>
      </g>` : ""}`;
  }

  function inspectGate(number) {
    if (!active()) return;
    const gate = gates[number];
    if (!State.flag(gate.flag)) {
      State.setFlag(gate.flag);
      State.logEvent("survey", `Read the original gate ${number} tag`);
      Game.refreshHUD();
      AudioM.pickup();
    }
    Puzzles.paperPopup(`GATE ${number} · ORIGINAL TAG`, `<div class="work-illustration">${SurveyDelivery.paper(`
      <g fill="#483827" text-anchor="middle" font-family="Georgia">
        <text x="330" y="55" font-size="24">Property office · ${gate.end} end</text>
        ${SurveyDelivery.gate(123, 537, number)}
        <text x="330" y="163" font-size="20">${gate.width} cm to the inside post</text>
        <text x="330" y="191" font-size="16">Custody punches · ${gate.punches.join(" / ")}</text>
      </g>`, `Gate ${number} dated brass survey tag, ${gate.width} centimetres and three punch groups.`)}</div>
      <p>Measure <b>${gate.width} cm inward</b> from the ${gate.end} end post. The three custody groups read <b>${gate.punches.join(" / ")}</b>.</p>
      ${number === 18 ? `<p>The east end post stands ${length.toLocaleString("en-US")} cm from the west end post.</p>` : "<p>The west end post is zero on both office route cards.</p>"}`);
  }

  function openBench(title, kind, prompt, hints, setup) {
    const body = document.createElement("div");
    body.className = "survey-workbench return-workbench";
    body.dataset.returnWork = kind;
    body.innerHTML = `<p class="work-prompt">${prompt}</p><div class="work-illustration"></div>
      <div class="work-controls"></div><p class="work-response" role="status"></p>`;
    const art = body.querySelector(".work-illustration");
    const controls = body.querySelector(".work-controls");
    const status = body.querySelector("[role=status]");
    function respond(message, wrong = false) {
      status.textContent = message;
      status.classList.toggle("work-error", wrong);
      if (wrong) AudioM.error();
    }
    const clear = () => { if (status.classList.contains("work-error")) respond(""); };
    controls.addEventListener("input", clear, true);
    controls.addEventListener("click", clear, true);
    const handle = Popups.open({ title, bodyEl: body, className: "work-panel", ...Game.puzzleGuide({ title, hints }) });
    setup(art, controls, respond, () => Popups.close(handle));
  }

  function dockets() {
    const slips = [
      { west: westGate - 10, east: eastInner - 10 },
      { west: westGate, east: eastInner },
      { west: westGate, east: eastInner - 10 },
    ];
    const rotation = (Number(State.get().counts?.code) || 0) % slips.length;
    const choices = slips.slice(rotation).concat(slips.slice(0, rotation));
    let selected = -1;
    openBench("Second delivery route card", "dockets",
      `The envelope says 18. Gate 16 measures ${westGate} cm from the west end and gate 18 measures ${eastGate} cm inward from the east end. The outer posts are ${length.toLocaleString("en-US")} cm apart. Put both inside posts on the west-origin scale and compare the three slips.`,
      ["Use each gate’s original tag. Begin at zero on the west end post.", "The right-hand tag measures from the other end. Subtract its width from the whole line.", "The stops belong at 480 cm and 960 cm. File the slip that matches both readings."],
      (art, controls, respond, close) => {
        controls.innerHTML = `<div class="work-inputs two"><label>West inside post <output name="west-position"></output>
        <input name="west" type="range" min="420" max="540" step="10" value="450"></label>
        <label>East inside post <output name="east-position"></output><input name="east" type="range" min="900" max="1020" step="10" value="930"></label></div>
        <fieldset><legend>Delivery slips · west origin</legend><div class="work-options">${choices.map(({ west, east }, i) =>
          `<button type="button" class="btn small" data-return-slip="${i}" aria-pressed="false">${"ABC"[i]} · ${west} / ${east} cm</button>`).join("")}</div></fieldset>
        <button class="btn small primary" type="button" data-verify-delivery>Correct the delivery</button>`;
        const west = controls.querySelector('input[name="west"]');
        const east = controls.querySelector('input[name="east"]');
        function draw() {
          const a = Number(west.value), b = Number(east.value);
          controls.querySelector('[name="west-position"]').textContent = a + " cm";
          controls.querySelector('[name="east-position"]').textContent = b + " cm";
          const slip = choices[selected];
          art.innerHTML = SurveyDelivery.paper(`<g text-anchor="middle" font-family="Georgia" fill="#483827">
            <text x="330" y="49" font-size="22">The street line · west post to east post</text>
            ${SurveyDelivery.gate(xAt(0), xAt(a), 16)}${SurveyDelivery.gate(xAt(b), xAt(length), 18)}
            <path d="M${xAt(a)} 72v80m${xAt(b) - xAt(a)}-80v80" stroke="#734c34" stroke-width="3"/>
            <path d="M34 164h592" stroke="#674f34" stroke-width="2"/>
            ${slip ? `<path d="M${xAt(slip.west)} 165H${xAt(slip.east)}" stroke="#58785d" stroke-width="6"/><circle cx="${xAt(slip.west)}" cy="165" r="5" fill="#344d3b"/><circle cx="${xAt(slip.east)}" cy="165" r="5" fill="#344d3b"/>` : ""}
            <text x="330" y="194" font-size="18">Inside span · ${b - a} cm</text>
          </g>`, `Street line with a west stop at ${a} and an east stop at ${b} centimetres. ${slip ? `Selected slip shows ${slip.west} and ${slip.east}.` : "Choose a delivery slip to compare."}`);
        }
        controls.addEventListener("input", draw);
        controls.querySelectorAll("[data-return-slip]").forEach((button, i, buttons) => button.addEventListener("click", () => {
          selected = i;
          buttons.forEach((item, j) => item.setAttribute("aria-pressed", String(i === j)));
          AudioM.woodCatch();
          draw();
        }));
        controls.querySelector("[data-verify-delivery]").addEventListener("click", () => {
          if (Number(west.value) !== westGate || Number(east.value) !== eastInner) {
            return respond("Check both references. The east measurement runs inward from the far end.", true);
          }
          if (choices[selected]?.west !== westGate || choices[selected]?.east !== eastInner) {
            return respond("A slip can have the correct width and still be shifted. Check where both ends land.", true);
          }
          State.setFlag("returnDocketFiled");
          State.setCheckpoint("The original gate tags place the second delivery at 17.");
          Rooms.render();
          Game.refreshHUD();
          AudioM.discover();
          close();
          if (destination() !== "register") openCard();
        });
        draw();
      });
  }

  function fileProof(kind, close) {
    State.setFlag("returnDeliveryProof", kind);
    State.setCheckpoint("Verified the final dispatch · " + dispatches[kind].title.toLowerCase());
    AudioM.discover();
    Game.refreshHUD();
    close?.();
    if (kind === "register") Rooms.render();
    openCard();
  }

  const registerReady = () => active() && destination() === "register" && marked() && corrected() && !accepted() && !missingGates().length;

  function fileCarrier(close) {
    if (State.get().room === "porch" && registerReady() && StreetCarrier.aligned()) fileProof("register", close);
  }

  function publicPlate() {
    openBench(dispatches.register.title, "register", StreetCarrier.instructions(), StreetCarrier.hints, StreetCarrier.closeUp);
  }

  function sealedSleeve() {
    const key = gates[16].punches.map((value, i) => value + gates[18].punches[i]);
    const seals = [{ punches: [key[0], key[2], key[1]], raised: true },
      { punches: key, raised: false }, { punches: key, raised: true }];
    let selected = 0, reverse = false;
    openBench(dispatches.sleeve.title, "sleeve",
      `Add the two gate tags column by column. Gate 16 reads ${gates[16].punches.join(" / ")}. Gate 18 reads ${gates[18].punches.join(" / ")}. On the original, the punch tool raised the paper on the reverse.`,
      ["There are three groups. Add west and east values in the same positions.", "Two seals can share a count. Turn the paper over and look for raised fibres.", "The original reads 3 / 3 / 1 and has raised punches on the reverse."],
      (art, controls, respond, close) => {
        controls.innerHTML = `<div class="work-options" aria-label="Custody seals">${seals.map((seal, i) =>
          `<button type="button" class="btn small" data-return-seal="${i}" aria-pressed="false">Seal ${"ABC"[i]}</button>`).join("")}
        <button type="button" class="btn small" data-return-flip aria-pressed="false">Turn the seal over</button></div>
        <button type="button" class="btn small primary" data-verify-sleeve>Check the custody seal</button>`;
        const flip = controls.querySelector("[data-return-flip]");
        const buttons = [...controls.querySelectorAll("[data-return-seal]")];
        function draw() {
          const { punches, raised } = seals[selected];
          flip.setAttribute("aria-pressed", String(reverse));
          flip.textContent = reverse ? "Show the face" : "Turn the seal over";
          buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(selected === i)));
          art.innerHTML = SurveyDelivery.paper(`<g text-anchor="middle" font-family="Georgia" fill="#483827">
            <text x="330" y="51" font-size="22">Custody seal ${"ABC"[selected]} · ${reverse ? "reverse" : "face"}</text>
            <path d="M111 66H541l12 102-432 9Z" fill="#a28061" stroke="#755940" stroke-width="2"/>
            ${punches.map((count, column) => `<g transform="translate(${190 + column * 140} 113)">
              <path d="M-44-26h88v52h-88Z" fill="#cab18a" stroke="#806243"/>
              ${Array.from({ length: count }, (_, i) => `<circle cx="${i * 22 - (count - 1) * 11}" cy="-1" r="7" fill="${reverse && raised ? "#af895e" : "#6c503d"}" stroke="${reverse && raised ? "#e3c39a" : "#714b36"}" stroke-width="2"/>`).join("")}
              <text y="43" font-size="16">${count}</text></g>`).join("")}
            <text x="330" y="201" font-size="17">${reverse ? raised ? "Three groups of raised paper" : "Smooth ink on the reverse" : "The two tabs take one shared impression"}</text>
          </g>`, `Seal ${"ABC"[selected]} reads ${punches.join(", ")}. ${reverse ? raised ? "Raised paper on the reverse." : "A smooth ink copy." : "Front of seal."}`);
        }
        buttons.forEach((button, i) => button.addEventListener("click", () => { selected = i; reverse = false; AudioM.click(); draw(); }));
        flip.addEventListener("click", () => { reverse = !reverse; AudioM.woodCatch(); draw(); });
        controls.querySelector("[data-verify-sleeve]").addEventListener("click", () => {
          const seal = seals[selected];
          if (!reverse) return respond("Turn the seal over and inspect where the punch entered the paper.", true);
          if (!key.every((count, i) => count === seal.punches[i])) return respond("Check each column. Keep the gate groups in the order on their tags.", true);
          if (!seal.raised) return respond("The counts match, but the smooth marks are printed. Choose the one with raised paper.", true);
          fileProof("sleeve", close);
        });
        draw();
      });
  }

  function openCard() {
    if (!active()) return;
    const proof = accepted();
    if (proof) {
      if (proof === dispatches.sleeve) {
        if (WindowCustody.carried()) {
          Puzzles.paperPopup("MARA’S CUSTODY NOTE", WindowCustody.note());
        } else {
          Popups.open({ title: "RETURN RECEIPT", bodyHTML: `<h3>${proof.title}</h3><p>${proof.result}</p>${WindowCustody.note()}`,
            buttons: [{ label: proof.file, cls: "primary", onClick: WindowCustody.take }] });
        }
        return;
      }
      Popups.open({ title: "RETURN RECEIPT", bodyHTML: `<h3>${proof.title}</h3><p>${proof.result}</p>`,
        buttons: [{ label: proof.file, cls: "primary", onClick: () => Game.ending("remember") }] });
      return;
    }
    const missing = missingGates();
    if (!marked() || missing.length) {
      Puzzles.paperPopup("A SECOND DELIVERY", `<p>The envelope under the mat is stamped <b>18</b>. Its torn corner fits the old street route card.</p>
        ${marked() ? "" : "<p>Review the street return on the low basement monitor. The office clipped three frames to the delivery.</p>"}
        ${missing.length ? `<p>Read the intact survey tags at ${missing.length > 1 ? "gates" : "gate"} ${missing.join(" and ")}.</p>` : ""}`);
    } else if (!corrected()) dockets();
    else if (destination() === "register") publicPlate();
    else sealedSleeve();
  }

  return { start, active, objective, journal, streetFeed, porchGates, porchArt, inspectGate, openCard, progress, target, registerReady, fileCarrier,
    receipt: () => accepted()?.receipt || "" };
})();
