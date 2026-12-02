/* A reversible trim, a complete contact print and a dispatch to the office. */
const SurveySplice = (() => {
  const destinations = { register: "Street register", sleeve: "Sealed evidence sleeve" };
  const framesPerSecond = 12, leaderFrames = 12, impressionFrames = 9, impressions = 4;
  const stampFrame = leaderFrames + impressionFrames * impressions, proofFrames = 60 * framesPerSecond;
  const minimumFrame = 12, maximumFrame = 64, initialFrame = 35, stripLength = 72;
  const gears = [36, 48, 60], crankLimits = [10, 12, 14];
  const available = () => Survey.enabled() && !ReturnDelivery.active() && !State.get().ending;
  const phase = () => !State.flag("survey-case-splice-0") ? "trim" : !State.flag("survey-case-splice-1") ? "proof" : "filed";
  const engaged = expected => available() && State.get().room === "memory" && phase() === expected;

  function cutFrame() {
    const value = State.flag("spliceCutFrame");
    if (phase() !== "trim") return stampFrame;
    return Number.isInteger(value) && value >= minimumFrame && value <= maximumFrame ? value : initialFrame;
  }

  function readPosition(flag, choices) {
    const index = State.flag(flag);
    return Number.isInteger(index) && Object.hasOwn(choices, index) ? index : 0;
  }

  function transport() {
    if (phase() === "filed") return { fitted: true, gear: 60, turns: 12, advance: proofFrames };
    const fitted = State.flag("annexProof") && State.flag("spliceContactFitted") === true;
    const gear = gears[readPosition("spliceGear", gears)];
    const turns = crankLimits[readPosition("spliceTurns", crankLimits)];
    return { fitted: !!fitted, gear, turns, advance: gear * turns };
  }

  function trimFault(frame) {
    if (frame < stampFrame) return "That cut would remove one of the original impressions. Count all four from the end of the leader.";
    if (frame > stampFrame) return "The head is past the first test frame. Stop where the last genuine impression ends.";
  }

  function proofFault(fitted, frames) {
    if (!fitted) return "Fit the whole print over the master at the four registration holes.";
    if (frames !== proofFrames) return "Advance one minute from 8:17. The transport advances twelve frames every second.";
  }

  function reject(message) {
    AudioM.error();
    Dialogue.say(message);
  }

  function file(index, sound, speech) {
    const receipt = Survey.completeStation("splicer", index);
    if (receipt?.missing) return reject("Check these records before filing: " + receipt.missing.join(", ") + ".");
    if (!receipt?.result) return;
    sound();
    Rooms.render();
    Dialogue.say(speech);
  }

  function moveHead(step) {
    if (!engaged("trim")) return;
    State.setFlag("spliceCutFrame", Math.max(minimumFrame, Math.min(maximumFrame, cutFrame() + step)));
    AudioM.woodCatch();
    Rooms.render();
  }

  function mark() {
    if (!engaged("trim")) return;
    const fault = trimFault(cutFrame());
    if (fault) return reject(fault);
    file(0, AudioM.woodCatch, "Frame 48 is marked. The first test frame is on the waste side of the blade.");
  }

  function fit() {
    if (!engaged("proof")) return;
    if (!State.flag("annexProof")) return reject("Recover the uncropped contact print from the Negative Vault first.");
    State.setFlag("spliceContactFitted", !transport().fitted);
    AudioM.open();
    Rooms.render();
  }

  function cycle(flag, choices) {
    if (!engaged("proof")) return;
    State.setFlag(flag, (readPosition(flag, choices) + 1) % choices.length);
    AudioM.woodCatch();
    Rooms.render();
  }

  function run() {
    if (!engaged("proof")) return;
    const { fitted, advance } = transport();
    const fault = proofFault(fitted, advance);
    if (fault) return reject(fault);
    file(1, AudioM.tapeStart, "The counter stops at 8:18. The contact print holds the full address and can go in the dispatch envelope.");
  }

  function rigText(x, y, text, size = 13, fill = "#ead1a5") {
    return `<text x="${x}" y="${y}" text-anchor="middle" font-family="monospace" font-size="${size}" fill="${fill}">${text}</text>`;
  }

  function key(id, x, y, width, label, engaged = false) {
    return `<g id="v_${id}">
      <rect x="${x}" y="${y + 3}" width="${width}" height="25" rx="4" fill="#1e1a16"/>
      <rect x="${x}" y="${y}" width="${width}" height="24" rx="4" fill="${engaged ? "#465c49" : "#514635"}" stroke="#887655"/>
      <path d="M${x + 4} ${y + 3}h${width - 8}" stroke="#a8956b" opacity=".55"/>
      ${rigText(x + width / 2, y + 17, label, 12)}
    </g>`;
  }

  function trimRig(frame) {
    const head = 106 + 208 * frame / stripLength;
    const impressionCells = Array.from({ length: impressions }, (_, index) => `<rect x="${106 + 208 * (leaderFrames + index * impressionFrames) / stripLength}" y="368"
      width="${208 * impressionFrames / stripLength - 1}" height="18" fill="${index % 2 ? "#717760" : "#657453"}"/>`).join("");
    return `<rect x="104" y="365" width="212" height="25" rx="2" fill="#2f2b22" stroke="#9b8562"/>
      <rect x="106" y="368" width="${208 * leaderFrames / stripLength}" height="18" fill="#4e4939"/>
      ${impressionCells}
      <rect x="${106 + 208 * stampFrame / stripLength}" y="368" width="${208 * (stripLength - stampFrame) / stripLength}" height="18" fill="#7b5649"/>
      <path d="M108 369H312m-204 16H312" stroke="#d4b98a" stroke-dasharray="3 5" stroke-width="2" opacity=".7"/>
      <path d="M${head - 5} 358h10l-3 22h-4Z" fill="#d4c296" stroke="#5c513d"/>
      ${rigText(210, 352, `CUTTING HEAD · FRAME ${frame}`, 14)}
      ${key("splice-back", 97, 405, 51, "−12")}
      ${key("splice-fine-back", 155, 405, 51, "−1")}
      ${key("splice-fine-forward", 214, 405, 51, "+1")}
      ${key("splice-forward", 272, 405, 51, "+12")}
      ${key("splice-mark", 118, 458, 184, "MARK CUT")}`;
  }

  function proofRig(filed, { fitted, gear, turns, advance }) {
    const seconds = advance / framesPerSecond;
    const stamp = `8:${17 + Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    return `<rect x="104" y="358" width="212" height="38" rx="2" fill="#27312a" stroke="#829477"/>
      ${rigText(210, 352, filed ? "CONTACT PROOF FILED" : "CONTACT TRANSPORT", 14)}
      ${rigText(210, 374, `${advance} FRAMES · ${stamp}`, 14, "#d1d7a9")}
      ${rigText(210, 389, fitted ? "WHOLE PRINT SEATED" : "NO PRINT SEATED", 9, fitted ? "#c2d0a6" : "#ac9880")}
      ${key("splice-fit", 94, 405, 71, "PRINT", fitted)}
      ${key("splice-gear", 172, 405, 77, `${gear} F/T`)}
      ${key("splice-turns", 256, 405, 70, `${turns} REV`)}
      ${key("splice-run", 118, 458, 184, filed ? "PROOF FILED" : "RUN PROOF", filed)}`;
  }

  function sceneArt() {
    if (!available()) return "";
    const current = phase(), frame = cutFrame(), proof = transport();
    return `<g id="v_splice-rig" data-splice-phase="${current}" data-cut-frame="${frame}" data-gear="${proof.gear}"
      data-turns="${proof.turns}" data-fit="${proof.fitted}" data-advance="${proof.advance}">
      <path d="M93 432H326L337 444H82Z" fill="#352a21" opacity=".87"/>
      <rect x="88" y="332" width="244" height="105" rx="6" fill="#3d392f" stroke="#1e1914" stroke-width="4"/>
      <path d="M97 337H321" stroke="#77705a" stroke-width="2"/>
      <path d="M108 456h204v37H108Z" fill="#3c3126" stroke="#292219" stroke-width="3"/>
      <path d="M110 491h200" stroke="#624c37"/>
      ${current === "trim" ? trimRig(frame) : proofRig(current === "filed", proof)}
    </g>`;
  }

  function sceneHotspots(hs) {
    if (!available()) return "";
    const button = (id, x, y, w, h, label) => hs(id, x, y, w, h, label, `v_${id}`);
    if (phase() === "trim") {
      const position = ` Frame ${cutFrame()}.`;
      return button("splice-back", 94, 395, 56, 45, "Move the cutting head back twelve frames." + position) +
        button("splice-fine-back", 151, 395, 59, 45, "Move the cutting head back one frame." + position) +
        button("splice-fine-forward", 211, 395, 59, 45, "Advance the cutting head one frame." + position) +
        button("splice-forward", 271, 395, 56, 45, "Advance the cutting head twelve frames." + position) +
        button("splice-mark", 112, 448, 196, 47, "Mark the cut at frame " + cutFrame());
    }
    if (phase() === "filed") return "";
    const { fitted, gear, turns, advance } = transport();
    return button("splice-fit", 90, 395, 78, 45, fitted ? "Lift the whole contact print" : "Fit the whole contact print") +
      button("splice-gear", 169, 395, 83, 45, `Turn the feed gear selector. ${gear} frames per turn.`) +
      button("splice-turns", 253, 395, 76, 45, `Set the hand crank stop. ${turns} turns.`) +
      button("splice-run", 112, 448, 196, 47, `Run the confirmation strip. ${advance} frames selected.`);
  }

  function trim({ art, controls, respond, finish }) {
    controls.innerHTML = `<label>Cutting head <output></output><input name="cut" type="range" min="${minimumFrame}" max="${maximumFrame}" value="${cutFrame()}"></label>
      <button type="button" class="btn small primary" data-set-trim>Mark the cut at the head</button>`;
    const head = controls.querySelector("input");
    const band = [{ length: leaderFrames, name: "Lead-in", tone: "#5e5947" },
      ...["Valve", "Plate", "Window", "Gate"].map((name, i) => ({ length: impressionFrames, name, tone: i % 2 ? "#747a67" : "#696f56" })),
      { length: stripLength - stampFrame, name: "Test impression", tone: "#805145" }];
    function draw() {
      const frame = Number(head.value);
      controls.querySelector("output").textContent = `Frame ${frame} · ${(frame / framesPerSecond).toFixed(2)} s`;
      SurveyFilm.transportArt(art, band, stripLength, frame, "Master strip · head position after frame zero",
        `Frame ${frame}. Four nine-frame impressions follow a twelve-frame leader.`);
    }
    head.addEventListener("input", () => { State.setFlag("spliceCutFrame", Number(head.value)); draw(); });
    controls.querySelector("button").addEventListener("click", () => {
      const fault = trimFault(Number(head.value));
      if (fault) return respond(fault, true);
      AudioM.woodCatch();
      finish();
      Rooms.render();
    });
    draw();
  }

  function proof({ art, controls, respond, finish }) {
    let overlay = transport().fitted;
    controls.innerHTML = `<button class="btn small" type="button" data-contact-overlay aria-pressed="false">Lay the whole print on the master</button>
      <div class="work-inputs two"><label>Clock minute<select name="minute"><option value="">Choose a time</option><option value="16">8:16 PM</option><option value="17">8:17 PM</option><option value="18">8:18 PM</option><option value="19">8:19 PM</option></select></label>
      <label>Frame advance by the hand crank<input name="advance" type="number" min="0" max="2000" step="1" inputmode="numeric"></label></div>
      <button class="btn small primary" type="button" data-check-proof>Run the confirmation strip</button>`;
    const lay = controls.querySelector("[data-contact-overlay]");
    const minute = controls.querySelector('[name="minute"]');
    const advance = controls.querySelector('[name="advance"]');
    function draw() {
      lay.setAttribute("aria-pressed", String(overlay));
      lay.textContent = overlay ? "Lift the contact print" : "Lay the whole print on the master";
      art.innerHTML = `<svg viewBox="0 0 660 220" role="img" aria-label="${overlay
        ? "The complete contact print holds all four registration holes and reads Property 17."
        : "Master strip with a cropped corner where the address belongs."}">
        <rect width="660" height="220" fill="#392d25"/><path d="M0 62h660m-660 126h660" stroke="#523d30"/>
        <path d="M48 46h563l18 144H28Z" fill="#5f4e3d" stroke="#241b16" stroke-width="4"/>
        <path d="M57 60h545l10 112H42Z" fill="#8c7760" stroke="#655340" stroke-width="2"/>
        <g transform="translate(142 62) scale(1.15 1.21)">${Annex.filmArt(Annex.negatives.find(negative => negative.id === "family"))}</g>
        ${overlay ? `<g transform="translate(207 67) scale(1.46 1.06)">${Annex.filmArt(Annex.negatives.find(negative => negative.id === "contact"))}</g>
          <text x="320" y="136" text-anchor="middle" fill="#ead4ad" font-size="15" font-family="Georgia">PROPERTY 17 · VACANT</text>` : ""}
        <rect x="454" y="74" width="126" height="78" rx="5" fill="#282e25" stroke="#aca07d" stroke-width="2"/>
        <text x="517" y="103" text-anchor="middle" fill="#bcc798" font-family="monospace" font-size="20">${minute.value ? `8:${minute.value}` : "8:—"}</text>
        <text x="517" y="133" text-anchor="middle" fill="#bcc798" font-family="monospace" font-size="15">${Number(advance.value)} frames</text>
        <text x="330" y="207" text-anchor="middle" fill="#e5cc9f" font-family="Georgia" font-size="14">One minute of uncut film at standard speed</text>
      </svg>`;
    }
    lay.addEventListener("click", () => {
      if (!State.flag("annexProof")) return respond("Recover the uncropped contact print from the Negative Vault first.", true);
      overlay = !overlay;
      State.setFlag("spliceContactFitted", overlay);
      AudioM.open();
      draw();
    });
    controls.addEventListener("input", draw);
    controls.querySelector("[data-check-proof]").addEventListener("click", () => {
      const fault = proofFault(overlay, minute.value === "18" ? Number(advance.value) : 0);
      if (fault) return respond(fault, true);
      AudioM.tapeStart();
      finish();
      Rooms.render();
    });
    draw();
  }

  function address({ art, controls, respond, finish }) {
    let chosen = "";
    controls.innerHTML = `<div class="work-inputs two"><label>Origin on the field card<select name="origin"><option value="">Choose a location</option><option>Porch</option><option>Bedroom</option><option>Copier</option></select></label>
      <label>Property number<input name="address" type="number" min="1" max="99" step="1" inputmode="numeric"></label></div>
      <fieldset><legend>Dispatch the contact print</legend><div class="work-options">
      ${Object.entries(destinations).map(([key, name]) => `<button class="btn small" type="button" data-destination="${key}" aria-pressed="false">${name}</button>`).join("")}</div></fieldset>
      <button class="btn small primary" type="button" data-seal-dispatch>Seal the dispatch</button>`;
    const number = controls.querySelector("input"), origin = controls.querySelector("select");
    function draw() {
      controls.querySelectorAll("[data-destination]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.destination === chosen)));
      art.innerHTML = `<svg viewBox="0 0 660 222" role="img" aria-label="Dispatch to ${destinations[chosen] || "an unselected destination"}. Origin ${origin.value || "blank"}, property number ${number.value || "blank"}.">
        <rect width="660" height="222" fill="#3c2f25"/><path d="M3 64h657m-660 92h660" stroke="#584435"/>
        <path d="M92 51h472l8 140H85Z" fill="#6f5a42" opacity=".71"/>
        <path d="M83 44h484l4 136H79Z" fill="#c3a57a" stroke="#70553a" stroke-width="2"/>
        <path d="M82 45l238 84L566 44M82 180l172-74m320 74-164-73" stroke="#8b6c46" fill="none" stroke-width="2" opacity=".44"/>
        <rect x="225" y="74" width="216" height="67" rx="2" fill="#dfc89e" stroke="#9b815a"/>
        <text x="333" y="99" text-anchor="middle" font-size="17" font-family="Georgia" fill="#443527">${destinations[chosen] || "Property office"}</text>
        <text x="333" y="122" text-anchor="middle" font-size="16" font-family="Georgia" fill="#654a35">${origin.value || "—"} · ${Number(number.value) || "—"}</text>
        <rect x="494" y="69" width="44" height="38" fill="#a99169" stroke="#775f43" stroke-dasharray="2 2"/>
        <path d="M502 99V88l14-9 13 9v11Z" fill="none" stroke="#674d39" stroke-width="1.8"/>
        <circle cx="104" cy="179" r="9" fill="#8a4840" stroke="#a06550" stroke-width="2"/>
      </svg>`;
    }
    controls.addEventListener("input", draw);
    controls.querySelectorAll("[data-destination]").forEach(button => button.addEventListener("click", () => {
      chosen = button.dataset.destination;
      respond(chosen === "register" ? "The street copy will show the restored address to anyone checking the register."
        : "The public file will stay under review. The sealed sleeve keeps the whole print for the office.");
      AudioM.open();
      draw();
    }));
    controls.querySelector("[data-seal-dispatch]").addEventListener("click", () => {
      if (origin.value !== "Porch" || Number(number.value) !== 17) return respond("Check the verified origin and address on the contact print.", true);
      if (!chosen) return respond("Choose where the office should file the print.");
      State.setFlag("dispatchDestination", chosen);
      finish();
    });
    draw();
  }

  function receipt(kind) {
    const destination = State.flag("dispatchDestination");
    if (!Object.hasOwn(destinations, destination)) return "";
    if (kind === "erase") return "The dispatch stays in its slot. The cutter stopped before the office could take a copy.";
    return destination === "register" ? "The street register has accepted number 17. The public return names the porch and carries the uncut image."
      : "The office has sealed the whole print. The public return shows the street with the address held for review.";
  }

  return { setup: context => [trim, proof, address][context.index](context), receipt,
    sceneArt, sceneHotspots, moveHead, mark, fit, gear: () => cycle("spliceGear", gears),
    turns: () => cycle("spliceTurns", crankLimits), run };
})();
