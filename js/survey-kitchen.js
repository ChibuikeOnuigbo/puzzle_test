/* Close-ups of the demonstration scale and the original dinner service. */
const SurveyKitchen = (() => {
  const reserveMass = (bottles, rolls) => 90 + bottles * 420 + rolls * 65;

  function bottle(x, y) {
    return `<g transform="translate(${x} ${y})"><ellipse cy="46" rx="13" ry="5" fill="#221e19" opacity=".7"/>
      <path d="M-6 0h12v11q0 4 5 9v25q-11 7-22 0V20q5-5 5-9Z" fill="url(#scale-milk)" stroke="#514e3f"/>
      <path d="M-7 0q7-3 14 0v5q-7 3-14 0Z" fill="#8e7153"/><path d="M-7 23v17" stroke="#f7eccd" opacity=".55"/>
      <path d="M-11 29q11 4 22 0v8q-11 4-22 0Z" fill="#797b5d" opacity=".92"/></g>`;
  }

  function roll(x, y, i) {
    return `<g transform="translate(${x} ${y}) rotate(${(i % 3 - 1) * 8})"><ellipse cy="13" rx="13" ry="5" fill="#231811" opacity=".56"/>
      <path d="M-13 12q-4-8 6-14 12-6 19 4 7 12-6 12h-13Z" fill="url(#scale-roll)" stroke="#593b29"/>
      <path d="M-7 7q3-6 7-7m0 9q3-6 7-6" fill="none" stroke="#e4b379"/></g>`;
  }

  function drawScale(art, { bottles, rolls, dish, lid, food, reading }) {
    const needle = -85 + Math.max(-31, Math.min(156, reading * .105));
    art.innerHTML = `<svg viewBox="0 0 660 238" role="img" aria-label="Mechanical scale showing ${reading} grams${dish ? " with the covered dish assembly" : ` with ${bottles} bottles and ${rolls} rolls`}">
      <defs>
        <linearGradient id="scale-iron" x2="1" y2="1"><stop stop-color="#9b9d84"/><stop offset=".45" stop-color="#40493e"/><stop offset="1" stop-color="#262d25"/></linearGradient>
        <linearGradient id="scale-milk" x2="1" y2="0"><stop stop-color="#8c9886"/><stop offset=".33" stop-color="#e0d7b5"/><stop offset="1" stop-color="#96916d"/></linearGradient>
        <linearGradient id="scale-roll" x2=".3" y2="1"><stop stop-color="#e1a86c"/><stop offset="1" stop-color="#845432"/></linearGradient>
        <radialGradient id="scale-light"><stop stop-color="#ad8256"/><stop offset="1" stop-color="#47392d"/></radialGradient>
      </defs>
      <rect width="660" height="238" fill="#29261d"/><path d="M0 144H660v94H0Z" fill="url(#scale-light)"/>
      <g stroke="#30281e" opacity=".65"><path d="M0 153h660m-660 29h660m-660 31h660"/><path d="M17 198q143-8 240 5m169-37q100-14 211 0" fill="none"/></g>
      <ellipse cx="328" cy="217" rx="245" ry="14" fill="#21190f" opacity=".69"/>
      <path d="M191 117h278l19 96H172Z" fill="url(#scale-iron)" stroke="#1f2620" stroke-width="3"/>
      <path d="M183 195h293l8 14H175Z" fill="#777963" opacity=".51"/>
      <rect x="179" y="204" width="302" height="11" rx="3" fill="#3a4035" stroke="#272d24"/>
      <circle cx="330" cy="165" r="52" fill="#31332a" stroke="#878264" stroke-width="4"/>
      <circle cx="330" cy="165" r="44" fill="#d9cea7" stroke="#b39c72" stroke-width="2"/>
      ${Array.from({ length: 17 }, (_, i) => `<path d="M330 125v${i % 4 ? 4 : 7}" stroke="#60503a" stroke-width="1.4" transform="rotate(${i * 10 - 85} 330 165)"/>`).join("")}
      <path d="M328 167 330 131l2 36Z" fill="#934431" transform="rotate(${needle} 330 165)"/>
      <circle cx="330" cy="165" r="4" fill="#574831"/>
      <text x="330" y="194" font-family="Georgia" font-size="17" text-anchor="middle" fill="#3a3226">${reading} g</text>
      <path d="M151 108h358l-11 13H162Z" fill="#636b5e" stroke="#292e26" stroke-width="2"/>
      <path d="M151 106q179-15 358 0v3H151Z" fill="#a6a48b"/>
      ${dish ? `<ellipse cx="330" cy="104" rx="76" ry="9" fill="#332b21" opacity=".57"/>
        <path d="M258 88h144q-8 25-72 25t-72-25Z" fill="#929386" stroke="#504c3d"/>
        <ellipse cx="330" cy="88" rx="72" ry="12" fill="#bcab80" stroke="#82765d"/>
        ${food ? `<ellipse cx="330" cy="89" rx="56" ry="8" fill="#75452d"/><path d="M280 89l18-4 11 4 18-6 20 7 19-5 15 5" stroke="#d2a060" stroke-width="2" fill="none"/>` : ""}
        ${lid ? `<path d="M255 86q19-39 75-38 56-1 75 38-71 14-150 0Z" fill="url(#scale-iron)" stroke="#737360" stroke-width="2"/>
          <path d="M272 80q18-26 60-26" stroke="#b1aa8a" stroke-width="3" fill="none" opacity=".74"/><rect x="315" y="45" width="30" height="6" rx="3" fill="#332b23"/>` : ""}`
        : `<path d="M169 97h326l-12 12H179Z" fill="#8e7e5e" stroke="#554735"/>
          ${Array.from({ length: bottles }, (_, i) => bottle(192 + (i % 4) * 29, i < 4 ? 42 : 55)).join("")}
          ${Array.from({ length: rolls }, (_, i) => roll(340 + (i % 7) * 21, i < 7 ? 77 : 87, i)).join("")}`}
    </svg>`;
  }

  function reserve({ art, controls, respond, finish }) {
    let bottles = 0, rolls = 0;
    controls.innerHTML = `<div class="work-inputs two">
      <fieldset><legend>Sealed bottles</legend><div class="work-options">
        <button type="button" class="btn small" data-bottle="-1" aria-label="Remove a bottle">−</button><output name="bottles" aria-live="polite">0</output><button type="button" class="btn small" data-bottle="1" aria-label="Add a bottle">+</button></div></fieldset>
      <fieldset><legend>Reserve rolls</legend><div class="work-options">
        <button type="button" class="btn small" data-roll="-1" aria-label="Remove a roll">−</button><output name="rolls" aria-live="polite">0</output><button type="button" class="btn small" data-roll="1" aria-label="Add a roll">+</button></div></fieldset>
      </div><button type="button" class="btn primary small" data-check-reserve>Keep this reserve tray</button>`;
    function draw() {
      controls.querySelector('[name="bottles"]').textContent = bottles;
      controls.querySelector('[name="rolls"]').textContent = rolls;
      drawScale(art, { bottles, rolls, reading: reserveMass(bottles, rolls) });
    }
    controls.querySelectorAll("[data-bottle], [data-roll]").forEach(button => button.addEventListener("click", () => {
      if (button.dataset.bottle) bottles = Math.max(0, Math.min(8, bottles + Number(button.dataset.bottle)));
      else rolls = Math.max(0, Math.min(14, rolls + Number(button.dataset.roll)));
      AudioM.woodCatch();
      draw();
    }));
    controls.querySelector("[data-check-reserve]").addEventListener("click", () => {
      if (bottles !== 2) return respond("The sealed reserves are still off. Leave out opened bottles, rejects and the two sent back sealed.", true);
      if (rolls !== 3) return respond("Count only unassigned rolls. The board, the samples and the returns are outside this tray.", true);
      finish();
    });
    draw();
  }

  function tare({ art, controls, respond, finish }) {
    let dish = false, lid = true, food = true, tareMass = 0, grossLogged = false;
    controls.innerHTML = `<div class="work-options">
      <button class="btn small" type="button" data-pan="reserve" aria-pressed="true">Reserve tray</button>
      <button class="btn small" type="button" data-pan="dish" aria-pressed="false">Covered dish</button>
      <button class="btn small" type="button" data-lid>Lift the lid</button>
      <button class="btn small" type="button" data-food>Spoon out the food</button></div>
      <div class="work-options"><button type="button" class="btn small" data-zero>Set tare</button>
      <button type="button" class="btn small" data-reset-tare>Clear tare</button>
      <button type="button" class="btn primary small" data-weigh>Log gross weight</button></div>
      <output class="work-reading" aria-live="polite"></output>`;
    const lidButton = controls.querySelector("[data-lid]"), foodButton = controls.querySelector("[data-food]");
    const weighButton = controls.querySelector("[data-weigh]");
    const load = () => dish ? 160 + (lid ? 80 : 0) + (food ? 300 : 0) : reserveMass(2, 3);
    function draw() {
      controls.querySelectorAll("[data-pan]").forEach(button =>
        button.setAttribute("aria-pressed", String(button.dataset.pan === (dish ? "dish" : "reserve"))));
      lidButton.disabled = !dish;
      foodButton.disabled = !dish || lid;
      lidButton.textContent = lid ? "Lift the lid" : "Replace the lid";
      foodButton.textContent = food ? "Spoon out the food" : "Return the food";
      weighButton.textContent = dish ? "Log food weight" : "Log gross weight";
      const reading = load() - tareMass;
      controls.querySelector("output").textContent = `${reading} g · Tare ${tareMass} g · ${grossLogged ? "Gross weight logged" : "Gross weight pending"}`;
      drawScale(art, { bottles: 2, rolls: 3, dish, lid, food, reading });
    }
    controls.querySelectorAll("[data-pan]").forEach(button => button.addEventListener("click", () => {
      dish = button.dataset.pan === "dish";
      tareMass = 0;
      AudioM.woodCatch();
      draw();
    }));
    lidButton.addEventListener("click", () => { lid = !lid; AudioM.woodCatch(); draw(); });
    foodButton.addEventListener("click", () => { food = !food; AudioM.pickup(); draw(); });
    controls.querySelector("[data-zero]").addEventListener("click", () => { tareMass = load(); AudioM.click(); draw(); });
    controls.querySelector("[data-reset-tare]").addEventListener("click", () => { tareMass = 0; AudioM.click(); draw(); });
    weighButton.addEventListener("click", () => {
      if (!dish) {
        if (tareMass) return respond("Use the gross reading. Clear tare to include the tray itself.", true);
        grossLogged = true;
        AudioM.woodCatch();
        respond("Reserve tray logged at 1,125 g. Switch to the dish and weigh the food alone.");
        draw();
        return;
      }
      if (!grossLogged) return respond("Record the loaded reserve tray before the food reading.", true);
      if (lid || !food || tareMass !== 160) return respond("The reading still includes the wrong pieces. Lift the lid, tare the empty dish, then return the food.", true);
      finish();
    });
    draw();
  }

  function service({ art, controls, respond, finish }) {
    const dishes = ["Apples", "Bread", "Stew"];
    const places = [1, 2, 3, 4, 5];
    let dish = "", place = 0;
    controls.innerHTML = `<fieldset><legend>Carry from the sideboard</legend><div class="work-options">
      ${dishes.map(item => `<button class="btn small" type="button" data-meal="${item}" aria-pressed="false">${item}</button>`).join("")}</div></fieldset>
      <fieldset><legend>Set down at</legend><div class="work-options">
      ${places.map(p => `<button class="btn small" type="button" data-setting="${p}" aria-pressed="false">Place ${p}</button>`).join("")}</div></fieldset>
      <button class="btn small primary" type="button" data-log-service>Confirm the serving</button>`;
    function draw() {
      art.innerHTML = `<svg viewBox="0 0 660 222" role="img" aria-label="Plan of five settings. The first four have pale porcelain. The fifth has a dark tin stand.${place ? ` ${dish} is at place ${place}.` : ""}">
        <defs><linearGradient id="service-paper" x2="1" y2="1"><stop stop-color="#e8d6a9"/><stop offset="1" stop-color="#ad8c65"/></linearGradient></defs>
        <path d="M14 13 644 8l-4 192-16 15L18 208Z" fill="url(#service-paper)" stroke="#705236"/>
        <path d="M42 70h579v111H42Z" fill="#634831" stroke="#442f22" stroke-width="4"/>
        <path d="M43 96h577v32H43Z" fill="#7e4638"/><path d="M47 100h564m-561 21h556" stroke="#a77855" opacity=".62"/>
        <text x="43" y="48" fill="#4d3929" font-size="23" font-family="Georgia">Serving slip · quiet setting</text>
        ${places.map((p, index) => `<g transform="translate(${104 + index * 112} 126)">
          <ellipse cy="3" rx="33" ry="29" fill="#2c221b" opacity=".63"/>
          <circle r="28" fill="${p === 5 ? "#777967" : "#d4c5a2"}" stroke="${p === 5 ? "#b8baa5" : "#988a6a"}" stroke-width="2.5"/>
          <circle r="20" fill="${p === 5 ? "#676959" : "#e0d3b1"}" stroke="${p === 5 ? "#959788" : "#bbab87"}"/>
          <path d="M-38-15v34m-4-34v10m8-10v10m70-10v35" stroke="#c0ad8b" stroke-width="2.5" fill="none"/>
          ${p === place ? `<ellipse rx="22" ry="14" fill="#845134" stroke="#edd5a5"/><text y="5" text-anchor="middle" fill="#fff0c8" font-size="12">${dish}</text>` : ""}
          <text y="45" text-anchor="middle" font-size="15" fill="#e8d6a7">${p}</text>
        </g>`).join("")}
        <text x="530" y="199" font-family="Georgia" font-size="16" fill="#493725">M. · No clatter</text>
      </svg>`;
    }
    controls.querySelectorAll("[data-meal]").forEach(button => button.addEventListener("click", () => {
      dish = button.dataset.meal;
      place = 0;
      controls.querySelectorAll("[data-meal]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      controls.querySelectorAll("[data-setting]").forEach(item => item.setAttribute("aria-pressed", "false"));
      AudioM.pickup();
      respond(`Carrying ${dish.toLowerCase()}. Choose a setting.`);
      draw();
    }));
    controls.querySelectorAll("[data-setting]").forEach(button => button.addEventListener("click", () => {
      if (!dish) return respond("Take a dish from the sideboard first.");
      place = Number(button.dataset.setting);
      controls.querySelectorAll("[data-setting]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      if (place === 5) AudioM.woodCatch();
      else AudioM.glassImpact();
      respond(place === 5 ? "A dull tap in the tin. It hardly shows on the strip." : "The porcelain rings clearly enough to hear at the recorder.");
      draw();
    }));
    controls.querySelector("[data-log-service]").addEventListener("click", () => {
      if (dish !== "Stew" || place !== 5) return respond("Match the slip's dish and the quiet stand. Read where bread and apples were already served.", true);
      finish();
    });
    draw();
  }

  return { scale: context => (context.index === 0 ? reserve : tare)(context), service };
})();
