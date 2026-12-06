/* Electrical corrections and an impression under the receiver's inspection glass. */
const SurveyReceiver = (() => {
  const sign = value => value > 0 ? `+${value}` : String(value).replace("-", "−");
  const xAtMinute = minute => 137 + (minute - 10) * 31;

  function drawDeck(art, tracks, playing = false) {
    const x = xAtMinute;
    art.innerHTML = `<svg viewBox="0 0 660 229" role="img" aria-label="Receiver chart. ${tracks.map(({ label, minute }) => `${label} at 8:${minute} PM`).join(". ")}">
      <defs><linearGradient id="receiver-metal" x2=".4" y2="1"><stop stop-color="#7b7e71"/><stop offset=".36" stop-color="#454d44"/><stop offset="1" stop-color="#343a34"/></linearGradient></defs>
      <rect x="7" y="11" width="646" height="211" rx="12" fill="#1c201d"/>
      <rect x="7" y="6" width="646" height="211" rx="12" fill="url(#receiver-metal)" stroke="#a09978"/>
      ${[[18, 18], [642, 18], [18, 205], [642, 205]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="#31352c" stroke="#9d967a"/><path d="M${a - 2} ${b + 2}l4-4" stroke="#a6a080"/>`).join("")}
      <rect x="27" y="28" width="606" height="158" rx="10" fill="#172821" stroke="#303a31" stroke-width="6"/>
      <rect x="32" y="33" width="596" height="148" rx="6" fill="none" stroke="#788b65" opacity=".5"/>
      <g font-family="monospace" font-size="11" text-anchor="middle" fill="#c3d4a4">
        ${Array.from({ length: 15 }, (_, i) => `<path d="M${x(i + 10)} 60v111" stroke="#809575" opacity=".24"/>
          <text x="${x(i + 10)}" y="55">:${i + 10}</text>`).join("")}
      </g>
      ${tracks.map(({ label, minute, backup }, i) => {
        const y = 89 + i * 52;
        const signal = x(minute);
        const color = backup ? "#c9ac79" : "#b8d8a0";
        return `<text x="47" y="${y + 4}" font-size="14" fill="#cbd4b3" font-family="monospace">${label}</text>
          <path d="M131 ${y}h477" stroke="#698970" opacity=".42"/>
          <path d="M${signal - 4} ${y}q4 0 6-14l3 24 4-10h7l3-11 4 17 5-6h8l5-21 6 30 8-9h8" fill="none" stroke="${color}" stroke-width="2"/>
          <circle cx="${signal}" cy="${y}" r="4.4" fill="${color}"/><text x="${signal}" y="${y + 19}" fill="${color}" text-anchor="middle" font-family="monospace" font-size="12">8:${minute}</text>`;
      }).join("")}
      <circle cx="38" cy="201" r="4" fill="${playing ? "#d8efad" : "#767f61"}" stroke="#333929"/>
      <text x="49" y="205" font-family="monospace" font-size="11" fill="#e1d5a9">NIGHT CALL REGISTER</text>
      <path d="M481 201h131m-131 5h131" stroke="#272b25" stroke-width="2.5"/>
    </svg>`;
  }

  function intake({ art, controls, respond, finish }) {
    controls.innerHTML = `<div class="work-inputs two">
      <label>Hallway correction <output name="hall">0 min</output><input name="hall" type="range" min="-4" max="4" value="0" aria-label="Hallway correction"></label>
      <label>Kitchen correction <output name="kitchen">0 min</output><input name="kitchen" type="range" min="-4" max="4" value="0" aria-label="Kitchen correction"></label>
      </div><div class="work-options"><button type="button" class="btn small" data-play-call>Play the intake call</button>
      <button type="button" class="btn small primary" data-register-call>Register the intake</button></div>`;
    const hall = controls.querySelector('input[name="hall"]');
    const kitchen = controls.querySelector('input[name="kitchen"]');
    let played = false;
    function draw() {
      controls.querySelector('output[name="hall"]').textContent = sign(Number(hall.value)) + " min";
      controls.querySelector('output[name="kitchen"]').textContent = sign(Number(kitchen.value)) + " min";
      drawDeck(art, [{ label: "HALL", minute: 19 + Number(hall.value) }, { label: "KITCHEN", minute: 14 + Number(kitchen.value) }], played);
    }
    controls.addEventListener("input", draw);
    controls.querySelector("[data-play-call]").addEventListener("click", () => {
      AudioM.receiverCall();
      played = true;
      draw();
      respond("Two short pulses and one held pulse. The Hallway and Kitchen tracks contain the same call.");
    });
    controls.querySelector("[data-register-call]").addEventListener("click", () => {
      if (!played) return respond("Replay the intake before you register the two receivers.", true);
      if (Number(hall.value) !== -2 || Number(kitchen.value) !== 3) {
        return respond("The incoming marks should align. A fast clock needs a negative correction; a slow clock needs a positive one.", true);
      }
      finish();
    });
    draw();
  }

  const destinations = [
    { key: "register", label: "Original register", face: "REGISTER", x: 147 },
    { key: "sleeve", label: "Case sleeve", face: "SLEEVE", x: 329 },
    { key: "proofs", label: "Unfiled proofs", face: "PROOFS", x: 511 },
  ];

  function returnTray({ drawn, held, time, quality }) {
    const copy = held ? [325, 56, 10] : [324, 41, -5];
    drawn.innerHTML = `<svg viewBox="0 0 660 196" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="ret-body" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#46473c"/><stop offset="1" stop-color="#282823"/></linearGradient>
        <linearGradient id="ret-paper" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#e2ca99"/><stop offset=".72" stop-color="#baa574"/><stop offset="1" stop-color="#a88958"/></linearGradient>
        <linearGradient id="ret-brass" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#b69e76"/><stop offset="1" stop-color="#6c5c43"/></linearGradient>
        ${quality === "low" ? "" : `<pattern id="ret-grain" width="180" height="95" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${quality}.webp" width="180" height="95" preserveAspectRatio="none"/></pattern>`}
      </defs>
      <path d="M54 15h553l16 146-13 15H50l-12-15z" fill="url(#ret-body)" stroke="#26241e" stroke-width="4"/>
      ${quality === "low" ? "" : `<path d="M54 15h553l16 146H38z" fill="url(#ret-grain)" style="mix-blend-mode:soft-light" opacity=".24"/>`}
      <path d="M65 31h530l12 127H54z" fill="none" stroke="#827a61" stroke-width="1.5"/>
      <rect x="270" y="19" width="120" height="24" rx="4" fill="#262923" stroke="#7b745a"/>
      <path d="M283 32h94" stroke="#121713" stroke-width="9"/><path d="M282 36h96" stroke="#a19879" stroke-width="1.3"/>
      ${destinations.map(({ x, face }) => `<g transform="translate(${x} 0)">
        <path d="M-63 91h123l12 56H-71z" fill="#252822" stroke="#181712" stroke-width="4"/>
        <path d="M-56 97h112l5 24H-61z" fill="#171b17" stroke="#88816a" stroke-width="1.6"/>
        <path d="M-65 126h132v21H-65z" fill="#655942" stroke="#373024" stroke-width="2"/>
        <rect x="-58" y="131" width="116" height="13" rx="2" fill="url(#ret-brass)"/>
        <text x="0" y="141" text-anchor="middle" font-family="monospace" font-size="15" font-weight="bold" fill="#211e17">${face}</text>
        <circle cx="-59" cy="137" r="1.7" fill="#27231a"/><circle cx="59" cy="137" r="1.7" fill="#27231a"/>
      </g>`).join("")}
      <g data-return-slip-art transform="translate(${copy[0]} ${copy[1]}) rotate(${copy[2]})">
        <path d="M-43-11h88l-4 34-84 4z" fill="#211f17" opacity=".78"/>
        <path d="M-45-15h88l-3 35-82 3z" fill="url(#ret-paper)" stroke="#6c593c" stroke-width="1.5"/>
        <path d="M-35 10h63m-64 4h44" stroke="#87744e" opacity=".63"/>
        <text x="0" y="7" text-anchor="middle" font-family="monospace" font-size="13" fill="#3e3a2e">COPY 8:${time}</text>
      </g>
    </svg>`;
  }

  function returned({ art, controls, respond, finish }) {
    controls.innerHTML = `<div class="work-inputs two">
      <label>Study correction <output name="study">0 min</output><input name="study" type="range" min="-3" max="4" value="0" aria-label="Study correction"></label>
      <label>Backup print minute <output name="backup">8:16 PM</output><input name="backup" type="range" min="14" max="24" value="16" aria-label="Backup print minute"></label>
      </div>
      <div class="receiver-return" role="group" aria-label="Return print and filing slots">
        <div data-return-art></div>
        <button type="button" data-take-return aria-label="Pick up the backup print" aria-pressed="false"></button>
        ${destinations.map(({ key, label, x }) => `<button type="button" data-file-return="${key}" style="--slot:${x / 6.6}%" aria-label="${label}"></button>`).join("")}
      </div>`;
    const study = controls.querySelector('input[name="study"]');
    const backup = controls.querySelector('input[name="backup"]');
    const board = controls.querySelector(".receiver-return");
    const drawn = board.querySelector("[data-return-art]");
    const take = board.querySelector("[data-take-return]");
    const quality = Settings.get("quality");
    let held = false;
    function timesMatch() {
      return Number(study.value) === 1 && Number(backup.value) === 19;
    }
    function draw() {
      controls.querySelector('output[name="study"]').textContent = sign(Number(study.value)) + " min";
      controls.querySelector('output[name="backup"]').textContent = "8:" + backup.value + " PM";
      drawDeck(art, [{ label: "STUDY", minute: 16 + Number(study.value) },
        { label: "BACKUP", minute: Number(backup.value), backup: true }]);
      returnTray({ drawn, held, time: backup.value, quality });
      board.dataset.held = String(held);
      take.setAttribute("aria-pressed", String(held));
      take.setAttribute("aria-label", held ? "Put down the backup print" : "Pick up the backup print");
    }
    controls.addEventListener("input", () => { held = false; draw(); });
    take.addEventListener("click", () => {
      if (!timesMatch()) return respond("The copied line aligns with the corrected intake. The backup is two minutes later.", true);
      held = !held;
      AudioM.woodCatch();
      draw();
    });
    for (const slot of board.querySelectorAll("[data-file-return]")) {
      slot.addEventListener("click", () => {
        if (!held) return respond("Pick up the print at the top of the receiver.", true);
        if (slot.dataset.fileReturn !== "sleeve") return respond("The return is a copy. Check the note for where the copy belongs.", true);
        AudioM.woodCatch();
        finish();
      });
    }
    draw();
  }

  return context => [intake, returned, ReceiverImpressionArt.setup][context.index](context);
})();
