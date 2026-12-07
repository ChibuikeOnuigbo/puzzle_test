/* HOUSE 17 — FX layer: realistic moving lights (cones, slanted pools, motes),
   smart flies, real rain, cobwebs and spiders. All hand authored, no canvas. */
"use strict";

const FX = (() => {
  const NS = "http://www.w3.org/2000/svg";
  let raf = null, last = 0;
  let svgEl = null, rect = null;
  let motes = [], flies = [];
  let pointer = { x: -9999, y: -9999, active: false };

  /* ---------------- tiny svg builder ---------------- */
  function mk(name, attrs, parent) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------------- light definitions per room ----------------
     Every light is a cone (slanted trapezium meeting near the source,
     widening to the floor), a floor pool (slanted parallelogram), and a
     cluster of drifting motes. No oval light shapes anywhere. */
  const LIGHTS = {
    porch: [
      { fixture: "porch-coach", src: [480, 320], floorY: 552, spread: [380, 600], color: "#e8a04c",
        cone: [[470, 332], [490, 332], [566, 552], [392, 552]],
        pool: [[376, 552], [580, 552], [560, 576], [396, 576]], op: 0.16, poolOp: 0.22, motes: 12 },
    ],
    hallway: [
      { fixture: "hall-table-lamp", src: [720, 396], floorY: 560, spread: [560, 900], color: "#e8a04c",
        cone: [[706, 382], [736, 382], [820, 566], [600, 566]],
        pool: [[600, 566], [820, 566], [800, 592], [622, 592]], op: 0.14, poolOp: 0.2, motes: 14,
        when: () => State.flag("hallLampOn") === true },
    ],
    kitchen: [
      { fixture: "kitchen-pendant", src: [640, 96], floorY: 500, spread: [360, 940], color: "#e8a04c",
        cone: [[624, 96], [656, 96], [740, 500], [540, 500]],
        pool: [[540, 500], [740, 500], [720, 528], [560, 528]], op: 0.16, poolOp: 0.22, motes: 16 },
      // moon shaft from the window over the sink, drifting with a cloud shadow
      { src: [640, 160], floorY: 470, spread: [470, 810], color: "#9cc3dc",
        cone: [[608, 152], [672, 152], [760, 470], [520, 470]],
        pool: [[520, 478], [760, 478], [740, 506], [540, 506]], op: 0.1, poolOp: 0.14, motes: 16,
        shadow: { pts: [[560, 478], [720, 478], [710, 506], [570, 506]], drift: 22 , core: false} },
    ],
    diningroom: [
      { fixture: "dining-pendant", src: [516, 130], floorY: 560, spread: [236, 816], color: "#e8c87a",
        cone: [[500, 128], [532, 128], [636, 560], [396, 560]],
        pool: [[396, 560], [636, 560], [612, 588], [420, 588]], op: 0.14, poolOp: 0.2, motes: 14 },
      // dawn window: a slanted shaft of cold light, with a drifting curtain shadow
      { src: [220, 192], floorY: 560, spread: [60, 380], color: "#9fb0c2",
        cone: [[150, 192], [290, 192], [382, 560], [42, 560]],
        pool: [[42, 560], [382, 560], [358, 590], [66, 590]], op: 0.11, poolOp: 0.15, motes: 16,
        shadow: { pts: [[180, 560], [340, 560], [330, 592], [190, 592]], drift: 26 , core: false} },
    ],
    study: [
      { fixture: "study-table-lamp", src: [456, 381], floorY: 560, spread: [320, 610], color: "#e8a04c",
        cone: [[447, 381], [465, 381], [577, 566], [346, 566]],
        pool: [[346, 566], [577, 566], [557, 590], [362, 590]], op: 0.15, poolOp: 0.2, motes: 12,
        when: () => State.flag("studyLampOn") !== false },
    ],
    landing: [
      { src: [650, 130], floorY: 492, spread: [430, 900], color: "#f2e3b8",
        cone: [[632, 128], [668, 128], [760, 500], [540, 500]],
        pool: [[540, 500], [760, 500], [742, 528], [558, 528]], op: 0.12, poolOp: 0.16, motes: 12 , core: false},
    ],
    gallery: [
      { src: [660, 150], floorY: 470, spread: [470, 860], color: "#9cc3dc",
        cone: [[600, 150], [720, 150], [800, 470], [520, 470]],
        pool: [[520, 476], [800, 476], [780, 504], [540, 504]], op: 0.09, poolOp: 0.12, motes: 10, core: false },
      { src: [1060, 476], floorY: 520, spread: [940, 1200], color: "#e8c87a",
        cone: [[1000, 476], [1120, 476], [1180, 560], [960, 560]],
        pool: [[960, 560], [1180, 560], [1160, 586], [980, 586]], op: 0.08, poolOp: 0.1, motes: 6, core: false },
    ],
    childroom: [
      { src: [1010, 120], floorY: 500, spread: [780, 1230], color: "#7fa8c9",
        cone: [[996, 118], [1024, 118], [1090, 500], [930, 500]],
        pool: [[930, 500], [1090, 500], [1070, 526], [950, 526]], op: 0.08, poolOp: 0.1, motes: 8, core: false },
    ],
    mobench: [
      { fixture: "margin-pendant", src:[599,140], floorY:582, spread:[328,865], color:"#ebaf70",
        cone:[[579,140],[619,140],[864,582],[337,582]], pool:[[337,582],[864,582],[833,618],[368,618]], op:.24,poolOp:.23,motes:14 },
    ],
    servicepassage: [
      { fixture:"service-pendant", src: [580,111], floorY: 568, spread: [390, 745], color: "#e7bc86",
        cone: [[556, 113], [604, 113], [747, 569], [382, 569]],
        pool: [[385, 569], [747, 569], [792, 602], [354, 602]], op: .12, poolOp: .15, motes: 11 },
    ],
    frontbedroom: [
      { src: [986, 285], floorY: 570, spread: [630, 1130], color: "#9cabbf",
        cone: [[911, 297], [1051, 297], [1061, 563], [688, 583]],
        pool: [[688, 583], [1061, 563], [1096, 597], [648, 628]],
        op: .07, poolOp: .09, motes: 5, core: false },
    ],
    westbedroom: [
      { src: [992, 285], floorY: 554, spread: [766, 1170], color: "#9ab4c3",
        cone: [[946, 291], [1077, 291], [1169, 549], [781, 557]],
        pool: [[781, 557], [1169, 549], [1215, 588], [760, 597]],
        op: .06, poolOp: .08, motes: 5, core: false },
    ],
    basement: [
      { fixture: "basement-pendant", src: [640, 126], floorY: 500, spread: [300, 980], color: "#e8a04c",
        cone: [[624, 126], [656, 126], [740, 500], [540, 500]],
        pool: [[540, 500], [740, 500], [720, 528], [560, 528]], op: 0.13, poolOp: 0.18, motes: 12,
        when: () => !!State.flag("basementPower") },
      // the open hatch above: daylight shaft falling down into the dark
      { src: [130, 0], floorY: 500, spread: [60, 220], color: "#a8c8da",
        cone: [[60, 0], [220, 0], [300, 500], [0, 500]],
        pool: [[0, 500], [300, 500], [286, 528], [16, 528]], op: 0.1, poolOp: 0.14, motes: 18 , core: false},
    ],
    memory: [
      { src: [640, 158], floorY: 500, spread: [360, 940], color: "#e8a04c",
        cone: [[624, 158], [656, 158], [740, 500], [540, 500]],
        pool: [[540, 500], [740, 500], [720, 528], [560, 528]], op: 0.12, poolOp: 0.18, motes: 12 },
    ],
    attic: [],
    bathroom: [
      { src: [1012, 152], floorY: 600, spread: [780, 1180], color: "#a8c8da",
        cone: [[880, 190], [1080, 190], [1180, 600], [780, 600]],
        pool: [[780, 600], [1180, 600], [1150, 632], [812, 632]], op: 0.07, poolOp: 0.09, motes: 8, core: false },
      { src: [40, 470], floorY: 560, spread: [0, 260], color: "#9cc3dc",
        cone: [[0, 470], [80, 470], [220, 560], [0, 560]],
        pool: [[0, 560], [220, 560], [200, 584], [0, 584]], op: 0.05, poolOp: 0.06, motes: 4, core: false },
    ],
    conservatory: [
      { src: [985, 84], floorY: 560, spread: [760, 1210], color: "#a8c8da",
        cone: [[972, 86], [1000, 86], [1110, 566], [860, 566]],
        pool: [[860, 566], [1110, 566], [1090, 596], [884, 596]], op: 0.08, poolOp: 0.1, motes: 10 , core: false},
    ],
  };

  /* Fly populations persist as rooms render again. */
  const FLY_ROOMS = { hallway: 0.85, kitchen: 0.9, diningroom: 1.0, attic: 0.7, basement: 0.75, study: 0.5, childroom: 0.4, porch: 0.3, conservatory: 0.55, gallery: 0.5, bathroom: 0.3,
    servicepassage: 1, frontbedroom: .52, westbedroom: .45 };
  const FLY_COUNTS = {
    diningroom: [32, 44], kitchen: [70, 95], attic: [55, 80], basement: [50, 75],
    hallway: [40, 64], study: [30, 46], conservatory: [30, 46], childroom: [24, 36], porch: [18, 28], gallery: [24, 36], bathroom: [16, 26],
    servicepassage: [22, 34], frontbedroom: [8, 14], westbedroom: [8, 14],
  };
  /* Every room rolls its own fly population ONCE per session: a quarter of
     rooms come out nearly empty, a third moderate, the rest swarming. Two
     playthroughs of the same house never smell quite the same. */
  const flyRoll = {};
  function flyMultiplier(room) {
    if (flyRoll[room] == null) {
      const r = Math.random();
      flyRoll[room] = room === "diningroom"
        ? rnd(.85, 1.1)
        : r < 0.25 ? rnd(0.08, 0.25) : r < 0.6 ? rnd(0.35, 0.7) : rnd(0.9, 1.4);
    }
    return flyRoll[room];
  }

  const FLY_ATTRACTORS = {
    servicepassage: [{ x: 496, y: 470 }],
    diningroom: [{ x: 490, y: 603 }],
    bathroom: [
      { x: 660, y: 450 },    // the warm still water
    ],
    conservatory: [
      { x: 1120, y: 556 },   // the gramophone, still warm
      { x: 640, y: 560 },    // the iron bench
    ],
  };

  /* persistent fly populations, one per room */
  const flyStore = {};

  function lightLayer(spec, i) {
    const quality = Settings.get("quality"), moving = AnimReg.on("roomLights");
    const g = mk("g", { class: "fx-light", "data-fx": "light" });
    const [sx,sy] = spec.src, named = !!spec.fixture;
    if (named) g.setAttribute("data-fixture-beam", spec.fixture);
    const conePoints = spec.cone.map(([x,y],i) => named && i<2 ? [sx+(i?1:-1)*Math.abs(spec.cone[1][0]-spec.cone[0][0])*.5,sy] : [x,y]);
    const points = ps => ps.map(p => p.join(",")).join(" ");
    const clipId = "fx-light-clip"+i;
    const clip = mk("clipPath",{id:clipId,clipPathUnits:"userSpaceOnUse"},g);
    const dustBounds=mk("polygon",{points:points(conePoints)},clip);
    const fl = quality === "low" ? "none" : "url(#house-cone-soft)";
    const gradId = "fxcone" + i;
    const poolId = "fxpool" + i;

    const cg = mk("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "0", y2: "1" });
    mk("stop", { offset: "0", "stop-color": spec.color, "stop-opacity": "0.85" }, cg);
    mk("stop", { offset: "0.5", "stop-color": spec.color, "stop-opacity": "0.32" }, cg);
    mk("stop", { offset: "1", "stop-color": spec.color, "stop-opacity": "0" }, cg);
    g.appendChild(cg);

    const pg = mk("radialGradient", { id: poolId, cx: ".5", cy: ".46", r: ".5" });
    mk("stop", { offset: "0", "stop-color": spec.color, "stop-opacity": "0.9" }, pg);
    mk("stop", { offset: "0.53", "stop-color": spec.color, "stop-opacity": "0.5" }, pg);
    mk("stop", { offset: "1", "stop-color": spec.color, "stop-opacity": "0" }, pg);
    g.appendChild(pg);

    // the beam: slanted trapezium, softened, breathing and drifting
    const cone = mk("polygon", {
      points: points(conePoints), "data-beam-cone": "",
      fill: "url(#" + gradId + ")", filter: fl, opacity: spec.op, "mix-blend-mode": "screen",
    }, g);
    if (moving) {
      mk("animate", { attributeName: "opacity", values: `${spec.op};${spec.op * 0.72};${spec.op * 0.9};${spec.op}`, dur: `${rnd(4, 8)}s`, repeatCount: "indefinite" }, cone);
      if (!named) mk("animateTransform", { attributeName: "transform", type: "translate", values: "0,0;-6,0;0,0;6,0;0,0", dur: "14s", repeatCount: "indefinite" }, cone);
      else if (quality === "high") {
        const sway = d => points(conePoints.map(([x,y],j)=>[x+(j>1?d:0),y]));
        const ease={attributeName:"points",values:[0,-6,0,6,0].map(sway).join(";"),dur:"13s",repeatCount:"indefinite"};
        for(const element of [cone,dustBounds]) mk("animate",ease,element);
      }
    }

    // the floor pool: slanted parallelogram, never an oval
    const pool = mk("polygon", {
      points: spec.pool.map(p => p.join(",")).join(" "),
      fill: "url(#" + poolId + ")", filter: quality === "low" ? "none" : "url(#house-cone-soft)", opacity: spec.poolOp, "mix-blend-mode": "screen",
    }, g);
    if (moving) mk("animate", { attributeName: "opacity", values: `${spec.poolOp};${spec.poolOp * 0.7};${spec.poolOp}`, dur: `${rnd(5, 9)}s`, repeatCount: "indefinite" }, pool);

    // an object shadow that slowly slides across the light: keeps the room breathing
    if (spec.shadow) {
      const sh = mk("polygon", {
        points: spec.shadow.pts.map(p => p.join(",")).join(" "),
        fill: "#0a0c10", filter: "url(#fxblur8)", opacity: 0.22,
      }, g);
      const d = spec.shadow.drift || 20;
      if (moving) mk("animateTransform", { attributeName: "transform", type: "translate", values: `0,0;${d},0;0,0;-${d},0;0,0`, dur: `${rnd(11, 18)}s`, repeatCount: "indefinite" }, sh);
    }

    // a small bright core near the source (small slanted quad, not a circle).
    // window lights pass core:false: moonlight has no fixture to glow from.
    if (spec.core === false) return g;
    const core = mk("polygon", {
      points: `${spec.src[0] - 5},${spec.src[1] - 4} ${spec.src[0] + 5},${spec.src[1] - 4} ${spec.src[0] + 4},${spec.src[1] + 5} ${spec.src[0] - 4},${spec.src[1] + 5}`,
      fill: "#ffd894", filter: quality === "low" ? "none" : "url(#house-core-soft)", opacity: 0.68,
    }, g);
    if (moving) mk("animate", { attributeName: "opacity", values: "0.55;0.42;0.52;0.55", dur: `${rnd(3, 6)}s`, repeatCount: "indefinite" }, core);

    // drifting dust motes inside the beam
    const n = AnimReg.on("motes") && quality !== "low" ? Math.max(1, Math.round((spec.motes || 10)*(quality === "medium" ? .35 : 1))) : 0;
    const dust = mk("g",{"clip-path":"url(#"+clipId+")","data-light-dust":""},g);
    for (let k = 0; k < n; k++) {
      const height = rnd(.08,.96), ray = rnd(.09,.91);
      const [a,b,c,d] = conePoints, blend=(v,w,t)=>v+(w-v)*t;
      const mx = blend(blend(a[0],d[0],height),blend(b[0],c[0],height),ray),
        my = blend(blend(a[1],d[1],height),blend(b[1],c[1],height),ray), o = rnd(.25,.56);
      const m = mk("circle", {
        class: "fx-mote", cx: mx, cy: my,
        r: rnd(0.7, 1.5), fill: spec.color, opacity: o,
      }, dust);
      motes.push({
        el: m, x0: mx, y0: my, x: mx, y: my, paintedX: String(mx), paintedY: String(my),
        ph: rnd(0, Math.PI * 2), sp: rnd(0.12, 0.34), amp: rnd(3, 8), up: rnd(0.08, 0.2), o,
      });
    }
    return g;
  }

  function mountedLights() {
    const fixtures = Array.from(svgEl.querySelectorAll('[data-fixture-spill][data-fixture-on="true"]'));
    return fixtures.slice(0,3).flatMap(fixture=>{
      const [x,y]=fixture.dataset.emitter.split(",").map(Number),
        [cx,floor,spread]=fixture.dataset.fixtureSpill.split(",").map(Number);
      if (![x,y,cx,floor,spread].every(Number.isFinite)||floor<=y||spread<24||spread>600) return [];
      return [{fixture:fixture.dataset.fixture,src:[x,y],color:"#dfad78",op:.132,poolOp:.16,motes:9,
        cone:[[x-13,y],[x+13,y],[cx+spread,floor],[cx-spread,floor]],
        pool:[[cx-spread,floor],[cx+spread,floor],[cx+spread-26,floor+25],[cx-spread+26,floor+25]]}];
    });
  }

  function buildLights(room) {
    const root = svgEl.querySelector("#fx-lights");
    const fixed = LIGHTS[room] || [], added = mountedLights().filter(spec=>!fixed.some(s=>s.fixture===spec.fixture));
    [...fixed,...added].forEach((spec, i) => {
      if (spec.when && !spec.when()) return;
      if (spec.fixture && !svgEl.querySelector('[data-fixture="'+spec.fixture+'"][data-fixture-on="true"]')) return;
      root.appendChild(lightLayer(spec, i));
    });
  }

  /* ---------------- smart flies (persistent per room) ---------------- */
  function buildFlyState(room) {
    const specs = (LIGHTS[room] || []).map(s => ({ x: s.src[0], y: s.src[1] }));
    // blood / night light / "concentration" attractors: mirror hollow + any blood wall
    if (room === "hallway") {
      if (State.flag("mirrorShattered") || State.flag("mirrorCracked")) specs.push({ x: 720, y: 256 });
      if (State.flag("mirrorBlood")) specs.push({ x: 460, y: 300 });
    }
    specs.push(...(FLY_ATTRACTORS[room] || []));
    if (!specs.length) specs.push({ x: 640, y: 200 });
    const base = (FLY_COUNTS[room] || [20, 30]);
    const count = Math.max(4, Math.round((base[0] + rnd(0, base[1] - base[0])) * flyMultiplier(room)));
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: rnd(80, 1200), y: rnd(120, 520),
        vx: rnd(-0.4, 0.4), vy: rnd(-0.4, 0.4),
        ph: rnd(0, Math.PI * 2), r: rnd(0.9, 1.6),
        attract: specs[Math.floor(rnd(0, specs.length))],
        straggler: Math.random() < 0.22,
      });
    }
    return data;
  }

  function spawnFlies(room) {
    if (!AnimReg.on("roomFlies")) { flies = []; return; }
    const group = svgEl.querySelector("#fx-flies");
    if (!flyStore[room]) {
      flyStore[room] = Math.random() < (FLY_ROOMS[room] || 0) ? buildFlyState(room) : [];
    }
    const data = flyStore[room];
    flies = data.map(f => {
      const el = mk("circle", { class: "fx-fly", cx: f.x, cy: f.y, r: f.r, fill: "#0c0a08", opacity: 0.55 }, group);
      el.style.animationDuration = rnd(0.35, 0.95).toFixed(2) + "s";
      f.el = el;
      // Each render installs a new circle; its coordinates may initially
      // have more precision than the last visible animation frame.
      f.paintedX = String(f.x);
      f.paintedY = String(f.y);
      return f;
    });
  }

  /* ---------------- cobwebs + spiders ---------------- */
  function buildCobwebs(room) {
    const group = svgEl.querySelector("#fx-cobwebs");
    const web = (x, y, s) => {
      const g = mk("g", { class: "fx-web", opacity: 0.16 });
      mk("path", { d: `M${x},${y} q${-s},${s * 0.4} ${-s * 1.2},${s} M${x},${y} q${s},${s * 0.4} ${s * 1.2},${s}`, fill: "none", stroke: "#cfc9bc", "stroke-width": 0.8 }, g);
      mk("path", { d: `M${x - s * 0.5},${y + s * 0.42} q${s * 0.2},${s * 0.2} ${s * 0.5},0 M${x - s * 0.9},${y + s * 0.75} q${s * 0.3},${s * 0.2} ${s * 0.6},0`, fill: "none", stroke: "#cfc9bc", "stroke-width": 0.7 }, g);
      return g;
    };
    const spider = (x, y) => {
      const g = mk("g", { class: "fx-spider" });
      const inner = mk("g", {}, g);
      mk("ellipse", { cx: x, cy: y, rx: 2.4, ry: 1.7, fill: "#171210" }, inner);
      mk("circle", { cx: x, cy: y - 1.7, r: 1.1, fill: "#0c0a08" }, inner);
      for (let i = 0; i < 4; i++) {
        const dx = (i % 2 ? 1 : -1) * 2.6, dy = (i < 2 ? -1 : 1) * 2;
        mk("line", { x1: x + dx * 0.3, y1: y + dy * 0.3, x2: x + dx, y2: y + dy, stroke: "#171210", "stroke-width": 0.7 }, inner);
      }
      if (!Settings.get("reducedMotion")) {
        const a = mk("animateTransform", { attributeName: "transform", type: "translate", values: "0,0;2,2;0,0", dur: `${rnd(3, 6)}s`, repeatCount: "indefinite" }, inner);
      }
      return g;
    };
    if (room === "landing" && State.flag("closetOpen")) {
      group.appendChild(web(980, 200, 40));
      group.appendChild(web(1020, 260, 30));
      group.appendChild(spider(990, 235));
    }
    if (room === "attic") { group.appendChild(web(180, 240, 70)); group.appendChild(web(360, 200, 50)); group.appendChild(spider(210, 300)); }
    if (room === "basement") { group.appendChild(web(70, 120, 60)); group.appendChild(web(240, 90, 44)); group.appendChild(spider(90, 150)); }
  }

  /* ---------------- mount / unmount ---------------- */
  function apply(holder, room) {
    svgEl = holder.querySelector("svg");
    if (!svgEl) { teardown(); return; }
    rect = svgEl.getBoundingClientRect();
    for (const fly of flies) fly.el = null;
    motes = []; flies = [];

    let fx = svgEl.querySelector("#fx-root");
    if (!fx) {
      fx = mk("g", { id: "fx-root", "pointer-events": "none" });
      const hs = svgEl.querySelector("#hotspots");
      if (hs) svgEl.insertBefore(fx, hs); else svgEl.appendChild(fx);
    }
    fx.innerHTML = "";
    mk("g", { id: "fx-lights" }, fx);
    mk("g", { id: "fx-cobwebs" }, fx);
    mk("g", { id: "fx-flies" }, fx);

    const quality=Settings.get("quality");
    if (((LIGHTS[room] || []).length || svgEl.querySelector("[data-fixture-spill]")) && quality !== "low") {
      const defs=mk("defs",{},fx);
      for (const [id,std] of [["house-cone-soft",quality==="high"?5.6:1.8],["house-core-soft",quality==="high"?2.3:1.2]]) {
        const f=mk("filter",{id,x:"-24%",y:"-25%",width:"148%",height:"150%"},defs);
        mk("feGaussianBlur",{stdDeviation:std},f);
      }
    }
    buildLights(room);
    buildCobwebs(room);
    spawnFlies(room);

    // room label text: hidden unless the surveyor's lens is found and switched on.
    // The toggle is a body class so the CSS cascade (not inline styles) decides.
    syncLabels();

    syncLoop();
  }

  /* ---------------- animation loop ---------------- */
  function stop() {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
  }
  function syncLoop() {
    if (!motes.length && !flies.length) { stop(); return; }
    if (raf !== null) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function paintParticle(particle) {
    const x = particle.x.toFixed(1), y = particle.y.toFixed(1);
    if (x !== particle.paintedX) {
      particle.el.setAttribute("cx", x);
      particle.paintedX = x;
    }
    if (y !== particle.paintedY) {
      particle.el.setAttribute("cy", y);
      particle.paintedY = y;
    }
  }
  let fxFrame = 0;
  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(40, t - last) / 16.6; last = t;
    fxFrame++;
    const half = fxFrame & 1;

    // local pointer coords inside the scaled svg
    let px = -9999, py = -9999;
    if (pointer.active && rect) {
      const sx = 1280 / rect.width, sy = 720 / rect.height;
      px = (pointer.x - rect.left) * sx; py = (pointer.y - rect.top) * sy;
    }

    // Keep the alternating halves, without scanning the inactive half.
    for (let mi = half; mi < motes.length; mi += 2) {
      const m = motes[mi];
      m.ph += 0.008 * dt; m.y -= m.up * dt;
      m.x = m.x0 + Math.sin(m.ph) * m.amp;
      if (m.y < m.y0 - 40) { m.y = m.y0; m.x0 = m.x; m.ph = rnd(0, Math.PI * 2); }
      paintParticle(m);
    }

    for (let fi = half; fi < flies.length; fi += 2) {
      const f = flies[fi];
      // wander
      f.ph += 0.05 * dt;
      f.vx += Math.sin(f.ph) * 0.02; f.vy += Math.cos(f.ph * 0.7) * 0.02;
      f.vx *= 0.96; f.vy *= 0.96;

      // attract toward light / blood / night light unless it is a straggler
      if (!f.straggler && f.attract) {
        f.vx += (f.attract.x - f.x) * 0.0016 * dt;
        f.vy += (f.attract.y - f.y) * 0.0016 * dt;
      } else if (f.straggler) {
        f.vx += Math.sin(f.ph * 0.5) * 0.03;
      }

      // avoid the cursor
      const dxc = f.x - px, dyc = f.y - py, d2 = dxc * dxc + dyc * dyc;
      if (px > -999 && d2 < 110 * 110 && d2 > 0.01) {
        const d = Math.sqrt(d2), push = (110 - d) * 0.09 * dt;
        f.vx += (dxc / d) * push; f.vy += (dyc / d) * push;
      }

      // speed clamp
      const sp = Math.hypot(f.vx, f.vy);
      const max = f.straggler ? 1.6 : 1.1;
      if (sp > max) { f.vx = f.vx / sp * max; f.vy = f.vy / sp * max; }

      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.x < 30) f.vx += 0.15; if (f.x > 1250) f.vx -= 0.15;
      if (f.y < 60) f.vy += 0.15; if (f.y > 660) f.vy -= 0.15;
      paintParticle(f);
    }
  }

  function trackPointer() {
    window.addEventListener("pointermove", e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });
    window.addEventListener("pointerdown", e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });
    window.addEventListener("resize", () => { if (svgEl) rect = svgEl.getBoundingClientRect(); });
  }

  function syncLabels() {
    document.body.classList.toggle("labels-on", !!Settings.get("labelsOn"));
  }
  function labelsOn(on) {
    Settings.set("labelsOn", !!on);
    syncLabels();
  }

  function teardown() {
    stop();
    svgEl = null;
    rect = null;
    for (const fly of flies) fly.el = null;
    motes = [];
    flies = [];
  }

  return { apply, teardown, trackPointer, labelsOn, _flyMult: (r) => flyMultiplier(r) };
})();
