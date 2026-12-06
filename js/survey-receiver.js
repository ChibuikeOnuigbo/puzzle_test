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

  function returned({ art, controls, respond, finish }) {
    controls.innerHTML = `<div class="work-inputs two">
      <label>Study correction <output name="study">0 min</output><input name="study" type="range" min="-3" max="4" value="0" aria-label="Study correction"></label>
      <label>Backup print minute <output name="backup">8:16 PM</output><input name="backup" type="range" min="14" max="24" value="16" aria-label="Backup print minute"></label>
      </div><label>Route the backup print<select name="route"><option value="">Choose a slot</option><option>Original register</option><option>Case sleeve</option><option>Unfiled proofs</option></select></label>
      <button type="button" class="btn small primary" data-file-return>Route the return print</button>`;
    const study = controls.querySelector('input[name="study"]');
    const backup = controls.querySelector('input[name="backup"]');
    function draw() {
      controls.querySelector('output[name="study"]').textContent = sign(Number(study.value)) + " min";
      controls.querySelector('output[name="backup"]').textContent = "8:" + backup.value + " PM";
      drawDeck(art, [{ label: "STUDY", minute: 16 + Number(study.value) },
        { label: "BACKUP", minute: Number(backup.value), backup: true }]);
    }
    controls.addEventListener("input", draw);
    controls.querySelector("button").addEventListener("click", () => {
      if (Number(study.value) !== 1 || Number(backup.value) !== 19) {
        return respond("The copied line aligns with the corrected intake. The backup is two minutes later.", true);
      }
      if (controls.querySelector("select").value !== "Case sleeve") {
        return respond("The return is a copy. Check the note for where the copy belongs.", true);
      }
      finish();
    });
    draw();
  }

  return context => [intake, returned, ReceiverImpressionArt.setup][context.index](context);
})();
