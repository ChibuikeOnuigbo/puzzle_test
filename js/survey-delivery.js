/* The clerk's foldout card, brass ruler and carbon leaves. */
const SurveyDelivery = (() => {
  const frontagePlan = { length: 1470, westGate: 480, eastGate: 510 };

  function paper(contents, label) {
    return `<svg viewBox="0 0 660 226" role="img" aria-label="${label}">
      <defs><linearGradient id="route-paper" x2=".8" y2="1">
        <stop stop-color="#e7d7aa"/><stop offset=".6" stop-color="#cfb888"/><stop offset="1" stop-color="#ad9064"/>
      </linearGradient></defs>
      <path d="M9 13 646 4l6 204-19 13L15 216Z" fill="#211b13"/>
      <path d="M7 9 644 3l5 200-17 13L13 211Z" fill="url(#route-paper)"/>
      <path d="M325 7l3 205m3-205 4 205M17 29l624-5M19 192l617 5" stroke="#896c48" opacity=".34"/>
      <path d="M12 31c92 10 137-10 209-3m145 172c79-12 160-5 270-5M41 185l123 3M437 40l189-6" fill="none" stroke="#866a46" opacity=".15"/>
      ${contents}
    </svg>`;
  }

  function gate(a, b, number) {
    return `<path d="M${a} 131v-43h${b - a}v43z" fill="#8c7e61" stroke="#483d2c" stroke-width="2"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${a + (b - a) * (i + 1) / 10} 90v39" stroke="#473d2d" opacity=".82"/>`).join("")}
      <rect x="${(a + b) / 2 - 21}" y="94" width="42" height="25" rx="2" fill="#3f3528" stroke="#b59b6a"/>
      <text x="${(a + b) / 2}" y="112" fill="#f1d7a1">${number}</text>`;
  }

  function frontage({ art, controls, respond, finish }) {
    controls.innerHTML = `<div class="work-inputs">
      <label>Brass address plate<select name="plate"><option value="">Choose a plate</option><option>16</option><option>17</option><option>18</option><option>71</option></select></label>
      <label>Left stop <output name="leftReading">0 cm</output><input type="range" name="left" min="0" max="100" step="10" value="0"></label>
      <label>Right stop <output name="rightReading">0 cm</output><input type="range" name="right" min="0" max="100" step="10" value="0"></label>
      </div><button type="button" class="btn small primary" data-check-route>Check the frontage</button>`;
    const plate = controls.querySelector("select");
    const left = controls.querySelector('[name="left"]');
    const right = controls.querySelector('[name="right"]');
    const { length, westGate, eastGate } = frontagePlan;
    const innerEast = length - eastGate;
    const x = cm => 34 + 592 * cm / length;
    const first = x(westGate), last = x(innerEast);
    const gaugeTicks = Array.from({ length: 15 }, (_, i) => `<path d="M${x(i * 100)} 162v${i % 5 ? 7 : 13}"/>`).join("");
    function draw() {
      const a = Number(left.value), b = Number(right.value);
      const usable = innerEast - westGate - a - b;
      controls.querySelector('[name="leftReading"]').textContent = a + " cm";
      controls.querySelector('[name="rightReading"]').textContent = b + " cm";
      art.innerHTML = paper(`<g text-anchor="middle" font-family="Georgia" font-size="19" fill="#3b3022">
        <text x="330" y="53">November delivery line</text>
        ${gate(x(0), first, 16)}${gate(last, x(length), 18)}
        <path d="M${first} 132V84H${last}v48" fill="#ad9570" fill-opacity=".40" stroke="#806244" stroke-dasharray="5 4"/>
        <path d="M${x(westGate + a)} 131V96H${x(innerEast - b)}v35Z" fill="#665340" fill-opacity=".64" stroke="#463826"/>
        <path d="M${x(westGate + a)} 100v58m${x(innerEast - b) - x(westGate + a)}-58v58" stroke="#7d452d" stroke-width="4"/>
        <text x="${(first + last) / 2}" y="119" fill="#f3deae">${plate.value || "—"}</text>
        <path d="M34 164H626" stroke="#463a28" stroke-width="2"/>
        <g stroke="#55442d">${gaugeTicks}</g>
        <text x="330" y="192" font-size="16">Opening between the stops · ${usable} cm</text>
        </g>`, `Route card. Gate 16 left, gate 18 right. The brass stops leave ${usable} centimetres.`);
    }
    controls.addEventListener("input", draw);
    controls.querySelector("button").addEventListener("click", () => {
      if (plate.value !== "17") return respond("The plate must fit between 16 and 18 in street order.", true);
      if (Number(left.value) !== 40 || Number(right.value) !== 60) {
        return respond("Both brass stops must match the old clearances. Check which edge takes which stop.", true);
      }
      finish();
    });
    draw();
  }

  function lamp({ art, controls, respond, finish }) {
    controls.innerHTML = `<div class="work-inputs two"><fieldset><legend>Inspect a pot</legend>
      <div class="work-options">${["A", "B", "C"].map(pot => `<button class="btn small" type="button" data-pot="${pot}" aria-pressed="false">Pot ${pot}</button>`).join("")}</div>
      </fieldset><label>Ruler past the light <output>0 cm</output><input name="offset" type="range" min="0" max="150" step="5" value="0" aria-label="Ruler past the light"></label></div>
      <button type="button" class="btn small primary" data-check-pot>Mark the pot on the card</button>`;
    const slider = controls.querySelector("input");
    let selected = "";
    const x = cm => 59 + cm * 1.36;
    function draw() {
      const offset = Number(slider.value);
      controls.querySelector("output").textContent = offset + " cm";
      art.innerHTML = paper(`<rect x="30" y="38" width="598" height="149" rx="4" fill="#2c2b24"/>
        <path d="M53 51 72 56 430 150H53Z" fill="#c3a36d" opacity=".38"/>
        <path d="M54 53v102H626" fill="none" stroke="#ab9674" stroke-width="2"/>
        <path d="M${x(275)} 78v96" fill="none" stroke="#ffe5a6" stroke-dasharray="4 4"/>
        <text x="235" y="75" fill="#f3ddb0" font-size="17">Lamp edge · 275 cm</text>
        ${[85, 205, 390].map((distance, i) => `<g transform="translate(${x(distance)},0)">
          <ellipse cy="149" rx="21" ry="4" fill="#0d0f0e" opacity=".65"/>
          <path d="M-16 117h32l-5 29h-22z" fill="${"ABC"[i] === selected ? "#bd875d" : "#826147"}" stroke="#36291f"/>
          <path d="M0 115q-17-9-13-18 14 1 13 18 1-16 13-20 8 12-13 20" fill="#52604a"/>
          <ellipse cy="116" rx="18" ry="4" fill="#6a4a34" stroke="#b48a60"/>
          <text y="143" text-anchor="middle" fill="#fae5bb" font-size="17">${"ABC"[i]}</text></g>`).join("")}
        <path d="M${x(275)} 163h${offset * 1.36}" stroke="#ba9662" stroke-width="9"/>
        <circle cx="${x(275 + offset)}" cy="163" r="4" fill="#fde5a5"/>`,
        `Porch lamp and three pots. Selected pot ${selected || "none"}. Ruler extends ${offset} centimetres past the light.`);
    }
    controls.querySelectorAll("[data-pot]").forEach(button => button.addEventListener("click", () => {
      selected = button.dataset.pot;
      controls.querySelectorAll("[data-pot]").forEach(pot => pot.setAttribute("aria-pressed", String(pot === button)));
      AudioM.woodCatch();
      draw();
    }));
    slider.addEventListener("input", draw);
    controls.querySelector("[data-check-pot]").addEventListener("click", () => {
      if (selected !== "C") return respond("Follow the beam from the post. The selected pot should be entirely outside it.", true);
      if (Number(slider.value) !== 115) return respond("The end of the ruler must touch the centre of the chosen pot.", true);
      finish();
    });
    draw();
  }

  function carbon({ art, controls, respond, finish }) {
    controls.innerHTML = `<div class="work-inputs">
      <label>Angle of the lamp<select name="light"><option value="front">Straight down</option><option value="left">Low from the left</option><option value="right">Low from the right</option></select></label>
      <label>Corrected minute after 6 PM<input name="minute" type="number" min="0" max="59" step="1" inputmode="numeric"></label>
      <label>Carbon letter<select name="mark"><option value="">Choose a leaf</option><option>L</option><option>M</option><option>R</option></select></label>
      </div><button type="button" class="btn small primary" data-check-carbon>Impress the receipt</button>`;
    const light = controls.querySelector('[name="light"]');
    const mark = controls.querySelector('[name="mark"]');
    const minute = controls.querySelector('[name="minute"]');
    function draw() {
      const grazed = light.value === "left";
      const sideways = light.value !== "front";
      art.innerHTML = paper(`<g font-family="Georgia" text-anchor="middle" font-size="22">
        <text x="330" y="47" fill="#483622">Carbon leaves · November 14</text>
        ${["L", "M", "R"].map((letter, i) => `<g transform="translate(${165 + 165 * i},117) rotate(${[3, -4, 2][i]})">
          <path d="M-69-43h126l13 77-124 15z" fill="${mark.value === letter ? "#e1ba78" : "#b49b71"}" stroke="#776044" stroke-width="1.5"/>
          <path d="M-42 24H52m-93 5h70" stroke="#857255" fill="none" opacity=".6"/>
          <g fill="#4d3828" opacity="${i !== 1 || grazed ? 1 : .10}">
            <text y="3" stroke="${i === 1 && grazed ? "#704b34" : "none"}">${letter}</text>
            <text y="24" font-size="16">6:${18 + i} PM</text>
          </g></g>`).join("")}
        <path d="${light.value === "right" ? "M623 53 621 149 278 128 301 99Z" : "M40 57 40 144 382 129 363 93Z"}"
          fill="#f8deb1" opacity="${sideways ? .19 : 0}"/>
        <text x="330" y="194" fill="#483622" font-size="16">${grazed ? "Light catches the troughs in the middle leaf" : "The middle leaf has no ink"}</text></g>`,
        grazed ? "Carbon leaves L at 6:18, M at 6:19 and R at 6:20. Raking light reveals the middle impression."
          : "The two inked leaves read L at 6:18 and R at 6:20. The middle leaf is blank in this light.");
      respond(grazed ? "The left edge of the fold throws a shadow across the impression. M · 6:19 PM." : "");
    }
    light.addEventListener("change", draw);
    mark.addEventListener("change", draw);
    controls.querySelector("button").addEventListener("click", () => {
      if (light.value !== "left") return respond("Set the lamp low on the left. The crease will cast a shadow into the impressed marks.", true);
      if (Number(minute.value) !== 19 || mark.value !== "M") {
        return respond("Correct the clerk's fast watch first, then find the leaf printed at that minute.", true);
      }
      finish();
    });
    draw();
  }

  // Save compatibility: only new Full Surveys have this retainer installed.
  const retainerPending = () => State.flag("fullSurvey") === true && State.flag("porchRetainerRequired") === true
    && !State.flag("entered") && !State.hasItem("houseKey");
  const deliveryFiled = () => [0, 1, 2].every(index => State.flag("survey-case-delivery-" + index));

  function openRetainer() {
    if (!retainerPending() || !deliveryFiled() || State.get().room !== "porch") return false;
    const body = document.createElement("div");
    body.className = "survey-workbench";
    body.dataset.porchRetainer = "";
    body.innerHTML = `<h3>Key retainer</h3>
      <p>Under the pot, a brass clip holds the key where the office left it. The clip is cut to fit one counterfoil.</p>
      <p class="work-prompt"><strong>Etched beside the lever:</strong> “Use the correct receipt leaf. Draw the lever <em>away from</em> the side you lit to read it.”</p>
      <div class="work-controls"><div class="work-inputs two">
        <label>Receipt leaf<select name="leaf"><option value="">Choose a leaf</option><option>L</option><option>M</option><option>R</option></select></label>
        <label>Pull lever<select name="lever"><option value="">Choose a side</option><option value="left">Left</option><option value="right">Right</option></select></label>
      </div><button type="button" class="btn small primary" data-release-key>Release the key</button></div>
      <p class="work-response" role="status"></p>
      <details class="work-records"><summary>Check the filed receipt</summary>
        <p>The clerk logged 6:22 PM on a watch three minutes fast. Lit low from the left, the carbon has three entries: L at 6:18 PM, M at 6:19 PM, and R at 6:20 PM.</p>
      </details>`;
    const status = body.querySelector("[role=status]");
    const release = body.querySelector("button");
    body.querySelector(".work-controls").addEventListener("change", () => {
      status.textContent = "";
      status.classList.remove("work-error");
    });
    release.addEventListener("click", () => {
      if (!retainerPending() || !deliveryFiled() || State.get().room !== "porch") return;
      const leaf = body.querySelector('[name="leaf"]').value;
      const lever = body.querySelector('[name="lever"]').value;
      if (leaf !== "M" || lever !== "right") {
        status.textContent = !leaf || !lever ? "Fit a leaf and choose which way to pull." :
          leaf !== "M" ? "The notch misses. Match the leaf to the corrected time on the filed receipt." :
            "The clip binds. Pull away from the side you lit, not toward it.";
        status.classList.add("work-error");
        return;
      }
      State.addItem("houseKey");
      AudioM.pickup();
      State.setCheckpoint("The corrected delivery receipt released the front-door key.");
      State.logEvent("survey", "The Delivery · key retainer released");
      Game.refreshHUD();
      Rooms.render();
      status.textContent = "The notch fits and the clip opens. You have the front-door key.";
      release.textContent = "Back to the porch";
      for (const input of body.querySelectorAll("select")) input.disabled = true;
      release.addEventListener("click", () => Popups.close(handle), { once: true });
    });
    const handle = Popups.open({ title: "BENEATH THE DARK POT", bodyEl: body, className: "work-panel" });
    return true;
  }

  return { setup: context => [frontage, lamp, carbon][context.index](context), frontagePlan, paper, gate,
    retainerPending, openRetainer };
})();
