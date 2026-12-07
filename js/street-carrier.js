/* The street proof sits in a portable carrier below the porch steps. */
const StreetCarrier = (() => {
  const { length, westGate, eastGate } = SurveyDelivery.frontagePlan;
  const film = 98, offset = 30;
  const scales = [120, 150, 180];
  const limits = { min: -60, max: 60, step: 10 };
  const location = { x: 413, y: 546 };

  function settings() {
    const saved = State.flag("streetCarrier");
    const scale = scales.includes(saved?.scale) ? saved.scale : scales[0];
    const { min, max, step } = limits;
    const shift = Number.isInteger(saved?.shift) && saved.shift >= min && saved.shift <= max && saved.shift % step === 0
      ? saved.shift : 0;
    return { scale, shift };
  }

  const active = () => ReturnDelivery.registerReady();
  const span = scale => film * scale / 10;
  const error = ({ scale, shift }) => {
    if (span(scale) !== length) return "The strip and street line differ in length. Convert the street span to millimetres.";
    if (offset + shift !== 0) return "The strip spans the right distance. Move the carrier until its ends meet both posts.";
    return "";
  };
  const aligned = () => !error(settings());
  const direction = shift => shift ? `${Math.abs(shift)} cm ${shift < 0 ? "west" : "east"}` : "0 cm";

  function update(changes) {
    State.setFlag("streetCarrier", { ...settings(), ...changes });
    Rooms.render();
  }

  function check(respond, close) {
    if (!active()) return;
    const fault = error(settings());
    if (fault) return respond(fault, true);
    ReturnDelivery.fileCarrier(close);
  }

  function instrument({ scale, shift }, use) {
    const x = cm => 23 + 408 * cm / length;
    const start = offset + shift;
    const end = start + span(scale);
    const clipping = `carrier-strip-${use}`;
    const xWestInside = x(westGate), xEastInside = x(length - eastGate);
    return `<defs><clipPath id="${clipping}"><rect x="10" y="25" width="434" height="33" rx="2"/></clipPath></defs>
      <path d="M12 26h430v28H12Z" fill="#796c50" stroke="#382b23" stroke-width="2"/>
      <path d="M${x(0)} 31H${xWestInside}M${xEastInside} 31H${x(length)}" stroke="#413b2f" stroke-width="8" opacity=".8"/>
      <path d="M${x(0)} 43H${x(length)}" stroke="#b49d77" stroke-width="1"/>
      <g clip-path="url(#${clipping})">
        <rect x="${x(start)}" y="38" width="${x(end) - x(start)}" height="12" rx="2" fill="#889578" fill-opacity=".79" stroke="#373b31"/>
        <path d="M${x(start)} 40H${x(end)}" fill="none" stroke="#ddd5a9" stroke-width="1.5" stroke-dasharray="3 3"/>
        ${[start, end].map(pin => `<circle cx="${x(pin)}" cy="46" r="3" fill="#efe4be" stroke="#494631"/>`).join("")}
      </g>
      ${[0, length].map((post, i) => `<path d="M${x(post)} 44l-4 6h8Z" fill="${[start, end][i] === post ? "#c9db9d" : "#4e392d"}" stroke="#312e24" stroke-width=".6"/>`).join("")}
      <text x="227" y="70" font-family="monospace" font-size="12" text-anchor="middle" fill="#f3e0b4">${span(scale).toLocaleString("en-US")} CM · ${direction(shift).toUpperCase()}</text>`;
  }

  const keys = [
    { id: "scale", x: 19, width: 111 },
    { id: "west", x: 139, width: 68 },
    { id: "east", x: 216, width: 68 },
    { id: "pin", x: 293, width: 125 },
  ];

  function art() {
    if (!active()) return "";
    const carriage = settings();
    const captions = { scale: `1:${carriage.scale}`, west: "WEST", east: "EAST", pin: "SEAT PINS" };
    const q=Settings.get("quality"),clue="98 mm film · 1,470 cm frontage · 30 cm east at zero";
    return `<g id="v_street-carrier" transform="translate(${location.x} ${location.y})" role="img" aria-label="Street carrier, scale 1 to ${carriage.scale}. Shift ${direction(carriage.shift)}. ${clue}."
      data-scale="${carriage.scale}" data-shift="${carriage.shift}">
      <ellipse cx="228" cy="113" rx="217" ry="8" fill="#10110e" opacity=".65"/>
      <path d="M17 2h421l15 71v35H0V73Z" fill="#514738" stroke="#262920" stroke-width="3"/>
      <path d="M12 76H441m-438 29h447" stroke="#7d7254" stroke-width="1.5"/>
      ${q==="low"?"":'<path d="M9 80h435v24H9Z" fill="#352f27" opacity=".5"/><path d="M5 103h437m-427-30v28m422-25v27" stroke="#957c5e" opacity=".46" fill="none"/>'}
      <g id="v_carrier-guide" data-carrier-stamped-reference role="img" aria-label="${clue}">
        <path d="M20 5H434l3 19H17Z" fill="#ad9a6d" stroke="#76664e"/>
        <path d="M142 8v13m155-13v13M24 22h406" stroke="#68543a" opacity=".72"/>
        ${["98 MM FILM","1,470 CM POSTS","30 CM E AT ZERO"].map((v,i)=>`<text x="${[80,220,365][i]}" y="19"
          text-anchor="middle" font-family="monospace" font-size="12" fill="#282920">${v}</text>`).join("")}
      </g>
      ${instrument(carriage, "scene")}
      ${keys.map(({ id, x, width }) => `<g id="v_carrier-${id}"><rect x="${x}" y="82" width="${width}" height="20" rx="3" fill="${id === "pin" && aligned() ? "#495842" : "#45463b"}" stroke="#a79a75"/>
        <text x="${x + width / 2 + (id==="west"?7:id==="east"?-7:0)}" y="96" text-anchor="middle" font-family="monospace" font-size="11" fill="#f5e4b9">${captions[id]}</text>
        ${id==="west"||id==="east"?`<path data-carrier-arrow="${id}" d="M2 5h12m-12 0 4-4M2 5l4 4"
          transform="translate(${id==="west"?x+7:x+width-7} 87) scale(${id==="west"?1:-1} 1)"
          fill="none" stroke="#e8d2a8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"/>`:""}</g>`).join("")}
    </g>`;
  }

  function hotspots(hs) {
    if (!active()) return "";
    const carriage = settings();
    const labels = { scale: `Turn the scale drum. Scale 1 to ${carriage.scale}`, west: `Shift ten centimetres west. Current shift ${direction(carriage.shift)}`,
      east: `Shift ten centimetres east. Current shift ${direction(carriage.shift)}`, pin: "Seat the street carrier pins" };
    return keys.map(({ id, x, width }) => hs(`carrier-${id}`, location.x + x - 2, location.y + 73, width + 4, 34, labels[id], `v_carrier-${id}`)).join("");
  }

  const instructions = () => `Fit the ${film} mm strip over the full ${length.toLocaleString("en-US")} cm street line. The carrier sits ${offset} cm east of the west post at zero. Set the scale drum and bring both end marks onto the posts.`;
  const hints = ["Put the measured street span and the strip in the same unit.", "1,470 cm is 14,700 mm. The film is 98 mm long.", "Choose 1:150 and move the carrier 30 cm west."];

  function cycle() {
    if (!active()) return;
    const index = scales.indexOf(settings().scale);
    update({ scale: scales[(index + 1) % scales.length] });
    AudioM.woodCatch();
  }

  function shiftBy(amount) {
    if (!active()) return;
    update({ shift: Math.max(limits.min, Math.min(limits.max, settings().shift + amount)) });
    AudioM.woodCatch();
  }

  function pin() {
    check(message => { AudioM.error(); Dialogue.say(message); });
  }

  function closeUp(art, controls, respond, close) {
    const initial = settings();
    controls.innerHTML = `<div class="work-inputs two"><label>Print scale<select name="print-scale">
      ${scales.map(scale => `<option value="${scale}">1:${scale}</option>`).join("")}</select></label>
      <label>Carrier shift <output></output><input name="carrier" type="range" min="${limits.min}" max="${limits.max}" step="${limits.step}"></label></div>
      <button class="btn primary small" type="button" data-verify-plate>Pin the street plate</button>`;
    const scale = controls.querySelector("select"), shift = controls.querySelector("input");
    scale.value = initial.scale;
    shift.value = initial.shift;
    function draw() {
      const carriage = settings();
      controls.querySelector("output").textContent = direction(carriage.shift);
      art.innerHTML = SurveyDelivery.paper(`<g transform="translate(40 20) scale(1.28)">
        <text x="227" y="16" font-family="Georgia" font-size="15" fill="#483827" text-anchor="middle">Registration proof · ${film} mm strip</text>
        ${instrument(carriage, "detail")}
        </g>`, `Street carrier. Scale 1 to ${carriage.scale}, ${span(carriage.scale)} centimetres across, shift ${direction(carriage.shift)}.`);
    }
    controls.addEventListener("input", () => {
      update({ scale: Number(scale.value), shift: Number(shift.value) });
      draw();
    });
    controls.querySelector("button").addEventListener("click", () => check(respond, close));
    draw();
  }

  return { active, aligned, art, hotspots, instructions, hints, cycle, west: () => shiftBy(-limits.step),
    east: () => shiftBy(limits.step), pin, closeUp };
})();
