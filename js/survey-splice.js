/* A reversible trim, a complete contact print and a dispatch to the office. */
const SurveySplice = (() => {
  const destinations = { register: "Street register", sleeve: "Sealed evidence sleeve" };

  function trim({ art, controls, respond, finish }) {
    controls.innerHTML = `<label>Cutting head <output>Frame 36</output><input name="cut" type="range" min="12" max="64" value="36"></label>
      <button type="button" class="btn small primary" data-set-trim>Mark the cut at the head</button>`;
    const head = controls.querySelector("input");
    const band = [{ length: 12, name: "Lead-in", tone: "#5e5947" },
      ...["Valve", "Plate", "Window", "Gate"].map((name, i) => ({ length: 9, name, tone: i % 2 ? "#747a67" : "#696f56" })),
      { length: 24, name: "Test impression", tone: "#805145" }];
    function draw() {
      const frame = Number(head.value);
      controls.querySelector("output").textContent = `Frame ${frame} · ${(frame / 12).toFixed(2)} s`;
      SurveyFilm.transportArt(art, band, 72, frame, "Master strip · head position after frame zero",
        `Frame ${frame}. Four nine-frame impressions follow a twelve-frame leader.`);
    }
    head.addEventListener("input", draw);
    controls.querySelector("button").addEventListener("click", () => {
      if (Number(head.value) < 48) return respond("That cut would remove one of the original impressions. Count all four from the end of the leader.", true);
      if (Number(head.value) > 48) return respond("The head is past the first test frame. Stop where the last genuine impression ends.", true);
      AudioM.woodCatch();
      finish();
    });
    draw();
  }

  function proof({ art, controls, respond, finish }) {
    let overlay = false;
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
      AudioM.open();
      draw();
    });
    controls.addEventListener("input", draw);
    controls.querySelector("[data-check-proof]").addEventListener("click", () => {
      if (!overlay) return respond("Fit the whole print over the master at the four registration holes.", true);
      if (minute.value !== "18" || Number(advance.value) !== 720) {
        return respond("Advance one minute from 8:17. The transport advances twelve frames every second.", true);
      }
      AudioM.tapeStart();
      finish();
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

  return { setup: context => [trim, proof, address][context.index](context), receipt };
})();
