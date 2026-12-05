/* Window tracing, linen measurements and the copy returned from the West Register. */
const SurveyWest = (() => {
  function tracing({ art, controls, respond, finish }) {
    const directions = ["top", "right", "bottom", "left"];
    const vent = ["right", "below", "left", "above"];
    let turns = 0, overlay = false;
    controls.innerHTML = `<div class="work-options">
      <button type="button" class="btn small" data-turn="-1">Turn counterclockwise</button>
      <button type="button" class="btn small" data-turn="1">Turn clockwise</button>
      <button type="button" class="btn small" data-overlay aria-pressed="false">Lay the window tracing over the plan</button>
      </div><button type="button" class="btn primary small" data-check-window>Check the fit</button>`;
    const plate = `<rect x="-10" y="-10" width="20" height="20" rx="1" fill="#5a625a" stroke="#3b423c" stroke-width="2"/>
      <path d="M-6-6h12M-6-2h12M-6 2h12M-6 6h12" stroke="#9b9c7b" stroke-width="1.4"/>`;
    const grille = `<rect x="-10" y="-8" width="20" height="16" rx="2" fill="#835b40" stroke="#5f3f2e" stroke-width="2"/>
      <path d="M-6-4H6m-12 4H6m-12 4H6" stroke="#d3a878" stroke-width="1.5"/>`;
    const lay = controls.querySelector("[data-overlay]");
    function draw() {
      lay.setAttribute("aria-pressed", String(overlay));
      lay.textContent = overlay ? "Lift the window tracing" : "Lay the window tracing over the plan";
      art.innerHTML = `<svg viewBox="0 0 660 232" role="img" aria-label="The original plan has north at the ${directions[turns]}, and the vent is ${vent[turns]} of the drain. The West tracing has the vent below and its notch at the right.">
        <defs><linearGradient id="west-paper" x2=".6" y2="1"><stop stop-color="#dec69b"/><stop offset="1" stop-color="#af986d"/></linearGradient></defs>
        <rect width="660" height="232" fill="#382b22"/><path d="M0 65h660M0 183h660" stroke="#5f4935"/>
        <path d="M252 26h375l-8 164-334 16z" fill="#866f4b" opacity=".3"/>
        <text x="172" y="28" text-anchor="middle" fill="#dec595" font-family="Georgia" font-size="17">Original drawing</text>
        <text x="505" y="28" text-anchor="middle" fill="#dec595" font-family="Georgia" font-size="17">West tracing</text>
        <g transform="translate(173 118) rotate(${turns * 90})">
          <path d="M-77-76H72l6 22v130H-78Z" fill="url(#west-paper)" stroke="#81714d" stroke-width="2"/>
          <path d="M-65-36h37v-26h72v26h19v94H-66Z" fill="none" stroke="#836e4b" stroke-width="2.5" opacity=".8"/>
          <path d="M-21 69q18-42-30-55m12 50q10-37-24-46" fill="none" stroke="#98865e"/>
          ${plate}<g transform="translate(42 0)">${grille}</g>
          <path d="M0-70l-7 11h14Z" fill="#7c472f"/>
          <text y="-45" text-anchor="middle" fill="#4b3525" font-family="Georgia" font-size="14">N</text>
        </g>
        <g transform="translate(505 118)">
          <rect x="-77" y="-76" width="154" height="152" rx="2" fill="#c4ad81" opacity=".91" stroke="#8c734f"/>
          <path d="M-53-61v121h100v-94h17v-27Z" fill="none" stroke="#5f6352" stroke-opacity=".63" stroke-dasharray="4 3"/>
          ${plate}<g transform="translate(0 42) rotate(90)">${grille}</g>
          <path d="M71 0 60-7V7Z" fill="#7c472f"/><text x="51" y="-10" text-anchor="middle" fill="#4b3525" font-family="Georgia" font-size="14">N</text>
        </g>
        ${overlay ? `<g transform="translate(173 118)"><rect x="-78" y="-77" width="156" height="154" rx="2" fill="#909e7d" opacity=".22" stroke="#dbdb9b" stroke-width="2"/>
          <rect x="-11" y="-11" width="22" height="22" fill="none" stroke="#e6deb0" stroke-width="2"/>
          <rect x="-9" y="31" width="18" height="22" fill="none" stroke="#e6deb0" stroke-width="2"/>
          <path d="M77 0 62-8V8Z" fill="#e1dcb1"/></g>` : ""}
        <text x="330" y="218" font-family="Georgia" text-anchor="middle" font-size="14" fill="#dfcdb0">The square drain stays on the centre pin.</text>
      </svg>`;
    }
    controls.querySelectorAll("[data-turn]").forEach(button => button.addEventListener("click", () => {
      turns = (turns + Number(button.dataset.turn) + 4) % 4;
      AudioM.woodCatch();
      draw();
    }));
    lay.addEventListener("click", () => { overlay = !overlay; AudioM.open(); draw(); });
    controls.querySelector("[data-check-window]").addEventListener("click", () => {
      if (!overlay) return respond("Lay the tracing over the original to check the two reference points together.", true);
      if (turns !== 1) return respond("The square pin fits, but the vent and the notch do not. Use the north mark on the right edge.", true);
      finish();
    });
    draw();
  }

  function linen({ art, controls, respond, finish }) {
    const patterns = {
      sheet: { length: 340, label: "Sheet", color: "#9c8f6d" },
      slip: { length: 110, label: "Slip", color: "#ab795b" },
      seam: { length: 60, label: "Seam", color: "#657365" },
    };
    const cuts = [];
    controls.innerHTML = `<div class="work-options">${Object.entries(patterns).map(([id, { label, length }]) =>
      `<button type="button" class="btn small" data-cut-linen="${id}">${label} · ${length} cm</button>`).join("")}
      <button type="button" class="btn small" data-lift-pattern>Remove last pattern</button></div>
      <output class="work-reading" aria-live="polite"></output>
      <button type="button" class="btn primary small" data-check-linen>Copy the layout to the register</button>`;
    const width = cm => cm * 568 / 780;
    const use = () => cuts.reduce((sum, id) => sum + patterns[id].length, 0);
    function draw() {
      const unused = 780 - use();
      let marker = 46;
      const scraps = cuts.map(id => {
        const { length, label, color } = patterns[id];
        const start = marker;
        marker += width(length);
        return `<path d="M${start + 1} 59h${width(length) - 2}v81H${start + 1}Z" fill="${color}" stroke="#3e3327"/>
          <path d="M${start + 5} 64h${width(length) - 10}v71H${start + 5}Z" fill="none" stroke="#eee4c1" stroke-dasharray="3 3" opacity=".7"/>
          <text x="${(start + marker) / 2}" y="105" text-anchor="middle" fill="#1e1b16" font-size="14">${label}</text>`;
      }).join("");
      controls.querySelector("output").textContent = `${cuts.filter(id => id === "slip").length} pillow-slip patterns · ${unused} cm of linen uncovered`;
      controls.querySelector("[data-lift-pattern]").disabled = !cuts.length;
      art.innerHTML = `<svg viewBox="0 0 660 207" role="img" aria-label="The 780-centimetre bolt has ${unused} centimetres unused. Patterns placed: ${cuts.map(id => patterns[id].label).join(", ") || "none"}.">
        <defs><pattern id="west-weave" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 2h5m-2-2v5" stroke="#4e3927" stroke-opacity=".17" stroke-width=".7"/></pattern></defs>
        <rect width="660" height="207" fill="#473729"/><path d="M34 50h580v98H34Z" fill="#2b251d"/>
        <rect x="44" y="54" width="570" height="91" fill="#c2b497" stroke="#59473a"/><rect x="44" y="54" width="570" height="91" fill="url(#west-weave)"/>
        <ellipse cx="46" cy="99" rx="13" ry="46" fill="#998667" stroke="#5d4e3e" stroke-width="2"/><ellipse cx="46" cy="99" rx="6" ry="38" fill="#bbb092" stroke="#796951"/>
        <text x="329" y="36" text-anchor="middle" font-family="Georgia" fill="#ebd6ab" font-size="18">Tailor’s bolt · 780 cm</text>
        ${scraps}
        <path d="M46 162H614" fill="none" stroke="#d2ae77" stroke-width="3"/>
        ${Array.from({ length: 16 }, (_, i) => `<path d="M${46 + width(i * 50)} 160v${i % 5 ? 8 : 13}" stroke="#e8c18a"/>`).join("")}
        <text x="330" y="191" text-anchor="middle" font-family="Georgia" fill="#ebd6ab" font-size="14">Lay the patterns before taking any cloth.</text>
      </svg>`;
    }
    controls.querySelectorAll("[data-cut-linen]").forEach(button => button.addEventListener("click", () => {
      const id = button.dataset.cutLinen;
      if (use() + patterns[id].length > 780) return respond("That pattern hangs past the end of the bolt. Lift a pattern or check the allotment.", true);
      cuts.push(id);
      AudioM.woodCatch();
      draw();
    }));
    controls.querySelector("[data-lift-pattern]").addEventListener("click", () => { cuts.pop(); AudioM.open(); draw(); });
    controls.querySelector("[data-check-linen]").addEventListener("click", () => {
      if (cuts.length !== 4 || ["sheet", "seam"].some(id => cuts.filter(cut => cut === id).length !== 1)) {
        return respond("Copy the allowance on the register in full. Check the two pillows as well as the seam allowance.", true);
      }
      finish();
    });
    draw();
  }

  function register({ art, controls, respond, finish }) {
    controls.innerHTML = `<div class="work-inputs two">
      <label>Clock minute for the test strip<select name="corrected"><option value="">Set the clock index</option><option value="16">8:16 PM</option><option value="17">8:17 PM</option><option value="18">8:18 PM</option></select></label>
      <label>Reports in the main sleeve<select name="reports"><option value="">Count the genuine strips</option><option>3</option><option>4</option><option>5</option></select></label>
      </div><button type="button" class="btn primary small" data-log-register>Close the report sleeve</button>`;
    const corrected = controls.querySelector('[name="corrected"]');
    const reports = controls.querySelector('[name="reports"]');
    function draw() {
      const originalCount = Number(reports.value);
      art.innerHTML = `<svg viewBox="0 0 660 196" role="img" aria-label="The inspection sleeve holds ${originalCount} strips. The separate test tab reads ${corrected.value ? `8:${corrected.value} PM` : "blank"}.">
        <rect width="660" height="196" fill="#3b2f26"/>
        <path d="M30 41h382l-8 135H40Z" fill="#897054" stroke="#51412f" stroke-width="2"/>
        <path d="M464 58h147l9 113H455Z" fill="#665543" stroke="#48382c" stroke-width="2"/>
        ${Array.from({ length: originalCount }, (_, i) => `<path d="M${64 + i * 64} 63h48v83h-48Z" fill="#c7b08a" stroke="#554531"/>
          <path d="M${70 + i * 64} 77h36m-36 10h36m-36 24h36" stroke="#67563f" opacity=".73"/>
          <path d="M${76 + i * 64} 121l9 7 12-18" stroke="#4d6759" stroke-width="2.7" fill="none"/>`).join("")}
        <path d="M49 137h349v30H49Z" fill="#ac916a" stroke="#6d563d"/>
        <text x="224" y="156" text-anchor="middle" font-family="Georgia" font-size="16" fill="#3e3327">Main register · last approved minute 8:16</text>
        <path d="M481 80h102v61H481Z" fill="#b79a75" stroke="#77573c"/>
        <text x="532" y="106" text-anchor="middle" font-family="Georgia" font-size="16" fill="#663e31">Test impression</text>
        <text x="532" y="128" text-anchor="middle" font-family="Georgia" font-size="18" fill="#46372b">${corrected.value ? `8:${corrected.value}` : "—"}</text>
      </svg>`;
    }
    controls.addEventListener("change", draw);
    controls.querySelector("button").addEventListener("click", () => {
      if (!State.flag("vacancyRegister")) return respond("Correct the Vacancy Register on the wall before copying its result here.", true);
      if (corrected.value !== "17" || reports.value !== "4") return respond("Keep the late test in its own tab. Use the corrected minute and count the remaining originals.", true);
      finish();
    });
    draw();
  }

  return context => [tracing, linen, register][context.index](context);
})();
