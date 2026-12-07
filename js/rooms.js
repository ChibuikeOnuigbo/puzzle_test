/* HOUSE 17 — rooms: hand-authored SVG scenes + hotspot definitions.
   Visual bounds ≠ interaction bounds: every hotspot rect is deliberately larger than its visual. */
"use strict";

const Rooms = (() => {

  /* ---------- shared SVG snippets ---------- */
  const DEFS = `
  <defs>
    <linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3d332a"/><stop offset="1" stop-color="#2c241d"/>
    </linearGradient>
    <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#241b14"/><stop offset="1" stop-color="#17110c"/>
    </linearGradient>
    <linearGradient id="nightg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#141b26"/><stop offset="1" stop-color="#1d2733"/>
    </linearGradient>
    <radialGradient id="lampglow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#e8a04c" stop-opacity="0.55"/><stop offset="1" stop-color="#e8a04c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="coldglow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#7fa8c9" stop-opacity="0.4"/><stop offset="1" stop-color="#7fa8c9" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="woodg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a3826"/><stop offset="1" stop-color="#33261a"/>
    </linearGradient>
    <linearGradient id="metalg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a4d50"/><stop offset="1" stop-color="#2e3134"/>
    </linearGradient>
    <!-- soft blur bank for the FX light system: no hard vector edges on light -->
    <filter id="fxblur1"><feGaussianBlur stdDeviation="1"/></filter>
    <filter id="fxblur2"><feGaussianBlur stdDeviation="2"/></filter>
    <radialGradient id="moonglow">
      <stop offset="0" stop-color="#cfd5da" stop-opacity="0.16"/>
      <stop offset="0.55" stop-color="#cfd5da" stop-opacity="0.05"/>
      <stop offset="1" stop-color="#cfd5da" stop-opacity="0"/>
    </radialGradient>
    <filter id="fxblur4"><feGaussianBlur stdDeviation="4"/></filter>
    <filter id="fxblur8"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="fxblur10"><feGaussianBlur stdDeviation="10"/></filter>
  </defs>`;

  const hs = (id, x, y, w, h, label, target) =>
    `<rect class="hotspot" data-hs="${id}" ${target ? `data-target="${target}"` : ""} data-label="${label}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;

  function propDrawer(id) {
    const moving = RoomArt.consume(id);
    return { id, open: !!State.flag(id), moving: moving && quality() !== "low" };
  }

  /* should this ambient animation play? Honours the per-object registry
     (Settings -> Reduced motion -> Customize); falls back to the master
     reduced-motion switch when the registry is unavailable. Gameplay motion
     never calls this. */
  const animOn = id => (typeof AnimReg !== "undefined")
    ? AnimReg.on(id)
    : !Settings.get("reducedMotion");

  const clockFace = (cx, cy, r, hourDeg, minDeg, faceCol = "#d8c9a8") => `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${faceCol}" stroke="#221c16" stroke-width="${r * 0.08}"/>
    ${[0,90,180,270].map(a => `<line x1="${cx + Math.sin(a * Math.PI / 180) * r * 0.82}" y1="${cy - Math.cos(a * Math.PI / 180) * r * 0.82}" x2="${cx + Math.sin(a * Math.PI / 180) * r * 0.7}" y2="${cy - Math.cos(a * Math.PI / 180) * r * 0.7}" stroke="#221c16" stroke-width="${Math.max(1, r * 0.05)}"/>`).join("")}
    <line x1="${cx}" y1="${cy}" x2="${cx + Math.sin(hourDeg * Math.PI / 180) * r * 0.45}" y2="${cy - Math.cos(hourDeg * Math.PI / 180) * r * 0.45}" stroke="#221c16" stroke-width="${Math.max(1.5, r * 0.07)}" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${cx + Math.sin(minDeg * Math.PI / 180) * r * 0.68}" y2="${cy - Math.cos(minDeg * Math.PI / 180) * r * 0.68}" stroke="#221c16" stroke-width="${Math.max(1, r * 0.045)}" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="${Math.max(1.5, r * 0.06)}" fill="#221c16"/>`;
  // 8:17 → hour ≈ 248.5°, minute = 102°
  const CLOCK_817 = (cx, cy, r, col) => clockFace(cx, cy, r, 248, 102, col);

  const surveyMark = (x, y, scale, ink = "#615c46") => `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${ink}" stroke-width="2.1">
    <path d="M-12 -10h24v21h-24Z M-9 3v-7l9-6 9 6v7M-2 3v-6h4v6M-9 7H9"/>
  </g>`;

  const inspectionPlate = count => `
    <rect x="470" y="200" width="150" height="110" fill="#221a12" stroke="#4a3826" stroke-width="7"/>
    <rect x="481" y="210" width="128" height="90" fill="#b7a98c"/>
    <path d="M490 218h110v53H490Z" fill="#968d75"/>
    <path d="M500 267v-25l45-18 43 18v25Z" fill="#746953" stroke="#564a3b" stroke-width="2"/>
    <path d="M500 244l45-20 43 20M538 268v-16h13v16m-39-20h10v10h-10Zm58 0h10v10h-10Z" fill="none" stroke="#c9b590" stroke-width="1.8"/>
    <path d="M496 275h105M496 293h105" stroke="#7b705b" stroke-width="1" opacity=".57"/>
    ${[527, 549, 571, 593].map(x => `<g data-inspection-stamp>${surveyMark(x, 284, .61)}</g>`).join("")}
    ${count === 5 ? `<g data-inspection-stamp="test" transform="rotate(-11 503 283)">${surveyMark(503, 283, .79, "#903c32")}</g>` : ""}`;
  function typewriter(line, dropped) {
    const paper = `<path d="M708 317h104l-3 46h-98Z" fill="#d8c9a8" stroke="#96846b" stroke-width="1.2"/>
        <path d="M711 343h98" stroke="#b7a587" opacity=".55"/>
        <text x="760" y="338" font-family="monospace" font-weight="bold" font-size="10" text-anchor="middle" fill="#352922">${line}</text>`;
    return `${dropped ? "" : paper}
        <rect x="700" y="358" width="120" height="44" rx="7" fill="#2e3134"/>
        <rect x="705" y="350" width="111" height="12" rx="4" fill="#3c4043"/>
        <circle cx="707" cy="355" r="5" fill="#232427"/>
        <circle cx="814" cy="355" r="5" fill="#232427"/>
        ${[...Array(9)].map((_, i) => `<circle cx="${714 + i * 12}" cy="390" r="4" fill="#4a4d50"/>`).join("")}
        ${dropped ? `<g transform="rotate(-7 770 406) translate(9 401) scale(1 .44) translate(0 -317)">
          <path d="M707 323h110v45H707Z" fill="#241c13" opacity=".55"/>${paper}</g>` : ""}`;
  }
  const kitchenMinuteTrack = Array.from({ length: 60 }, (_, minute) =>
    `<path d="M180 151v${minute % 5 ? 3 : 6}" transform="rotate(${minute * 6} 180 190)" stroke-width="${minute % 5 ? .85 : 1.5}"/>`
  ).join("");
  const kitchenClock = minute => `${clockFace(180, 190, 46, 240 + minute / 2, minute * 6)}
    <g stroke="#544733">${kitchenMinuteTrack}</g>`;

  /* graphics tier (Settings -> Graphics quality): "high" | "medium" | "low".
     Every window view changes with it (see alwaysDo.md). */
  const quality = () => { try { return (Settings.get && Settings.get("quality")) || "high"; } catch (e) { return "high"; } };

  const outdoorMotion = id => animOn(id) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Distant forms are lifted toward the sky colour; the nearest forms are sharp.
     Match the existing sky: never replace the moon, ocean, or weather clues. */
  function windowOrchard(id, { x, y, w, h }, tier, treesMove) {
    if (id === "roomwindow") return ""; // The bedrooms have their own atlas/near trees.
    const r = rngFrom([...id].reduce((n, c) => (n * 29 + c.charCodeAt(0)) >>> 0, 1129));
    const daylight = id === "dwin" || id === "lwin";
    const sea = id === "bwin";
    const highView = ["awin", "gwin", "cons"].includes(id);
    const far = daylight ? "#3b4950" : sea ? "#192832" : "#263840";
    const middle = daylight ? "#303a3c" : "#16262b";
    const near = daylight ? "#202a28" : "#0a171b";
    const horizon = sea ? .59 : highView ? .89 : .91;
    const base = y + h * horizon;
    const num = (n) => n.toFixed(1);

    function tree(tx, ty, size, direction, ink, accents) {
      const a = size * direction;
      return `<g data-window-tree transform="translate(${num(tx)} ${num(ty)}) scale(${num(a)} ${num(size)})" fill="${ink}">
        <path d="M-.068 0 Q-.035-.25-.041-.49L-.146-.67l-.093-.058.09.087.116.109-.014-.23-.051-.186.07.122.042.223.073-.1.138-.116-.104.135-.069.153L.04-.388.148-.447l.082-.109-.036.105-.097.095-.073.055L.031 0Z"/>
        ${accents ? '<path d="M-.066-.59-.181-.632l-.041-.067.078.057.086.015M.108-.479l.069-.085.013-.106.026.079-.04.105M.066-.68l.082-.051.067-.01-.031.035-.115.053M-.196-.687l-.058-.045-.044-.002.046.027.064.051Z"/>' : ""}
      </g>`;
    }

    let out = "";
    if (!sea) {
      const trees = tier === "high" ? 14 : tier === "medium" ? 10 : 7;
      let ridge = `M${num(x - 8)} ${num(base - h * .04)}`;
      for (let i = 1; i <= 19; i++) {
        const fx = x - 8 + (w + 16) * i / 19;
        ridge += `L${num(fx)} ${num(base - h * (.02 + r() * .14))}`;
      }
      ridge += `V${num(y+h+12)}H${num(x-8)}Z`;
      const trunks = Array.from({ length: trees }, (_, i) => {
        const f = (i + .20 + r() * .4) / trees;
        return tree(x + w * f, base, h * ((highView ? .13 : .17) + r() * .17), r() < .5 ? -1 : 1, far, false);
      }).join("");
      out += `<g data-window-depth=".32" opacity="${daylight ? ".66" : ".82"}"><path fill="${far}" d="${ridge}"/>${trunks}</g>`;
    }
    if (tier !== "low" && !sea) {
      const bend = highView ? .27 : .4;
      const f = daylight ? .875 : .18;
      out += `<g data-window-depth=".83" opacity=".84">
        ${tree(x+w*f, base+h*.15, h*bend, -1, middle, true)}
        ${tree(x+w*(f+(daylight ? -.13 : -.10)), base+h*.15, h*(bend*.81), 1, middle, true)}
      </g>`;
    }

    const tx = x + w * (sea ? .035 : daylight ? .045 : .945);
    const ty = y + h * (sea ? .72 : 1.13);
    const th = h * (sea ? .33 : highView ? .56 : .76);
    const branch = tree(tx, ty, th, daylight || sea ? 1 : -1, near, tier === "high");
    const sway = treesMove && tier === "high" && !sea
      ? `<animateTransform attributeName="transform" type="rotate" values="-0.6 ${num(tx)} ${num(ty)};0.8 ${num(tx)} ${num(ty)};-0.6 ${num(tx)} ${num(ty)}" dur="13s" repeatCount="indefinite"/>` : "";
    // Retain a little seaside headland at the left without obscuring its reflection.
    if (tier !== "low" || sea) out += `<g data-window-depth="1.42" opacity="${sea ? ".7" : ".94"}"><g>${sway}${branch}</g></g>`;
    if (tier === "high" && !sea && w >= 180 && !highView) {
      // A fragment of closer canopy frames a bright corner, away from the
      // centre of the pane where the wayfinding view and birds read.
      const leaf = "M0 0Q4-7 12-6Q8 1 0 0Z";
      const leaves = Array.from({length: 8}, (_, i) => {
        const p = i / 7;
        return `<use href="#window-leaf-${id}" transform="translate(${num(4+29*p)} ${num(2+24*p)}) rotate(${num(i%2 ? 22-r()*55 : -87+r()*55)}) scale(${num(.45 + r()*.5)})" fill="${i%3 ? near : middle}"/>`;
      }).join("");
      const mirror = daylight ? 1 : -1;
      const ax = daylight ? x-5 : x+w+5;
      out += `<g data-window-depth="1.82" opacity=".87">
        <g transform="translate(${num(ax)} ${num(y+6)}) scale(${mirror} 1)">
          <defs><path id="window-leaf-${id}" d="${leaf}"/></defs>
          <path d="M-12-3Q11 2 19 12Q26 23 39 25M18 12q6-7 13-9M27 21l3 10" fill="none" stroke="${near}" stroke-width="1.45"/>
          ${leaves}
        </g>
      </g>`;
    }
    return `<g data-window-orchard="${id}" data-quality="${tier}">${out}</g>`;
  }

  /* One sparse flight lane per window. Local wing poses change at the shoulders
     while the head, belly, and spread tail keep their shape. Pane masks also
     cover the launch and exit; no snap, teleport, or half-turn in view. */
  function windowBirds(id, glass, opt = {}) {
    const tier = quality();
    const moving = outdoorMotion("windowBirds");
    const treesMove = outdoorMotion("trees");
    const round = glass.r != null;
    const x = round ? glass.cx - glass.r : glass.x, y = round ? glass.cy - glass.r : glass.y;
    const w = round ? glass.r * 2 : glass.w, h = round ? glass.r * 2 : glass.h;
    const seed = [...id].reduce((n,c) => (n*31 + c.charCodeAt(0)) >>> 0, 17);
    const r = rngFrom(seed);
    const fromLeft = r() > .38;
    const turn = fromLeft ? 1 : -1;
    const s0 = (opt.scale || 1) * (.81 + r() * .18);
    const period = 33 + Math.floor(r() * 18);
    const intro = 2.3 + r() * 3.9;
    const travel = Math.max(2.15, Math.min(8.8, .9 + w / 79));
    const band = opt.band || [.12, .5];
    const row = (a) => y + h * (band[0] + a * (band[1] - band[0]));
    const y0 = row(.22 + r() * .28), y1 = row(.48 + r() * .25);
    const edge = (n) => n.toFixed(2);
    const clipId = `wbclip-${id}`;
    const clip = round
      ? `<circle cx="${glass.cx}" cy="${glass.cy}" r="${glass.r}"/>`
      : `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
    const count = moving && opt.flock ? (tier === "high" ? 3 : tier === "medium" ? 2 : 1) : 1;
    const col = opt.color || "#080e13";
    const feather = "M1.5 0C.4-2.1-1-4.6-2.8-6.8L-5.4-9.4l.45 2-2.25-1.48.61 1.9-1.87-.84 1.04 1.45-1.32-.21Q-6.6-2.55-3.3-.2Z";
    const broad = "M1.5 0C.2-2.7-2.4-6.6-3.9-8.6L-7.6-9.7l1.02 1.9-2.5-.91 1.1 1.76-1.67-.27 1.32 1.09-1.2-.1Q-7.6-2.92-3.3-.2Z";
    function shape(scale, phase) {
      const wing = (mirrored) => {
        const flap = moving && tier !== "low"
          ? `<animateTransform attributeName="transform" type="scale" values="1 1;.95 .42;1 1.11;.96 .52;1 1;1 1;1 1" keyTimes="0;.1;.22;.33;.48;.71;1" begin="-${edge(phase + (mirrored ? .055 : 0))}s" dur="${edge(1.01 + phase * .24)}s" repeatCount="indefinite"/>` : "";
        return `<g transform="scale(1 ${mirrored ? -1 : 1})"><g>${flap}<path d="${tier === "high" && mirrored ? broad : feather}"/></g></g>`;
      };
      return `<g class="wb-bird" fill="${col}" stroke="#9db2bf" stroke-width=".47" stroke-opacity=".35" paint-order="stroke" stroke-linejoin="round" transform="scale(${edge(scale * turn)} ${edge(scale)})">
        ${wing(false)}${wing(true)}
        <path d="M-8.2 0l-4-2.3.85 2.2-.8 2.1 4.1-1.3Q-3.3 1.95 1.8 .69q2.15-.38 3.29-.11L7.4.11 5.19-.51q-.35-1.6-1.65-1.25L.4-.95Q-5.8-1.5-8.2 0Z"/>
      </g>`;
    }
    let birds = "";
    if (!moving) {
      // An unambiguous, stationary profile away from the muntin or round edge.
      birds = `<g data-window-bird-still="true" transform="translate(${edge(x+w*.27)} ${edge(y+h*.30)})">${shape(s0, 0)}</g>`;
    } else {
      for (let i = 0; i < count; i++) {
        const lag = i * .42;
        const scale = s0 * (1 - i * .18);
        // The low tier still flies and stays practical without scheduled wing transforms.
        const drift = i * h * .046;
        const pad = 20 + 17 * s0;
        const a = fromLeft ? x-pad : x+w+pad, b = fromLeft ? x+w+pad : x-pad;
        const d = b - a;
        const path = `M${edge(a)} ${edge(y0+drift)}C${edge(a+d*.31)} ${edge(y0+drift-h*.13)} ${edge(a+d*.67)} ${edge(y1+drift+h*.074)} ${edge(b)} ${edge(y1+drift)}`;
        birds += `<g data-window-bird-flight="true" opacity="0">
          <set attributeName="opacity" to="1" begin="${edge(intro + lag)}s" fill="freeze"/>
          <animateMotion begin="${edge(intro + lag)}s" dur="${period}s" repeatCount="indefinite" path="${path}" calcMode="linear" keyPoints="0;1;1" keyTimes="0;${edge(travel / period)};1"/>
          ${shape(scale, r())}
        </g>`;
      }
    }
    return `<clipPath id="${clipId}">${clip}</clipPath>
      <g clip-path="url(#${clipId})" pointer-events="none" aria-hidden="true">
        ${windowOrchard(id, {x,y,w,h}, tier, treesMove)}
        <g data-window-birds="${id}" data-count="${count}">${birds}</g>
      </g>`;
  }

  /* =====================================================================
     WATER ON THE GLASS  (rule: alwaysDo.md -> "Wet glass gets real drops")
     ---------------------------------------------------------------------
     Rain touching the window, seen from inside: dozens of beaded droplets
     sitting on the pane (a lens: pale rim, transparent centre, a pin of
     specular light up-left, a darker foot), and a few heavier drops that
     swell where they sit, then RUN down the pane leaving a thin wet trail
     that grows behind them and fades. Drops wobble sideways a little as
     they run. All flat vector, no filters. Registry id "drips"; graphics
     tier changes the count and the lens shading (low = flat discs).
     ===================================================================== */
  function glassDrops(id, glass, opt = {}) {
    const q = quality();
    const on = outdoorMotion("drips");
    const R = rngFrom(opt.seed || ((id.length * 977 + glass.x * 3 + glass.y * 5) >>> 0));
    const { x, y, w, h } = glass;
    const gradId = `gdrop-${id}`;
    const beads = q === "low" ? 16 : q === "medium" ? 30 : (opt.beads || 48);
    const runners = q === "low" ? 2 : q === "medium" ? 4 : (opt.runners || 6);
    let out = `<radialGradient id="${gradId}" cx="0.4" cy="0.36" r="0.66">
      <stop offset="0" stop-color="#e6f2fa" stop-opacity="0.06"/>
      <stop offset="0.68" stop-color="#d6e8f2" stop-opacity="0.14"/>
      <stop offset="0.88" stop-color="#eef6fb" stop-opacity="0.58"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0.12"/>
    </radialGradient>`;
    out += `<g data-glass-drops="${id}" data-beads="${beads}" data-runners="${runners}" pointer-events="none">`;
    /* a wet sheen where the light from the room catches the film of water */
    if (q !== "low") out += `<path d="M${x + 6},${y + h * 0.7} L${x + w * 0.42},${y + 4} L${x + w * 0.52},${y + 4} L${x + 14},${y + h * 0.78} Z" fill="#dbe9f2" opacity="0.045"/>`;
    /* beaded droplets */
    const bead = (bx, by, r) => {
      if (q === "low") return `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${r.toFixed(2)}" fill="#cfe2ee" opacity="0.24"/>`;
      return `<g>
        <ellipse cx="${bx.toFixed(1)}" cy="${(by + r * 0.16).toFixed(1)}" rx="${(r * 0.92).toFixed(2)}" ry="${(r * 0.5).toFixed(2)}" fill="#04070b" opacity="0.28"/>
        <ellipse cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="${r.toFixed(2)}" ry="${(r * 1.1).toFixed(2)}" fill="url(#${gradId})"/>
        <circle cx="${(bx - r * 0.32).toFixed(1)}" cy="${(by - r * 0.4).toFixed(1)}" r="${Math.max(0.35, r * 0.26).toFixed(2)}" fill="#ffffff" opacity="0.72"/>
      </g>`;
    };
    for (let i = 0; i < beads; i++) {
      const r = R() < 0.72 ? 0.7 + R() * 1.2 : 1.8 + R() * 1.6;
      out += bead(x + 3 + R() * (w - 6), y + 3 + R() * (h - 6), r);
    }
    /* running drops: swell, run, trail, fade */
    for (let i = 0; i < runners; i++) {
      const rx = x + 8 + R() * (w - 16);
      const y0 = y + 2 + R() * h * 0.45, y1 = y + h + 6;
      const r = 1.7 + R() * 1.3;
      const dur = 5 + R() * 6, begin = -(R() * dur);
      const swell = Math.round((0.18 + R() * 0.14) * 100) / 100;
      const kt = `0;${swell};0.86;1`;
      const trailW = (r * 0.62).toFixed(2);
      if (!on) {
        const ym = (y0 + y1) * 0.5;
        out += `<line x1="${rx.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${ym.toFixed(1)}" stroke="#dbe9f2" stroke-width="${trailW}" opacity="0.22" stroke-linecap="round"/>` + bead(rx, ym, r * 1.3);
        continue;
      }
      // A runner is one droplet. All of its layers share a transform and fade,
      // rather than animating every circle/ellipse coordinate independently.
      const motionTimes = [0, swell, swell + (0.86 - swell) / 3, swell + 2 * (0.86 - swell) / 3, 0.86, 1];
      const motionValues = [0, 0, 1.6, -1.2, 0.8, 0].map((dx, i) => {
        const progress = Math.min(1, Math.max(0, (motionTimes[i] - swell) / (0.86 - swell)));
        return `${dx} ${((y1 - y0) * progress).toFixed(1)}`;
      });
      const cycle = `dur="${dur.toFixed(1)}s" begin="${begin.toFixed(1)}s" repeatCount="indefinite"`;
      out += `<g data-glass-runner>
        <line x1="${rx.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${y0.toFixed(1)}" stroke="#dbe9f2" stroke-width="${trailW}" stroke-linecap="round" opacity="0">
          <animate attributeName="y2" values="${y0.toFixed(1)};${y0.toFixed(1)};${y1.toFixed(1)};${y1.toFixed(1)}" keyTimes="${kt}" ${cycle}/>
          <animate attributeName="opacity" values="0;0.08;0.3;0" keyTimes="${kt}" ${cycle}/>
        </line>
        <g opacity="0">
          <animateTransform attributeName="transform" type="translate" values="${motionValues.join(";")}" keyTimes="${motionTimes.map(t => t.toFixed(3)).join(";")}" ${cycle}/>
          <animate attributeName="opacity" values="0;0.85;1;0" keyTimes="${kt}" ${cycle}/>
          ${q === "low" ? "" : `<ellipse cx="${rx.toFixed(1)}" cy="${(y0 + r * 0.3).toFixed(1)}" rx="${(r * 0.9).toFixed(2)}" ry="${(r * 0.5).toFixed(2)}" fill="#04070b" opacity="0.3"/>`}
          <ellipse cx="${rx.toFixed(1)}" cy="${y0.toFixed(1)}" rx="${r.toFixed(2)}" ry="${(r * 1.25).toFixed(2)}" fill="${q === "low" ? "#cfe2ee" : `url(#${gradId})`}" ${q === "low" ? 'opacity="0.3"' : ""}>
            <animate attributeName="rx" values="${(r * 0.6).toFixed(2)};${r.toFixed(2)};${(r * 0.9).toFixed(2)};${(r * 0.9).toFixed(2)}" keyTimes="${kt}" ${cycle}/>
            <animate attributeName="ry" values="${(r * 0.7).toFixed(2)};${(r * 1.25).toFixed(2)};${(r * 1.5).toFixed(2)};${(r * 1.5).toFixed(2)}" keyTimes="${kt}" ${cycle}/>
          </ellipse>
          ${q === "low" ? "" : `<circle cx="${(rx - r * 0.3).toFixed(1)}" cy="${(y0 - r * 0.45).toFixed(1)}" r="${(r * 0.26).toFixed(2)}" fill="#ffffff" opacity="0.75"/>`}
        </g>
      </g>`;
    }
    return out + `</g>`;
  }

  /* =====================================================================
     THE BEDROOM WINDOWS' GARDEN
     ---------------------------------------------------------------------
     What the spare bedroom window looks out on, rebuilt as a proper little scene
     instead of a flat pixel grid:
       * a sky in three graded bands + a low cloud deck (drifts);
       * FOUR depth planes of trees, far to near: a soft far treeline, a
         middle rank, and two near trees grown from the SAME structure grower
         the porch uses (TreePerches.growTree), painted as tapered limbs with
         leaf clusters — so the trees have real branches, not blobs;
       * WIND: every plane sways at its own period (near trees the most, the
         far line the least) and the whole garden takes a slow GUST every
         ~11s (a skew that leans the canopies together and lets them spring
         back), plus a few loose leaves that are torn across the glass;
       * a wet lawn + a pale garden path that catches the room light, and a
         thin ground mist lying over the grass.
     Graphics quality changes the view: HIGH is all of the above; MEDIUM
     drops the far treeline's soft edge, the leaf clusters go to flat discs
     and there is no gust; LOW is a flat two-tone paper-cut (silhouettes on
     a plain sky, no mist, no leaves, no gust). The old generated pixel view
     (WINDOW_VIEW) is no longer painted here.
     ===================================================================== */
  function bedroomGarden(x, y, w, h, reverse = false) {
    const q = quality();
    const treesOn = outdoorMotion("trees");
    const R = rngFrom(4177);
    const horizon = y + h * 0.58;              // where the lawn meets the trees
    const sway = (px, py, amt, dur, ph) => treesOn
      ? `<animateTransform attributeName="transform" type="rotate" values="${(-amt).toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)};${amt.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)};${(-amt).toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)}" dur="${dur.toFixed(2)}s" begin="${(-ph).toFixed(2)}s" repeatCount="indefinite"/>`
      : "";
    const distant=RoomArt.garden(x,y,w,h,q,reverse);
    // The observer is focused on the sash and room, not the distant garden.
    // This one high-tier filter wraps only the far atlas. Near branches,
    // birds, rain, moving sash, glass cracks and all puzzle marks stay crisp.
    let out = `<g data-bedroom-distance="far" ${q==="high"?'filter="url(#guest-garden-distance)"':""}>${distant}</g>`;

    /* ---- near trees: real limbs from the shared grower (planes 3 + 4) ---- */
    const grow = (window.TreePerches && window.TreePerches.growTree) ? window.TreePerches.growTree : localGrowTree;
    const nearTree = (seed, tx, baseY, th, lean, amt, dur, colTrunk, colLeaf, leafScale) => {
      const model = grow(seed, tx, baseY, th, { maxDepth: 4, lean, swayAmt: amt, swayDur: dur });
      const paint = (n) => {
        let s = `<path d="M${n.x1.toFixed(1)},${n.y1.toFixed(1)} Q${n.cx.toFixed(1)},${n.cy.toFixed(1)} ${n.x2.toFixed(1)},${n.y2.toFixed(1)}" stroke="${colTrunk}" stroke-width="${(n.w * 0.55).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
        if (n.depth >= 2) {
          // leaf clusters: high = layered lobes, medium = flat discs, low = none (bare paper-cut)
          if (q === "high") {
            for (let k = 0; k < 3; k++) {
              const lx = n.x2 + (R() - 0.5) * n.len * 0.6, ly = n.y2 + (R() - 0.6) * n.len * 0.5, lr = n.len * leafScale * (0.35 + R() * 0.35);
              s += `<path d="M${(lx - lr).toFixed(1)},${ly.toFixed(1)} q${(lr * 0.3).toFixed(1)},${(-lr * 0.9).toFixed(1)} ${lr.toFixed(1)},${(-lr * 0.55).toFixed(1)} q${(lr * 0.7).toFixed(1)},${(-lr * 0.3).toFixed(1)} ${lr.toFixed(1)},${(lr * 0.55).toFixed(1)} q${(-lr * 0.4).toFixed(1)},${(lr * 0.6).toFixed(1)} ${(-lr * 1.1).toFixed(1)},${(lr * 0.35).toFixed(1)} q${(-lr * 0.7).toFixed(1)},${(lr * 0.1).toFixed(1)} ${(-lr * 0.9).toFixed(1)},${(-lr * 0.35).toFixed(1)} Z" fill="${k === 1 ? colLeaf : "#0c161d"}" opacity="${k === 2 ? 0.85 : 1}"/>`;
            }
          } else if (q === "medium") {
            const lr = n.len * leafScale * 0.5;
            s += `<circle cx="${n.x2.toFixed(1)}" cy="${(n.y2 - lr * 0.3).toFixed(1)}" r="${lr.toFixed(1)}" fill="${colLeaf}"/>`;
          }
        }
        for (const tw of n.twigs) s += `<path d="M${n.x2.toFixed(1)},${n.y2.toFixed(1)} L${tw.x.toFixed(1)},${tw.y.toFixed(1)}" stroke="${colTrunk}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
        let kids = ""; for (const k of n.kids) kids += paint(k);
        if (n.swayPivot && treesOn) return `<g>${sway(n.swayPivot.x, n.swayPivot.y, n.swayAmt, n.swayDur, R() * 4)}${s}${kids}</g>`;
        return s + kids;
      };
      const body = paint(model.root);
      return `<g>${sway(tx, baseY, amt, dur, R() * 6)}${body}</g>`;
    };
    // plane 3: a mid-near tree left of the path; plane 4: the big tree at the right edge
    out += `<g data-window-depth="2">${nearTree(311, x + w * 0.04, horizon + h * 0.10, h * 0.60, .05, .65, 9.2, "#12191c", "#1d2b2e", .43)}
      ${nearTree(517, x + w * 0.99, horizon + h * .22, h * .8, -.09, 1.0, 7.1, "#0e1519", "#182326", .44)}</g>`;

    // Reeds on the sill-side bank create depth without crossing the path.
    const reeds = rngFrom(reverse ? 902 : 903);
    const reedCount = { low: 8, medium: 20, high: 35 }[q];
    out += `<g data-window-depth="2.45" data-bed-window-reeds fill="#101e24" opacity=".83">${Array.from({ length: reedCount }, (_, i) => {
      const tx = x + w * ((i % 2 ? .73 : .02) + reeds() * .25);
      const foot = y + h * (1.02 + reeds() * .05);
      const length = h * (.05 + reeds() * .105);
      const lean = length * (reeds() - .5);
      return `<path d="M${tx.toFixed(1)} ${foot.toFixed(1)}q${(lean*.26).toFixed(1)} ${(-length*.7).toFixed(1)} ${lean.toFixed(1)} ${(-length).toFixed(1)}q${(-lean*.44).toFixed(1)} ${(length*.43).toFixed(1)} ${(-lean+length*.091).toFixed(1)} ${length.toFixed(1)}Z"/>`;
    }).join("")}</g>`;

    /* ---- WIND: gusts + loose leaves (high only; medium has plane sway) ---- */
    let wrapped = out;
    if (q === "high" && treesOn) {
      // a gust: the whole garden leans (skewX) and springs back, every ~11s
      wrapped = `<g><animateTransform attributeName="transform" type="skewX" values="0;0;-.35;-.22;-.45;0;0" keyTimes="0;0.55;0.64;0.7;0.76;0.88;1" dur="11s" repeatCount="indefinite" additive="sum"/>
        <animateTransform attributeName="transform" type="translate" values="0,0;0,0;${(w * 0.015).toFixed(1)},0;${(w * 0.009).toFixed(1)},0;${(w * 0.016).toFixed(1)},0;0,0;0,0" keyTimes="0;0.55;0.64;0.7;0.76;0.88;1" dur="11s" repeatCount="indefinite" additive="sum"/>${out}</g>`;
      // loose leaves torn across the glass on the gust
      for (let i = 0; i < 7; i++) {
        const ly = y + h * (0.25 + R() * 0.5), amp = 6 + R() * 10, dur = 2.2 + R() * 1.6, T = 11;
        const begin = -(R() * T);
        const path = `M${x - 8},${ly.toFixed(1)} q${w * 0.25},${-amp} ${w * 0.5},${amp * 0.4} t${w * 0.5 + 16},${-amp * 0.6}`;
        wrapped += `<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.56;0.6;0.82;0.86;1" dur="${T}s" begin="${begin.toFixed(1)}s" repeatCount="indefinite"/>
          <animateMotion dur="${T}s" begin="${begin.toFixed(1)}s" repeatCount="indefinite" rotate="auto" path="${path}" keyPoints="0;0;1;1" keyTimes="0;0.56;0.86;1" calcMode="linear"/>
          <path d="M0,0 q2,-2.6 4.6,-0.2 q-2.4,2.4 -4.6,0.2 Z" fill="#1a2a2a"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="${dur.toFixed(1)}s" repeatCount="indefinite"/></path></g>`;
      }
    }
    return wrapped;
  }

  /* ---- pixel-art trees: hand bitmapped, monochrome with dark pixels ----
     No visual assets are loaded; the trees are drawn cell by cell from these
     bitmaps. Rows may be ragged; the renderer walks each row as a run of
     colour and emits one rect per run, so a whole row of foliage is a single
     node. Palette keys: t trunk, D dark speckle, M foliage, L moonlit rim. */
  const PX_PAL = { t: "#07090c", D: "#05070a", M: "#0a0e15", L: "#121a26" };
  function pxArt(rows, px, x, y, flip) {
    let out = "";
    for (let r = 0; r < rows.length; r++) {
      const row = flip ? [...rows[r]].reverse().join("") : rows[r];
      let c = 0;
      while (c < row.length) {
        const ch = row[c];
        if (ch === "." || ch === " ") { c++; continue; }
        let run = c + 1;
        while (run < row.length && row[run] === ch) run++;
        out += `<rect x="${x + c * px}" y="${y + r * px}" width="${(run - c) * px}" height="${px}" fill="${PX_PAL[ch] || PX_PAL.M}"/>`;
        c = run;
      }
    }
    return out;
  }
  const TREE_OAK = [
    ".........DDD..........",
    ".......DDMMMDD........",
    "......DMMMMMMMD.......",
    ".....DMMMMMMMMMD......",
    "....DMMMMMMMMMMMD.....",
    "...DMMMMMMMMMMMMMD....",
    "..DMMMMMMMMMMMMMMMD...",
    "..DMMMMMMMMMMMMMMMD...",
    ".DMMMMMMMMMMMMMMMMMLD.",
    ".DMMMMDDMMMMMMMMMMMLD.",
    "DDMMMMMDDMMMMMMMMMMMLD",
    "DDMMMMMDMMMMMMMMMMMLD.",
    ".DMMMMMDMMMMMMMMMMMD..",
    ".DMMMMMMMMMMDDMMMMMD..",
    "..DMMMMMMMMMMDMMMMD...",
    "..DMMMMMMMMMMMMMMMD...",
    "...DMMMMMMMMMMMMMD....",
    "...DDMMMMMMMMMMMDD....",
    "....DDMMMMMMMMMDD.....",
    ".....DDDMMMMMDDD......",
    "......DDDMMMDDD.......",
    "........DDDDD.........",
    "..........tt..........",
    "..........ttt.........",
    ".........tttt.........",
    ".........tttt.........",
    ".........tttt.........",
    "..........ttt.........",
    "..........ttt.........",
    "...........t..........",
  ];
  const TREE_DEAD = [
    "........ttt...........",
    ".......tttttt.........",
    "......ttt.tttt........",
    ".....tttt..ttttt......",
    "....ttttt...ttttt.....",
    "...tttttt....ttttt....",
    "..ttttttt.....ttttt...",
    ".ttttttt.......ttttt..",
    ".tttttt.........ttttt.",
    "ttttttt..........ttttt",
    ".ttttt...........tttt.",
    "..tttt............tt..",
    "...ttt..............tt",
    "....tt..............tt",
    ".....tt............tt.",
    "......tt..........tt..",
    ".......tt........tt...",
    "........tt......tt....",
    ".........tt....tt.....",
    "..........tt..tt......",
    "...........tttt.......",
    "............tt........",
    "............tt........",
    "............tt........",
    "............tt........",
    "............tt........",
  ];
  const TREE_CONIFER = [
    ".......t.......",
    ".......tt......",
    ".......tt......",
    "......tttt.....",
    "......ttttt....",
    ".....ttttttt...",
    ".....ttttttt...",
    "....ttttttttt..",
    "....ttttttttt..",
    "...ttttttttttt.",
    "...ttttttttttt.",
    "..tttttttttttt.",
    "..tttttttttttt.",
    ".ttttttttttttt.",
    ".ttttttttttttt.",
    ".ttttttttttttt.",
    "..ttttttttttt..",
    "..ttttttttttt..",
    "...ttttttttt...",
    "...ttttttttt...",
    "....ttttttt....",
    "....ttttttt....",
    ".....ttttt.....",
    "......ttt......",
    ".......tt......",
    ".......tt......",
    ".......tt......",
  ];
  /* a tuft of night grass: three thin blades */
  const tuft = (x, y, c) => `
    <g stroke="${c || "#162019"}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.9">
      <path d="M${x},${y} q3,-9 7,-11"/>
      <path d="M${x},${y} q0,-12 0,-13"/>
      <path d="M${x},${y} q-3,-9 -7,-11"/>
    </g>`;

  /* ---- rich yard grass: many green blades growing up against the house,
     merging into the floor, with brown/decay patches. Each blade is a jointed
     strand (two segments, a slight kink) so it can bend in the wind; the whole
     clump sways a few degrees very slowly. Wind + count drop on reduced
     motion / low quality (2D). Uses a deterministic per-clump rng. ---- */
  function _grassRng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const BLADE_GREEN = ["#2b4425", "#33512b", "#26401f", "#3d5c31", "#213a1d"];
  const BLADE_DEAD = ["#4a3d24", "#57462c", "#3a3020", "#5e4c30"];
  function grassClump(cx, cy, w, count, seed) {
    const R = _grassRng(seed);
    const wind = (typeof animOn === "function") ? animOn("trees") : true;   // reuse the wind toggle
    let blades = "";
    for (let i = 0; i < count; i++) {
      const bx = cx + (R() - 0.5) * w;
      const h = 8 + R() * 22;
      const lean = (R() - 0.5) * 12;
      const kink = 4 + R() * 5;                      // segment joint
      const decayed = R() < 0.22;                    // brown dead/dry blades
      const col = decayed ? BLADE_DEAD[i % BLADE_DEAD.length] : BLADE_GREEN[i % BLADE_GREEN.length];
      const sw = 1 + R() * 1.3;
      const sway = wind ? (R() * 1.6 + 0.8).toFixed(2) : 0;
      const dur = (3.4 + R() * 2.4).toFixed(1);
      const ph = (R() * -6).toFixed(1);
      // jointed strand: base -> knee -> tip
      const blade = `<path d="M${bx.toFixed(1)},${cy} q${(lean * 0.25).toFixed(1)},${(-h * 0.55).toFixed(1)} ${(lean * 0.5).toFixed(1)},${(-h + kink).toFixed(1)} q${(lean * 0.4).toFixed(1)},${(-kink).toFixed(1)} ${lean.toFixed(1)},${(-h).toFixed(1)}" stroke="${col}" stroke-width="${sw.toFixed(1)}" fill="none" stroke-linecap="round" opacity="${decayed ? 0.8 : 0.92}"/>`;
      blades += wind
        ? `<g><animateTransform attributeName="transform" type="rotate" values="-${sway} ${bx.toFixed(1)} ${cy};${sway} ${bx.toFixed(1)} ${cy};-${sway} ${bx.toFixed(1)} ${cy}" dur="${dur}s" begin="${ph}s" repeatCount="indefinite"/>${blade}</g>`
        : blade;
    }
    // decay patch: a sparse dead base under the feet of some clumps
    const patch = `<ellipse cx="${cx}" cy="${cy + 1}" rx="${(w * 0.4).toFixed(1)}" ry="3.2" fill="#4a3d24" opacity="0.28"/>`;
    return `<g>${patch}${blades}</g>`;
  }

  /* the shadow the eaves throw across the wall.
     Its TOP is the straight line under the gutter (that IS where the eave
     is), but its LOWER EDGE is a random wavy/curved line: the left half hangs
     much deeper than the right and the two halves use different wave counts
     and amplitudes, so left never mirrors right. The edge is not a texture
     that slides: it MORPHS. Several keyframe shapes of the same band (same
     seed family, different phase) are tweened through a very slow <animate
     attributeName="d"> so the scallops swell, shrink and creep - a living
     cast shadow. No blur, no fog, no mist: a dark, crisp, graded shadow. */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function _shadowRng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  /* one band shape. `phase` shifts the waves (0..1 = one full creep) and
     `breath` (-1..1) swells/shrinks the scallops, so successive keyframes
     morph rather than translate. Point COUNT and ORDER are fixed for a given
     (scallops) so SMIL can interpolate d -> d. */
  function _wavyShadowBand(seed, depthLeft, depthRight, amp, scallops, phase = 0, breath = 0) {
    const R = _shadowRng(seed);
    const x0 = 150, x1 = 1130, topY = 124;
    const jit = []; for (let i = 0; i <= scallops * 2 + 2; i++) jit.push(R() - 0.5);   // fixed per seed
    const ph = phase * Math.PI * 2;
    const depthAt = (t) => {
      // asymmetric base: left hangs deep and falls off with an ease, right is shallow
      const tilt = depthLeft + (depthRight - depthLeft) * Math.pow(t, 0.8);
      // the LEFT half rolls with long slow waves, the RIGHT half with short
      // quick ones (different wavelengths per side -> the sides look different)
      const wl = Math.sin(t * Math.PI * 1.7 + ph + seed) * amp * 0.9
               + Math.sin(t * Math.PI * 3.3 - ph * 0.6 + seed * 1.7) * amp * 0.45;
      const wr = Math.sin(t * Math.PI * 6.2 + ph * 1.3 + seed * 0.4) * amp * 0.55
               + Math.sin(t * Math.PI * 9.1 - ph + seed * 2.3) * amp * 0.3;
      const mix = t * t;                              // 0 on the left .. 1 on the right
      const wave = (wl * (1 - mix) + wr * mix) * (1 + breath * 0.35);
      return clamp(tilt + wave, 8, 92);              // never deeper than the window heads
    };
    const n = scallops;
    const pt = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x1 - (x1 - x0) * t;                   // walk right -> left
      pt.push({ x, y: topY + depthAt(1 - t) + jit[i] * amp * 0.5 });
    }
    let edge = "";
    for (let i = 0; i < n; i++) {
      const a = pt[i], b = pt[i + 1];
      const xm = (a.x + b.x) / 2 + jit[n + 1 + i] * 18;
      // alternate the bulge so the boundary scallops (curves), not zig-zags
      const bulge = (i % 2 ? 1 : -1) * amp * (0.45 + 0.35 * Math.sin(ph + i * 1.3)) * (1 + breath * 0.5);
      const ym = (a.y + b.y) / 2 + bulge;
      edge += `Q${xm.toFixed(1)},${ym.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)} `;
    }
    return `M${x0},${topY} L${x1},${topY} L${x1},${pt[0].y.toFixed(1)} ${edge} L${x0},${pt[n].y.toFixed(1)} Z`;
  }
  function eaveShadow() {
    const on = animOn("roofShade");
    // each layer: a closed loop of 5 keyframe shapes (the last = the first)
    // tweened by SMIL over a long period; a second, slower creep of the whole
    // layer a few px sideways. Crisp edges only (a cast shadow, not mist).
    const layer = (seed, dL, dR, amp, sc, op, dur, dx, driftDur) => {
      const frames = [];
      for (let k = 0; k < 4; k++) frames.push(_wavyShadowBand(seed, dL, dR, amp, sc, k / 4, Math.sin(k * 1.9 + seed)));
      frames.push(frames[0]);
      const morph = on ? `<animate attributeName="d" values="${frames.join(";")}" dur="${dur}s" calcMode="spline" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1" repeatCount="indefinite"/>` : "";
      const drift = on ? `<animateTransform attributeName="transform" type="translate" values="${-dx},0;${dx},0;${-dx},0" dur="${driftDur}s" repeatCount="indefinite"/>` : "";
      return `<g opacity="${op}">${drift}<path d="${frames[0]}" fill="url(#eaveshadow)">${morph}</path></g>`;
    };
    // three dark bands with very different left/right depths, wave counts
    // and periods: the union has a deep, rolling left and a shallow, finer
    // right, and no two layers ever line up.
    return `<g id="v_eaveshadow">
      ${layer(47, 74, 30, 14, 13, 0.92, 38, 14, 90)}
      ${layer(11, 58, 20, 18,  9, 0.55, 53, 10, 63)}
      ${layer(29, 42, 12, 12, 17, 0.42, 29,  8, 41)}
    </g>`;
  }

  /* a fallen leaf, small and dull */
  const leaf = (x, y, r, rot, c) => `
    <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="${c || "#2a231a"}" opacity="0.75" transform="rotate(${rot} ${x} ${y})"/>`;

  /* branchwork for the oak: several limbs and twigs reaching from the trunk
     into the canopy, so the crown reads as connected wood, not a blob */
  const oakBranches = (x, y, px) => {
    const tx = x + 11 * px, ty = y + 13 * px;
    const w = Math.max(1.2, px * 0.4);
    const q = (dx, dy, ex, ey) => `M${tx},${ty} q${dx},${dy} ${ex},${ey}`;
    return `<g stroke="#05070a" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="0.9">
      <path d="${q(-4 * px, -5 * px, -8 * px, -11 * px)}"/>
      <path d="${q(-px, -7 * px, px, -14 * px)}"/>
      <path d="${q(4 * px, -5 * px, 7 * px, -11 * px)}"/>
      <path d="${q(-2 * px, -4 * px, -4 * px, -8 * px)}"/>
      <path d="${q(2 * px, -4 * px, 4 * px, -8 * px)}"/>
      <path d="M${tx - 4 * px},${ty - 8 * px} q-${2 * px},-${3 * px} -${4 * px},-${5 * px}"/>
      <path d="M${tx + 4 * px},${ty - 8 * px} q${2 * px},-${3 * px} ${4 * px},-${5 * px}"/>
    </g>`;
  };

  /* render a tree from a bitmap: pixel art plus optional branchwork, all
     swayed by the wind around the trunk's foot (skipped under reduced motion) */
  const pixTree = (bitmap, px, x, base, opt = {}) => {
    const rows = bitmap.length;
    const y = base - rows * px;
    const pivotCol = opt.pivotCol != null ? opt.pivotCol : bitmap[0].length / 2;
    const cx = x + pivotCol * px;
    let inner = pxArt(bitmap, px, x, y, opt.flip);
    if (opt.branches) inner += oakBranches(x, y, px);
    if (!animOn("trees") || !opt.swayDur) return inner;
    const amt = opt.swayAmt != null ? opt.swayAmt : 0.9;
    return `<g>${inner}<animateTransform attributeName="transform" type="rotate" values="-${amt} ${cx} ${base};${amt} ${cx} ${base};-${amt} ${cx} ${base}" dur="${opt.swayDur}s" repeatCount="indefinite"/></g>`;
  };

  /* a leaf torn off the trees and carried sideways by the wind */
  const blowLeaf = (y, dur, sx, c) => `
    <g>
      <ellipse cx="-30" cy="${y}" rx="${6 * sx}" ry="${3.5 * sx}" fill="${c || "#3a352c"}" opacity="0.75" transform="rotate(20 -30 ${y})"/>
      <animateTransform attributeName="transform" type="translate" values="-60,0;620,${-12 * sx};1340,${6 * sx}" dur="${dur}s" repeatCount="indefinite"/>
    </g>`;

  /* =====================================================================
     GENERATED FOREST — pixel data extracted from the reference PNG by
     scripts/gen/forest.js (FOREST_DATA). Each layer is redrawn as one path
     per shade so the whole treeline stays light, and each tree is cut into
     a trunk/lower group plus two crown groups that wave on their own pivots.
  ===================================================================== */
  const FOREST = (typeof FOREST_DATA !== "undefined") ? FOREST_DATA : null;
  const F_PAL = (FOREST && FOREST.palette) || { 1: "#0a0e15", 2: "#07090c", 3: "#05070a" };
  /* clip a run list to the column window [lo, hi) */
  function fClip(runs, lo, hi) {
    const out = [];
    for (const r of runs) {
      const s = Math.max(r[0], lo), e = Math.min(r[0] + r[1], hi);
      if (e > s) out.push([s, e - s, r[2]]);
    }
    return out;
  }
  /* turn rows (gy + runs) into one <path> per shade; gyOf maps grid row to y */
  function fRows(rows, gyOf, cell, ox) {
    const acc = { 1: "", 2: "", 3: "" };
    for (const row of rows) {
      const y = gyOf(row.gy);
      for (const r of row.runs) {
        acc[r[2]] += `M${ox + r[0] * cell},${y}h${r[1] * cell}v${cell}h${-r[1] * cell}z`;
      }
    }
    let out = "";
    for (const c of [1, 2, 3]) if (acc[c]) out += `<path d="${acc[c]}" fill="${F_PAL[c]}"/>`;
    return out;
  }
  /* one generated tree, optionally split into swaying crown groups */
  function fTree(t, opt = {}) {
    const cell = opt.cell || FOREST.cell;              // px per grid cell
    const groundGy = opt.groundGy != null ? opt.groundGy : FOREST.near.groundGy;
    const baseY = opt.baseY || 536;
    const gyOf = gy => baseY + (gy - groundGy) * cell;
    const ox = (opt.cx != null ? opt.cx : t.trunkCx * cell) - t.trunkCx * cell;
    const crownFrac = opt.crownFrac != null ? opt.crownFrac : 0.45;
    const crownBaseGy = t.top + (groundGy - t.top) * crownFrac;
    const crownBaseY = gyOf(crownBaseGy);
    const baseRows = [], leftRows = [], rightRows = [];
    for (const row of t.rows) {
      if (row.gy > crownBaseGy) baseRows.push(row);
      else {
        const l = fClip(row.runs, 0, t.trunkCx);
        const r = fClip(row.runs, t.trunkCx, FOREST.gw);
        if (l.length) leftRows.push({ gy: row.gy, runs: l });
        if (r.length) rightRows.push({ gy: row.gy, runs: r });
      }
    }
    const cx = t.trunkCx * cell;
    const sway = (pivot, dur, amt, sign) => `\n          <animateTransform attributeName="transform" type="rotate" values="${-amt} ${pivot[0]} ${pivot[1]};${amt} ${pivot[0]} ${pivot[1]};${-amt} ${pivot[0]} ${pivot[1]}" dur="${dur}s" repeatCount="indefinite"/>`;
    const rm = Settings.get("reducedMotion");
    const dur = opt.dur || (8 + (t.x0 % 5) * 1.3);
    const amt = opt.amt || (0.5 + (t.x0 % 3) * 0.22);
    if (rm || opt.static) {
      return `<g>${fRows(t.rows, gyOf, cell, ox)}</g>`;
    }
    return `<g>
        <g>${fRows(baseRows, gyOf, cell, ox)}${sway([cx, baseY], dur, amt, 1)}</g>
        <g>${fRows(leftRows, gyOf, cell, ox)}${sway([cx, crownBaseY], dur * 0.82, amt * 1.7, -1)}</g>
        <g>${fRows(rightRows, gyOf, cell, ox)}${sway([cx, crownBaseY], dur * 0.9, amt * 1.5, 1)}</g>
      </g>`;
  }
  /* =====================================================================
     GROUND MIST WITH A MIND — a coarse matrix over the yard (40x6 cells)
     marks which cells are the pathway; those cells keep only a third of the
     mist, so the path stays walkable-looking while the beds drown. The FX
     light root renders above this layer, so the lamp's pool on the path sits
     over the mist, not under it.
  ===================================================================== */
  const mhash = (a, b) => {
    let h = (a * 374761393 + b * 668265263) ^ 0x5bf03635;
    h = (h ^ (h >> 13)) * 1274126177;
    return ((h ^ (h >> 16)) >>> 0) / 4294967296;
  };
  function yardMist() {
    const Y0 = 540, H = 180, COLS = 40, ROWS = 6;
    const cw = 1280 / COLS, ch = H / ROWS;
    const poly = [[600, 574], [680, 574], [830, 720], [452, 720]];
    const inPoly = (px, py) => {
      let ins = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    };
    const stones = [[640, 600, 52, 23], [626, 636, 58, 24], [658, 674, 64, 25], [636, 710, 70, 26]];
    let out = "";
    for (let ry = 0; ry < ROWS; ry++) {
      for (let cx = 0; cx < COLS; cx++) {
        const px = cx * cw + cw / 2, py = Y0 + ry * ch + ch / 2;
        const onPath = inPoly(px, py) || stones.some(([sx, sy, srx, sry]) => ((px - sx) / srx) ** 2 + ((py - sy) / sry) ** 2 < 1);
        const base = 0.05 + mhash(cx * 7 + 3, ry * 131 + 11) * 0.07;
        const op = onPath ? base * 0.3 : base;
        if (op < 0.02) continue;
        out += `<rect x="${(cx * cw).toFixed(1)}" y="${(Y0 + ry * ch).toFixed(1)}" width="${(cw + 0.6).toFixed(1)}" height="${(ch + 0.6).toFixed(1)}" fill="#76839a" opacity="${op.toFixed(3)}"/>`;
      }
    }
    return `<g id="v_yardmist" pointer-events="none" filter="url(#blurf)" shape-rendering="crispEdges">${out}</g>`;
  }

  /* =====================================================================
     THE MOON — five phases decoded once by scripts/gen/moon.js from the AI
     phase sheet (uploads/moon-phases.png) into js/moon-data.js. Every moon in
     the house is a JS clone of the same data; a 34s cycle turns the phase,
     sweeping every clone at once. Pixel cells in three flat tones + a soft
     blur on the big discs: no hard vector edge, no opacity fade, ever.
  ===================================================================== */
  /* the albedo grid: the AI full moon, once, as a cell matrix */
  let MOON_ALB = null;
  function moonAlb() {
    if (MOON_ALB || typeof MOON_DATA === "undefined") return MOON_ALB;
    const g = MOON_DATA.g;
    const m = new Int8Array(g * g).fill(-1);
    for (const row of MOON_DATA.phases[0].rows) {
      for (const r of row.runs) for (let i = 0; i < r[1]; i++) m[row.gy * g + r[0] + i] = r[2];
    }
    MOON_ALB = m;
    return m;
  }
  /* ---- v3: flat, semi-real 2D moon. Three posterised tones instead of
     the photographic albedo ramp, craters as JS circles in unit-disc
     space (floor one tone down, rim ring one tone up), and NO opacity
     anywhere: the night side is a solid fill, the glow is a constant,
     and every change is geometry - cells jumping between tone paths as
     the terminator ellipse sweeps. Pixel method, vector calm. */
  const MOON_BANDS = ["#e9e4d2", "#cdc7b0", "#a9a48e"];   // highland, mid, mare
  const MOON_CRATERS = [
    { u: -0.32, v: -0.18, r: 0.20 }, { u: 0.18, v: -0.34, r: 0.13 },
    { u: 0.34, v: 0.10, r: 0.16 }, { u: -0.05, v: 0.30, r: 0.24 },
    { u: -0.52, v: 0.22, r: 0.11 }, { u: 0.55, v: -0.18, r: 0.09 },
    { u: 0.02, v: -0.04, r: 0.10 },
  ];
  function moonBand(idx, u, v) {
    let b = idx <= 1 ? 2 : idx <= 3 ? 1 : 0;              // albedo 0..4 -> mare..highland
    for (const c of MOON_CRATERS) {
      const dx = u - c.u, dy = v - c.v;
      const q = Math.sqrt(dx * dx + dy * dy) / c.r;
      if (q < 0.82) return Math.min(2, b + 1);            // crater floor, a tone down
      if (q < 1.0) return Math.max(0, b - 1);             // rim ring, a tone up
    }
    return b;
  }
  /* paint the disc for a phase angle alpha (0 full .. pi new) and lit side.
     nightColor is the SKY color directly behind THIS moon: the dark side is
     painted with it instead of a fixed black, so the earthshade disc has no
     visible edge against the sky (no fake crescent halo). */
  function moonPaint(size, alpha, side, nightColor) {
    const m = moonAlb();
    if (!m) return "";
    const g = MOON_DATA.g, cell = size / g;
    const night = nightColor || "#10161f";
    const c = Math.cos(alpha);
    const acc = ["", "", ""];
    let dark = "";
    for (let gy = 0; gy < g; gy++) {
      const v = ((gy + 0.5) / g) * 2 - 1;
      const term = -c * Math.sqrt(Math.max(0, 1 - v * v));
      for (let gx = 0; gx < g; gx++) {
        const idx = m[gy * g + gx];
        if (idx < 0) continue;
        const u = ((gx + 0.5) / g) * 2 - 1;
        const d = side * u - term;                        // >0 lit, <0 night side
        const x = gx * cell, y = gy * cell, w = cell + 0.4, h = cell + 0.4;
        const rect = `M${x.toFixed(2)},${y.toFixed(2)}h${w.toFixed(2)}v${h.toFixed(2)}h${(-w).toFixed(2)}z`;
        const b = moonBand(idx, u, v);
        if (d >= 0) acc[b] += rect;
        else if (d > -0.12) dark += rect;                 // terminator teeth blend into sky
        else dark += rect;
      }
    }
    let out = dark ? `<path d="${dark}" fill="${night}"/>` : "";
    out += acc.map((d, i) => d ? `<path d="${d}" fill="${MOON_BANDS[i]}"/>` : "").join("");
    return out;
  }
  /* blend two #rrggbb colours (used to match a moon's sky gradient at its y) */
  function mixHex(c1, c2, t) {
    const p = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    const a = p(c1), b = p(c2);
    const q = a.map((v, i) => Math.round(v + (b[i] - v) * t));
    return "#" + q.map(v => v.toString(16).padStart(2, "0")).join("");
  }
  /* the clock: ONE continuous phase parameter p in [0,1) drives the whole
     synodic cycle, so the terminator never teleports and the lit side flips
     only at the exact dark moment (p = 0.5), where nothing is lit anyway.
     p: 0 = full (right-lit), 0.5 = new (dark), 1 = full again (left-lit). */
  const MOON_CYCLE_SEC = 34 * 9;          // one full full->full synodic sweep
  let moonT0 = (typeof performance !== "undefined" ? performance.now() : 0);
  let moonState = { a: 0.12 * Math.PI, s: 1 };
  let moonRaf = 0, moonLastPaint = 0, moonPaintedKey = "";
  function moonPhaseAt(now) {
    const p = (((now - moonT0) / 1000 / MOON_CYCLE_SEC) % 1 + 1) % 1;   // [0,1)
    // map: p 0 -> full(0.12), p .5 -> new(1.0), p 1 -> full(0.12)
    const frac = p < 0.5 ? p / 0.5 : (1 - p) / 0.5;                   // 1 at new, 0 at full
    const a = (0.12 + 0.88 * frac) * Math.PI;                         // terminator angle
    const side = p < 0.5 ? 1 : -1;                                    // flips exactly at new
    return { a, side, s: side, frac };
  }
  function moonClock(now) {
    moonState = moonPhaseAt(now);
    const key = moonState.a.toFixed(4) + "|" + moonState.s;
    if (key !== moonPaintedKey && now - moonLastPaint > 80) {   // ~12fps while morphing
      moonLastPaint = now;
      moonPaintedKey = key;
      document.querySelectorAll("[data-moon]").forEach(gEl => {
        const art = gEl.querySelector("[data-moonart]");
        if (!art) return;
        // match the night side to THIS moon's local sky colour
        const skyTop = gEl.getAttribute("data-skytop") || "#10161f";
        const skyBot = gEl.getAttribute("data-skybot") || skyTop;
        const cy = parseFloat(gEl.getAttribute("data-cy") || 50) / 720;
        art.innerHTML = moonPaint(parseFloat(gEl.dataset.r) * 2, moonState.a, moonState.s,
                                  mixHex(skyTop, skyBot, cy));
      });
    }
    moonRaf = requestAnimationFrame(moonClock);
  }
  function moonView(cx, cy, r, opt = {}) {
    if (typeof MOON_DATA === "undefined") return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#d8dce0"/>`;
    const size = r * 2;
    const soft = opt.soft !== false && r >= 20;
    const skyTop = opt.skyTop || "#10161f";
    const skyBot = opt.skyBot || skyTop;
    const nightNow = mixHex(skyTop, skyBot, cy / 720);
    return `<g data-moon="1" data-r="${r}" data-cy="${cy}" data-skytop="${skyTop}" data-skybot="${skyBot}" transform="translate(${cx - r},${cy - r})">
      <circle data-moonglow="1" cx="${r}" cy="${r}" r="${(r * 1.9).toFixed(1)}" fill="url(#moonglow)" opacity="${opt.glowOp != null ? opt.glowOp : 0.42}"/>
      <g data-moonart="1"${soft ? ' filter="url(#fxblur2)"' : ""}>${moonPaint(size, moonState.a, moonState.s, nightNow)}</g>
    </g>`;
  }
  function startMoonCycle() {
    const moonOn = (typeof AnimReg !== "undefined") ? AnimReg.on("moon") : !Settings.get("reducedMotion");
    if (moonRaf || !moonOn || typeof MOON_DATA === "undefined") return;
    if (typeof requestAnimationFrame === "undefined") return;
    moonT0 = performance.now();
    moonRaf = requestAnimationFrame(moonClock);
  }

  /* =====================================================================
     ROOF SKIN — the AI close-up (uploads/roof-ref.png) decoded once by
     scripts/gen/roof.js into js/roof-data.js: a six-step monotone night ramp
     for the tile grain, plus the branch-dapple as its own mask. The grain is
     painted as pixel rects (semi-realism), the dapple drifts across the slope
     slowly, like branches moving in front of the moon. Vector courses, seams,
     gutter and ridge stay on top, so the roof reads drawn, not photographed.
  ===================================================================== */
  function roofGrain() {
    if (typeof ROOF_DATA === "undefined") return "";
    const cw = 980 / ROOF_DATA.gw, ch = 94 / ROOF_DATA.gh;
    const acc = ROOF_DATA.palette.map(() => "");
    for (const row of ROOF_DATA.rows) {
      const y = 30 + row.gy * ch;
      for (const r of row.runs) {
        const w = r[1] * cw + 0.7;
        acc[r[2]] += `M${(150 + r[0] * cw).toFixed(1)},${y.toFixed(1)}h${w.toFixed(1)}v${(ch + 0.7).toFixed(1)}h${(-w).toFixed(1)}z`;
      }
    }
    return `<g id="v_roof-grain" opacity="0.34" shape-rendering="crispEdges">${acc.map((d, i) => d ? `<path d="${d}" fill="${ROOF_DATA.palette[i]}"/>` : "").join("")}</g>`;
  }
  function roofShadow() {
    if (typeof ROOF_DATA === "undefined") return "";
    const rm = !animOn("roofShade");
    const cw = 980 / ROOF_DATA.gw, ch = 94 / ROOF_DATA.gh;
    let d = "";
    for (const row of ROOF_DATA.shadow) {
      const y = 30 + row.gy * ch;
      for (const r of row.runs) {
        const w = r[1] * cw + 0.7;
        d += `M${(150 + r[0] * cw).toFixed(1)},${y.toFixed(1)}h${w.toFixed(1)}v${(ch + 0.7).toFixed(1)}h${(-w).toFixed(1)}z`;
      }
    }
    const drift = rm ? "" : `<animateTransform attributeName="transform" type="translate" values="-26,4;26,-3;-26,4" dur="47s" repeatCount="indefinite"/>`;
    const drift2 = rm ? "" : `<animateTransform attributeName="transform" type="translate" values="34,-2;-34,3;34,-2" dur="63s" repeatCount="indefinite"/>`;
    return `<g id="v_roof-shadow" opacity="0.42"><g>${drift}<path d="${d}" fill="#050403"/></g>${roofBranchShadow(drift2)}</g>`;
  }
  /* a branch silhouette creeping the other way: the dapple's movement stops
     being a sliding texture and starts being a tree in front of the moon */
  function roofBranchShadow(drift) {
    const R = rngFrom(21);
    let out = "";
    const branch = (x1, y1, ang, len, w, depth) => {
      const x2 = x1 + Math.cos(ang) * len, y2 = y1 + Math.sin(ang) * len;
      out += `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} Q${((x1 + x2) / 2).toFixed(1)},${((y1 + y2) / 2 - 4).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" stroke="#040302" stroke-width="${w.toFixed(1)}" fill="none" stroke-linecap="round"/>`;
      if (depth >= 3) {
        out += `<ellipse cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" rx="${(9 + R() * 8).toFixed(1)}" ry="${(5 + R() * 4).toFixed(1)}" fill="#040302"/>`;
        return;
      }
      const kids = 2 + (R() < 0.4 ? 1 : 0);
      for (let i = 0; i < kids; i++) branch(x2, y2, ang + (i - (kids - 1) / 2) * 0.5 + (R() - 0.5) * 0.3, len * (0.66 + R() * 0.12), w * 0.6, depth + 1);
    };
    branch(1118, 66, Math.PI * 0.82, 96, 6, 0);
    branch(1030, 42, Math.PI * 0.9, 82, 5, 0);
    branch(880, 78, Math.PI * 0.78, 70, 4, 0);
    return `<g opacity="0.4"><g>${drift}${out}</g></g>`;
  }
  /* staggered vertical tile joints, per course, following each slope */
  function roofSeams() {
    const ridge = 640, top = 30, eave = 124, run = 490;
    const xL = y => ridge - run * (y - top) / (eave - top);
    const xR = y => ridge + run * (y - top) / (eave - top);
    let s = "", row = 0;
    for (let y = 36; y <= 117; y += 7) {
      const off = (row % 2) * 12;
      for (let x = xL(y) + 10 + off; x < ridge - 6; x += 24) {
        s += `<line x1="${x.toFixed(1)}" y1="${y}" x2="${(x - 2.4).toFixed(1)}" y2="${y + 7}" stroke="#0e0c0a" stroke-width="1.1" opacity="0.42"/>`;
      }
      for (let x = 646 + off; x < xR(y) - 8; x += 24) {
        s += `<line x1="${x.toFixed(1)}" y1="${y}" x2="${(x + 2.4).toFixed(1)}" y2="${y + 7}" stroke="#0e0c0a" stroke-width="1.1" opacity="0.34"/>`;
      }
      row++;
    }
    return `<g id="v_roof-seams">${s}</g>`;
  }

  /* =====================================================================
     PROCEDURAL TREES — drawn by JS as smooth tapered limbs, never pixels.
     A seeded rng grows a trunk into limbs into twigs; each main limb (and
     the trunk itself) gets its own slow rotate about its own root, so the
     trunk rocks and the branches wave independently. Oaks carry soft
     canopy blobs on their outer limbs; dead trees stay bare and wiry.
  ===================================================================== */
  function rngFrom(seed) {
    let t = seed >>> 0;
    return () => {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ t >>> 15, 1 | t);
      r ^= r + Math.imul(r ^ r >>> 7, 61 | r);
      return ((r ^ r >>> 14) >>> 0) / 4294967296;
    };
  }
  /* Render a tree FROM the shared structure model (window.TreePerches), so the
     painted limbs are exactly the ones the bird engine uses as perch anchors —
     the map is the drawing. A fallback to a local grow keeps things working if
     the module isn't present. */
  function vecTree(seed, x, baseY, h, opt = {}) {
    const col = opt.color || "#04060a";
    const leafCol = opt.leafColor || "#05070b";
    const bare = !!opt.bare;
    const lean = opt.lean || 0;
    const rm = !animOn("trees");
    const swayDur = opt.swayDur || 9;
    const swayAmt = opt.swayAmt || 0.5;
    const sway = (px, py, amt, dur) => `<animateTransform attributeName="transform" type="rotate" values="${(-amt).toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)};${amt.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)};${(-amt).toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)}" dur="${dur.toFixed(2)}s" repeatCount="indefinite"/>`;
    const model = (window.TreePerches && window.TreePerches.growTree)
      ? window.TreePerches.growTree(seed, x, baseY, h, opt)
      : localGrowTree(seed, x, baseY, h, opt);
    function paint(n) {
      let inner = `<path d="M${n.x1.toFixed(1)},${n.y1.toFixed(1)} Q${n.cx.toFixed(1)},${n.cy.toFixed(1)} ${n.x2.toFixed(1)},${n.y2.toFixed(1)}" stroke="${col}" stroke-width="${n.w.toFixed(1)}" fill="none" stroke-linecap="round"/>`;
      // canopy blobs recorded during growth
      for (const e of n.canopies) {
        inner += `<ellipse cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" rx="${e.rx.toFixed(1)}" ry="${e.ry.toFixed(1)}" fill="${leafCol}" opacity="${e.a}"/>`;
      }
      // free twigs at the outer tips
      for (const tw of n.twigs) {
        const mx = (n.x2 + tw.x) / 2, my = (n.y2 + tw.y) / 2;
        inner += `<path d="M${n.x2.toFixed(1)},${n.y2.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${tw.x.toFixed(1)},${tw.y.toFixed(1)}" stroke="${col}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
      }
      let out = "";
      for (const k of n.kids) out += paint(k);
      // limbs that wave carry their own pivot (recorded by the grower)
      if (n.swayPivot && !rm) {
        return `<g>${sway(n.swayPivot.x, n.swayPivot.y, n.swayAmt, n.swayDur)}${inner}${out}</g>`;
      }
      return inner + out;
    }
    const body = paint(model.root);
    const wrapped = rm ? body : `<g>${sway(x, baseY, swayAmt, swayDur)}${body}</g>`;
    return `<g pointer-events="none">${wrapped}</g>`;
  }

  /* fallback grower (only used if tree-perches.js failed to load) */
  function localGrowTree(seed, x, baseY, h, opt = {}) {
    const R = rngFrom(seed);
    const bare = !!opt.bare, lean = opt.lean || 0;
    const maxDepth = opt.maxDepth || 4;
    let id = 0; const nodes = [];
    function limb(x1, y1, ang, len, w, depth) {
      const bend = (R() - 0.5) * 0.44;
      const cx = x1 + Math.cos(ang + bend * 0.4) * len * 0.5;
      const cy = y1 + Math.sin(ang + bend * 0.4) * len * 0.5;
      const x2 = x1 + Math.cos(ang + bend) * len, y2 = y1 + Math.sin(ang + bend) * len;
      const node = { id: id++, x1, y1, x2, y2, cx, cy, w: Math.max(1.1, w), depth, canopies: [], twigs: [], kids: [], swayPivot: null, swayAmt: 0, swayDur: 0 };
      if (depth >= maxDepth) { nodes.push(node); return node; }
      const kids = depth === 0 ? 3 : (bare ? (R() < 0.5 ? 3 : 2) : (R() < 0.35 ? 3 : 2));
      for (let i = 0; i < kids; i++) { const sp = (i - (kids - 1) / 2) * (0.52 + R() * 0.34) + (R() - 0.5) * 0.3; node.kids.push(limb(x2, y2, ang + sp, len * (0.64 + R() * 0.14), w * 0.6, depth + 1)); }
      if (depth < 2) node.kids.push(limb(x2, y2, ang + (R() - 0.5) * 0.22, len * 0.76, w * 0.68, depth + 1));
      if (depth <= 1) node.swayPivot = { x: x1, y: y1 };
      nodes.push(node); return node;
    }
    return { root: limb(x, baseY, -Math.PI / 2 + lean, h * 0.34, Math.max(9, h * 0.042), 0), nodes };
  }

  function forestFar() {
    if (!FOREST) return "";
    const gyOf = gy => 424 + (gy - FOREST.far.groundGy) * FOREST.cell;
    return `<g id="v_forest-far" filter="url(#fxblur2)" opacity="0.62" shape-rendering="crispEdges">${fRows(FOREST.far.rows, gyOf, FOREST.cell, 0)}</g>`;
  }
  function forestFog() {
    if (Settings.get && Settings.get("fog") === false) return "";
    return `<g id="v_forest-fog" pointer-events="none">
      <rect x="0" y="392" width="1280" height="120" fill="url(#forestfog)" opacity="0.5"/>
      <ellipse cx="300" cy="446" rx="240" ry="16" fill="#7a8492" opacity="0.05" filter="url(#fxblur8)"/>
      <ellipse cx="960" cy="438" rx="260" ry="18" fill="#7a8492" opacity="0.05" filter="url(#fxblur8)"/>
    </g>`;
  }
  function forestNear() {
    if (!FOREST) return "";
    const groundGy = FOREST.near.groundGy;
    const gyOf = gy => 536 + (gy - groundGy) * FOREST.cell;
    /* the generated pixel trees are gone: JS regrows each one from its own
       trunk position as a smooth bare tree, trunk rocking, branches waving */
    const trees = FOREST.trees.map(t => {
      const x = t.trunkCx * FOREST.cell;
      const h = (groundGy - t.top) * FOREST.cell;
      return vecTree(t.x0 + 3, x, 536, h * 0.92, {
        bare: true, maxDepth: 3, color: "#0a0e15", lean: ((t.x0 % 7) - 3) * 0.015,
        swayDur: 7 + (t.x0 % 5) * 1.1, swayAmt: 0.4 + (t.x0 % 3) * 0.12,
      });
    }).join("");
    return `<g id="v_forest-near" filter="url(#fxblur2)" opacity="0.92" shape-rendering="crispEdges">
      <g id="v_forest-near-bg">${fRows(FOREST.near.rows, gyOf, FOREST.cell, 0)}</g>
      <g id="v_forest-trees">${trees}</g>
    </g>`;
  }


  /* =====================================================================
     DINING ROOM — and, when the house has deleted a room, THE ARCHIVE
     (the deleted room's contents get filed here: replacement, not loss)
  ===================================================================== */
  function svgDining() {
    const act2 = State.flag("act2");
    const archive = State.flag("roomDeleted_child");
    const sbOpen = State.flag("sbOpen");
    const officeLetter = OfficeReport.available();
    const showLetter = officeLetter || SkyArchive.letterAvailable();
    const flipped = State.flag("portraitFlipped");
    const fallen = State.flag("portraitFallen");
    const dropping = fallen && RoomArt.consume("dining-frame");
    const settingOffset = -162;
    const tableHit = (id, x, y, w, h, label) => hs(id, x + settingOffset, y, w, h, label, "v_" + id);
    const frame = flipped
      ? DiningDread.painting(quality())
      : '<path d="M0 0h96v126H0Z" fill="#8a7454" stroke="#5d4a35" stroke-width="4"/><path d="m0 0 96 126M96 0 0 126M12 8q36 26 72 0" fill="none" stroke="#5d4a35" stroke-width="2"/>';
    const moved = State.flag("smallChairMoved");
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    ${DiningDread.defs()}
    <g id="layer-back">
      ${DiningDread.wall(quality(),archive)}
      <rect x="0" y="500" width="1280" height="220" fill="url(#floorg)"/>
      ${DiningDread.floor(archive)}
      ${[...Array(7)].map((_, i) => `<line x1="${i * 200}" y1="500" x2="${i * 200 + 50}" y2="720" stroke="#100c09" stroke-width="2" opacity="0.5"/>`).join("")}
      <!-- dawn window: the fourth sky this house cannot agree on -->
      <g id="v_dwin" transform="translate(0 -43)">
        <rect x="110" y="120" width="220" height="230" fill="#5d6570" stroke="#2c241c" stroke-width="10"/>
        <rect x="116" y="126" width="208" height="120" fill="#78818c"/>
        <rect x="116" y="246" width="208" height="98" fill="#4a525c"/>
        <rect x="116" y="228" width="208" height="20" fill="#a8935f" opacity="0.4"/>
        ${windowBirds("dwin", { x: 116, y: 126, w: 208, h: 218 }, { scale: 1.05, band: [0.05, 0.5], flock: true, color: "#3a3f46" })}
        ${WindowFinish.pane("dining-dawn",116,126,208,218)}
        ${WindowFinish.frame("dining-dawn",116,126,208,218,{rim:8,glazing:true})}
        <line x1="220" y1="120" x2="220" y2="350" stroke="#2c241c" stroke-width="7"/>
        <line x1="110" y1="235" x2="330" y2="235" stroke="#2c241c" stroke-width="7"/>
        <path d="M101 348H338l-3 8H104Z" fill="#625443" stroke="#33281f" stroke-width="2"/>
        <!-- the window's light falls as a slanted shaft + moving shadows in the FX layer -->
      </g>
      <!-- The failed wire stays on the wall and the frame lands on the clear boards. -->
      <g id="v_portrait" data-prop-state="${fallen ? "fallen" : flipped ? "turned" : "hung"}">
        ${fallen ? `
          <path d="M698 112h99v133h-99Z" fill="#775d45" opacity=".55"/><path d="M744 108l9 10-5 5" fill="none" stroke="#30271f" stroke-width="2.2"/>
          <g opacity="${dropping ? 0 : 1}">
            ${dropping ? '<set attributeName="opacity" to="1" begin=".55s" fill="freeze"/>' : ""}
            <path d="M708 522h102l29 25H718Z" fill="#13100c" opacity=".62"/>
            <path d="M711 514h99l29 25H719Z" fill="#604a35" stroke="#2e231b" stroke-width="3"/>
            <path d="M721 518h86l18 15H725Z" fill="#423227"/>
            ${DiningDread.broken(quality())}
            <path d="M721 519l42 5 27-6m-27 6 31 9 8-7m-39-2-19 9" fill="none" stroke="#e6d8bb" stroke-width="1.4"/>
            <path d="m706 536-11 6 18 2Zm124 8 18-2-4 5Zm-61 1 9 6 6-5Z" fill="#a7b5b5" opacity=".63"/>
          </g>
          ${dropping ? `<g opacity="1"><set attributeName="opacity" to="0" begin=".55s" fill="freeze"/>
            <animateTransform attributeName="transform" type="translate" values="700 116;696 125;712 508" keyTimes="0;.19;1" calcMode="spline" keySplines=".35 0 .68 1;.5 0 1 .88" dur=".55s" fill="freeze"/>
            <g>${frame}<animateTransform attributeName="transform" type="rotate" values="0;5;69" dur=".55s" fill="freeze"/></g>
          </g>` : ""}`
          : `<g transform="translate(700 116)">${frame}</g>`}
      </g>
      ${FixtureLight.hang("dining-pendant",516,130,{wide:1.04,enamel:"#4e4938"})}
      ${Annex.entranceArt("diningroom")}
      <!-- the kitchen exit lives in the side arrow; no door drawn here -->
      ${archive ? `
      <!-- THE ARCHIVE: the house filed a room here -->
      <g id="v_chalk">
        <path d="M244 593H797l48 94H188Z" fill="none" stroke="#8f8778" stroke-width="3" stroke-dasharray="10 8" opacity="0.4"/>
        <text x="516" y="648" data-roomlabel="1" text-anchor="middle" font-family="Georgia" font-size="14" fill="#6b6154" font-style="italic" opacity="0.8">something stood here</text>
      </g>
      <g id="v_shelves">
        <rect x="380" y="270" width="464" height="16" fill="#3a2c1e"/>
        <rect x="380" y="400" width="464" height="16" fill="#3a2c1e"/>
        <rect x="392" y="286" width="20" height="114" fill="#33261a"/>
        <rect x="824" y="286" width="20" height="114" fill="#33261a"/>
        ${[430, 525, 622, 720].map((x, i) => `<rect x="${x}" y="${316 - (i % 2) * 6}" width="86" height="${84 + (i % 2) * 6}" fill="#4a3a28" stroke="#241a11" stroke-width="3"/><rect x="${x + 16}" y="${336 - (i % 2) * 6}" width="54" height="18" fill="#c9bb9b" opacity="0.85"/>`).join("")}
        <rect x="430" y="440" width="86" height="90" fill="#4a3a28" stroke="#241a11" stroke-width="3"/>
        <rect x="446" y="458" width="54" height="18" fill="#c9bb9b" opacity="0.85"/>
        <circle cx="500" cy="452" r="4" fill="#c9a35f" opacity="0.7"/>
      </g>
      <g id="v_mbox2">
        <rect x="620" y="354" width="74" height="46" rx="5" fill="#7a5a72" stroke="#241a11" stroke-width="3"/>
        <circle cx="657" cy="348" r="7" fill="#c9a35f"/>
        <rect x="655" y="332" width="4" height="16" fill="#c9a35f"/>
      </g>
      ${Survey.enabled() ? `<g id="v_intakeledger">
        <path d="M430 496h82l9 29h-93Z" fill="#2b2118" opacity=".86"/>
        <path d="M435 489h71l12 31-76 3Z" fill="#79513c" stroke="#3c3024" stroke-width="2"/>
        <path d="M442 492h55l10 21-57 2Z" fill="#bd9c6f" stroke="#8a6b48"/>
        <path d="M451 499h41m-38 5h39m-37 5h33" stroke="#695037" stroke-width=".9"/>
      </g>` : ""}
      ${SkyArchive.trayArt()}` : `
      <!-- the long table, laid for five, plates for four -->
      <g transform="translate(${settingOffset} 0)">
      ${FurnitureArt.seat("smallchair",moved?610:868,689,{style:"servant",wood:"oak",fabric:"#93523e",angle:3.4,sx:.69,sy:1.18})}
      ${[460,600,740].map((x,i)=>FurnitureArt.seat("dining-seat-"+i,x,690,{style:i===2?"rush":"carved",wood:"walnut",fabric:i===2?"#92784b":"#614b42",angle:[-3.4,2.6,-2.0][i],sx:.83,sy:1.24})).join("")}
      <g id="v_dtable" transform="rotate(-0.7 660 640)">
        ${FurnitureArt.table("dining-surface",{x:360,y:610,w:600,depth:56,splay:54,apron:13,floor:721,material:"walnut",style:"refectory",wrap:false})}
        <!-- runner with a woven band and fringe -->
        <polygon points="470,610 850,610 884,662 436,662" fill="#6f3a30" opacity="0.95"/>
        <polygon points="470,610 850,610 856,619 464,619" fill="#84483a" opacity="0.9"/>
        <polygon points="452,636 868,636 872,643 448,643" fill="#8a5a44" opacity="0.5"/>
        <path d="M436,662 l-5,9 M452,662 l-5,9 M468,662 l-4,9 M852,662 l5,9 M868,662 l4,9" stroke="#5d3028" stroke-width="2" opacity="0.8"/>
        <!-- four plates with rims and wells, and cutlery laid by each -->
        ${[430, 560, 690, 820].map((x,i) => `
        ${TablewareArt.plate(x,i)}
        <rect x="${x - 45}" y="628" width="3.6" height="17" rx="1.8" fill="#9aa0a6"/>
        <rect x="${x + 41}" y="628" width="3.6" height="17" rx="1.8" fill="#9aa0a6"/>
        <ellipse cx="${x + 34}" cy="620" rx="6" ry="3" fill="#b8c4c9" opacity="0.7"/>`).join("")}
        <!-- The fifth setting has a padded tin stand for the stew dish. -->
        <path d="M906 627H953L958 647H900Z" fill="#6b5544"/>
        <g id="v_tin-stand">
          <ellipse cx="929" cy="639" rx="23" ry="7" fill="#453c30" opacity=".8"/>
          <path d="M909 634v4q20 9 40 0v-4Z" fill="#515853" stroke="#41433d" stroke-width="1.2"/>
          <ellipse cx="929" cy="634" rx="21" ry="6.5" fill="#89928b" stroke="#5b635d" stroke-width="1.3"/>
          <ellipse cx="929" cy="634" rx="16" ry="4.1" fill="#626759"/>
          <path d="M913 632q16-5 32 0" fill="none" stroke="#c3bfa5" stroke-width="1.1"/>
        </g>
        <path d="M894 642v-12m5 12v-12" stroke="#8f9691" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="950" cy="621" rx="9" ry="5" fill="#cfc4a8"/>
        <ellipse cx="950" cy="619.6" rx="7" ry="3.6" fill="#8a7f6c"/>
      </g>
      <g id="v_dcake" transform="translate(0,24)">${TablewareArt.cakeUnderGlass(act2)}</g>
      <!-- the feast: food the house keeps impossibly fresh -->
      <g id="v_feast" transform="translate(0,22)">
        ${TablewareArt.roastDish()}
        ${TablewareArt.vegetableBowl()}
        ${TablewareArt.pastryBasket()}
        <!-- a jug and two candles, lit -->
        <path d="M806,600 q-3,-24 13,-26 q16,2 13,26 Z" fill="#c9d4d8" opacity="0.92"/>
        <path d="M804,606 q-5,9 3,11" stroke="#c9d4d8" stroke-width="3.4" fill="none"/>
        <path d="M810,578 q15,-5 28,0" stroke="#a8b8c0" stroke-width="3" fill="none"/>
        <ellipse cx="819" cy="600" rx="10" ry="3" fill="#e4ecef" opacity="0.5"/>
        ${[476, 764].map(cx => `
        <rect x="${cx - 3.5}" y="588" width="7" height="20" rx="2" fill="#e8e4d8"/>
        <path d="M${cx - 3.5},592 q3,3 7,0" stroke="#cfc8b8" stroke-width="1.2" fill="none" opacity="0.8"/>
        <path d="M${cx},584 q0,-7 3,-4 q3,3 0,6 q-2,1 -3,-2 Z" fill="#e8913f"/>
        <circle cx="${cx + 1}" cy="585" r="1.4" fill="#f6d896"/>`).join("")}
      </g>
      </g>`}
      <!-- a fireplace, boarded shut: the house does not use it, and has
           made sure nobody else can either -->
      <g id="v_fire">
        <rect x="26" y="330" width="178" height="182" fill="#241c13"/>
        <rect x="40" y="344" width="150" height="152" fill="#120e0a"/>
        <rect x="20" y="320" width="190" height="14" rx="3" fill="#3a2c1e"/>
        <rect x="20" y="332" width="190" height="4" fill="#5d4a35" opacity="0.5"/>
        <!-- boards across the opening, each at its own careless angle -->
        <rect x="36" y="362" width="158" height="15" rx="2" fill="#33261a" transform="rotate(5 115 369)"/>
        <rect x="36" y="412" width="158" height="15" rx="2" fill="#2c2115" transform="rotate(-4 115 419)"/>
        <rect x="36" y="458" width="158" height="14" rx="2" fill="#33261a" transform="rotate(2 115 465)"/>
        <path d="M52,368 l6,10 M176,414 l-6,10 M60,462 l5,9" stroke="#171310" stroke-width="2.4"/>
        <!-- hearth, ash, and one log that was never allowed to burn -->
        <polygon points="40,496 190,496 200,514 30,514" fill="#3d3931"/>
        <rect x="24" y="512" width="182" height="10" fill="#2c2823"/>
        <ellipse cx="115" cy="494" rx="52" ry="7" fill="#26221d"/>
        <ellipse cx="104" cy="492" rx="20" ry="4.6" fill="#4a453c" opacity="0.7"/>
        <rect x="92" y="482" width="46" height="9" rx="4" fill="#241a11" transform="rotate(-6 115 486)"/>
        <rect x="100" y="476" width="40" height="8" rx="4" fill="#2c2115" transform="rotate(7 120 480)"/>

      </g>
      <!-- sideboard -->
      <g id="v_sideboard">
        ${FurnitureArt.sideboard("dining-buffet",1004,402,172,149,{material:"walnut",wrap:false})}
        ${sbOpen ? `
        <rect x="1006" y="456" width="168" height="40" rx="3" fill="#241a11"/>
        <rect x="1020" y="466" width="60" height="20" fill="#cfc4a8" opacity="0.9"/>
        <circle cx="1108" cy="476" r="9" fill="none" stroke="#c9a35f" stroke-width="4"/>
        ${State.flag("pageEaten") && !State.hasItem("pen") && !State.flag("pageRewritten") ? `<g id="v_pen"><rect x="1024" y="486" width="52" height="6" rx="3" fill="#c9a35f" transform="rotate(-8 1050 489)"/><polygon points="1074,480 1084,483 1074,487" fill="#8a7148" transform="rotate(-8 1050 489)"/></g>` : ""}
        ${showLetter ? `<g id="v_report-letter"><rect x="1128" y="466" width="38" height="24" fill="#d8c9a8"/>
          <path d="M1128,466 l19,13 l19,-13" stroke="#8a7148" stroke-width="2" fill="none"/>
          ${officeLetter ? '<path d="M1148 471h13" stroke="#7f5141" stroke-width="2"/>' : ""}</g>` : ""}` : ""}

        <ellipse cx="1042" cy="398" rx="26" ry="7" fill="#cfc4a8"/>
        <ellipse cx="1042" cy="392" rx="26" ry="7" fill="#cfc4a8"/>
        <ellipse cx="1130" cy="396" rx="18" ry="6" fill="#8f9691"/>
        ${Survey.enabled() && !archive ? `<g id="v_servingslip" transform="rotate(-7 1091 393)">
          <path d="M1066 391l42-8 11 13-49 6Z" fill="#272016" opacity=".75"/>
          <path d="M1067 389l42-8 7 12-45 6Z" fill="#c8ae80" stroke="#745b3d"/>
          <path d="M1073 390l28-5m-25 8 35-6m-34 8 21-4" stroke="#644e36" stroke-width=".8"/>
        </g>` : ""}
        ${archive ? "" : OperatorTrail.artwork("diningroom")}
      </g>
      ${WindowCustody.art()}
    </g>
    <g id="layer-mid"></g>
    <g id="layer-front"></g>
    <g id="hotspots">
      ${Annex.entranceHotspot("diningroom", hs)}
      ${Survey.enabled() && !archive ? hs("servingslip", 1061, 369, 63, 38, "Read the serving slip on the sideboard", "v_servingslip") : ""}
      ${hs("dwin", 98, 65, 244, 250, "The window", "v_dwin")}
      ${fallen ? hs("portrait", 692, 509, 157, 44, "The broken picture on the floor", "v_portrait") : hs("portrait", 688, 104, 120, 150, flipped ? "The loose picture frame" : "A picture, hung facing the wall", "v_portrait")}
      ${State.flag("sbOpen") && State.flag("pageEaten") && !State.hasItem("pen") && !State.flag("pageRewritten") ? hs("pen", 1016, 478, 74, 22, "A fountain pen", "v_pen") : ""}
      ${hs("sideboard", 990, 392, 200, 165, "The sideboard", "v_sideboard")}
      ${sbOpen && showLetter ? hs("letter", 1122, 458, 50, 38, officeLetter ? "Read Mara’s unsent report" : "An envelope", "v_report-letter") : ""}
      ${archive ? `
      ${hs("shelves", 380, 270, 464, 150, "Shelves of labeled boxes", "v_shelves")}
      ${Survey.enabled() ? hs("intakeledger", 417, 482, 102, 47, "Open the archive intake ledger", "v_intakeledger") : ""}
      ${hs("mbox2", 608, 324, 98, 84, "A music box, out of place", "v_mbox2")}
      ${Investigation.encounter() === "escaped" ? hs("skytray", 529, 443, 279, 71, "The archive routing tray", "v_skytray") : ""}
      ${hs("chalk", 186, 587, 661, 105, "A chalk outline on the floor", "v_chalk")}` : `
      ${tableHit("dtable", 340, 600, 620, 90, "The table, laid for dinner")}
      ${tableHit("dcake", 592, 578, 120, 66, "A cake under glass")}
      ${tableHit("feast", 452, 572, 320, 72, "Dinner, still warm")}
      ${tableHit("smallchair", moved ? 570 : 820, 548, 96, 140, "A small chair with a cushion")}`}
      ${hs("fire", 18, 312, 196, 216, "A fireplace, boarded shut", "v_fire")}
      ${hs("dback", 1210, 140, 70, 420, "Back to the kitchen", "")}
      ${WindowCustody.hotspots(hs)}
      ${archive ? "" : OperatorTrail.spots("diningroom").map(spot => hs(...spot, "v_transfer-book")).join("")}
    </g>
    </svg>`;
  }

  /* =====================================================================
     THE BACK LANDING — a corridor the house added upstairs without adding
     it to the outside. A glass door to the conservatory (which is not an
     upstairs room), a door down to the dining room (which is not a downstairs
     landing), and a window that proves the height is a lie.
  ===================================================================== */
  function svgGallery() {
    const act2 = State.flag("act2");
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    <defs>
      <linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#10161f"/><stop offset="1" stop-color="#1a2230"/>
      </linearGradient>
      <clipPath id="gwinclip"><rect x="560" y="150" width="200" height="150"/></clipPath>
    </defs>
    <g id="layer-back">
      <rect width="1280" height="470" fill="url(#wallg)"/>
      ${DoorwayView.wall({x:0,y:0,width:1280,height:470},"gallery-wall",quality())}
      ${[...Array(32)].map((_, i) => `<line x1="${i * 40}" y1="80" x2="${i * 40}" y2="460" stroke="#352c23" stroke-width="12" opacity="0.3"/>`).join("")}
      <rect x="0" y="72" width="1280" height="8" fill="#241d16"/>
      <rect x="0" y="460" width="1280" height="12" fill="#1c1610"/>
      <rect x="0" y="472" width="1280" height="248" fill="url(#floorg)"/>
      ${[...Array(9)].map((_, i) => `<line x1="${i * 160}" y1="472" x2="${i * 160 + 46}" y2="720" stroke="#100c09" stroke-width="2" opacity="0.5"/>`).join("")}
      <!-- a narrow runner, worn in the middle -->
      <polygon points="470,520 810,520 860,690 420,690" fill="#3f2c22" opacity="0.85"/>
      <polygon points="496,534 786,534 826,676 456,676" fill="none" stroke="#54422f" stroke-width="3" opacity="0.6"/>
      <!-- the window: treetops and the porch roof, far below where a roof
           should be if this floor existed -->
      <g id="v_gwin">
        <rect x="555" y="145" width="210" height="160" fill="url(#gsky)" stroke="#2c241c" stroke-width="9"/>
        <g clip-path="url(#gwinclip)">
          ${moonView(600, 180, 12, { soft: false, glowOp: 0.3, skyTop: "#10161f", skyBot: "#1a2230" })}
          ${[...Array(14)].map((_, i) => `<circle cx="${(i * 97 + 30) % 200 + 560}" cy="${(i * 41) % 60 + 152}" r="${i % 3 === 0 ? 1.4 : 0.9}" fill="#cfd8e0" opacity="${0.3 + (i % 4) * 0.12}"/>`).join("")}
          ${windowBirds("gwin", { x: 560, y: 150, w: 200, h: 150 }, { scale: 0.8, band: [0.1, 0.6] })}
          <!-- treetops, seen from above -->
          <path d="M555,268 q30,-26 62,-6 q26,-22 58,-4 q30,-18 60,2 q14,-8 25,-2 L760,305 L555,305 Z" fill="#0c1116"/>
          <path d="M560,282 q40,-16 78,-2 q44,-14 84,2 q20,-8 38,0 L760,305 L555,305 Z" fill="#0a0e13" opacity="0.9"/>
          <!-- the porch roof, impossibly at eye level -->
          <polygon points="580,296 660,268 740,296" fill="#171310"/>
          <polygon points="580,296 660,268 740,296" fill="none" stroke="#0e0c0a" stroke-width="2"/>
        </g>
        ${WindowFinish.pane("gallery",560,150,200,150)}
        ${WindowFinish.frame("gallery",560,150,200,150,{rim:8})}
        <line x1="660" y1="145" x2="660" y2="305" stroke="#2c241c" stroke-width="6"/>
        <line x1="555" y1="225" x2="765" y2="225" stroke="#2c241c" stroke-width="6"/>
      </g>
    </g>
    <g id="layer-mid">
      <!-- the conservatory door: glass, mist and ferns on the far side,
           one floor above where a conservatory belongs -->
      <g id="v_gcons" ${RoomArt.aperture(166, 316)}>
        <rect x="60" y="150" width="180" height="330" fill="#0d1a22" stroke="#1a130d" stroke-width="7"/>
        <g data-door-leaf>
        <rect x="74" y="164" width="72" height="302" fill="#1d2e38" stroke="#0c141a" stroke-width="3"/>
        <rect x="154" y="164" width="72" height="302" fill="#1d2e38" stroke="#0c141a" stroke-width="3"/>
        <clipPath id="gallery-door-glass"><path d="M76 166h68v298H76Zm80 0h68v298h-68Z"/></clipPath>
        <g clip-path="url(#gallery-door-glass)">${DoorwayView.slot("conservatory",{x:74,y:164,width:152,height:302},{stageX:150,kind:"glass"})}</g>
        <line x1="110" y1="164" x2="110" y2="466" stroke="#0c141a" stroke-width="2" opacity="0.6"/>
        <line x1="190" y1="164" x2="190" y2="466" stroke="#0c141a" stroke-width="2" opacity="0.6"/>
        <line x1="74" y1="260" x2="146" y2="260" stroke="#0c141a" stroke-width="2" opacity="0.6"/>
        <line x1="154" y1="260" x2="226" y2="260" stroke="#0c141a" stroke-width="2" opacity="0.6"/>
        <line x1="74" y1="360" x2="146" y2="360" stroke="#0c141a" stroke-width="2" opacity="0.6"/>
        <line x1="154" y1="360" x2="226" y2="360" stroke="#0c141a" stroke-width="2" opacity="0.6"/>
        <line x1="84" y1="182" x2="80" y2="240" stroke="#9fc0d0" stroke-width="1.6" opacity="0.25"/>
        <line x1="164" y1="290" x2="160" y2="350" stroke="#9fc0d0" stroke-width="1.6" opacity="0.25"/>
        <rect x="74" y="164" width="152" height="302" fill="#9cc3dc" opacity="0.05"/>
        <rect x="222" y="320" width="7" height="16" rx="2" fill="#8a7148" data-door-mounted="handle"/>
        ${RoomArt.doorCaption("the conservatory",150,214,{lens:true})}
        </g>
        <polygon points="60,480 240,480 280,548 30,548" fill="#9cc3dc" opacity="0.05"/>
        <path d="M60,150 L240,150" stroke="#2c2117" stroke-width="9"/>
      </g>
      <!-- the bathroom door: paint scraped to bare wood at handle height,
           as if somebody held on while they decided whether to go in -->
      <g id="v_gbath" ${RoomArt.aperture(144, 322)}>
        <rect x="980" y="150" width="160" height="330" fill="#241c13"/>
        <g data-door-leaf>
        <rect x="988" y="158" width="144" height="322" fill="#3a2c1e" stroke="#1c1510" stroke-width="5"/>
        <rect x="1000" y="172" width="120" height="120" fill="#2c211a" stroke="#1c1510" stroke-width="3"/>
        <rect x="1000" y="310" width="120" height="150" fill="#2c211a" stroke="#1c1510" stroke-width="3"/>
        <circle cx="1010" cy="330" r="6" fill="#8a7148" data-door-mounted="handle"/>
        <path d="M996,320 q10,14 4,26 M1002,352 q8,10 2,20" stroke="#5d4a35" stroke-width="3" fill="none" opacity="0.7"/>
        ${RoomArt.doorCaption("the small bathroom",1060,214,{lens:true})}
        </g>
        <!-- cold light under the door, and water light moving on the ceiling -->
        <rect x="990" y="475" width="140" height="4" fill="#9cc3dc" opacity="0.22"/>
        <polygon points="988,480 1132,480 1160,520 962,520" fill="#9cc3dc" opacity="0.06"/>
      </g>
      ${Annex.entranceArt("gallery")}
      ${LouverRoom.homeArt()}
      <!-- a framed photograph of the house, taken from the path -->
      <g id="v_gphoto">
        <rect x="420" y="180" width="90" height="110" fill="#221a12" stroke="#4a3826" stroke-width="6"/>
        <rect x="430" y="190" width="70" height="90" fill="#c9bb9b"/>
        <polygon points="438,246 465,226 492,246" fill="#5a4a3a"/>
        <rect x="442" y="246" width="46" height="26" fill="#6b5d4a"/>
        <rect x="460" y="254" width="10" height="18" fill="#3a2f22"/>
        <path d="M432,268 q34,-6 66,0" stroke="#8a7f6c" stroke-width="2" fill="none" opacity="0.7"/>
        <text x="465" y="318" data-roomlabel="1" text-anchor="middle" font-family="Georgia" font-size="13" fill="#6b5d4a" font-style="italic">house 17, from the path</text>
      </g>
      ${RoomArt.door("gowest", RoomArt.layout.lodger, { label: "WEST", color: "#66503d" })}
      <!-- the chair is beneath the photograph, out of the doorway -->
      ${RoomArt.chair("gchair", 473, 556, {pose:FurnitureWear.pose(), moving:RoomArt.consume("chair-fall")})}
    </g>
    <g id="layer-front">
      <rect width="1280" height="720" fill="#0b0806" opacity="${act2 ? "0.16" : "0.08"}"/>
    </g>
    <g id="hotspots">
      ${Annex.entranceHotspot("gallery", hs)}
      ${LouverRoom.homeSpot(hs)}
      ${hs("gcons", 52, 140, 196, 350, "A glass door, misted from the other side", "v_gcons")}
      ${hs("gbath", 972, 140, 176, 360, "A bathroom door, paint scraped at the handle", "v_gbath")}
      ${hs("gphoto", 412, 172, 106, 126, "A framed photograph", "v_gphoto")}
      ${hs("gwin", 548, 138, 224, 174, "The window", "v_gwin")}
      ${RoomArt.doorHit(hs, "gowest", RoomArt.layout.lodger, "West Bedroom")}
      ${hs("gchair", 428, FurnitureWear.pose()==="fallen" ? 505 : 376, 108, FurnitureWear.pose()==="fallen" ? 66 : 194, FurnitureWear.pose()==="fallen" ? "Inspect the collapsed chair" : "A chair, facing the wall", "v_gchair")}
      ${hs("gback", 1180, 140, 100, 440, "Back to the corridor", "")}
    </g>
    </svg>`;
  }

  /* =====================================================================
     CONSERVATORY — a glasshouse the house keeps half drowned in mist
  ===================================================================== */
  function svgConservatory() {
    const reduced = Settings.get("reducedMotion");
    /* one fern frond: a stem of thin curved leaves */
    const frond = (x, y, s, flip) => {
      const d = flip ? -1 : 1;
      let out = `<path d="M${x},${y} q${d * 6 * s},${-24 * s} ${d * 13 * s},${-38 * s}" stroke="#2f4a30" stroke-width="${2.6 * s}" fill="none" stroke-linecap="round"/>`;
      for (let i = 0; i < 5; i++) {
        const a = -38 * s * (0.35 + i * 0.16);
        out += `<path d="M${x + d * (2 + i * 1.6) * s},${y + a} q${d * 8 * s},${-7 * s} ${d * 13 * s},${-9 * s}" stroke="#3f5f40" stroke-width="${1.8 * s}" fill="none" stroke-linecap="round"/>`;
      }
      return out;
    };
    const fernBunch = (x, y, s) => frond(x, y, s, false) + frond(x, y, s, true) + frond(x - 7 * s, y + 3, s * 0.78, true) + frond(x + 7 * s, y + 3, s * 0.78, false);
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    <defs>
      <linearGradient id="consky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d1720"/><stop offset="1" stop-color="#1b2a33"/>
      </linearGradient>
      <linearGradient id="conglass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#243a46"/><stop offset="1" stop-color="#152530"/>
      </linearGradient>
      <linearGradient id="confloor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1c2624"/><stop offset="1" stop-color="#111a17"/>
      </linearGradient>
    </defs>
    <g id="layer-back">
      <rect width="1280" height="720" fill="url(#consky)"/>
      <!-- moon, high and small, through the glass -->
      ${moonView(985, 84, 28, { skyTop: "#0d1720", skyBot: "#1b2a33" })}
      <!-- a treeline far away, seen through the mist -->
      <path d="M0,236 q60,-34 120,0 q60,-30 120,0 q60,-30 120,0 q60,-30 120,0 q60,-30 120,0 q60,-30 120,0 q60,-30 120,0 q60,-28 120,0 q60,-30 120,0 q60,-30 120,0 q60,-28 120,0 l0,80 l-1280,0 Z" fill="#0e1a20" opacity="0.9"/>
      ${windowBirds("cons", { x: 0, y: 40, w: 1280, h: 200 }, { scale: 1.3, band: [0.1, 0.9], flock: true, color: "#08101a" })}
      <!-- glass roof: a ridge at top, panes sloping to the eave -->
      <g id="v_conroof">
        <polygon points="0,150 640,34 640,80 0,196" fill="url(#conglass)" opacity="0.95"/>
        <polygon points="640,34 1280,150 1280,196 640,80" fill="#172731" opacity="0.95"/>
        <defs><clipPath id="conservatory-finish-roof"><path d="M0 150l640-116 640 116v46L640 80 0 196Z"/></clipPath></defs>
        <g clip-path="url(#conservatory-finish-roof)">${WindowFinish.pane("conservatory-roof",1,32,1278,164,{damp:true})}</g>
        ${(() => {
          let s = "";
          for (let i = 1; i < 12; i++) {
            const t = i / 12;
            s += `<line x1="${640 * t}" y1="${34 + (150 - 34) * t}" x2="${640 * t}" y2="${80 + (196 - 80) * t}" stroke="#0c141a" stroke-width="4" opacity="0.6"/>`;
          }
          return s;
        })()}
        <line x1="0" y1="150" x2="640" y2="34" stroke="#2c424e" stroke-width="5" opacity="0.6"/>
        <line x1="640" y1="34" x2="1280" y2="150" stroke="#2c424e" stroke-width="5" opacity="0.6"/>
      </g>
      <!-- glass side walls: muntins, panes, and honest condensation -->
      <g data-conservatory-walls="">
        ${Array.from({length:8},(_,i)=>WindowFinish.pane("con-wall-"+i,44+i*150,200,146,316,{damp:true})).join("")}
      </g>
      ${[...Array(9)].map((_, i) => `<line x1="${40 + i * 150}" y1="196" x2="${40 + i * 150}" y2="520" stroke="#0c141a" stroke-width="5" opacity="0.5"/>`).join("")}
      ${[...Array(8)].map((_, i) => `<rect x="${44 + i * 150}" y="200" width="146" height="316" fill="#1c2e38" opacity="0.13"/>`).join("")}
      ${[...Array(16)].map((_, i) => `<line x1="${64 + i * 82}" y1="${212 + (i % 5) * 58}" x2="${60 + i * 82}" y2="${302 + (i % 6) * 46}" stroke="#9fc0d0" stroke-width="2" opacity="0.16"/>`).join("")}
      <!-- damp stone floor -->
      <rect x="0" y="520" width="1280" height="200" fill="url(#confloor)"/>
      ${[...Array(7)].map((_, i) => `<line x1="${i * 200}" y1="520" x2="${i * 200 + 90}" y2="720" stroke="#0a120f" stroke-width="2" opacity="0.5"/>`).join("")}
      ${[...Array(4)].map((_, i) => `<line x1="0" y1="${520 + i * 50}" x2="1280" y2="${520 + i * 50}" stroke="#0a120f" stroke-width="2" opacity="0.4"/>`).join("")}
      <polygon points="150,600 330,600 350,622 128,622" fill="#27404a" opacity="0.3"/>
      <polygon points="760,640 960,640 980,664 738,664" fill="#27404a" opacity="0.26"/>
    </g>
    <g id="layer-mid">
      <!-- planter boxes along the left wall -->
      <g id="v_planterL">
        <rect x="60" y="430" width="190" height="92" rx="6" fill="#2c2117" stroke="#1a130d" stroke-width="4"/>
        <rect x="70" y="440" width="170" height="12" fill="#241a10"/>
        ${fernBunch(110, 436, 1.6)}${fernBunch(158, 442, 1.35)}${fernBunch(214, 434, 1.5)}
      </g>
      <!-- planter boxes along the right wall -->
      <g id="v_planterR">
        <rect x="1030" y="430" width="190" height="92" rx="6" fill="#2c2117" stroke="#1a130d" stroke-width="4"/>
        <rect x="1040" y="440" width="170" height="12" fill="#241a10"/>
        ${fernBunch(1080, 438, 1.55)}${fernBunch(1126, 444, 1.3)}${fernBunch(1180, 436, 1.45)}
      </g>
      <!-- a tall potted palm, leaning toward the moon -->
      <g id="v_palm">
        <path d="M198,560 L182,330" stroke="#241a10" stroke-width="12" stroke-linecap="round"/>
        ${[0, 1, 2, 3, 4].map(i => `<path d="M${184},${352 + i * 30} q${(i % 2 ? -1 : 1) * 66},-${34 + (i % 3) * 10} ${(i % 2 ? -1 : 1) * 108},${-8 - i * 6}" stroke="#3f5f40" stroke-width="${9 - i}" fill="none" stroke-linecap="round"/>`).join("")}
        <path d="M168,566 L228,566 L222,606 L174,606 Z" fill="#4a3a2a"/>
        <ellipse cx="198" cy="566" rx="30" ry="7" fill="#33261a"/>
      </g>
      <!-- hanging baskets trailing from the roof -->
      <g id="v_hang">
        <line x1="380" y1="120" x2="380" y2="170" stroke="#241a10" stroke-width="3"/>
        <path d="M350,170 q30,26 60,0 Z" fill="#2c2117"/>
        ${fernBunch(368, 196, 0.9)}${fernBunch(398, 200, 0.8)}
        <path d="M360,214 q10,40 26,74 M396,216 q-6,44 -16,78" stroke="#3a5a3c" stroke-width="3" fill="none" stroke-linecap="round"/>
        <line x1="900" y1="120" x2="900" y2="170" stroke="#241a10" stroke-width="3"/>
        <path d="M870,170 q30,26 60,0 Z" fill="#2c2117"/>
        ${fernBunch(888, 196, 0.9)}${fernBunch(918, 200, 0.8)}
        <path d="M880,214 q10,40 26,74 M916,216 q-6,44 -16,78" stroke="#3a5a3c" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
      ${FurnitureArt.gardenBench("bench",640,648,354)}
      ${FalseRookeryRoom.homeArt()}
      <!-- a small table with the gramophone: the song that will not end -->
      <g id="v_gramophone">
        ${FurnitureArt.table("gramophone-stand",{x:1062,y:566,w:116,depth:8,splay:10,apron:8,floor:616,material:"painted",wrap:false})}
        <circle cx="1120" cy="556" r="34" fill="#2b241d" stroke="#0f1416" stroke-width="3"/>
        <circle cx="1120" cy="556" r="26" fill="#3a3128"/>
        <circle cx="1120" cy="556" r="9" fill="#0f1416"/>
        <circle cx="1120" cy="556" r="3" fill="#8a7148"/>
        <path d="M1188,556 q0,-16 16,-16 q16,0 16,16 q0,12 -8,16 l-8,6 q-8,-6 -16,-22 Z" fill="#8a7148"/>
        <path d="M1196,546 q14,-10 24,0" stroke="#c9a35f" stroke-width="3" fill="none"/>
        <rect x="1186" y="566" width="8" height="18" rx="3" fill="#5d4a35"/>
        <rect x="1148" y="566" width="8" height="10" rx="3" fill="#5d4a35"/>
        ${reduced ? "" : `<circle cx="1120" cy="556" r="38" fill="none" stroke="#8a7148" stroke-width="1.4" opacity="0.35"><animate attributeName="opacity" values="0.35;0.12;0.35" dur="7s" repeatCount="indefinite"/></circle>`}
      </g>
      ${DemoRecords.gramophoneArt()}
      <!-- a watering can, left where someone set it down -->
      <g id="v_wcan">
        <ellipse cx="560" cy="662" rx="24" ry="5" fill="#0a120f" opacity="0.5"/>
        <path d="M540,642 L588,642 L584,666 L544,666 Z" fill="#4a5550"/>
        <path d="M584,646 q16,-4 18,2 l-4,6 q-14,-2 -16,-4 Z" fill="#4a5550"/>
        <path d="M544,646 q-14,6 -10,20 q6,10 18,6" fill="none" stroke="#4a5550" stroke-width="4"/>
      </g>
    </g>
    <g id="layer-front">
      <!-- static mist, low and slow: the engine adds the living fog on top -->
      <ellipse cx="340" cy="600" rx="300" ry="26" fill="#6f8a84" opacity="0.08" filter="url(#fxblur8)">
        ${reduced ? "" : `<animateTransform attributeName="transform" type="translate" values="-160,0;240,0;-160,0" dur="110s" repeatCount="indefinite"/>`}
      </ellipse>
      <ellipse cx="960" cy="640" rx="320" ry="28" fill="#6f8a84" opacity="0.07" filter="url(#fxblur8)">
        ${reduced ? "" : `<animateTransform attributeName="transform" type="translate" values="200,0;-220,0;200,0" dur="130s" repeatCount="indefinite"/>`}
      </ellipse>
      <!-- a foreground frond, near the lens -->
      <g id="v_nearleaf" opacity="0.92">
        ${fernBunch(52, 712, 2.4)}
        ${fernBunch(1236, 714, 2.2)}
      </g>
    </g>
    <g id="hotspots">
      ${FalseRookeryRoom.homeSpot(hs)}
      ${hs("cback", 0, 150, 60, 430, "Return to the Back Landing", "")}
      ${hs("gramophone", 1080, 500, 150, 120, "A gramophone", "v_gramophone")}
      ${DemoRecords.gramophoneHotspots(hs)}
      ${hs("bench", 460, 540, 360, 130, "A wrought iron bench", "v_bench")}
      ${hs("planterL", 50, 420, 210, 110, "Ferns in a wooden planter", "v_planterL")}
      ${hs("planterR", 1020, 420, 210, 110, "Ferns in a wooden planter", "v_planterR")}
      ${hs("palm", 140, 320, 120, 250, "A tall palm", "v_palm")}
      ${hs("hang", 340, 160, 140, 130, "Hanging baskets", "v_hang")}
      ${hs("hang2", 860, 160, 140, 130, "Hanging baskets", "v_hang")}
      ${hs("wcan", 528, 634, 88, 44, "A watering can", "v_wcan")}
      ${hs("cwin", 1210, 150, 60, State.flag("fullSurvey")===true ? 160 : 430, "The glass", "")}
      ${TwoTinesRoom.entry(hs)}
    </g>
    </svg>`;
  }

  /* =====================================================================
     PORCH — small art helpers
     Rocky (not grassy) ground, grounded pots with real plants, a coir mat,
     a cast-iron Dutch wall-lantern (muurlantaarn), moss with drawn blades,
     and a dimmer, blurrier lit window. All flat vector so quality tiers can
     simply drop the blur/shadow.
  ===================================================================== */
  let _rockRng = 9173;
  function _rr() { _rockRng = (_rockRng * 1664525 + 1013904223) >>> 0; return _rockRng / 4294967296; }
  /* rocky ground: scattered irregular stones of varied size over the yard,
     deliberately NOT a grass field. Inside the path polygon stones are dirt. */
  function rockyGround() {
    let s = "";
    const inPath = (x, y) => {
      if (y < 574 || y > 720) return false;
      const half = 40 + (y - 574) / (720 - 574) * 150;   // path widens to viewer
      return Math.abs(x - 640) < half;
    };
    // a few dozen pebbles across the lawn (sides of the path)
    for (let i = 0; i < 70; i++) {
      const x = _rr() * 1280;
      const y = 548 + _rr() * 168;
      if (inPath(x, y)) continue;
      const r = 2 + _rr() * 5;
      const tone = _rr();
      const fill = tone < 0.45 ? "#2a3038" : tone < 0.8 ? "#333a42" : "#23282f";
      const skw = 0.7 + _rr() * 0.7;
      s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(r * skw).toFixed(1)}" ry="${(r * 0.55).toFixed(1)}" fill="${fill}"/>`;
      s += `<ellipse cx="${(x - r * 0.2).toFixed(0)}" cy="${(y - r * 0.18).toFixed(0)}" rx="${(r * 0.32).toFixed(1)}" ry="${(r * 0.16).toFixed(1)}" fill="#3c444d" opacity="0.6"/>`;
    }
    // larger cracked rocks near the tree bases / yard edges
    const big = [[120, 600, 16], [180, 668, 22], [1090, 610, 15], [1150, 672, 20], [80, 700, 18], [1210, 706, 17]];
    for (const [x, y, r] of big) {
      s += `<path d="M${x - r},${y + r * 0.3} q${-r * 0.2},${-r} ${r * 0.3},${-r * 0.9} q${r},${-r * 0.2} ${r * 0.8},${r * 0.6} q${r * 0.1},${r * 0.7} ${-r * 0.5},${r * 0.7} z" fill="#2b3138"/>`;
      s += `<path d="M${x - r * 0.7},${y - r * 0.2} l${r * 0.5},${-r * 0.2} l${r * 0.3},${r * 0.35}" stroke="#191d23" stroke-width="1.4" fill="none" opacity="0.7"/>`;
      s += `<ellipse cx="${x - r * 0.25}" cy="${y - r * 0.4}" rx="${r * 0.4}" ry="${r * 0.2}" fill="#3a424b" opacity="0.7"/>`;
    }
    return `<g id="v_rocks">${s}</g>`;
  }
  /* moss at a tree base: a soft mound plus drawn blades/leaflets so it reads
     as moss/undergrowth rather than a flat green blur. */
  function mossClump(cx, cy, scl) {
    let s = "";
    // mound
    s += `<ellipse cx="${cx}" cy="${cy + 4}" rx="${46 * scl}" ry="${12 * scl}" fill="#11180f"/>`;
    s += `<ellipse cx="${cx - 6}" cy="${cy + 1}" rx="${34 * scl}" ry="${9 * scl}" fill="#18221a"/>`;
    // blades: small upward strokes of varied green, pixel-ish
    const greens = ["#2b3d24", "#33482b", "#24341f", "#3c5230"];
    for (let i = 0; i < 26; i++) {
      const x = cx - 36 * scl + _rr() * 72 * scl;
      const h = (5 + _rr() * 9) * scl;
      const lean = (_rr() - 0.5) * 8 * scl;
      const col = greens[i % greens.length];
      s += `<path d="M${x.toFixed(1)},${cy + 2} q${(lean * 0.4).toFixed(1)},${(-h * 0.6).toFixed(1)} ${lean.toFixed(1)},${(-h).toFixed(1)}" stroke="${col}" stroke-width="${(1.1 + _rr()).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
    }
    // tiny leaflet dots
    for (let i = 0; i < 12; i++) {
      const x = cx - 30 * scl + _rr() * 60 * scl;
      s += `<circle cx="${x.toFixed(1)}" cy="${(cy - 2 - _rr() * 5).toFixed(1)}" r="${(0.9 + _rr() * 1.1).toFixed(1)}" fill="${["#3a5030", "#2b3d24", "#425a34"][i % 3]}"/>`;
    }
    return s;
  }
  // Each pot's plant, ceramic rim and contact shadow share its ground anchor.
  function flowerPot(cx, baseY, scale, kind, tipped=false) {
    const quality=Settings.get("quality"), detailed=quality!=="low";
    const shapes=[
      {rim:22,body:19,foot:11,height:33,ceramic:"#a4694d",dark:"#593b2b",stem:"#78866b"},
      {rim:26,body:23,foot:13,height:40,ceramic:"#97764b",dark:"#4e3d28",stem:"#839376"},
      {rim:25,body:22,foot:14,height:38,ceramic:"#7e5344",dark:"#402e29",stem:"#627961"},
    ];
    const {rim,body,foot,height,ceramic,dark,stem}=shapes[kind];
    const y=-height, id="porch-pot-"+kind;
    const outline=`M${-body} ${y+3}Q${-body+3} -12 ${-foot} -4Q0 1 ${foot} -4Q${body-3} -12 ${body} ${y+3}Z`;
    const hues=kind===2?["#405949","#506756","#697e61","#384d45","#87907b"]:["#4e6542","#607556","#839672","#496151","#9c9e70"];
    const seeds=[
      [[0,-1,22],[-6,-12,25],[5,13,27],[-9,-15,19],[8,14,19],[-3,6,32],[2,-15,28]],
      [[0,4,23],[-5,-12,29],[5,18,26],[-6,-15,18],[8,15,12],[-4,12,26]],
      [[-2,-21,18],[0,17,23],[2,9,31],[-3,-15,27],[3,22,15],[-5,-19,22]]
    ][kind];
    const zy=y-1,drain=kind===1?"#352821":"#322d25";
    const leaves=seeds.slice(0,detailed?seeds.length:4).map(([sx,tx,len],i)=>{
      const tip=tx,left=tip<sx?1:-1,top=zy-len,mid=top+len*.38;
      const blade=(px,py,r,sz)=>`<g transform="translate(${px} ${py}) rotate(${r}) scale(${sz})">
         <path d="M0 0C-9-4-11-11-3-18 3-15 7-15 8-10Q8-3 0 0Z" fill="${hues[(i+kind)%hues.length]}"/>
         ${detailed?'<path d="M0 0q-4-8-2-16m0 8-5-3m5 5 8-4" fill="none" stroke="#a7a183" stroke-width=".55" opacity=".72"/>':""}</g>`;
      const petal=(px,py)=>`<g transform="translate(${px} ${py})">
         <path d="M0 2q-7-1-6-5 1-4 5-1-1-5 3-5 4 1 2 6 5-2 4 2-1 4-6 4Z" fill="${i%2?"#a58965":"#cab18e"}" stroke="#735d4b" stroke-width=".65"/>
         <ellipse cx="1" cy="-1" rx="2" ry="1.5" fill="#745a40"/>${detailed?'<path d="M-4-3l3 2m2-4 1 4m1 0 4-1" fill="none" stroke="#dec7a0" stroke-width=".7" opacity=".65"/>':""}</g>`;
      if(kind===1)return `<path d="M${sx} ${zy} Q${sx+left*4} ${top-9} ${tip} ${top}" stroke="#726754" stroke-width="1.15" fill="none"/>
          ${i%2===0?petal(tip,top):`<path d="M${tip} ${top}l${-left*6} 4 .4-6Z" fill="#aa8559"/>`}
          ${detailed?blade((sx+tip)*.5,mid,left*-69,.61):""}`;
      if(kind===2){
        const fronds=Array.from({length:detailed?6:3},(_,j)=>{
           const t=(j+1)/(detailed?8:5),u=sx+(tip-sx)*t*t,v=zy+(top-zy)*t;
           const w=(1-t)*6.4,c=hues[(i+j)%hues.length];
           return `<path d="M${u} ${v}q${-w} -3 ${-w*1.52} -6q${w*1.24} -.2 ${w*1.52} 6q${w*.74} -4 ${w*1.45} -5q${-.14*w} 4 ${-w*1.45} 5Z" fill="${c}"/>`;
        }).join("");
        return `<path d="M${sx} ${zy}Q${sx} ${mid} ${tip} ${top}" stroke="#779073" stroke-width="1.2" fill="none"/>${fronds}`;
      }
      return `<path d="M${sx} ${zy}Q${sx} ${mid} ${tip} ${top}" stroke="${stem}" stroke-width="1.2" fill="none"/>
         ${blade(tip,top,left*-43,.66+i%3*.11)}${detailed?blade((sx+tip)*.5,mid,left*61,.64):""}`;
    }).join("");
    const edge=Array.from({length:detailed?12:4},(_,i)=>{
      const x=-rim+5+(i*11)%(2*rim-8),y0=y-2+(i*13)%5*.7;
      return `<ellipse cx="${x}" cy="${y0}" rx="${.66+i%3*.23}" ry=".54" fill="${i%3===0?"#7d6745":"#433b2d"}"/>`;
    }).join("");
    const wilt=kind===1&&State.flag("porch-pot1-turned")===true;
    return `<g transform="translate(${cx} ${baseY}) scale(${scale})" data-porch-planter="${kind}">
     <defs><linearGradient id="${id}" x2="1" y2=".25"><stop stop-color="${dark}"/><stop offset=".41" stop-color="${ceramic}"/><stop offset=".72" stop-color="${dark}"/><stop offset="1" stop-color="#391f1c"/></linearGradient>
     <clipPath id="${id}-clay"><path d="${outline}"/></clipPath></defs>
     <ellipse cy="0" rx="${rim+6}" ry="5.6" fill="#080c0d" opacity=".65" data-pot-ground="0"/>
     <path d="M${-rim-5} 2q${rim} 6 ${2*rim+15} 0l-4 4q-${rim*1.4} 4 -${2*rim+10} -.4Z" fill="${drain}" opacity="${detailed?".72":".41"}" data-pot-drain/>
     ${detailed?'<path d="M-9 5q15 3 37-1" stroke="#736655" opacity=".58" stroke-width=".8" fill="none"/>':""}
     <g transform="${tipped?"rotate(-13 0 -3)":"translate(0 0)"}">
      <path d="M${-foot-4} -6Q0 -10 ${foot+4} -6l-2 5Q0 3 ${-foot-2} -1Z" fill="${dark}" stroke="#30241e" stroke-width="1.2"/>
      <path d="${outline}" fill="url(#${id})" stroke="#241d1a" stroke-width="1.3"/>
      ${detailed?`<path data-pot-crack clip-path="url(#${id}-clay)" d="M${kind===1?-15:6} ${y+4}l-2 8 4 5-3 8 2 5m-2-13 4 0 3 4" stroke="#423227" stroke-width=".95" fill="none" opacity=".85"/>`:""}
      ${detailed?`<g clip-path="url(#${id}-clay)">
         <path d="M${-body-2} ${y+8}q${body} 10 ${body*2+4} 1m${-body*2-1} 4q${body} 9 ${body*2} 0m${-body*2} 7q${body} 9 ${body*2} 0" stroke="#d6a47a" stroke-width=".9" fill="none" opacity=".31"/>
         <path d="M${rim-6} ${y+7}q-8 7-7 16m${-rim+5} 6 2 7" stroke="#284135" stroke-width="2" opacity=".32" fill="none"/>
         <image href="art/porch-grounds/clay-${quality}.webp" x="${kind===1?-rim-6:-rim}" y="${y}" width="${2*rim+kind*3}" height="${height}" preserveAspectRatio="none" opacity="${kind===2?.36:kind===1?.43:.50}" style="mix-blend-mode:soft-light"/>
       </g>`:""}
      <ellipse cy="${y+2}" rx="${rim}" ry="6.3" fill="${dark}" stroke="#30241e" stroke-width="1"/>
      <path d="M${-rim} ${y-1}q${rim} 10 ${rim*2} 0v5q${-rim} 12 ${-rim*2} 0Z" fill="url(#${id})" stroke="#30241e" stroke-width="1.2"/>
      <ellipse cy="${y-2}" rx="${rim}" ry="6" fill="#211b18" stroke="${ceramic}" stroke-width="1.55"/>
      <path d="M${-rim+4} ${y}q${rim-4} 6 ${2*rim-8} 0-7-4-16-2-12-2-${2*rim-31} 2Z" fill="#352b22"/>
      ${edge}
      <g data-pot-leaves="${["ivy","paper flowers","fern"][kind]}" ${wilt?`transform="rotate(-6 0 ${zy})"`:""}><g>${animOn("trees")?`<animateTransform attributeName="transform" type="rotate" values="-1 0 ${y};1 0 ${y};-1 0 ${y}" dur="${5.6+kind*.7}s" repeatCount="indefinite"/>`:""}${leaves}</g></g>
     </g>
    </g>`;
  }

  /* =====================================================================
     PORCH
  ===================================================================== */
  function svgPorch(capture) {
    const sidingQuality = quality();
    const hasKey = !capture && State.hasItem("houseKey");
    const returnView = capture ? capture.reading === "second-delivery" : ReturnDelivery.active();
    const carrier = !capture && StreetCarrier.active();
    const reducedMotion = Settings.get("reducedMotion");
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    <defs>
      <filter id="blurf"><feGaussianBlur stdDeviation="3"/></filter>
      ${sidingQuality==="low"?"":`<pattern id="weathered-siding-grain" x="181" y="119" width="500" height="224" patternUnits="userSpaceOnUse">
        <image href="art/porch-grounds/siding-${sidingQuality}.webp" width="500" height="224" preserveAspectRatio="none"/>
      </pattern>`}
      <linearGradient id="eaveshadow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#05070b" stop-opacity="0.84"/>
        <stop offset="0.75" stop-color="#05070b" stop-opacity="0.74"/>
        <stop offset="1" stop-color="#05070b" stop-opacity="0.5"/>
      </linearGradient>
      <clipPath id="roofclip"><polygon points="150,124 640,30 1130,124"/></clipPath>
      <clipPath id="mistclip"><path clip-rule="evenodd" d="M0,540 H1280 V720 H0 Z M600,574 L680,574 L830,720 L452,720 Z"/></clipPath>
      <linearGradient id="roofsheen" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#8aa2bc" stop-opacity="0"/>
        <stop offset="0.5" stop-color="#8aa2bc" stop-opacity="0.10"/>
        <stop offset="1" stop-color="#8aa2bc" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="forestfog" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8a97a6" stop-opacity="0"/>
        <stop offset="0.5" stop-color="#8a97a6" stop-opacity="0.16"/>
        <stop offset="1" stop-color="#8a97a6" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <g id="layer-back">
      <rect width="1280" height="720" fill="url(#nightg)"/>
      ${[...Array(46)].map((_, i) => `<circle cx="${(i * 137 + 40) % 1280}" cy="${(i * 61) % 200 + 12}" r="${i % 3 === 0 ? 1.7 : i % 4 === 0 ? 1.2 : 0.9}" fill="#cfd8e0" opacity="${0.3 + (i % 5) * 0.11}"/>`).join("")}
      ${reducedMotion ? "" : `
      <!-- an occasional shooting star, gone almost before it is seen -->
      <g transform="translate(310,120)">
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.90;0.905;0.925;0.93;1" dur="19s" repeatCount="indefinite"/>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0,0;0,0;150,90;150,90;0,0" keyTimes="0;0.90;0.905;0.925;0.93;1" dur="19s" repeatCount="indefinite"/>
            <line x1="0" y1="0" x2="-34" y2="16" stroke="#c9d8e6" stroke-width="2" stroke-linecap="round"/>
            <line x1="0" y1="0" x2="-20" y2="9" stroke="#eaf2f8" stroke-width="1.2" opacity="0.8"/>
            <circle cx="0" cy="0" r="1.8" fill="#ffffff"/>
          </g>
        </g>
      </g>
      <g transform="translate(840,70)">
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;0.85;0.85;0;0" keyTimes="0;0.86;0.87;0.89;0.895;1" dur="27s" repeatCount="indefinite"/>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0,0;0,0;120,80;120,80;0,0" keyTimes="0;0.86;0.87;0.89;0.895;1" dur="27s" repeatCount="indefinite"/>
            <line x1="0" y1="0" x2="-30" y2="14" stroke="#c9d8e6" stroke-width="1.8" stroke-linecap="round"/>
            <circle cx="0" cy="0" r="1.6" fill="#ffffff"/>
          </g>
        </g>
      </g>`}
      ${moonView(1120, 90, 34, { skyTop: "#141b26", skyBot: "#1d2733" })}
      <!-- generated forest: far treeline, drifting fog, then the near trees whose branches wave -->
      <g id="v_forest">
        ${forestFar()}
        ${forestFog()}
        ${forestNear()}
        ${typeof Birds !== "undefined" ? Birds.part("back") : ""}
      </g>
      <rect x="0" y="540" width="1280" height="180" fill="#12161c"/>
      <rect x="0" y="536" width="1280" height="6" fill="#0c0f13"/>
      <!-- rocky (not grassy) yard: varied stones, plus moss at each tree base -->
      ${rockyGround()}
      <g id="v_moss">${mossClump(70, 692, 1.15)}${mossClump(1212, 696, 1.1)}${mossClump(250, 704, 0.8)}${mossClump(1040, 706, 0.8)}</g>
      <!-- packed dirt path from the step, widening toward the viewer -->
      <polygon points="600,574 680,574 830,720 452,720" fill="#1a1e27" opacity="0.92"/>
      <polygon points="600,574 680,574 812,720 470,720" fill="#151923" opacity="0.6"/>
      <!-- stepping stones down the path -->
      <ellipse cx="640" cy="600" rx="34" ry="9" fill="#23272f"/>
      <ellipse cx="640" cy="603" rx="34" ry="9" fill="none" stroke="#10131a" stroke-width="2" opacity="0.6"/>
      <ellipse cx="626" cy="636" rx="40" ry="10" fill="#1f232b"/>
      <ellipse cx="626" cy="639" rx="40" ry="10" fill="none" stroke="#10131a" stroke-width="2" opacity="0.6"/>
      <ellipse cx="658" cy="674" rx="46" ry="11" fill="#23272f"/>
      <ellipse cx="658" cy="677" rx="46" ry="11" fill="none" stroke="#10131a" stroke-width="2" opacity="0.6"/>
      <ellipse cx="636" cy="710" rx="52" ry="12" fill="#1f232b"/>
      <!-- dark yard fog: three banks rolling across the garden BEHIND the
           house (the facade is layer-mid, so it stands in front of them).
           Darker and quicker than the indoor fog: a weather, not a mood. -->
      ${(Settings.get("fog") === false) ? "" : `<g id="v_yardfog" pointer-events="none" filter="url(#fxblur8)">
        <g opacity="0.4">
          <ellipse cx="240" cy="516" rx="300" ry="34" fill="#0a0e14"/>
          <ellipse cx="660" cy="536" rx="380" ry="40" fill="#0b0f16"/>
          <ellipse cx="1060" cy="512" rx="300" ry="32" fill="#0a0e14"/>
          <animateTransform attributeName="transform" type="translate" values="-380,0;380,0;-380,0" dur="17s" repeatCount="indefinite"/>
        </g>
        <g opacity="0.55">
          <ellipse cx="300" cy="596" rx="340" ry="30" fill="#080b10"/>
          <ellipse cx="880" cy="612" rx="420" ry="34" fill="#070a0e"/>
          <animateTransform attributeName="transform" type="translate" values="420,0;-420,0;420,0" dur="14s" repeatCount="indefinite"/>
        </g>
        <g opacity="0.36">
          <ellipse cx="520" cy="668" rx="460" ry="26" fill="#06080c"/>
          <ellipse cx="1100" cy="682" rx="380" ry="24" fill="#06080c"/>
          <animateTransform attributeName="transform" type="translate" values="-460,0;460,0;-460,0" dur="12s" repeatCount="indefinite"/>
        </g>
      </g>`}
    </g>
    <g id="layer-mid">
      <!-- house facade: weathered timber clapboard — staggered board seams,
           per-board tone variation and a soft vertical vignette, not flat -->
      <rect x="180" y="120" width="920" height="430" fill="url(#wallg)"/>
      ${sidingQuality==="low"?"":`<rect data-porch-siding x="180" y="120" width="920" height="430" fill="url(#weathered-siding-grain)" opacity="${sidingQuality==="high"?.64:.38}" style="mix-blend-mode:soft-light" pointer-events="none"/>`}
      <rect x="180" y="120" width="920" height="430" fill="#000" opacity="0.12"/>
      ${[...Array(15)].map((_, i) => {
        const y = 148 + i * 28;
        const seams = [180 + ((i * 137) % 360), 180 + ((i * 271 + 180) % 720), 180 + ((i * 419 + 520) % 900)];
        const tone = i % 3 === 0 ? "#2c241b" : "#221b15";
        return `<rect x="180" y="${y - 13}" width="920" height="26" fill="${tone}" opacity="${0.05 + (i % 2) * 0.04}"/>`
             + `<line x1="180" y1="${y}" x2="1100" y2="${y}" stroke="#120e0a" stroke-width="2.4" opacity="0.55"/>`
             + `<line x1="180" y1="${y - 13}" x2="1100" y2="${y - 13}" stroke="#3a3025" stroke-width="1" opacity="0.25"/>`
             + seams.map(sx => `<line x1="${sx}" y1="${y - 13}" x2="${sx}" y2="${y}" stroke="#120e0a" stroke-width="1.6" opacity="0.4"/>`).join("");
      }).join("")}
      <rect x="180" y="120" width="120" height="430" fill="#000" opacity="0.18"/>
      <rect x="980" y="120" width="120" height="430" fill="#000" opacity="0.18"/>
      <!-- roof: gabled, shingled, the right slope catching the moon -->
      <g id="v_roof">
        <g clip-path="url(#roofclip)">
          <rect x="150" y="30" width="980" height="94" fill="#221c16"/>
          <polygon points="640,30 1130,124 640,124" fill="#26201a"/>
          <polygon points="150,124 640,30 640,124" fill="#191410" opacity="0.6"/>
          ${roofGrain()}
          <!-- the chimney's own shadow, thrown down the left slope -->
          <polygon points="336,86 368,86 350,124 316,124" fill="#060505" opacity="0.24"/>
          <!-- shingle courses: each side follows its own slope and stops at the
               ridge and the eave, so no line ever crosses off the roof -->
          ${(() => {
            const ridge = 640, top = 30, eave = 124, run = 490;
            const xL = y => ridge - run * (y - top) / (eave - top);
            const xR = y => ridge + run * (y - top) / (eave - top);
            let s = "";
            for (let y = 36; y <= 122; y += 7) {
              s += `<line x1="${xL(y).toFixed(1)}" y1="${y}" x2="${ridge}" y2="${y}" stroke="#0e0c0a" stroke-width="1.3" opacity="0.45"/>`;
              s += `<line x1="${ridge}" y1="${y}" x2="${xR(y).toFixed(1)}" y2="${y}" stroke="#2c251e" stroke-width="1.3" opacity="0.55"/>`;
            }
            return s;
          })()}
          <!-- soft shingle texture: blurred courses so the roof reads as weathered -->
          <g filter="url(#blurf)" opacity="0.5">
            ${(() => {
              const ridge = 640, top = 30, eave = 124, run = 490;
              const xL = y => ridge - run * (y - top) / (eave - top);
              const xR = y => ridge + run * (y - top) / (eave - top);
              let s = "";
              for (let y = 40; y <= 118; y += 14) {
                s += `<line x1="${xL(y).toFixed(1)}" y1="${y}" x2="${ridge}" y2="${y}" stroke="#080604" stroke-width="3" opacity="0.4"/>`;
                s += `<line x1="${ridge}" y1="${y}" x2="${xR(y).toFixed(1)}" y2="${y}" stroke="#0c0a08" stroke-width="3" opacity="0.5"/>`;
              }
              return s;
            })()}
          </g>
          ${roofSeams()}
          ${roofShadow()}
          <!-- moonlight sheen: one wide band creeping across the tiles -->
          ${reducedMotion ? "" : `<rect x="-420" y="28" width="300" height="98" fill="url(#roofsheen)" opacity="0.55"><animateTransform attributeName="transform" type="translate" values="0,0;1620,0" dur="150s" repeatCount="indefinite"/></rect>`}
          <line x1="644" y1="34" x2="1126" y2="122" stroke="#8aa2bc" stroke-width="3" opacity="0.18" filter="url(#blurf)"/>
          <line x1="640" y1="30" x2="1130" y2="124" stroke="#6b86a3" stroke-width="1.4" opacity="0.4"/>
          <line x1="150" y1="124" x2="640" y2="30" stroke="#0e0c0a" stroke-width="2" opacity="0.6"/>
          <!-- ridge cap stones, apex to eave on both rake edges -->
          ${(() => {
            let s = "";
            for (let i = 0; i <= 14; i++) {
              const t = i / 14;
              s += `<rect x="${(150 + 486 * t - 7).toFixed(1)}" y="${(124 - 92 * t - 4).toFixed(1)}" width="15" height="8" rx="2" fill="#2c251e" transform="rotate(${(10.7).toFixed(1)} ${(150 + 486 * t).toFixed(1)} ${(124 - 92 * t).toFixed(1)})" opacity="0.9"/>`;
              s += `<rect x="${(644 + 486 * t - 8).toFixed(1)}" y="${(32 + 92 * t - 4).toFixed(1)}" width="15" height="8" rx="2" fill="#332b23" transform="rotate(${(-10.7).toFixed(1)} ${(644 + 486 * t).toFixed(1)} ${(32 + 92 * t).toFixed(1)})" opacity="0.9"/>`;
            }
            return s;
          })()}
        </g>
        <!-- eave gutter and its downpipe, moonlit on the lip -->
        <g id="v_gutter">
          <rect x="146" y="122" width="988" height="7" rx="3" fill="#1a1613"/>
          <rect x="146" y="122" width="988" height="2.4" fill="#3a3128" opacity="0.7"/>
          <rect x="1096" y="128" width="7" height="424" fill="#1a1613"/>
          <rect x="1097" y="128" width="2.2" height="424" fill="#3a3128" opacity="0.5"/>
          ${[180, 420, 660, 900, 1100].map(x => `<rect x="${x}" y="126" width="4" height="6" fill="#0e0c0a"/>`).join("")}
        </g>
        ${typeof Birds !== "undefined" ? Birds.part("mid") : ""}
        <polygon points="150,124 640,30 1130,124" fill="none" stroke="#171310" stroke-width="5"/>
        <polygon points="150,124 640,30 1130,124" fill="none" stroke="#241d16" stroke-width="2" opacity="0.8"/>
        <!-- the shadow the eaves cast across the wall: a large graded band whose
             lower edge is a random wavy/curved scalloped line, deeper on the
             left than the right, with two layers drifting at different slow
             periods so the edge morphs (never a flat rectangle, no fog). -->
        ${eaveShadow()}
        <!-- chimney, its moonward face picked out -->
        <g id="v_chimney">
          <rect x="336" y="42" width="32" height="46" fill="#191512"/>
          <rect x="336" y="38" width="32" height="8" fill="#241d16"/>
          <rect x="364" y="44" width="3" height="44" fill="#3a3128" opacity="0.5"/>
          <rect x="338" y="44" width="3" height="44" fill="#0e0c0a" opacity="0.6"/>
        </g>
      </g>
      <!-- smoke: the house keeps a fire behind one boarded chimney, and the
           smoke forgets to stop. Puffs grow and lean with the wind as they
           climb; medium, not a whisper. -->
      ${animOn("smoke") ? `<g id="v_smoke" pointer-events="none">
        ${[0, 1, 2, 3].map(i => `
        <g opacity="0">
          <animate attributeName="opacity" values="0;0.17;0.12;0" keyTimes="0;0.22;0.62;1" dur="12s" begin="${(i * 3).toFixed(1)}s" repeatCount="indefinite"/>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0,0; ${8 + i * 3},${-64 - i * 6}; ${22 + i * 5},${-148 - i * 9}" keyTimes="0;0.5;1" dur="12s" begin="${(i * 3).toFixed(1)}s" repeatCount="indefinite"/>
            <ellipse cx="352" cy="38" rx="${9 + i * 2}" ry="${6.5 + i * 1.3}" fill="#8a93a0">
              <animate attributeName="rx" values="${9 + i * 2};${16 + i * 2.4};${24 + i * 3}" dur="12s" begin="${(i * 3).toFixed(1)}s" repeatCount="indefinite"/>
              <animate attributeName="ry" values="${6.5 + i * 1.3};${11 + i * 1.6};${16 + i * 2}" dur="12s" begin="${(i * 3).toFixed(1)}s" repeatCount="indefinite"/>
            </ellipse>
            <ellipse cx="${345 - i * 2}" cy="${31 - i * 2}" rx="${6 + i * 1.4}" ry="${4.5 + i}" fill="#79828e" opacity="0.8">
              <animate attributeName="rx" values="${6 + i * 1.4};${11 + i * 1.8};${17 + i * 2.2}" dur="12s" begin="${(i * 3).toFixed(1)}s" repeatCount="indefinite"/>
            </ellipse>
          </g>
        </g>`).join("")}
      </g>` : ""}
      <!-- dark windows -->
      <g id="v_win1"><rect x="270" y="210" width="120" height="150" fill="#0d1015" stroke="#171310" stroke-width="7"/>
        ${WindowFinish.pane("porch-west",274,214,112,142)}
        ${WindowFinish.frame("porch-west",270,210,120,150,{cold:true,rim:6})}
        <path d="M264 357h132l-4 8H267Z" fill="#514741" stroke="#291f1b" stroke-width="1.5"/><line x1="330" y1="210" x2="330" y2="360" stroke="#171310" stroke-width="5"/><line x1="270" y1="285" x2="390" y2="285" stroke="#171310" stroke-width="5"/></g>
      <g id="v_win2"><rect x="900" y="210" width="120" height="150" fill="#0b0e13" stroke="#171310" stroke-width="7"/>
        ${WindowFinish.pane("porch-east",904,214,112,142)}
        ${WindowFinish.frame("porch-east",900,210,120,150,{cold:true,rim:6})}
        <path d="M894 357h132l-4 8H897Z" fill="#514741" stroke="#291f1b" stroke-width="1.5"/>
        <!-- a dim, softly-blurred hint of a lit room inside (lower-right pane) -->
        <g data-porch-window-glow="" ${reducedMotion ? "" : 'filter="url(#fxblur4)"'}>
          <rect x="964" y="292" width="52" height="62" fill="#caa05a" opacity="0.16"/>
          <rect x="970" y="330" width="20" height="24" fill="#3a2f22" opacity="0.5"/>
          <circle cx="1002" cy="308" r="5" fill="#f0d18a" opacity="0.22"/>
        </g>
        <rect x="964" y="292" width="52" height="62" fill="#e8a04c" opacity="0.07">${animOn("windowGlow") ? '<animate attributeName="opacity" values="0.07;0.05;0.07;0.04;0.07" dur="11s" repeatCount="indefinite"/>' : ""}</rect>
        <line x1="960" y1="210" x2="960" y2="360" stroke="#171310" stroke-width="5"/><line x1="900" y1="285" x2="1020" y2="285" stroke="#171310" stroke-width="5"/></g>
      <!-- door -->
      <g id="v_door" ${RoomArt.aperture(154, 294)}>
        <g data-door-leaf>
        <rect x="560" y="250" width="160" height="300" fill="#33261a" stroke="#1c1510" stroke-width="6"/>
        <rect x="578" y="275" width="52" height="90" fill="#291e14" stroke="#1c1510" stroke-width="3"/>
        <rect x="650" y="275" width="52" height="90" fill="#291e14" stroke="#1c1510" stroke-width="3"/>
        <rect x="578" y="390" width="52" height="120" fill="#291e14" stroke="#1c1510" stroke-width="3"/>
        <rect x="650" y="390" width="52" height="120" fill="#291e14" stroke="#1c1510" stroke-width="3"/>
        <circle cx="700" cy="410" r="8" fill="#8a7148" data-door-mounted="handle"/>
        <g id="v_numplate" transform="translate(0 46)" data-door-mounted="number">
          <rect x="612" y="212" width="56" height="34" rx="4" fill="#1a1611" stroke="#3a3125" stroke-width="2"/>
          <rect x="615" y="215" width="50" height="28" rx="3" fill="#241f18"/>
          <text x="640" y="238" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="24" letter-spacing="2" fill="#d8b878">17</text>
          <line x1="620" y1="220" x2="660" y2="220" stroke="#e8cc90" stroke-width="1" opacity="0.35"/>
        </g>
        <g id="v_note" data-door-mounted="note">
        <rect x="596" y="300" width="46" height="58" fill="#d8c9a8" transform="rotate(-4 619 329)"/>
        <line x1="602" y1="315" x2="632" y2="313" stroke="#6b5b45" stroke-width="2"/>
        <line x1="602" y1="325" x2="634" y2="323" stroke="#6b5b45" stroke-width="2"/>
        <line x1="602" y1="335" x2="628" y2="333" stroke="#6b5b45" stroke-width="2"/>
          <circle cx="619" cy="303" r="3" fill="#8a4a3a"/>
        </g>
        </g>
      </g>
      <!-- porch light: a cast-iron wall lantern drawn as a strict FRONT
           ELEVATION (camera square-on to the wall, 0 deg): everything is
           mirror-symmetric about x=480. Following the head-on reference: a
           rectangular wall BACKPLATE sits flat on the siding behind the top of
           the lantern, a symmetric pair of iron SCROLLS holds a centred ring,
           and the coach lantern hangs from it - peaked cap, finial, a cage
           that flares slightly toward the base, two vertical mullions + a
           crossbar over warm glass, and a flat base rail. No side view, no
           hook seen from the side. -->
      <g id="v_plight" data-fixture="porch-coach" data-fixture-on="true" data-emitter="480,320">
        <!-- rectangular wall backplate (flat to the wall) -->
        <rect x="458" y="270" width="44" height="52" rx="2" fill="#15110d"/>
        <rect x="461" y="273" width="38" height="46" rx="1.5" fill="none" stroke="#2a231c" stroke-width="1"/>
        <circle cx="464" cy="276" r="1.1" fill="#3a3128"/><circle cx="496" cy="276" r="1.1" fill="#3a3128"/>
        <circle cx="464" cy="316" r="1.1" fill="#3a3128"/><circle cx="496" cy="316" r="1.1" fill="#3a3128"/>
        <!-- top stem + symmetric scroll bracket, centred -->
        <rect x="477.5" y="248" width="5" height="26" rx="2" fill="#15110d"/>
        <path d="M480,256 c-9,0 -13,-2 -13,-6 c0,-3 3,-4 5,-2 c2,2 0,5 -3,4" fill="none" stroke="#15110d" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M480,256 c9,0 13,-2 13,-6 c0,-3 -3,-4 -5,-2 c-2,2 0,5 3,4" fill="none" stroke="#15110d" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M480,266 c-11,0 -16,-3 -16,-8 c0,-3 3,-4 5,-2 c2,2 0,5 -3,4" fill="none" stroke="#15110d" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M480,266 c11,0 16,-3 16,-8 c0,-3 -3,-4 -5,-2 c-2,2 0,5 3,4" fill="none" stroke="#15110d" stroke-width="2.4" stroke-linecap="round"/>
        <!-- centred hanging ring + finial -->
        <circle cx="480" cy="277" r="3.6" fill="none" stroke="#15110d" stroke-width="2.4"/>
        <circle cx="480" cy="277" r="3.6" fill="none" stroke="#3a3128" stroke-width="0.8" opacity="0.6"/>
        <path d="M480,280 l-2.4,5 h4.8 z" fill="#15110d"/>
        <!-- peaked cap (a symmetric trapezoid seen head-on) + its brim -->
        <path d="M480,284 L500,299 L460,299 Z" fill="#1d1813"/>
        <path d="M480,284 L500,299 L480,299 Z" fill="#161210"/>
        <rect x="455" y="298" width="50" height="4.5" rx="1.5" fill="#0f0c09"/>
        <rect x="455" y="298" width="50" height="1.4" fill="#3a3128" opacity="0.5"/>
        <!-- cage body: flares a little toward the base, symmetric -->
        <path d="M462,303 L498,303 L500,347 L460,347 Z" fill="#221b15"/>
        <!-- warm glass, symmetric inside the frame -->
        <path d="M466,307 L494,307 L495.6,343 L464.4,343 Z" fill="#f6cf82" opacity="0.97"${" "}
        ${animOn("lampFlicker") ? ' filter="url(#fxblur2)"' : ""}>
          ${animOn("lampFlicker") ? '<animate attributeName="opacity" values="0.97;0.85;0.94;0.74;0.97" dur="5s" repeatCount="indefinite"/>' : ""}
        </path>
        <!-- candle, dead centre -->
        <rect x="477" y="322" width="6" height="20" rx="1" fill="#fbe6b8" opacity="0.9"/>
        <ellipse cx="480" cy="319" rx="2.6" ry="6" fill="#fff3d2" opacity="0.92"/>
        <ellipse cx="480" cy="320" rx="1.2" ry="3.2" fill="#fffaf0"/>
        <!-- iron frame: two outer uprights, two inner mullions, one crossbar -->
        <path d="M462,303 L460,347" stroke="#120f0c" stroke-width="2.6"/>
        <path d="M498,303 L500,347" stroke="#120f0c" stroke-width="2.6"/>
        <path d="M472,303 L471.4,347" stroke="#120f0c" stroke-width="2"/>
        <path d="M488,303 L488.6,347" stroke="#120f0c" stroke-width="2"/>
        <rect x="461" y="323" width="38" height="2.6" rx="1" fill="#120f0c"/>
        <!-- base rail + drip finial (symmetric) -->
        <rect x="457" y="346" width="46" height="5.5" rx="2" fill="#15110d"/>
        <rect x="457" y="346" width="46" height="1.2" fill="#3a3128" opacity="0.5"/>
        <path d="M480,351.5 l-4,8 h8 z" fill="#15110d"/>
        <circle cx="480" cy="361" r="2.4" fill="#15110d"/>
      </g>
      <!-- porch floor -->
      <rect x="180" y="548" width="920" height="26" fill="#2b211a"/>
      <!-- the overgrown front yard: bushes flank the step, stones line the path.
           Very small, slow sway (bushes barely move). -->
      <g id="v_yard" filter="url(#blurf)">
        <g>${animOn("trees") ? '<animateTransform attributeName="transform" type="rotate" values="-0.8 230 566;0.8 230 566;-0.8 230 566" dur="13s" repeatCount="indefinite"/>' : ""}
          <circle cx="222" cy="556" r="30" fill="#141a12"/><circle cx="250" cy="564" r="24" fill="#141a12"/><circle cx="196" cy="566" r="22" fill="#10160f"/>
          <circle cx="238" cy="548" r="18" fill="#1a2216" opacity="0.8"/>
        </g>
        <g>${animOn("trees") ? '<animateTransform attributeName="transform" type="rotate" values="0.8 1050 566;-0.8 1050 566;0.8 1050 566" dur="15s" repeatCount="indefinite"/>' : ""}
          <circle cx="1056" cy="556" r="32" fill="#141a12"/><circle cx="1026" cy="566" r="24" fill="#141a12"/><circle cx="1084" cy="564" r="22" fill="#10160f"/>
          <circle cx="1046" cy="546" r="18" fill="#1a2216" opacity="0.8"/>
        </g>
      </g>
      <!-- stones lining the path and half sunk in the lawn -->
      <g id="v_stones">
        <ellipse cx="300" cy="580" rx="13" ry="6" fill="#2a2f36"/>
        <ellipse cx="332" cy="586" rx="10" ry="5" fill="#232830"/>
        <ellipse cx="922" cy="584" rx="11" ry="5" fill="#2a2f36"/>
        <ellipse cx="952" cy="578" rx="14" ry="6" fill="#232830"/>
        <ellipse cx="1120" cy="590" rx="9" ry="4" fill="#262b32"/>
        <ellipse cx="238" cy="600" rx="9" ry="4" fill="#262b32"/>
        <ellipse cx="1010" cy="600" rx="10" ry="5" fill="#232830"/>
        <ellipse cx="470" cy="616" rx="11" ry="5" fill="#262b32"/>
        <ellipse cx="806" cy="620" rx="9" ry="4" fill="#232830"/>
        <ellipse cx="560" cy="648" rx="8" ry="3.6" fill="#262b32"/>
        <ellipse cx="726" cy="652" rx="9" ry="4" fill="#232830"/>
      </g>
      <!-- rich yard grass: jointed blades growing thick against the house and
           merging into the floor, with brown decay patches, all in a very slow
           wind. A low layer (on the ground plane) + tall clumps by the wall. -->
      <g id="v_grass">
        ${grassClump(240, 572, 150, 26, 11)}
        ${grassClump(1040, 572, 150, 26, 23)}
        ${grassClump(330, 560, 90, 16, 31)}
        ${grassClump(950, 560, 90, 16, 47)}
        ${grassClump(420, 552, 70, 12, 59)}
        ${grassClump(860, 552, 70, 12, 71)}
        ${grassClump(300, 610, 120, 18, 83)}
        ${grassClump(980, 612, 120, 18, 97)}
        ${grassClump(500, 672, 90, 14, 113)}
        ${grassClump(780, 672, 90, 14, 131)}
        ${grassClump(150, 690, 120, 16, 149)}
        ${grassClump(1130, 690, 120, 16, 167)}
      </g>
      <!-- fallen leaves: a drift of them under each tree, a few blown onto the path -->
      <g id="v_leaves">
        ${leaf(52, 566, 4, 20)}
        ${leaf(70, 574, 3.4, -30, "#23271e")}
        ${leaf(96, 570, 3.6, 60, "#2b1f16")}
        ${leaf(128, 580, 4, -12)}
        ${leaf(150, 588, 3, 40, "#23271e")}
        ${leaf(86, 590, 3, 8, "#2b1f16")}
        ${leaf(1122, 566, 4, -20)}
        ${leaf(1150, 576, 3.4, 30, "#23271e")}
        ${leaf(1180, 570, 3.6, -55, "#2b1f16")}
        ${leaf(1214, 582, 4, 12)}
        ${leaf(1236, 592, 3, -35, "#23271e")}
        ${leaf(1166, 592, 3, 5, "#2b1f16")}
        ${leaf(600, 622, 3, 30, "#23271e")}
        ${leaf(662, 656, 3.4, -20, "#2b1f16")}
        ${leaf(648, 700, 3, 14, "#23271e")}
        ${leaf(704, 692, 2.8, -40)}
      </g>
      ${!capture ? SluiceEscape.porchArt() + LanternCut.porchArt() + RainBench.porchArt() + WaitingRoom.entryArt() + UnderpaintRoom.porchArt() : ""}
      ${ReturnDelivery.porchGates(returnView)}
      <!-- pots: two in the light, one in shadow right of door. All sit ON the
           porch floor (base at y=574) with a contact shadow, so none float. -->
      <g id="v_pot0">${flowerPot(372, 572, .95, 0)}</g>
      <g id="v_pot1">${flowerPot(460, 573, 1, 1)}</g>
      <g id="v_pot2">${flowerPot(880, 573, 1, 2, hasKey)}</g>
      <!-- coir doormat on the step, with a bristle texture and a worn middle -->
      <g id="v_mat">
        <ellipse cx="640" cy="578" rx="70" ry="6" fill="#0a0c10" opacity="0.5"/>
        <rect x="566" y="556" width="148" height="20" rx="3" fill="#5b4630"/>
        <rect x="566" y="556" width="148" height="5" rx="2" fill="#6d5539"/>
        ${[...Array(9)].map((_, i) => `<line x1="${574 + i * 16}" y1="562" x2="${574 + i * 16}" y2="574" stroke="#4a3826" stroke-width="1.6" opacity="0.7"/>`).join("")}
        <rect x="620" y="560" width="40" height="14" rx="2" fill="#463521" opacity="0.6"/>
        <text x="640" y="571" text-anchor="middle" font-family="Georgia" font-size="9" fill="#7d6647" opacity="0.8">17</text>
      </g>
    </g>
    <g id="layer-front">
      ${yardMist()}
      <!-- ground fog: slow thin wisps breathing across the yard, clipped off
           the pathway so the walk stays clear -->
      <g clip-path="url(#mistclip)">
      <ellipse cx="420" cy="620" rx="260" ry="22" fill="#7a8492" opacity="0.09" filter="url(#blurf)">
        <animateTransform attributeName="transform" type="translate" values="-180,0;360,0;-180,0" dur="96s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0.09;0.14;0.09" dur="41s" repeatCount="indefinite"/>
      </ellipse>
      <ellipse cx="900" cy="636" rx="300" ry="24" fill="#7a8492" opacity="0.07" filter="url(#blurf)">
        <animateTransform attributeName="transform" type="translate" values="260,0;-200,0;260,0" dur="120s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0.07;0.11;0.07" dur="53s" repeatCount="indefinite"/>
      </ellipse>
      </g>
      <rect x="0" y="690" width="1280" height="30" fill="#0b0d10"/>
      <path d="M0,700 Q120,660 200,706 L0,720 Z" fill="#0e1116"/>
      <path d="M1280,700 Q1150,656 1080,708 L1280,720 Z" fill="#0e1116"/>
      <!-- foreground framing: two huge dark trees at the very edges, near the
           lens. Drawn by JS as tapered limbs and canopy blobs (no pixel grid):
           the trunk rocks on its base while each main branch waves on its own. -->
      <g id="v_near" opacity="0.96">
        <ellipse cx="50" cy="712" rx="120" ry="16" fill="#04060a" opacity="0.6"/>
        ${vecTree(7, 34, 714, 560, { swayDur: 9, swayAmt: 0.45, lean: 0.07 })}
        <ellipse cx="1236" cy="720" rx="120" ry="16" fill="#04060a" opacity="0.6"/>
        ${vecTree(13, 1248, 722, 600, { bare: true, swayDur: 11, swayAmt: 0.55, lean: -0.06 })}
      </g>
      ${typeof Birds !== "undefined" ? Birds.part("front") : ""}
      ${returnView ? ReturnDelivery.porchArt(!!capture) : ""}
      ${!capture ? StreetCarrier.art()+Undelivered.porchArt() : ""}
      ${reducedMotion ? "" : `
      <!-- wind: streaks so faint they are more felt than seen -->
      <g id="v_wind" pointer-events="none" opacity="0.06">
        <line x1="0" y1="150" x2="320" y2="150" stroke="#c9d8e6" stroke-width="2" stroke-dasharray="70 130 46 150">
          <animateTransform attributeName="transform" type="translate" values="-340,0;1420,0" dur="16s" repeatCount="indefinite"/>
        </line>
        <line x1="0" y1="260" x2="400" y2="260" stroke="#9fb0c2" stroke-width="1.6" stroke-dasharray="46 110 80 96">
          <animateTransform attributeName="transform" type="translate" values="-420,0;1360,0" dur="22s" repeatCount="indefinite"/>
        </line>
        <line x1="0" y1="410" x2="280" y2="410" stroke="#c9d8e6" stroke-width="1.4" stroke-dasharray="56 96 36 120">
          <animateTransform attributeName="transform" type="translate" values="-300,0;1400,0" dur="19s" repeatCount="indefinite"/>
        </line>
      </g>
      <!-- leaves torn off the trees, carried sideways by the wind -->
      <g id="v_blow" pointer-events="none">
        ${blowLeaf(210, 13, 1, "#3a352c")}
        ${blowLeaf(300, 18, 0.8, "#455060")}
        ${blowLeaf(360, 15, 1.1, "#3a352c")}
        ${blowLeaf(250, 21, 0.7, "#4a5240")}
      </g>`}
    </g>
    <g id="hotspots">
      ${capture ? "" : SluiceEscape.porchHotspot(hs) + LanternCut.porchHotspot(hs) + RainBench.porchSpot(hs) + UnderpaintRoom.porchSpot(hs)}
      ${hs("note", 580, 288, 76, 82, "A note, pinned to the door", "v_note")}
      ${hs("door", 556, 240, 168, 316, State.flag("entered") ? "Enter the house" : hasKey ? "Unlock the door" : "The front door", "v_door")}
      ${hs("pot0", 339, 488, 68, 88, "A flowerpot in the lamplight", "v_pot0")}
      ${hs("pot1", 424, 483, 72, 94, "A flowerpot in the lamplight", "v_pot1")}
      ${hs("pot2", 847, 488, 67, 89, "A flowerpot in the dark", "v_pot2")}
      ${carrier ? hs("mat", 740, 506, 105, 40, "Open the enlarged street proof from the envelope", "v_secondpacket")
        : hs("mat", 566, returnView ? 543 : 548, 148, returnView ? 41 : 36, returnView ? "Inspect the second delivery at the doormat" : "The doormat", returnView ? "v_secondpacket" : "v_mat")}
      ${returnView && !capture ? hs("returngate16", 157, 506, 166, 125, "Read the gate 16 survey tag", "v_returngate16") +
        hs("returngate18", 964, 506, 166, 125, "Read the gate 18 survey tag", "v_returngate18") : ""}
      ${!capture ? StreetCarrier.hotspots(hs)+WaitingRoom.entrySpot(hs)+Undelivered.porchSpot(hs) : ""}
      ${hs("plight", 450, 244, 64, 126, "The porch light", "v_plight")}
      ${hs("plate", 606, 253, 68, 42, "The number plate", "v_numplate")}
      ${hs("win", 890, 200, 140, 168, "An upstairs window", "v_win2")}
    </g>
    </svg>`;
  }

  /* =====================================================================
     HALLWAY (hub)
  ===================================================================== */
  function hallStairArt(showLanding) {
    const tier=quality(),N=12;
    // Project one straight pair of stringers. A step's back shares the next
    // riser's exact lower edge; depth and tread width narrow with distance.
    const pt=(i,right=0,lift=0)=>{
      const depth=1-.024*i;
      return [+(927+15.85*i-.107*i*i+right*150*depth).toFixed(2),
        +(539-20*i+.095*i*i-right*29*depth-lift*depth).toFixed(2)];
    };
    const line=(a,b)=>"M"+a.join(" ")+"L"+b.join(" ");
    const quad=(a,b,c,d)=>[a,b,c,d].map(x=>x.join(",")).join(" ");
    const poly=(a,b,c,d,fill,rest="")=>`<polygon points="${quad(a,b,c,d)}" fill="${fill}" ${rest}/>`;
    const rail=(right)=>{
      const height=78;
      const supports=[0,2,4,6,8,10,12].map((i)=>{
        const base=pt(i,right),top=pt(i,right,height),bold=(i===0||i===N);
        return `<path d="${line(base,top)}" stroke="${right?"#352c25":"#251e1b"}" stroke-width="${bold?10:5}"/>
        <path d="${line([base[0]-1.5,base[1]-2],[top[0]-1.5,top[1]+3])}" stroke="${right?"#806444":"#aa8155"}" stroke-width="${bold?2:1.25}" opacity=".7"/>`;
      }).join("");
      const points=Array.from({length:N+1},(_,i)=>pt(i,right,height).join(",")).join(" ");
      const gloss=Array.from({length:N+1},(_,i)=>pt(i,right,height+2).join(",")).join(" ");
      return `<g data-hall-rail="${right?"far":"near"}">${supports}<polyline points="${points}" fill="none" stroke="#2a211d" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${points}" fill="none" stroke="url(#hallTread)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${gloss}" fill="none" stroke="#bf9668" opacity=".63" stroke-width="1.3" stroke-linecap="round"/></g>`;
    };
    const near0=pt(0),far0=pt(0,1),nearTop=pt(N),farTop=pt(N,1);
    const nearDrop=[near0[0],near0[1]+17],topDrop=[nearTop[0],nearTop[1]+21];
    const stairs=Array.from({length:N},(_,n)=>{
      const i=N-1-n,l=pt(i),r=pt(i,1),next=pt(i+1),nextR=pt(i+1,1);
      const lip=pt(i,0,11),lipR=pt(i,1,11);
      const edge=line(lip,lipR),grains=tier==="low"?"":Array.from({length:tier==="high"?5:2},(_,j)=>{
        const left=[lip[0]+7+j*1.2,lip[1]-1.9-j*1.15],width=(74+(i*13+j*57)%49)*(1-.024*i);
        return `<path data-stair-grain="" d="M${left.join(" ")}q${width*.44} ${-width*.071} ${width} ${-width*.178}" fill="none" stroke="${j%2?"#d8aa73":"#2c211c"}" opacity="${j%2?.28:.39}" stroke-width=".75"/>`;
      }).join("");
      return `<g data-hall-step="${i}">${poly(l,r,lipR,lip,"url(#hallRiser)",'stroke="#251b19" stroke-width="1"')}
        ${poly(lip,lipR,nextR,next,"url(#hallTread)",'stroke="#2a211b" stroke-width="1"')}
        ${grains}<path d="${edge}" stroke="#9d764d" stroke-width="2"/></g>`;
    }).join("");
    return `<g id="v_stairs" data-stair-tier="${tier}">
      <defs>
        <clipPath id="hall-upper-void"><path d="M1104 140h130v154l-130 27Z"/></clipPath>
        <linearGradient id="hallTread" x2=".19" y2="1"><stop stop-color="#9c7851"/><stop offset=".57" stop-color="#67482f"/><stop offset="1" stop-color="#4c392c"/></linearGradient>
        <linearGradient id="hallRiser" x2=".16" y2="1"><stop stop-color="#654830"/><stop offset=".28" stop-color="#413023"/><stop offset="1" stop-color="#2d231d"/></linearGradient>
        <linearGradient id="hallStringer" x2="1" y2=".19"><stop stop-color="#38291f"/><stop offset=".56" stop-color="#6e4e34"/><stop offset="1" stop-color="#423025"/></linearGradient>
      </defs>
      <path data-stair-contact="" d="M891 548q65-15 189-40l175 9-154 42-149 10Z" fill="#120f10" opacity=".42"/>
      <path d="M1090 323V126h158v165l-18 10-126 28Z" fill="url(#hallRiser)" stroke="#211b1a" stroke-width="3" data-upper-recess=""/>
      <path d="M1104 140h130v154l-130 27Z" fill="#211e20"/>
      ${showLanding?DoorwayView.slot("landing",{x:1104,y:140,width:130,height:181},{cut:"hall-upper-void"}):""}
      <path d="M1095 319V132h145v160M1101 317V138h135v155" fill="none" stroke="#9a7353" stroke-width="1.25" opacity=".57"/>
      ${rail(1)}
      ${poly(nearTop,farTop,[farTop[0]+18,farTop[1]-9],[nearTop[0]+19,nearTop[1]-7],"url(#hallTread)",'data-hall-landing="" stroke="#30241e" stroke-width="2"')}
      ${stairs}
      ${poly(near0,nearTop,topDrop,nearDrop,"url(#hallStringer)",'data-stair-carriage="" stroke="#2c221d" stroke-width="2"')}
      <path d="${line([near0[0],near0[1]+4],[nearTop[0],nearTop[1]+4])}" stroke="#99704a" stroke-width="1.6"/>
      ${rail(0)}
      <g data-hall-newel=""><path d="M920 459l8-6 9 4v91l-8 7-9-3Z" fill="url(#hallRiser)" stroke="#211b19" stroke-width="2"/>
        <path d="M920 474h17m-17 68h17" stroke="#9e7954" stroke-width="2"/>
        <path d="M920 457q-4-5 1-11l7-4 8 4q4 6 0 12Z" fill="url(#hallTread)" stroke="#30241e" stroke-width="2"/>
        ${tier!=="high"?"":'<path data-stair-grain="" d="M924 479l-.7 57m7-55 .4 18m-6-47q1-4 5-4" fill="none" stroke="#cca77e" opacity=".52"/>'}</g>
    </g>`;
  }

  function svgHallway(capture) {
    const flag = name => !capture && State.flag(name);
    const act2 = flag("act2");
    const hallLampOn = capture ? !capture.intake?.changed : flag("hallLampOn") === true;
    const reducedMotion = Settings.get("reducedMotion");
    const mirrorQuality = Settings.get("quality");
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-door-wall="0,98,1280,500">
    ${DEFS}
    <defs>
      <linearGradient id="hallKitchenJamb" x2=".93" y2=".21"><stop stop-color="#816347"/><stop offset=".19" stop-color="#614532"/><stop offset=".49" stop-color="#2a211c"/><stop offset=".81" stop-color="#604631"/><stop offset="1" stop-color="#947053"/></linearGradient>
      <filter id="blurf"><feGaussianBlur stdDeviation="2.6"/></filter>
      <filter id="fogblur"><feGaussianBlur stdDeviation="8"/></filter>
      <filter id="mirrorblur"><feGaussianBlur stdDeviation="2.4"/></filter>
      <clipPath id="kdoorclip"><polygon points="66,176 234,176 234,494 66,494"/></clipPath>
      <clipPath id="mirrorclip"><ellipse cx="720" cy="256" rx="58" ry="82"/></clipPath>
      <linearGradient id="mirrorglass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#1b2731"/><stop offset="0.45" stop-color="#243541"/>
        <stop offset="0.75" stop-color="#33495a"/><stop offset="1" stop-color="#1a2730"/>
      </linearGradient>
      <linearGradient id="mirrorglass-lit" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#42596a"/><stop offset="0.45" stop-color="#5c7687"/>
        <stop offset="0.75" stop-color="#6d8798"/><stop offset="1" stop-color="#3c5262"/>
      </linearGradient>
      <linearGradient id="mirror-frame-patina" x1="0" y1="0" x2=".78" y2="1">
        <stop stop-color="#5c4330"/><stop offset=".35" stop-color="#302018"/>
        <stop offset=".63" stop-color="#241a13"/><stop offset="1" stop-color="#6d4a31"/>
      </linearGradient>
      <linearGradient id="mirror-depth-silver" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#0f181c" stop-opacity=".4"/><stop offset=".57" stop-color="#5e776f" stop-opacity=".04"/>
        <stop offset="1" stop-color="#102027" stop-opacity=".48"/>
      </linearGradient>
      <linearGradient id="mirrorreflect" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e8a04c" stop-opacity="0"/>
        <stop offset="0.55" stop-color="#e8a04c" stop-opacity="0.10"/>
        <stop offset="1" stop-color="#e8a04c" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="mirrorstreak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#d2e6f0" stop-opacity="0"/>
        <stop offset="0.48" stop-color="#d2e6f0" stop-opacity="0.13"/>
        <stop offset="0.6" stop-color="#d2e6f0" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="mirrorvig" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#000000" stop-opacity="0"/>
        <stop offset="0.72" stop-color="#000000" stop-opacity="0.08"/>
        <stop offset="1" stop-color="#000000" stop-opacity="0.52"/>
      </radialGradient>
      <linearGradient id="peekdark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0b0806" stop-opacity="0.6"/>
        <stop offset="0.55" stop-color="#0b0806" stop-opacity="0.34"/>
        <stop offset="1" stop-color="#0b0806" stop-opacity="0.5"/>
      </linearGradient>
      <linearGradient id="peekdeep" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#0b0806" stop-opacity="0.5"/>
        <stop offset="1" stop-color="#0b0806" stop-opacity="0.18"/>
      </linearGradient>
    </defs>
    <g id="layer-back">
      <rect width="1280" height="500" fill="url(#wallg)"/>
      ${capture?"":DoorwayView.wall({x:0,y:0,width:1280,height:500},"hallway-wall",quality())}
      <rect x="0" y="500" width="1280" height="220" fill="url(#floorg)"/>
      ${[...Array(9)].map((_, i) => `<polygon points="${i*150},500 ${i*150+150},500 ${i*150+190},720 ${i*150+30},720" fill="none" stroke="#100c09" stroke-width="2" opacity="0.5"/>`).join("")}
      <rect x="0" y="490" width="1280" height="12" fill="#1c1610"/>
      <rect x="0" y="90" width="1280" height="8" fill="#241d16"/>
      <!-- wallpaper stripes -->
      ${[...Array(32)].map((_, i) => `<line x1="${i * 40}" y1="98" x2="${i * 40}" y2="490" stroke="#352c23" stroke-width="12" opacity="0.35"/>`).join("")}
      <!-- ceiling fog: slow thin wisps that breathe and drift -->
      ${(Settings.get("fog") === false) ? "" : `<g id="v_fog" pointer-events="none">
        <ellipse cx="250" cy="86" rx="180" ry="15" fill="#8f8778" opacity="0.07" filter="url(#fogblur)">
          ${reducedMotion ? "" : `<animateTransform attributeName="transform" type="translate" values="-240,0;540,0;-240,0" dur="86s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.07;0.1;0.07" dur="37s" repeatCount="indefinite"/>`}
        </ellipse>
        <ellipse cx="640" cy="72" rx="230" ry="17" fill="#8f8778" opacity="0.06" filter="url(#fogblur)">
          ${reducedMotion ? "" : `<animateTransform attributeName="transform" type="translate" values="420,0;-280,0;420,0" dur="104s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.06;0.09;0.06" dur="43s" repeatCount="indefinite"/>`}
        </ellipse>
        <ellipse cx="1040" cy="92" rx="170" ry="13" fill="#9a9385" opacity="0.05" filter="url(#fogblur)">
          ${reducedMotion ? "" : `<animateTransform attributeName="transform" type="translate" values="-180,0;320,0;-180,0" dur="128s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.05;0.08;0.05" dur="53s" repeatCount="indefinite"/>`}
        </ellipse>
      </g>`}
    </g>
    <g id="layer-mid">
      <!-- kitchen doorway (left): open, showing the kitchen through the opening -->
      <g id="v_kdoor" data-wall-frame="54,160,192,340">
        <path d="M50 500V156h199v344h-14V178H67v322Z" fill="#1a1413" opacity=".82"/>
        <path d="M54 500V160h192v340h-12V176H66v324Z" fill="url(#hallKitchenJamb)" stroke="#261d17" stroke-width="2"/>
        <path d="M58 498V164h184v334M62 496V171h176v325" fill="none" stroke="#a5855e" stroke-width="1.3" opacity=".72"/>
        <rect x="66" y="176" width="168" height="318" fill="#171310"/>
        ${quality()==="low"?"":'<path data-hall-jamb-grain="" d="M57 192v83m2 53v94m182-238v69m-1 35v74m1 21v94M70 165h63m22 0h73" stroke="#34261e" opacity=".48" fill="none"/>'}
        <!-- the kitchen, masked by the doorway so only what the eye could see shows -->
        ${capture ? `<g clip-path="url(#kdoorclip)">
          <!-- far wall with the window over the sink, receding to the left -->
          <rect x="66" y="176" width="168" height="150" fill="#26251f"/>
          <rect x="82" y="200" width="34" height="26" fill="#1d1c16" stroke="#14130e" stroke-width="3"/>
          <rect x="122" y="200" width="34" height="26" fill="#1d1c16" stroke="#14130e" stroke-width="3"/>
          <rect x="82" y="234" width="96" height="66" fill="#10151d" stroke="#1a140f" stroke-width="5"/>
          ${windowBirds("hkwin", { x: 84, y: 236, w: 92, h: 62 }, { scale: 0.45, band: [0.1, 0.6] })}
          <line x1="130" y1="234" x2="130" y2="300" stroke="#1a140f" stroke-width="4"/>
          <line x1="82" y1="266" x2="178" y2="266" stroke="#1a140f" stroke-width="4"/>
          <circle cx="160" cy="250" r="6" fill="#cfd8e0" opacity="0.5"/>
          ${flag("falseKitchen") ? `<rect x="82" y="234" width="96" height="66" fill="#2a1f2e" opacity="0.5"/>` : ""}
          <!-- the kitchen lamp, far off to the left: a slanted shaft, never an oval -->
          <polygon points="96,256 150,242 212,472 58,472" fill="url(#lampglow)" opacity="0.26">
            ${reducedMotion ? "" : `<animate attributeName="opacity" values="0.26;0.18;0.24;0.26" dur="7s" repeatCount="indefinite"/>`}
          </polygon>
          <!-- receding floor -->
          <polygon points="66,494 234,494 234,330 66,368" fill="url(#floorg)"/>
          <path d="M104,368 L102,494 M150,348 L151,494 M198,332 L200,494" stroke="#100c09" stroke-width="2" opacity="0.5"/>
          <!-- counter run along the far wall: top surface, then cabinet fronts -->
          <polygon points="66,366 200,328 200,338 66,378" fill="#4a3826"/>
          <polygon points="66,378 200,338 200,394 66,434" fill="#33261a"/>
          <line x1="70" y1="394" x2="196" y2="360" stroke="#241a11" stroke-width="3"/>
          <rect x="92" y="356" width="58" height="6" rx="3" fill="#7a817c"/>
          <!-- stove at the far left end of the run -->
          <rect x="66" y="398" width="30" height="74" fill="#4a4e52" stroke="#22262a" stroke-width="3"/>
          <rect x="72" y="434" width="18" height="24" rx="2" fill="#15181b"/>
          <!-- fridge beside the door, close to us on the right, in shadow -->
          <rect x="198" y="252" width="40" height="242" fill="#565b56"/>
          <line x1="198" y1="252" x2="198" y2="494" stroke="#3d413d" stroke-width="4"/>
          <line x1="216" y1="258" x2="216" y2="490" stroke="#6a706b" stroke-width="3" opacity="0.7"/>
          <!-- the little darkness: deeper toward the far wall and the far corner -->
          <rect x="66" y="176" width="168" height="318" fill="url(#peekdark)"/>
          <rect x="66" y="176" width="168" height="318" fill="url(#peekdeep)"/>
          <!-- hallway lamplight spilling over the threshold -->
          <polygon points="66,494 234,494 234,472 66,486" fill="#e8a04c" opacity="0.08"/>
        </g>` : DoorwayView.slot("kitchen",{x:66,y:176,width:168,height:318},{stageX:150,draught:flag("kitchenSashOpen")&&flag("stoveOn")&&!flag("falseKitchen")})}
        <!-- inner reveal of the opening -->
        <polygon points="66,176 234,176 234,494 66,494" fill="none" stroke="#1c1510" stroke-width="6" opacity="0.85"/>
        <path d="M68 493h164l12 8H55Z" fill="#4b3629" stroke="#281e18" stroke-width="1.8" data-hall-sill="500"/>
        <path d="M59 499h181" stroke="#ad865b" opacity=".65" stroke-width="1.5"/>
        <line x1="70" y1="179" x2="230" y2="179" stroke="#4a3826" stroke-width="4" opacity="0.5"/>
      </g>
      <!-- the way out is the left side arrow; no door drawn for it -->
      <!-- grandfather clock: pendulum visibly swings -->
      <g id="v_gclock">
        <rect x="300" y="200" width="86" height="310" rx="6" fill="url(#woodg)" stroke="#221a12" stroke-width="4"/>
        <rect x="312" y="330" width="62" height="160" fill="#241a11"/>
        <g transform="translate(343,340)">
          <g>
            ${Settings.get("reducedMotion") ? "" : `<animateTransform attributeName="transform" type="rotate" values="-7 0 0;7 0 0;-7 0 0" dur="2.4s" repeatCount="indefinite"/>`}
            <line x1="0" y1="4" x2="0" y2="100" stroke="#8a7148" stroke-width="3"/>
            <circle cx="0" cy="108" r="12" fill="#8a7148" opacity="0.9"/>
          </g>
        </g>
        ${CLOCK_817(343, 260, 34)}
        <polygon points="296,200 343,178 390,200" fill="#33261a"/>
      </g>
      <!-- the original inspection plate, including the live fifth mark -->
      <g id="v_photo">
        ${inspectionPlate(capture?.reading ?? Investigation.value("hallway"))}
      </g>
      ${flag("mirrorBlood") ? `
      <!-- the wall writes back: STOP, covering a third of the plaster -->
      <g id="v_blood">
        <g filter="url(#mirrorblur)" opacity="0.5">
          <text x="500" y="320" text-anchor="middle" font-family="Georgia" font-size="150" letter-spacing="10" fill="#5a120c" transform="rotate(-6 500 300)">STOP</text>
        </g>
        <text x="500" y="320" text-anchor="middle" font-family="Georgia" font-size="150" letter-spacing="10" fill="#7a1f16" transform="rotate(-6 500 300)">STOP</text>
        <path d="M416,330 q6,46 -2,84 M470,346 q4,52 2,96 M540,338 q-4,58 2,102 M596,332 q-6,40 -4,80" stroke="#7a1f16" stroke-width="7" fill="none" opacity="0.8"/>
        <path d="M470,346 q4,52 2,96 M540,338 q-4,58 2,102" stroke="#5a120c" stroke-width="3" fill="none" opacity="0.6"/>
        <ellipse cx="430" cy="318" rx="26" ry="9" fill="#3a1a10" opacity="0.7" transform="rotate(-14 430 318)"/>
        <ellipse cx="566" cy="330" rx="30" ry="10" fill="#2a130a" opacity="0.7" transform="rotate(10 566 330)"/>
        <path d="M470,426 q30,-8 56,4 q24,12 52,2" stroke="#2a130a" stroke-width="5" fill="none" opacity="0.5"/>
      </g>` : ""}
      ${flag("mirrorMoved") ? `<rect x="660" y="160" width="120" height="196" fill="none" stroke="#5d4f3e" stroke-width="2" stroke-dasharray="5 6" opacity="0.25"/>` : ""}
      <!-- mirror -->
      <g id="v_mirror" data-mirror-quality="${mirrorQuality}" data-mirror-state="${flag("mirrorShattered") ? "open" : flag("mirrorCracked") ? "cracked" : "intact"}" ${flag("mirrorMoved") === 1 ? 'transform="translate(46,-10)"' : flag("mirrorMoved") === 2 ? 'transform="translate(-74,-18) rotate(-3 720 256)"' : ""}>
        <!-- soft wall shadow behind the frame: small and tight, hugging the bottom
             rim so the mirror sits on the wall instead of hanging off it -->
        <ellipse cx="720" cy="346" rx="30" ry="5" fill="#0d0a08" opacity="0.45"/>
        <!-- frame: blurred outer shadow, dark body, warm ring, lit inner rim -->
        <ellipse cx="720" cy="256" rx="66" ry="90" fill="none" stroke="#120c09" stroke-width="20" filter="url(#blurf)" opacity="0.5"/>
        <ellipse cx="720" cy="256" rx="64" ry="88" fill="none" stroke="#241a12" stroke-width="16"/>
        <ellipse cx="720" cy="256" rx="64" ry="88" fill="none" stroke="url(#mirror-frame-patina)" stroke-width="10"/>
        <ellipse cx="720" cy="256" rx="59.5" ry="83.5" fill="none" stroke="#997759" stroke-width="2" opacity=".58"/>
        <path d="M667 216a63 88 0 0 1 52-48m51 133a65 89 0 0 1-39 41" fill="none" stroke="#b28962" stroke-width="1.2" opacity=".31"/>
        ${mirrorQuality !== "low" ? '<path d="M667 305l-3 3m8 6-4 2m100-115 4-2m-13-12 3-3m-51 158 4 3" stroke="#140e0b" opacity=".7"/>' : ""}
        ${flag("mirrorShattered") ? `
        <!-- the hollow behind the glass -->
        <g clip-path="url(#mirrorclip)">
          <ellipse cx="720" cy="256" rx="58" ry="82" fill="#0b0f13"/>
          <!-- the shadow behind the glass: body, neck, head, shoulders, blurred -->
          <g filter="url(#mirrorblur)" opacity="0.85">
            <ellipse cx="720" cy="326" rx="30" ry="46" fill="#070b0f"/>
            <rect x="710" y="264" width="20" height="30" fill="#070b0f"/>
            <ellipse cx="720" cy="228" rx="24" ry="30" fill="#070b0f"/>
            <path d="M689,302 Q668,319 665,350 L775,350 Q772,319 751,302 Z" fill="#070b0f"/>
          </g>
          <!-- Two registration lights from the reflected inspection print. -->
          <circle cx="711" cy="226" r="2.6" fill="#ebb365"/>
          <circle cx="729" cy="226" r="2.6" fill="#ebb365"/>
          <circle cx="711" cy="226" r="6.5" fill="#ebb365" opacity="0.16"/>
          <circle cx="729" cy="226" r="6.5" fill="#ebb365" opacity="0.16"/>
          <!-- smoke, blurred, drifting up out of the hollow -->
          <g filter="url(#mirrorblur)">
            <ellipse cx="712" cy="312" rx="11" ry="6" fill="#0f171e" opacity="0.5">
              ${reducedMotion ? "" : `<animate attributeName="cy" values="312;272;244" dur="7s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.5;0" dur="7s" repeatCount="indefinite"/>`}
            </ellipse>
            <ellipse cx="730" cy="318" rx="9" ry="5" fill="#0f171e" opacity="0.4">
              ${reducedMotion ? "" : `<animate attributeName="cy" values="318;282;254" dur="9s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.4;0" dur="9s" repeatCount="indefinite"/>`}
            </ellipse>
          </g>
          <ellipse cx="720" cy="256" rx="58" ry="82" fill="url(#mirrorvig)"/>
        </g>
        <!-- glass on the floor below, done falling -->
        <polygon points="688,514 702,498 710,516" fill="#2d3f50"/>
        <polygon points="722,520 734,504 744,522" fill="#1f2d3a"/>
        <polygon points="754,512 762,500 772,514" fill="#2d3f50"/>
        <polygon points="706,528 716,518 726,530" fill="#1f2d3a"/>
        <polygon points="736,534 744,526 752,538" fill="#24323f"/>
        <ellipse cx="728" cy="530" rx="52" ry="6" fill="#0d0a08" opacity="0.3"/>` : `
        <!-- the glass: black and deep when dark, clear when the lamp is on -->
        <g clip-path="url(#mirrorclip)">
          <ellipse cx="720" cy="256" rx="58" ry="82" fill="${hallLampOn ? "url(#mirrorglass-lit)" : "url(#mirrorglass)"}"/>
          <!-- A fixed opposite-wall study, not a second render of the live scene.
               The foreground reveal masks the trim and floor reflection behind it. -->
          <g data-mirror-optics="hall" opacity="${hallLampOn ? .50 : .06}">
            <path d="M652 184H715V306L652 335Z" fill="#17252a"/>
            <path d="M688 207H752V299L688 315Z" fill="#526565"/>
            <path d="M698 216H745V299L698 308Z" fill="#24343a"/>
            <path d="M701 222H741V298L701 306Z" fill="#18282d"/>
            <path d="M702 297L741 298 780 334 662 342Z" fill="#73827a" opacity=".58"/>
            <path d="M705 302l42 1m-49 8 57 1m-64 10 74 1" fill="none" stroke="#263438" opacity=".74"/>
            <path d="M755 177H782V347H744L750 288Z" fill="#1c282c"/>
            <path d="M755 186l-4 103" fill="none" stroke="#85958b" opacity=".48"/>
          </g>
          <rect x="662" y="174" width="116" height="164" fill="url(#mirror-depth-silver)"/>
          ${mirrorQuality !== "low" ? '<path d="M669 225l4-17m2 96-3-24m90-58 7 13m-8 93 4-13m-67 19 12 1" fill="none" stroke="#101b1f" stroke-width="2" opacity=".42" data-mirror-wear="hall"/>' : ""}
          ${mirrorQuality === "high" ? '<path d="M676 228l2-6m-1 79-2-9m87-17 3-11m-34-72 11 6m-56 101 15-6" fill="none" stroke="#b8ccc5" stroke-width=".7" opacity=".28" data-mirror-grain="hall"/>' : ""}
          <rect x="662" y="174" width="116" height="164" fill="url(#mirrorreflect)"/>
          <path d="M662,326 L702,204 L730,214 L690,338 Z" fill="url(#mirrorstreak)"/>
          <path d="M700,200 L720,206 L708,330 Z" fill="url(#mirrorstreak)" opacity="0.6"/>
          ${act2 && !flag("mirrorCracked") ? `<text x="720" y="264" text-anchor="middle" font-family="Georgia" font-size="17" fill="#c9bb9b" opacity="0.6" transform="matrix(-1,0,0,1,1440,0)">LOOK AGAIN</text>` : ""}
          ${flag("mirrorCracked") ? `
          <g fill="none" stroke="#0d0e10" stroke-width="2.4" opacity="0.35">
            <path d="M720,256 L695,242 L665,248 L649,229"/>
            <path d="M720,256 L751,273 L769,254 L791,263"/>
            <path d="M720,256 L708,305 L683,342"/>
            <path d="M720,256 L739,208 L726,164"/>
            <path d="M695,242 L739,208 L751,273 L708,305 L695,242"/>
            <path d="M751,273 L778,287"/>
            <path d="M708,305 L732,320"/>
          </g>
          <g fill="none" stroke="#c8dcf0" stroke-width="1.6" opacity="0.8">
            <path d="M720,256 L695,242 L665,248 L649,229"/>
            <path d="M720,256 L751,273 L769,254 L791,263"/>
            <path d="M720,256 L708,305 L683,342"/>
            <path d="M720,256 L739,208 L726,164"/>
            <path d="M695,242 L739,208 L751,273 L708,305 L695,242"/>
            <path d="M751,273 L778,287"/>
            <path d="M708,305 L732,320"/>
          </g>` : ""}
          ${hallLampOn
            ? `<ellipse cx="720" cy="256" rx="58" ry="82" fill="url(#mirrorreflect)" opacity="0.55"/>
               <ellipse cx="706" cy="238" rx="20" ry="34" fill="#dceaf4" opacity="0.10"/>`
            : `<ellipse cx="720" cy="256" rx="58" ry="82" fill="url(#mirrorvig)"/>`}
        </g>`}
      </g>
      <!-- side table + lamp -->
      <g id="v_stable" data-prop-state="${hallLampOn ? "lit" : "dark"}">
        ${FurnitureArt.table("hall-lamp-stand",{x:664,y:418,w:112,depth:8,splay:6,apron:9,floor:501,material:"oak",wrap:false})}
        ${FixtureLight.desk("hall-table-lamp",720,396,hallLampOn,"#63523c")}
      </g>
      ${capture ? "" : ReferenceReplay.fieldTag("hallway")}
      ${hallStairArt(!capture)}
      <!-- Recessed flush to the Hallway floor; lock and pull share the cover plane. -->
      ${FloorHatchArt.draw({id:"udoor",x:833,y:583,w:232,h:82,kind:"lid",trim:"wood",
        lock:act2?(flag("basementUnlocked")?"#91856a":"#b68a59"):"#28221a"})}
      ${capture ? "" : DispatchCage.hallwayArt()}
      ${capture?"":BrassReaderPuzzle.prop("shoe")}
      <!-- coat rack -->
      <g id="v_rack">
        <rect x="418" y="330" width="8" height="176" fill="#33261a"/>
        <line x1="392" y1="348" x2="452" y2="348" stroke="#33261a" stroke-width="7" stroke-linecap="round"/>
        <path d="M398,350 q-9,60 8,104 q12,10 20,0 q13,-48 2,-104 Z" fill="#42392c"/>
        ${DeadFeed.pending() ? '<path d="M401 404l19-2 2 12-20 3Z" fill="#7a6c51"/><path d="M400 415l23-4-2 17-17 2Z" fill="#3c3429" stroke="#30291f"/>' : ""}
      </g>
      ${capture?"":Undelivered.hallArt()}
      <!-- rug -->
      <ellipse cx="560" cy="600" rx="240" ry="46" fill="#4a2f24" opacity="0.85"/>
      <ellipse cx="560" cy="600" rx="200" ry="36" fill="none" stroke="#5d4a35" stroke-width="3" opacity="0.7"/>
    </g>
    <g id="layer-front">
      <rect x="0" y="0" width="1280" height="720" fill="#0b0806" opacity="${act2 ? "0.14" : "0.05"}"/>
      ${hallLampOn ? "" : `<rect x="0" y="0" width="1280" height="720" fill="#0b0d12" opacity="0.22"/>`}
    </g>
    <g id="hotspots">
      ${hs("gokitchen", 52, 160, 196, 350, "Go to the kitchen", "v_kdoor")}
      ${hs("photo", 458, 188, 174, 134, "The inspection plate", "v_photo")}
      ${capture?"":BrassReaderPuzzle.prop("shoe",hs)}
      ${hs("gclock", 288, 188, 110, 336, "Grandfather clock", "v_gclock")}
      ${hs("mirror", 650, 166, 140, 182, "An old mirror", "v_mirror")}
      ${hs("udoor", 824, 574, 250, 100, act2 ? "A hatch in the floor" : "An outline in the floorboards", "v_udoor")}
      ${hs("goup", 914, 120, 334, 434, "Up the stairs", "v_stairs")}
      ${hs("rack", 384, 322, 84, 190, "A coat that stayed", "v_rack")}
      ${hs("leave", 0, 140, 44, 380, !capture && (ReturnDelivery.active() || !act2 && State.flag("fullSurvey") === true) ? "Step back onto the porch" : "The way out", "")}
      ${hs("hlamp", 648, 356, 144, 90, "Hallway lamp", "v_stable")}
      ${capture ? "" : ReferenceReplay.fieldHotspot("hallway", hs)}
      ${capture ? "" : DispatchCage.hallwayHotspot(hs)+Undelivered.hallSpots(hs)}
    </g>
    </svg>`;
  }

  /* =====================================================================
     KITCHEN
  ===================================================================== */
  function svgKitchen(capture) {
    const flag = name => !capture && State.flag(name);
    const act2 = flag("act2");
    const drawerOpen = flag("drawerOpen");
    const boxOpen = flag("lockboxOpen");
    const keyInBox = !capture && Puzzles.studyKeyAvailable();
    const fridgeOpen = capture?.intake?.changed ?? flag("fridgeOpen");
    const fridgeMoving = !capture && RoomArt.consume("fridge");
    const tapOn = flag("tapOn");
    const stoveOn = flag("stoveOn");
    const tapOverflow = flag("tapOverflow");
    const wetFloor = flag("wetFloor");
    const tapHouseOff = flag("tapHouseOff");
    const tapFloodFast = flag("tapFloodFast");
    const tapDrained = flag("tapDrained");
    const tapMoist = flag("tapMoist");
    const falseK = flag("falseKitchen");
    const sashOpen = !falseK && flag("kitchenSashOpen");
    const sashMoving = !capture && RoomArt.consume("kitchen-sash");
    const C = (State.get().counts) || { milk: 3, bread: 1, apples: 4, batteries: 2, code: "3142" };
    const drawerHitH = drawerOpen ? 104 : 56;
    const chairHitX = act2 ? 278 : 214;
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    <g id="layer-back">
      <rect width="1280" height="480" fill="#3b3a2f"/>
      ${capture?"":DoorwayView.wall({x:0,y:0,width:1280,height:480},"kitchen-wall",quality())}
      ${[...Array(20)].map((_, i) => `<rect x="${i * 64}" y="90" width="60" height="120" fill="#434235" opacity="0.55"/>`).join("")}
      ${[...Array(20)].map((_, i) => `<rect x="${(i * 64) + 32}" y="214" width="60" height="120" fill="#403f31" opacity="0.5"/>`).join("")}
      <rect x="0" y="480" width="1280" height="240" fill="url(#floorg)"/>
      ${[...Array(8)].map((_, i) => `<line x1="${i * 170}" y1="480" x2="${i * 170 + 60}" y2="720" stroke="#100c09" stroke-width="2" opacity="0.5"/>`).join("")}
      <!-- window over sink -->
      <g id="v_kwin" data-prop-state="${sashOpen ? "open" : "closed"}">
        <clipPath id="kitchen-glass"><rect x="525" y="125" width="230" height="170"/></clipPath>
        <rect x="520" y="120" width="240" height="180" fill="url(#nightg)" stroke="#2c241c" stroke-width="10"/>
        <g clip-path="url(#kitchen-glass)">
          <g data-window-depth=".52">
            ${falseK ? `<rect x="520" y="120" width="240" height="180" fill="#2a1f2e" opacity="0.55"/>` : moonView(700, 160, 12, { soft: false, glowOp: 0.3, skyTop: "#141b26", skyBot: "#1d2733" })}
          </g>
          ${windowBirds("kwin", { x: 525, y: 125, w: 230, h: 170 }, { scale: 1.2, band: [0.06, 0.55] })}
          <g data-window-depth="1.36">
            <path d="M521 281q45-39 83-12 30-29 64 0 43-29 89 2v28H521Z" fill="#202d37"/>
            <path d="M521 287q60-18 132-5 61-17 107 6v14H521Z" fill="#19242a"/>
            <path d="M673 275q-27 8-20 15l-18 10h-18l28-15q7-6 28-10Z" fill="#5e6260" opacity=".76"/>
            <path d="M526 283h91m71-5h68M539 273v18m55-20v19m110-21v18m40-19v18" fill="none" stroke="#3b4441" stroke-width="2"/>
          </g>
        </g>
        ${WindowFinish.pane("kitchen-fixed",644,126,110,168)}
        ${WindowFinish.frame("kitchen",525,125,230,170,{rim:8,glazing:true})}
        <line x1="640" y1="120" x2="640" y2="300" stroke="#2c241c" stroke-width="7"/>
        <line x1="640" y1="210" x2="760" y2="210" stroke="#2c241c" stroke-width="7"/>
        ${RoomArt.hinge(525, 125, sashOpen, sashMoving, [-.54, .105], `
          <path d="M0 0h114v170H0Z" fill="#91a9ad" fill-opacity=".08" stroke="#352d24" stroke-width="6"/>
          ${WindowFinish.pane("kitchen-leaf",4,4,106,162)}
          <path d="M0 85h114" stroke="#30281e" stroke-width="5"/>
          <path d="M107 99v11" data-door-mounted="handle" stroke="#998261" stroke-width="3" stroke-linecap="round"/>
        `)}
        <path d="M512 302h255v7H512Z" fill="#5f5443" stroke="#342a20" stroke-width="2"/>
      </g>
      ${FixtureLight.hang("kitchen-pendant",640,96,{wide:.87})}
    </g>
    <g id="layer-mid">
      <!-- wall clock 8:17 -->
      <!-- the left and right edges are exits handled by the side arrows; no door drawn -->
      <g id="v_kclock">${falseK ? clockFace(180, 190, 46, 217, 84) : kitchenClock(capture?.reading ?? Investigation.value("kitchen"))}</g>
      <!-- fridge: closed by default, door swings open on click -->
      <g id="v_fridge" data-prop-state="${fridgeOpen ? "open" : "closed"}">
        <ellipse cx="1075" cy="549" rx="96" ry="10" fill="#0d0a08" opacity="0.5"/>
        <rect x="990" y="180" width="170" height="360" rx="8" fill="#8f9691" stroke="#5d635f" stroke-width="4"/>
        <rect x="1004" y="540" width="14" height="9" fill="#5d635f"/><rect x="1132" y="540" width="14" height="9" fill="#5d635f"/>
        <line x1="990" y1="300" x2="1160" y2="300" stroke="#5d635f" stroke-width="4"/>
        <g data-door-leaf>
          <rect x="1000" y="220" width="8" height="56" rx="4" fill="#5d635f" data-door-mounted="handle"/>
          <g id="v_list" data-door-mounted="note">
            <rect x="1030" y="216" width="66" height="76" fill="#d8c9a8" transform="rotate(3 1063 254)"/>
            ${[0, 1, 2, 3].map(i => `<line x1="1040" y1="${234 + i * 14}" x2="${1082 - i * 4}" y2="${233 + i * 14}" stroke="#6b5b45" stroke-width="2.4" transform="rotate(3 1063 254)"/>`).join("")}
            <circle cx="1063" cy="222" r="4" fill="#8a4a3a" transform="rotate(3 1063 254)"/>
          </g>
        </g>
        ${fridgeOpen || fridgeMoving ? `
          <rect x="996" y="308" width="158" height="226" fill="#20262a"/>
          <rect x="996" y="308" width="158" height="226" fill="url(#lampglow)" opacity="0.4"/>
          <rect x="1000" y="420" width="150" height="6" fill="#39434c"/>
          <rect x="1000" y="486" width="150" height="6" fill="#39434c"/>
          <rect x="1044" y="446" width="52" height="40" rx="4" fill="#5a6a48" opacity="0.85"/>
          <rect x="1106" y="452" width="36" height="34" rx="3" fill="#8a6a4a" opacity="0.8"/>
          <g id="v_milk">
          ${(() => {
            const n = C.milk, gone = act2 && flag("lockboxOpen");
            const sp = n <= 3 ? 42 : (n === 4 ? 33 : 27), w = n <= 3 ? 24 : 18;
            const idxs = [...Array(n).keys()].filter(i => !(gone && i === 1));
            return idxs.map(i => TablewareArt.milkBottle(1012+i*sp,372,w)).join("");
          })()}
          </g>
          <path d="M996 531h158l49 89H940Z" fill="url(#lampglow)" opacity="${fridgeOpen ? .24 : 0}">
            ${fridgeMoving ? `<animate attributeName="opacity" values="${fridgeOpen ? "0;.24" : ".24;0"}" dur=".38s" fill="freeze"/>` : ""}
          </path>
        ` : ""}
        ${RoomArt.hinge(1154, 305, fridgeOpen, fridgeMoving, [-.43, -.22], `
          <rect x="-158" width="158" height="230" rx="5" fill="#818b85" stroke="#585f5a" stroke-width="3"/>
          <path d="M-147 9H-9M-147 213H-9" stroke="#a7b1a8" stroke-width="2" opacity=".53"/>
          ${RoomArt.frontFace('<rect x="-149" y="19" width="8" height="89" rx="4" fill="#555e58" data-door-mounted="handle"/>',fridgeOpen,fridgeMoving)}
          ${RoomArt.frontFace('<path d="M-145 20H-12V215H-145Z" fill="#585e56" stroke="#969a88" stroke-width="3"/><path d="M-140 103H-17m-123 66h123" stroke="#aeb0a0" stroke-width="9"/>',!fridgeOpen,fridgeMoving,"rear")}
        `)}
      </g>
      <g data-furniture="counter">
        <defs><linearGradient id="counter-enamel" x2="12%" y2="100%"><stop stop-color="#797969"/><stop offset=".5" stop-color="#4c5348"/><stop offset="1" stop-color="#292e28"/></linearGradient>
        <linearGradient id="counter-wood" x2="25%" y2="100%"><stop stop-color="#a48a5e"/><stop offset=".36" stop-color="#776444"/><stop offset="1" stop-color="#463926"/></linearGradient></defs>
        <path d="M63 427h852l8 15H57Z" fill="url(#counter-wood)" stroke="#392e23" stroke-width="2"/>
        <rect x="58" y="441" width="865" height="11" rx="2" fill="#59472e"/>
        <path d="M62 443h858" stroke="#9e8760" opacity=".69"/>
        <rect x="60" y="452" width="860" height="119" fill="url(#counter-enamel)" stroke="#2e2d26" stroke-width="2"/>
        ${[235,584,751].map((x,i)=>`<rect x="${x}" y="463" width="149" height="91" rx="3" fill="#42473d" stroke="#292b25" stroke-width="2.6"/>
          <rect x="${x+6}" y="469" width="137" height="79" rx="3" fill="url(#counter-enamel)" stroke="#82806c" stroke-width="1.2"/>
          <rect x="${x+14}" y="477" width="120" height="65" rx="2" fill="none" stroke="#353a30" stroke-width="2"/>
          <circle cx="${x+(i===0?127:21)}" cy="507" r="4" fill="#a18556" stroke="#342c22" stroke-width="1.3"/>`).join("")}
        <path d="M61 559h857v12H61Z" fill="#2d3027"/><path d="M63 558h855" stroke="#72715d" opacity=".54"/>
      </g>
      <!-- stove: burner knob turns the flame on and off -->
      <g id="v_stove">
        <ellipse cx="155" cy="576" rx="90" ry="9" fill="#0d0a08" opacity="0.5"/>
        <rect x="76" y="426" width="158" height="146" rx="4" fill="#4a4e52" stroke="#22262a" stroke-width="3"/>
        <rect x="76" y="426" width="158" height="20" rx="4" fill="#2b2f33"/>
        <ellipse cx="155" cy="437" rx="36" ry="7" fill="#1a1d20" stroke="#565b60" stroke-width="2"/>
        <line x1="123" y1="437" x2="187" y2="437" stroke="#565b60" stroke-width="2" opacity="0.6"/>
        ${stoveOn ? `
          <polygon points="102,420 208,418 220,472 92,476" fill="url(#lampglow)" opacity="0.42">
            <animate attributeName="opacity" values="0.42;0.26;0.38;0.42" dur="0.9s" repeatCount="indefinite"/>
          </polygon>
          <g>
            ${[126, 138, 168, 180].map((fx, i) => `
              <path d="M${fx},438 q${i % 2 ? 4 : -4},-${9 + (i % 3) * 3} ${i % 2 ? 7 : -1},0 z" fill="#e8913f" opacity="0.9"/>
              <path d="M${fx + 1},438 q2,-5 4,0 z" fill="#8fb4e0" opacity="0.85"/>`).join("")}
            <animate attributeName="opacity" values="1;0.55;0.9;1" dur="0.45s" repeatCount="indefinite"/>
          </g>` : ""}
        <!-- kettle sitting on the burner -->
        <g id="v_kettle">
          <path d="M126,433 q0,-37 29,-37 q29,0 29,37 Z" fill="#7a817c" stroke="#565b60" stroke-width="2"/>
          <path d="M136,400 q19,-18 38,0" fill="none" stroke="#565b60" stroke-width="4.5"/>
          <circle cx="155" cy="394" r="4" fill="#565b60"/>
          <polygon points="181,412 196,400 199,406 186,420" fill="#7a817c"/>
        </g>
        <!-- knobs: the left one is the burner -->
        <circle cx="104" cy="458" r="7.5" fill="${stoveOn ? "#c9a35f" : "#767b80"}"/>
        <rect x="102.4" y="450" width="3.2" height="8" rx="1.5" fill="#22262a" ${stoveOn ? 'transform="rotate(90 104 458)"' : ""}/>
        <circle cx="130" cy="458" r="7.5" fill="#767b80"/><rect x="128.4" y="450" width="3.2" height="8" rx="1.5" fill="#22262a"/>
        <circle cx="182" cy="458" r="7.5" fill="#767b80"/><rect x="180.4" y="450" width="3.2" height="8" rx="1.5" fill="#22262a"/>
        <circle cx="208" cy="458" r="7.5" fill="#767b80"/><rect x="206.4" y="450" width="3.2" height="8" rx="1.5" fill="#22262a"/>
        <!-- oven door -->
        <rect x="90" y="476" width="130" height="82" rx="4" fill="#3a3e42" stroke="#22262a" stroke-width="3"/>
        <rect x="100" y="490" width="110" height="38" rx="3" fill="#15181b"/>
        ${stoveOn ? `<rect x="100" y="490" width="110" height="38" rx="3" fill="#e8913f" opacity="0.06"/>` : ""}
        <rect x="96" y="470" width="118" height="6" rx="3" fill="#767b80"/>
      </g>
      <!-- sink + tap under window -->
      <g id="v_tap">
        ${PlumbingFixtures.kitchenSink({ running: tapOn && !tapHouseOff, tapOn })}
        ${tapOverflow && !tapDrained ? `
          <rect x="598" y="446" width="94" height="5" rx="2" fill="#a8c8da" opacity="0.5">
            <animate attributeName="opacity" values="0.5;0.38;0.5" dur="2.4s" repeatCount="indefinite"/>
          </rect>
          <path d="M602,450 q3,60 -1,120 M690,450 q5,62 8,122" stroke="#a8c8da" stroke-width="5" fill="none" opacity="0.4">
            <animate attributeName="opacity" values="0.4;0.25;0.4" dur="1.4s" repeatCount="indefinite"/>
          </path>` : ""}
        ${tapOverflow && !tapDrained && !tapHouseOff ? `
          <!-- early overflow: slow drips, each one easing in as it falls -->
          <g fill="#bfdcee">
            <circle cx="606" cy="480" r="3">
              <animate attributeName="cy" values="470;645" keyTimes="0;1" calcMode="spline" keySplines="0.42 0 1 1" dur="1.6s" begin="0s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.9;0.9;0.1" keyTimes="0;0.7;1" dur="1.6s" begin="0s" repeatCount="indefinite"/>
            </circle>
            <circle cx="668" cy="500" r="2.6">
              <animate attributeName="cy" values="470;650" keyTimes="0;1" calcMode="spline" keySplines="0.42 0 1 1" dur="1.85s" begin="0.55s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.9;0.9;0.1" keyTimes="0;0.7;1" dur="1.85s" begin="0.55s" repeatCount="indefinite"/>
            </circle>
            <circle cx="632" cy="492" r="2.4">
              <animate attributeName="cy" values="470;642" keyTimes="0;1" calcMode="spline" keySplines="0.42 0 1 1" dur="1.7s" begin="1.1s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.9;0.9;0.1" keyTimes="0;0.7;1" dur="1.7s" begin="1.1s" repeatCount="indefinite"/>
            </circle>
          </g>` : ""}
        ${tapOverflow && !tapDrained && tapHouseOff ? `
          <!-- after the house cuts the tap: the same drips, now coming faster -->
          <g fill="#bfdcee">
            <circle cx="606" cy="480" r="3">
              <animate attributeName="cy" values="470;645" keyTimes="0;1" calcMode="spline" keySplines="0.42 0 1 1" dur="0.95s" begin="0s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.9;0.9;0.1" keyTimes="0;0.7;1" dur="0.95s" begin="0s" repeatCount="indefinite"/>
            </circle>
            <circle cx="668" cy="500" r="2.6">
              <animate attributeName="cy" values="470;650" keyTimes="0;1" calcMode="spline" keySplines="0.42 0 1 1" dur="1.1s" begin="0.3s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.9;0.9;0.1" keyTimes="0;0.7;1" dur="1.1s" begin="0.3s" repeatCount="indefinite"/>
            </circle>
            <circle cx="632" cy="492" r="2.4">
              <animate attributeName="cy" values="470;642" keyTimes="0;1" calcMode="spline" keySplines="0.42 0 1 1" dur="1.0s" begin="0.6s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.9;0.9;0.1" keyTimes="0;0.7;1" dur="1.0s" begin="0.6s" repeatCount="indefinite"/>
            </circle>
          </g>` : ""}
        ${tapOverflow && tapDrained ? `
          <!-- draining: the basin holds its water a beat, then the level sinks -->
          <rect x="598" y="446" width="94" height="5" rx="2" fill="#a8c8da" opacity="0.5">
            <animate attributeName="y" values="446;446;450" keyTimes="0;0.35;1" dur="2.5s" fill="freeze"/>
            <animate attributeName="height" values="5;5;1.2" keyTimes="0;0.35;1" dur="2.5s" fill="freeze"/>
            <animate attributeName="opacity" values="0.5;0.5;0" keyTimes="0;0.35;1" dur="2.5s" fill="freeze"/>
          </rect>
          <path d="M602,450 q3,60 -1,120 M690,450 q5,62 8,122" stroke="#a8c8da" stroke-width="5" fill="none" opacity="0.4">
            <animate attributeName="opacity" values="0.4;0.4;0" keyTimes="0;0.35;1" dur="2.5s" fill="freeze"/>
          </path>
          <g fill="#bfdcee">
            <circle cx="606" cy="480" r="2.8">
              <animate attributeName="cy" values="470;645" keyTimes="0;1" calcMode="spline" keySplines="0.42 0 1 1" dur="1.3s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.7;0" dur="1.3s" repeatCount="indefinite"/>
            </circle>
            <circle cx="668" cy="500" r="2.4">
              <animate attributeName="cy" values="470;650" keyTimes="0;1" calcMode="spline" keySplines="0.42 0 1 1" dur="1.5s" begin="0.6s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.7;0" dur="1.5s" begin="0.6s" repeatCount="indefinite"/>
            </circle>
          </g>` : ""}
      </g>
      ${wetFloor && !tapMoist ? `
      <g id="v_puddle">
        <path d="M560,664 q80,-26 176,-8 q66,12 148,-4 q56,-10 104,2 q28,8 8,22 q-64,30 -178,28 q-130,-2 -220,-10 q-46,-4 -38,-30 Z" fill="#7fa8c9" opacity="0.26" filter="url(#fxblur2)"/>
        ${tapFloodFast ? `
          <g stroke="#cfe6f2" fill="none" opacity="0.55">
            <ellipse cx="700" cy="650" rx="30" ry="8">
              <animate attributeName="rx" values="20;120" dur="1.1s" repeatCount="indefinite"/>
              <animate attributeName="ry" values="6;26" dur="1.1s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.6;0" dur="1.1s" repeatCount="indefinite"/>
            </ellipse>
            <ellipse cx="760" cy="654" rx="20" ry="6">
              <animate attributeName="rx" values="16;90" dur="1.4s" repeatCount="indefinite"/>
              <animate attributeName="ry" values="5;20" dur="1.4s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.5;0" dur="1.4s" repeatCount="indefinite"/>
            </ellipse>
          </g>` : `
          <g stroke="#cfe6f2" fill="none" opacity="0.35">
            <ellipse cx="720" cy="652" rx="30" ry="8">
              <animate attributeName="rx" values="24;110" dur="6s" repeatCount="indefinite"/>
              <animate attributeName="ry" values="7;24" dur="6s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.4;0" dur="6s" repeatCount="indefinite"/>
            </ellipse>
          </g>
          <path d="M620,650 q30,-8 66,-6 q30,2 56,0" stroke="#d8ecf6" stroke-width="2.4" fill="none" opacity="0.4">
            <animateTransform attributeName="transform" type="translate" values="0,0;10,0;0,0" dur="12s" repeatCount="indefinite"/>
          </path>
          <path d="M740,656 q24,-6 50,-4" stroke="#d8ecf6" stroke-width="2" fill="none" opacity="0.3">
            <animateTransform attributeName="transform" type="translate" values="0,0;-8,0;0,0" dur="14s" repeatCount="indefinite"/>
          </path>`}
      </g>` : ""}
      ${tapMoist ? `
      <g id="v_moist">
        <path d="M560,664 q80,-26 176,-8 q66,12 148,-4 q56,-10 104,2 q28,8 8,22 q-64,30 -178,28 q-130,-2 -220,-10 q-46,-4 -38,-30 Z" fill="#8a9aa0" opacity="0.28" filter="url(#fxblur4)"/>
        <path d="M600,658 q60,-18 130,-8 q50,8 100,-2" stroke="#aab8bc" stroke-width="1.6" fill="none" opacity="0.4"/>
        ${[...Array(10)].map((_, i) => `<circle cx="${600 + i * 26}" cy="${656 + (i % 3) * 8}" r="1.4" fill="#9fb0b4" opacity="0.5"/>`).join("")}
      </g>` : ""}
      <g id="v_bread">${TablewareArt.breadBoard(C.bread)}</g>
      ${Survey.enabled() && !falseK ? `<g id="v_scale">
        <ellipse cx="474" cy="437" rx="41" ry="7" fill="#211a15" opacity=".62"/>
        <path d="M441 404h65l10 29h-85Z" fill="url(#metalg)" stroke="#2e3027" stroke-width="2"/>
        <ellipse cx="473" cy="419" rx="16" ry="13" fill="#c1b092" stroke="#77745f" stroke-width="1.8"/>
        <path d="M473 418l-8-5m1 12h14" stroke="#645e44" stroke-width="1.5"/>
        <circle cx="473" cy="419" r="2" fill="#7b5443"/>
        <path d="M438 401h73l-7 6h-63Z" fill="#6b7166" stroke="#303b33"/>
        <ellipse cx="474" cy="401" rx="38" ry="6" fill="#888979" stroke="#4d5548"/>
        <path d="M440 401q34 5 68 0" stroke="#a3a08a" fill="none"/>
      </g>` : ""}
      <!-- drawer with batteries (opens) -->
      <g id="v_drawer">
        <rect x="420" y="466" width="150" height="40" rx="3" fill="#3a2c1e" stroke="#241a11" stroke-width="3"/>
        <rect x="482" y="482" width="28" height="7" rx="3" fill="#8a7148"/>
        ${drawerOpen ? `
          <rect x="412" y="508" width="166" height="46" rx="3" fill="#241a11" stroke="#33261a" stroke-width="3"/>
          ${(() => {
            const n = C.batteries, bw = n >= 4 ? 28 : 34;
            return [...Array(n)].map((_, i) => {
              const x = 424 + i * (bw + 4), rot = i % 2 === 1 ? ` transform="rotate(7 ${x + bw / 2} 529)"` : "";
              return `<g data-count-item="battery"${rot}><rect x="${x}" y="${522 + (i % 2) * 2}" width="${bw}" height="15" rx="3" fill="#b8b0a0"/><rect x="${x + bw - 2}" y="${525 + (i % 2) * 2}" width="5" height="9" fill="#8a8378"/></g>`;
            }).join("");
          })()}
        ` : ""}
      </g>
      ${capture ? "" : WashReceiptArt.entryArt()}
      <!-- lockbox -->
      <g id="v_lockbox">${StorageArt.lockbox(boxOpen,keyInBox)}</g>
      <!-- Furniture layers: the first chair still moves; the copy still has an extra seat. -->
      ${FurnitureArt.seat("chair1",act2?335:271,act2?710:700,{style:"windsor",wood:"oak",angle:act2?9:-4,sx:.96,sy:.96})}
      ${FurnitureArt.seat("chair2",663,701,{style:"rush",wood:"painted",fabric:"#af9267",angle:5,sx:.94,sy:.94})}
      ${falseK ? FurnitureArt.seat("chair3",921,706,{style:"windsor",wood:"oak",angle:-4,sx:.96,sy:.96}) : ""}
      ${FurnitureArt.table("table",{x:322,y:584,w:300,depth:62,splay:32,apron:14,floor:705,material:"pine",style:"farm"})}

      <!-- Count all fruit silhouettes without covering the clue. -->
      <g id="v_bowl">${TablewareArt.appleBowl(C.apples)}</g>
      <!-- teacup, still steaming -->
      <g id="v_cup">
        <path d="M558,588 L592,588 L587,610 L563,610 Z" fill="#d8c9a8"/>
        <path d="M592,592 q14,3 0,13" fill="none" stroke="#d8c9a8" stroke-width="4"/>
        <path d="M568,580 q4,-10 -2,-16 M580,580 q4,-10 -2,-16" stroke="#b8ab92" stroke-width="2.5" fill="none" opacity="0.8">
          <animate attributeName="opacity" values="0.8;0.3;0.8" dur="3s" repeatCount="indefinite"/>
        </path>
      </g>
      ${capture || falseK ? "" : ReferenceReplay.fieldTag("kitchen")}
      <!-- the right edge exit is the side arrow; no door drawn -->
    </g>
    <g id="layer-front">${falseK ? `<rect width="1280" height="720" fill="#4a2a3a" opacity="0.08"/>` : ""}</g>
    <g id="hotspots">
      ${hs("list", 1018, 204, 92, 100, "A shopping list", "v_list")}
      ${fridgeOpen ? hs("milk", 1004, 340, 148, 100, "Bottles of milk", "v_milk") : ""}
      ${fridgeOpen ? hs("fridge", 1154, 302, 73, 275, "Close the refrigerator", "v_fridge")
        : hs("fridge", 984, 174, 182, 372, "Open the refrigerator", "v_fridge")}
      ${hs("stove", 64, 378, 180, 200, "The stove", "v_stove")}
      ${hs("godining", 0, 156, 66, 406, "Through to the dining room", "")}
      ${hs("tap", 552, 392, 176, 64, tapOn && !tapHouseOff ? "Turn off the kitchen tap" : "Turn on the kitchen tap", "v_tap")}
      ${hs("bread", 276, 392, 120, 56, "The bread board", "v_bread")}
      ${Survey.enabled() && !falseK ? hs("scale", 426, 377, 95, 66, "Weigh at the counter scale", "v_scale") : ""}
      ${hs("bowl", 392, 556, 158, 64, "A bowl of apples", "v_bowl")}
      ${hs("drawer", 408, 458, 174, drawerHitH, "A kitchen drawer", "v_drawer")}
      ${capture ? "" : WashReceiptArt.entrySpot(hs)}
      ${hs("lockbox", 766, 344, 146, 100, "A small steel lockbox", "v_lockbox")}
      ${hs("kclock", 122, 132, 118, 118, "The kitchen clock", "v_kclock")}
      ${hs("cup", 546, 556, 62, 62, "A teacup", "v_cup")}
      ${hs("kwin", 508, 108, 264, 204, falseK ? "Inspect the kitchen window" : sashOpen ? "Close the kitchen window" : "Open the kitchen window", "v_kwin")}
      ${hs("chair1", chairHitX, 528, 116, 178, "A chair", "v_chair1")}
      ${wetFloor ? hs("puddle", 600, 624, 300, 60, "Water on the floor", "v_puddle") : ""}
      ${hs("goback", 1204, 160, 76, 400, "Back to the hallway", "")}
      ${capture || falseK ? "" : ReferenceReplay.fieldHotspot("kitchen", hs)}
    </g>
    </svg>`;
  }

  /* =====================================================================
     UPSTAIRS LANDING: window shows the wrong time of day, closet hides
     the torch, attic hatch waits in the ceiling
  ===================================================================== */
  function svgLanding() {
    const act2 = State.flag("act2");
    const hasTorch = State.hasItem("torch");
    const spareCells = !State.flag("flashlightSpareTaken") && !State.hasItem("battery");
    const closetOpen = State.flag("closetOpen");
    const closetMoving = RoomArt.consume("landing-closet");
    const childGone = State.flag("roomDeleted_child");
    const studyOpen = State.flag("studyUnlocked");
    const galleryOpening={x:68,y:173,width:155,height:319};
    const spareDoor={x:264,y:169,width:146,height:323};
    const frontDoor={...RoomArt.layout.front,x:453};
    const studyDoor={x:798,y:158,width:144,height:334};
    const frame=(b,pad,art)=>`<g data-wall-frame="${[b.x-pad,b.y-pad,b.width+2*pad,b.height+pad].join(",")}">${art}</g>`;
    const quality=Settings.get("quality");
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-door-wall="28,43,1252,492" data-upstairs-landing>
    ${DEFS}
    <defs>
      <linearGradient id="dayg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#b8cede"/><stop offset="0.7" stop-color="#d8cfae"/><stop offset="1" stop-color="#e0c98f"/>
      </linearGradient>
    </defs>
    <g id="layer-back">
      <rect width="1280" height="490" fill="#2b2522"/>
      <path d="M28 43h1224v449H28Z" fill="url(#wallg)"/>
      ${quality==="low"?"":`<image href="art/service-interiors/plaster-${quality}.webp" x="28" y="43" width="1224" height="449" opacity=".47" preserveAspectRatio="none" style="mix-blend-mode:soft-light" pointer-events="none"/>`}
      ${[...Array(30)].map((_, i) => `<line x1="${60+i * 40}" y1="98" x2="${60+i * 40}" y2="480" stroke="#352c23" stroke-width="12" opacity="0.3"/>`).join("")}
      <rect x="28" y="90" width="1224" height="8" fill="#241d16"/>
      <rect x="28" y="480" width="1224" height="12" fill="#1c1610"/>
      <rect x="0" y="492" width="1280" height="228" fill="url(#floorg)"/>
      ${[...Array(9)].map((_, i) => `<line x1="${i * 160}" y1="492" x2="${i * 160 + 50}" y2="720" stroke="#100c09" stroke-width="2" opacity="0.5"/>`).join("")}
      <!-- runner rug -->
      <polygon points="380,540 900,540 960,700 320,700" fill="#4a2f24" opacity="0.85"/>
      <polygon points="410,556 870,556 916,684 364,684" fill="none" stroke="#5d4a35" stroke-width="3" opacity="0.7"/>
      <!-- the wrong window: full daylight while the rest of the house is night -->
      <g id="v_lwin" transform="translate(255 12) scale(.68 .96)">
        <rect x="540" y="130" width="220" height="180" fill="url(#dayg)" stroke="#2c241c" stroke-width="10"/>
        ${windowBirds("lwin", { x: 545, y: 135, w: 210, h: 170 }, { scale: 1, band: [0.05, 0.55], flock: true, color: "#2e3335" })}
        <line x1="650" y1="130" x2="650" y2="310" stroke="#2c241c" stroke-width="7"/>
        <line x1="540" y1="216" x2="760" y2="216" stroke="#2c241c" stroke-width="7"/>
        <circle cx="600" cy="172" r="20" fill="#f2e3b8" opacity="0.95"/>
        <path d="M548,300 q46,-20 90,0 q40,-16 76,0 q26,-10 40,0 Z" fill="#8a915f" opacity="0.75"/>
        ${WindowFinish.pane("landing-daylight",545,135,210,170)}
        ${WindowFinish.frame("landing-daylight",545,135,210,170,{rim:8,glazing:true})}
        <path d="M650 135v170M545 216h210" stroke="#352a20" stroke-width="4.2" fill="none" opacity=".94"/>
      </g>
    </g>
    <g id="layer-mid">
      ${frame(galleryOpening,13,RoomArt.threshold("gopen",galleryOpening,{leaf:false,receiving:"gallery",stone:"#72634e"}))}
      <!-- The trace uses exactly the same footprint as the missing leaf. -->
      ${childGone ? `<g id="v_cdoor" transform="translate(${spareDoor.x} ${spareDoor.y})" data-landing-vanished>
        <rect x="-8" y="-8" width="${spareDoor.width+16}" height="${spareDoor.height+8}" fill="url(#wallg)"/>
        <path d="M0 ${spareDoor.height}V0h${spareDoor.width}v${spareDoor.height}" fill="none" stroke="#8a6653" opacity=".28" stroke-width="3" stroke-dasharray="6 10"/>
        <path d="M29 255q14-10 24 2" stroke="#a5503c" stroke-width="2" fill="none" opacity=".4"/>
        <text x="73" y="74" data-roomlabel="1" data-wall-mark="deleted-room" text-anchor="middle" font-family="Georgia" font-size="12" fill="#b9a58a" font-style="italic">there was a room here</text>
      </g>` : frame(spareDoor,11,RoomArt.door("cdoor",spareDoor,{label:"SPARE",color:"#5a4636",
        leafFinish:'<path d="M29 253h32v18H29Zm6 12 7-6 12 6" stroke="#a96d56" stroke-width="2" fill="none" opacity=".74" data-door-mounted="mark"/>'}))}
      ${frame(studyDoor,11,RoomArt.door("sdoor",studyDoor,{label:"STUDY",color:"#584031",
        leafFinish:studyOpen?"":'<path d="M116 202h13v17h-13Z" fill="#362b24" stroke="#86674a" data-door-mounted="lock"/><circle cx="122.5" cy="208" r="2.6" fill="#171516" data-door-mounted="lock"/>'}))}
      <!-- linen closet -->
      <g id="v_closet" transform="translate(11 0)" data-prop-state="${closetOpen ? "open" : "closed"}">
        <rect x="950" y="180" width="120" height="310" fill="#3a2c1e" stroke="#1c1510" stroke-width="6"/>
        ${closetOpen || closetMoving ? `
          <rect x="958" y="188" width="104" height="294" fill="#171310"/>
          <rect x="964" y="240" width="92" height="10" fill="#33261a"/>
          <rect x="964" y="330" width="92" height="10" fill="#33261a"/>
          <rect x="970" y="200" width="80" height="38" rx="4" fill="#8f8778" opacity="0.85"/>
          <rect x="970" y="252" width="80" height="34" rx="4" fill="#7a7264" opacity="0.8"/>
          ${spareCells ? `<g id="v_flashlight-battery">
            <path d="M976 305h68l7 18h-78Z" fill="#493728" stroke="#211913" stroke-width="2"/>
            <rect x="978" y="300" width="68" height="19" rx="2" fill="#ada278" stroke="#685b44"/>
            <path d="M984 304h23v10h-23Zm28 0h23v10h-23Z" fill="#5e6557"/>
            <path d="M1007 307h3v4h-3Zm28 0h3v4h-3Z" fill="#c9bc92"/>
          </g>` : ""}
          ${hasTorch ? "" : `<g id="v_torch"><rect x="986" y="346" width="52" height="14" rx="7" fill="#565b60"/><circle cx="1040" cy="353" r="9" fill="#3a3e42"/><circle cx="1042" cy="353" r="4" fill="#c9a35f" opacity="0.7"/></g>`}
        ` : ""}
        ${[1, -1].map(side => RoomArt.hinge(side === 1 ? 951 : 1069, 181, closetOpen, closetMoving, [-.30, side * .11], `
          ${FurnitureArt.raisedPanel("landing-linen-"+side,side,306)}
          <circle cx="${side * 47}" cy="160" r="4" fill="#9c8056" data-door-mounted="handle"/>
          ${side === 1 ? RoomArt.frontFace(RoomArt.doorCaption("closet",29,55,{lens:true}),closetOpen,closetMoving) : ""}
        `)).join("")}
      </g>
      <!-- attic hatch in the ceiling with a pull cord -->
      <g id="v_ahatch" transform="translate(55 0)">
        <rect x="360" y="8" width="190" height="70" fill="#33261a" stroke="#191309" stroke-width="5"/>
        <path d="M378,20 L532,20 M378,40 L532,40 M378,60 L532,60" stroke="#241a11" stroke-width="3"/>
        <line x1="455" y1="78" x2="455" y2="150" stroke="#8a7148" stroke-width="2.5"/>
        <circle cx="455" cy="156" r="6" fill="#8a7148"/>
      </g>
      ${frame(frontDoor,11,RoomArt.door("gofront",frontDoor,{label:"FRONT",color:"#634e3c"}))}
      <!-- three recorded window plates above the stair return -->
      <g id="v_frames" transform="translate(296,0)">
        <rect x="800" y="180" width="64" height="80" fill="#221a12" stroke="#4a3826" stroke-width="5"/>
        <rect x="808" y="188" width="48" height="64" fill="#b5a587"/>${surveyMark(832, 221, 1.34, "#725843")}
        <rect x="800" y="286" width="64" height="80" fill="#221a12" stroke="#4a3826" stroke-width="5"/>
        <rect x="808" y="294" width="48" height="64" fill="${act2 ? "#171310" : "#c9bb9b"}"/>
        ${act2 ? "" : surveyMark(832, 326, 1.30, "#775a48")}
        <rect x="800" y="392" width="64" height="80" fill="#221a12" stroke="#4a3826" stroke-width="5"/>
        <rect x="808" y="400" width="48" height="64" fill="#b5a587"/>${surveyMark(832, 432, 1.31, "#4a5568")}
      </g>
      <!-- a small scratch in the skirting board -->
      <g id="v_scratch" transform="translate(-18,0)">
        <path d="M690,486 l6,-14 M700,486 l0,-14 M704,472 l8,0 M708,472 l0,14" stroke="#8f8778" stroke-width="2" fill="none" opacity="0.55"/>
      </g>
      <!-- the stairs down are behind the player: the right arrow carries the exit -->
    </g>
    <g id="layer-front">
      <rect width="1280" height="720" fill="#0b0806" opacity="${act2 ? "0.16" : "0.07"}"/>
    </g>
    <g id="hotspots">
      ${childGone ? hs("chwall",254,159,166,337,"A wall that remembers being a door","v_cdoor") : hs("gochild",254,159,166,337,"The Spare Bedroom door","v_cdoor")}
      ${closetOpen && !hasTorch ? hs("torch", 986, 335, 84, 36, "Take the flashlight", "v_torch") : ""}
      ${closetOpen && spareCells ? hs("flashlight-battery", 978, 289, 92, 44, "Take the sealed flashlight batteries", "v_flashlight-battery") : ""}
      ${hs("closet", 949, 168, 144, 335, "The linen closet", "v_closet")}
      ${hs("ahatch", 403, 0, 214, 170, "A hatch in the ceiling", "v_ahatch")}
      ${hs("lwin", 611, 128, 167, 186, "The window", "v_lwin")}
      ${hs("gostudy", 788, 148, 164, 348, studyOpen ? "The study" : "A locked door", "v_sdoor")}
      ${RoomArt.doorHit(hs, "gofront", frontDoor, "Front Bedroom")}
      ${hs("frames", 1084, 172, 85, 312, "Three small frames", "v_frames")}
      ${hs("scratch", 658, 458, 48, 40, "A scratch in the skirting", "v_scratch")}
      ${hs("gogallery", 56, 161, 179, 343, "The corridor bends left", "v_gopen")}
      ${hs("godown", 1168, 140, 112, 440, "Back downstairs", "")}
    </g>
    </svg>`;
  }

  /* =====================================================================
     SPARE BEDROOM: the preservation test froze the survey in place.
  ===================================================================== */
  function svgChildroom() {
    const act2 = State.flag("act2");
    const encounter = Investigation.encounter();
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    <g id="layer-back">
      <rect width="1280" height="500" fill="#423947"/>
      <path d="M0 71h1280M0 490h1280" stroke="#27232b" stroke-width="13"/>
      ${Array.from({length: 21}, (_, i) => `<path d="M${i * 62} 84v391" stroke="#b0a1ad" stroke-width="1.3" opacity=".12"/>`).join("")}
      <rect x="0" y="500" width="1280" height="220" fill="url(#floorg)"/>
      <path d="M0 552h1280M0 611h1280M0 681h1280M166 500L63 720M435 500L363 720M730 500L748 720M1070 500l116 220" stroke="#211b20" stroke-width="3"/>
      <path d="M944 310h138l109 259-347 71-87-230Z" fill="#8fa3b3" opacity=".10"/>
      ${guestWindow("cwin", 900, 120, 220, 190, { crack: true })}

    </g>
    <g id="layer-mid">
      ${Investigation.trapped() ? "" : RoomArt.door("cback", RoomArt.layout.spareExit, { label: "LANDING", color: "#5f5149" })}
      ${Investigation.trapped() ? `
        <g id="v_roomSeam">
          <path d="M1156 548V180Q1194 166 1227 183V547" fill="none" stroke="#bfb28a" stroke-width="2" opacity=".56"/>
          <path d="M1156 548L1072 666H1278L1227 547Z" fill="#b5a57b" opacity=".14"/>
        </g>
        ${encounter !== "clear" ? `<g id="v_retriever" transform="translate(${encounter === "caught" ? "793,688" : encounter === "hidden" ? "420,520" : encounter === "pursuit" ? "830,520" : "1040,520"})">
          <g transform="scale(${encounter === "caught" ? 3.8 : encounter === "pursuit" ? 1.75 : 1.29})">${CreatureArt.svg("crawler", { phase: encounter === "pursuit" ? 2.4 : .6, lunge: encounter === "caught" ? 1 : encounter === "pursuit" ? .48 : 0 })}</g>
          ${Settings.get("reducedMotion") ? "" : `<animateTransform attributeName="transform" additive="sum" type="translate"
            values="${encounter === "pursuit" ? "180 0;0 0" : "14 0;0 0"}" dur=".8s" fill="freeze"/>`}
        </g>` : ""}
      ` : ""}
      ${RoomArt.bed("bed", { x: 329, y: 498, scale: 1.12, drift: -39, wood: "#654b3a",
        linen: "#b9ae9e", blanket: "#666271", throwColor: "#805c59" })}
      ${Investigation.trapped() ? '<path d="M201 586l38 10m-16-6 7 4" stroke="#a35648" stroke-width="3" opacity=".9"/>' : ""}
      <!-- Brass survey weights rest on the floor. -->
      <g id="v_blocks">
        <rect x="600" y="600" width="34" height="32" rx="4" fill="#94714a" stroke="#4f3926" stroke-width="4"/><text x="617" y="625" text-anchor="middle" font-family="Georgia" font-size="22" fill="#e8dcc0">1</text>
        <rect x="642" y="600" width="34" height="32" rx="4" fill="#977a52" stroke="#503e2a" stroke-width="4"/><text x="659" y="625" text-anchor="middle" font-family="Georgia" font-size="22" fill="#e8dcc0">7</text>
        <rect x="622" y="562" width="34" height="34" rx="4" fill="#6d5d45" stroke="#413825" stroke-width="4" transform="rotate(12 639 579)"/>
        <ellipse cx="640" cy="640" rx="60" ry="7" fill="#0d0a08" opacity="0.4"/>
      </g>
      <!-- drawings taped to the wall -->
      <g id="v_cdrawings">
        ${[[560, 170, -4], [660, 200, 3], [760, 160, -2]].map(p => `
          <rect x="${p[0]}" y="${p[1]}" width="78" height="96" fill="#d8c9a8" transform="rotate(${p[2]} ${p[0] + 39} ${p[1] + 48})"/>
          <rect x="${p[0] + 30}" y="${p[1] - 6}" width="18" height="12" fill="#b8ab92" opacity="0.8" transform="rotate(${p[2]} ${p[0] + 39} ${p[1] + 48})"/>`).join("")}
        <path d="M580,220 l20,-22 l20,22 Z M584,220 l32,0 l0,26 l-32,0 Z" fill="none" stroke="#8a4a3a" stroke-width="2.5" transform="rotate(-4 599 218)"/>
        ${[0, 1, 2, 3, act2 ? -1 : 4].filter(i => i >= 0).map(i => surveyMark(673 + i * 12, 252, .36, "#4a5568")).join("")}
        ${surveyMark(793, 197, 1.2, "#725c49")}
        ${act2 ? surveyMark(788, 236, .61, "#963d32") : '<path d="M771 225h48m-48 9h32m-32 9h40" stroke="#93866a" stroke-width="1.6"/>'}
        ${OfficeReport.bedroomReady() ? `<path d="M740 244h88v22h-88Z" fill="#34281c" opacity=".58"/>
          <path d="M738 242h88v21h-88Z" fill="#bcaa85" stroke="#795f46" stroke-width="1.3"/>
          <path d="M742 245v-7l7-2" fill="none" stroke="#95836a" stroke-width="2"/>
          <path d="M750 253h9m6 0h18m6 0h13m4 0h13" stroke="#6e513d" stroke-width="2.4"/>` : ""}
      </g>
      <!-- music box on the dresser -->
      <g id="v_musicbox" data-furniture="dresser">
        ${FurnitureArt.sideboard("small-dresser",884,428,222,180,{material:"painted",wrap:false,drawer:propDrawer("spare-drawer")})}
        <rect x="940" y="392" width="80" height="40" rx="6" fill="#8a6a4a" stroke="#5d4a35" stroke-width="3"/>
        <circle cx="1032" cy="412" r="7" fill="none" stroke="#c9a35f" stroke-width="3"/>
        <rect x="1039" y="410" width="12" height="4" fill="#c9a35f"/>
        <ellipse cx="995" cy="618" rx="120" ry="9" fill="#0d0a08" opacity="0.45"/>
      </g>
      <!-- shelf of unread books -->
      <g id="v_cbooks">
        ${FurnitureArt.wallShelf("spare-room-ledge",70,180,200)}
        ${[...Array(8)].map((_, i) => `<rect x="${82 + i * 22}" y="${132 + (i % 2) * 6}" width="16" height="${48 - (i % 2) * 6}" fill="${["#5d4a35", "#4a5568", "#6b5544", "#46503a"][i % 4]}"/>`).join("")}
      </g>
      ${WeightRoom.entryArt()}
    </g>
    <g id="layer-front">
      <rect width="1280" height="720" fill="#0b0806" opacity="${act2 ? "0.18" : "0.08"}"/>
    </g>
    <g id="hotspots">
      ${WeightRoom.entry(hs)}
      ${hs("blocks", 588, 550, 104, 96, "Numbered survey weights", "v_blocks")}
      ${hs("cdrawings", 548, 148, 300, 164, OfficeReport.bedroomReady() ? "Read the witness impression on the restored plans" : "Elevation plans taped to the wall", "v_cdrawings")}
      ${hs("musicbox", 928, 380, 104, 60, "A small music box", "v_musicbox")}
      ${hs("spare-drawer", 891, 449, 103, 65, State.flag("spare-drawer") ? "Close the painted dresser drawer" : "Open the painted dresser drawer", "v_spare-drawer")}
      ${hs("cbooks", 58, 120, 224, 80, "A shelf of books", "v_cbooks")}
      ${hs("bed", 127, 320, 411, 346, Investigation.trapped() ? "The gap underneath the bed" : "The bed", "v_bed")}
      ${hs("cwin", 888, 108, 244, 214, "The window", "v_cwin")}
      ${Investigation.trapped() ? hs("cback", 1147, 170, 130, 398, "The seam where the door stood", "v_roomSeam")
        : RoomArt.doorHit(hs, "cback", RoomArt.layout.spareExit, "Return to the corridor")}
    </g>
    </svg>`;
  }

  /* =====================================================================
     ATTIC: dark. The torch carves out the only visible circle.
  ===================================================================== */
  function svgAttic() {
    const trunkOpen = State.flag("atticTruth");
    const light = Flashlight.reading();
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    <defs>
      <radialGradient id="torchfade" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#000000"/><stop offset="0.65" stop-color="#3a3a3a"/><stop offset="1" stop-color="#ffffff"/>
      </radialGradient>
      <mask id="torchmask">
        <rect width="1280" height="720" fill="#ffffff"/>
        <circle id="torch-hole" data-radius="192" cx="640" cy="400" r="192" fill="url(#torchfade)" opacity="${Flashlight.strength(light)}"/>
      </mask>
    </defs>
    <g id="layer-back">
      <rect width="1280" height="720" fill="#181410"/>
      <!-- roof beams -->
      <polygon points="0,240 640,40 1280,240 1280,270 640,80 0,270" fill="#241a11"/>
      ${[...Array(5)].map((_, i) => `<rect x="${140 + i * 240}" y="${170 - Math.abs(2 - i) * -20}" width="18" height="${420 + Math.abs(2 - i) * 30}" fill="#2b1f14" transform="skewX(${(i - 2) * 2})"/>`).join("")}
      <rect x="0" y="600" width="1280" height="120" fill="#100c09"/>
      ${[...Array(7)].map((_, i) => `<line x1="${i * 200}" y1="620" x2="${i * 200 + 90}" y2="720" stroke="#000" stroke-width="2" opacity="0.5"/>`).join("")}
      <!-- tiny round window: a coin of moonlight -->
      <g id="v_awin">
        <circle cx="640" cy="180" r="42" fill="url(#nightg)" stroke="#2c241c" stroke-width="8"/>
        ${windowBirds("awin", { cx: 640, cy: 180, r: 40 }, { scale: 0.7, band: [0.15, 0.7] })}
        <defs><clipPath id="attic-finish-round"><circle cx="640" cy="180" r="39"/></clipPath></defs>
        <g clip-path="url(#attic-finish-round)">${WindowFinish.pane("attic-round",601,141,78,78)}</g>
        <line x1="640" y1="140" x2="640" y2="220" stroke="#2c241c" stroke-width="5"/>
        <line x1="600" y1="180" x2="680" y2="180" stroke="#2c241c" stroke-width="5"/>
        ${quality()!=="low"?'<path d="M611 150q29-32 58-2m-62 63q32 28 60 2" stroke="#977f63" stroke-width="1.6" fill="none" opacity=".53"/>':""}
      </g>
    </g>
    <g id="layer-mid">
      <!-- stacked boxes -->
      <g id="v_boxes">
        ${StorageArt.crate("attic-base",150,470,150,130,23,{stamp:"NOV"})}
        ${StorageArt.crate("attic-top",180,380,110,90,23)}
        ${StorageArt.crate("attic-spare",330,500,120,100,21)}
      </g>
      <!-- The copy in the false kitchen has the same bow and stretchers. -->
      ${FurnitureArt.seat("fifthchair",880,612,{style:"windsor",wood:"oak",sx:.98,sy:1.29,angle:-4})}
      <path d="M865 363l14 2-2 14-12-2Z" fill="#c4aa7f" stroke="#6a5439" stroke-width="1.1" opacity=".7"/>
      <!-- the trunk -->
      <g id="v_trunk">
        <ellipse cx="590" cy="622" rx="130" ry="10" fill="#000" opacity="0.5"/>
        ${FurnitureArt.chest("attic-trunk-body",480,500,216,121,{material:"walnut",strapped:true,lid:false})}
        ${StorageArt.travelTrunk(trunkOpen)}
      </g>
      ${MovingPointRoom.entryArt()}
      <!-- tally marks scratched on a beam -->
      <g id="v_tally">
        <path d="${[...Array(17)].map((_, i) => `M${360 + i * 9 + (i % 5 === 4 ? -38 : 0)},${300 + (i % 5 === 4 ? -4 : 0)} l${i % 5 === 4 ? 40 : 0},${i % 5 === 4 ? 16 : 22}`).join(" ")}" stroke="#8f8778" stroke-width="2.4" fill="none" opacity="0.6"/>
      </g>
    </g>
    <g id="layer-front">
      <rect width="1280" height="720" fill="#040302" opacity="${light.on ? ".965" : ".99"}" ${light.on ? 'mask="url(#torchmask)"' : ""}/>
      ${MovingPointRoom.entrySpill()}
      <circle cx="640" cy="180" r="45" fill="#a8c8da" opacity=".10"/>
      <g id="v_aback">
        <path d="M1188 578h69l15 70h-122Z" fill="#877451" opacity=".32"/>
        <path d="M1151 648h120l-7 8h-119Z" fill="#211c13" stroke="#776047" stroke-width="2"/>
        <path d="M1172 647h80m-73-13h65m-58-13h52" stroke="#a89670" stroke-width="2" opacity=".70"/>
      </g>
    </g>
    <g id="hotspots">
      ${hs("trunk", 466, 430, 250, 200, "An old trunk", "v_trunk")}
      ${MovingPointRoom.entryHit(hs)}
      ${hs("fifthchair", 816, 350, 130, 270, "A chair, up here alone", "v_fifthchair")}
      ${hs("tally", 344, 280, 190, 60, "Marks on the beam", "v_tally")}
      ${hs("boxes", 138, 368, 320, 240, "Stacked boxes", "v_boxes")}
      ${hs("awin", 586, 128, 110, 110, "A round window", "v_awin")}
      ${hs("aback", 1150, 400, 130, 320, "Climb back down", "v_aback")}
    </g>
    </svg>`;
  }

  /* =====================================================================
     STUDY
  ===================================================================== */
  function svgStudy(capture) {
    const lampOn = !!capture || State.flag("studyLampOn") !== false; // default on
    const nbOpen = !capture && State.flag("notebookOpen");
    const satchelPresent = !capture && State.flag("act2") && !State.flag("hasBag");
    const lensTaken = !capture && State.hasItem("lens");
    const droppedSheet = capture?.intake?.changed;
    const strip = !capture && Puzzles.studyStripOrder();
    const photos = PUZZLE_CONFIG.notebook.photos.map((photo, i) => ({
      ...photo, x: 430 + i * 140, y: [140, 132, 142][i],
    }));
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    <g id="layer-back">
      <rect width="1280" height="500" fill="#38291f"/>
      ${[...Array(26)].map((_, i) => `<line x1="${i * 50}" y1="70" x2="${i * 50}" y2="500" stroke="#412f24" stroke-width="16" opacity="0.3"/>`).join("")}
      <rect x="0" y="500" width="1280" height="220" fill="url(#floorg)"/>
      ${[...Array(7)].map((_, i) => `<line x1="0" y1="${520 + i * 30}" x2="1280" y2="${520 + i * 30}" stroke="#100c09" stroke-width="2" opacity="0.4"/>`).join("")}
      <!-- window -->
      <g id="v_swin">
        <rect x="960" y="110" width="220" height="260" fill="url(#nightg)" stroke="#2c241c" stroke-width="10"/>
        ${windowBirds("swin", { x: 965, y: 115, w: 210, h: 250 }, { scale: 1.25, band: [0.05, 0.5] })}
        <line x1="1070" y1="110" x2="1070" y2="370" stroke="#2c241c" stroke-width="7"/>
        <line x1="960" y1="240" x2="1180" y2="240" stroke="#2c241c" stroke-width="7"/>
        ${moonView(1140, 150, 10, { soft: false, glowOp: 0.3, skyTop: "#141b26", skyBot: "#1d2733" })}
        <path d="M965,360 q30,-30 60,0 q30,-24 60,0 q40,-30 90,0 Z" fill="#232d3a" opacity="0.85"/>
        ${WindowFinish.pane("study",965,115,210,250)}
        ${WindowFinish.frame("study",965,115,210,250,{rim:8})}
        <path d="M1070 115v250M965 240h210" stroke="#30261f" fill="none" stroke-width="4" opacity=".93"/>
      </g>
    </g>
    <g id="layer-mid">
      <!-- bookshelf -->
      <g id="v_shelf">
        ${FurnitureArt.shelfFrame("study-books",60,110,250,400,[128,224,320,416])}
        ${[0, 1, 2, 3].map(r => [...Array(9)].map((_, i) => {
          const cols = ["#6b3f33", "#4a5568", "#5d6b4a", "#8a6238", "#46503a", "#7a5a50"];
          const h = 58 + ((i * 13 + r * 7) % 22);
          const yb = 138 + r * 96 + 76 - h;
          const tilt = ((i + r * 3) % 7 === 0) ? `transform="rotate(-7 ${90 + i * 24} ${138 + r * 96 + 70})"` : "";
          const x=80+i*24, high=Settings.get("quality")!=="low";
          return `<g ${tilt}><rect x="${x}" y="${yb}" width="20" height="${h}" rx="1.4" fill="${cols[(i+r)%6]}" stroke="#302820" stroke-width="1.1"/>${high?`<path d="M${x+3} ${yb+3}v${h-6}m2 -${h-10}h11m-11 4h11m-11 ${h-26}h11" fill="none" stroke="#b39971" stroke-width=".85" opacity=".62"/>`:""}</g>`;
        }).join("")).join("")}
      </g>
      <!-- The photographs are hung out of time order. -->
      ${photos.map(({ id, x, y, minute, symbol }) => `<g id="v_${id}" transform="translate(${x} ${y})">
        <rect width="110" height="86" fill="#1e1710" stroke="#4a3826" stroke-width="6"/>
        <rect x="10" y="9" width="90" height="68" fill="#b6a787"/>
        <g transform="translate(10 9)" data-study-print="${id}">${StudyPhotoArt.photo(id)}</g>
        ${strip ? "" : clockFace(84, 24, 9, 240 + minute / 2, minute * 6)}
        <path d="${strip ? "M72 49h27v25H72Z" : "M75 52h21v20H75Z"}" fill="#27221b"/>
        <g data-study-stamp="${symbol}" transform="${strip ? "translate(74 51) scale(.93)" : "translate(77 54) scale(.72)"}" color="#e6c087">${StudyPhotoArt.glyph(symbol)}</g>
        ${!capture&&id==="photoC"&&State.flag("studyCalibrationRequired")?'<path data-study-mounting-slip="" d="M15 72l42 2-5 20-35-4-5-10Z" fill="#c0a27b" stroke="#654935" stroke-width="1.4"/><path d="M21 79l28 2m-27 3 19 2" stroke="#876447" stroke-width=".8"/>':""}
      </g>`).join("")}
      ${strip ? `<g id="v_study-contact" transform="translate(474 239) scale(.91)">
        <path d="M9 7h316v72H9Z" fill="#1c1712" opacity=".58"/>
        ${StudyPhotoArt.contactStrip(strip.map(photo=>photo.id))}
        <circle cx="9" cy="3" r="2" fill="#a18964"/><circle cx="321" cy="3" r="2" fill="#a18964"/>
      </g>` : ""}
      ${FurnitureArt.sideboard("desk",394,398,452,177,{material:"walnut",kneehole:true})}
      ${satchelPresent ? `
      <!-- An inspection kit, pushed into the desk's knee space. -->
      <g id="v_satchel">
        <ellipse cx="618" cy="572" rx="62" ry="8" fill="#0d0a08" opacity="0.4"/>
        <rect x="562" y="498" width="112" height="72" rx="10" fill="#5d4a35" stroke="#33261a" stroke-width="4"/>
        <path d="M562,516 q56,26 112,0 l0,-8 q-56,24 -112,0 Z" fill="#4a3826"/>
        <rect x="586" y="524" width="14" height="20" rx="3" fill="#8a7148"/>
        <rect x="636" y="524" width="14" height="20" rx="3" fill="#8a7148"/>
        <path d="M566,502 q52,-20 104,0" stroke="#33261a" stroke-width="5" fill="none"/>
        <rect x="600" y="556" width="36" height="6" rx="3" fill="#c9bb9b" opacity="0.6"/>
      </g>` : ""}
      <!-- red notebook on desk -->
      <g id="v_notebook" ${nbOpen ? 'opacity="0.55"' : ""}>
        <rect x="560" y="368" width="96" height="30" rx="3" fill="#8a3a2c" transform="rotate(-5 608 383)"/>
        <rect x="560" y="368" width="14" height="30" fill="#6b2c22" transform="rotate(-5 608 383)"/>
        ${nbOpen ? "" : `<rect x="640" y="374" width="12" height="16" rx="2" fill="#c9a35f" transform="rotate(-5 646 382)"/>`}
      </g>
      <!-- typewriter -->
      <g id="v_type" data-prop-state="${droppedSheet ? "dropped" : "upright"}">
        ${typewriter(capture?.reading ?? Investigation.value("study"), droppedSheet)}
        ${!capture && OfficeReport.carbonReady() ? `<path d="M684 371l31 4 2 13-26-2Z" fill="#81918a" stroke="#514e41"/>
          <path d="M691 379l19 3" stroke="#b8b395" stroke-width="1.3"/>` : ""}
      </g>
      ${capture ? "" : ReferenceReplay.fieldTag("study")}
      <!-- desk lamp: fixture only; the beam and pool come from the FX light layer -->
      <g id="v_slamp">
        ${FixtureLight.desk("study-table-lamp",456,381,lampOn,"#4c554a")}
      </g>
      <!-- side table with tape recorder -->
      <g id="v_tape">
        ${FurnitureArt.table("tape-stand",{x:909,y:438,w:132,depth:10,splay:9,apron:10,floor:544,material:"walnut",wrap:false})}
        <rect x="916" y="396" width="118" height="46" rx="5" fill="#3c4043" stroke="#22262a" stroke-width="3"/>
        <circle cx="948" cy="414" r="13" fill="#22262a" stroke="#8a8378" stroke-width="3"/>
        <circle cx="1000" cy="414" r="13" fill="#22262a" stroke="#8a8378" stroke-width="3"/>
        <rect x="962" y="428" width="24" height="8" rx="2" fill="#a5503c"/>
      </g>
      ${capture ? "" : DemoRecords.studyArt()}
      ${capture ? "" : Counterfoil.roomArt()}
      ${capture ? "" : NightRoster.studyArt()}
      ${capture ? "" : CampaignWing.studyArt() + CorkRoom.homeArt()}
      <!-- small framed photo on desk (secret) -->
      <g id="v_oldphoto">
        <rect x="806" y="372" width="34" height="28" fill="#221a12" stroke="#4a3826" stroke-width="3" transform="rotate(7 823 386)"/>
        <rect x="811" y="376" width="24" height="19" fill="#c9bb9b" transform="rotate(7 823 386)"/>
      </g>
      <!-- a surveyor's lens, forgotten at the edge of the desk -->
      ${lensTaken ? "" : `<g id="v_lens">
        <ellipse cx="852" cy="404" rx="13" ry="4" fill="#0d0a08" opacity="0.35"/>
        <ellipse cx="852" cy="398" rx="11" ry="11" fill="none" stroke="#8a7148" stroke-width="3"/>
        <ellipse cx="852" cy="398" rx="7.5" ry="7.5" fill="#6a86a8" opacity="0.55"/>
        <path d="M843,392 q9,-6 18,0" stroke="#c9d8e6" stroke-width="2.5" fill="none" opacity="0.5"/>
        <rect x="849" y="407" width="6" height="8" fill="#8a7148"/>
      </g>`}
      <!-- rug; the hallway exit lives in the side arrow -->
      <ellipse cx="620" cy="640" rx="230" ry="40" fill="#3f3428" opacity="0.9"/>
    </g>
    <g id="layer-front">
      ${lampOn ? "" : `<rect width="1280" height="720" fill="#0b0d12" opacity="0.42"/>`}
    </g>
    <g id="hotspots">
      ${hs("notebook", 548, 348, 122, 62, "The red notebook", "v_notebook")}
      ${strip ? hs("study-contact", 470, 240, 308, 73, "Contact strip, left to right: " + strip.map(photo=>photo.subject).join(", "), "v_study-contact") : ""}
      ${photos.map(({ id, x, y, subject }) => hs(id, x - 12, y - 12, 134, 110, "Photograph of " + subject.toLowerCase() + (strip ? ", stamped with a " + strip.find(photo=>photo.id===id).symbol : ""), "v_" + id)).join("")}
      ${hs("tape", 902, 384, 146, 72, "A reel tape recorder", "v_tape")}
      ${capture ? "" : DemoRecords.studyHotspots(hs)}
      ${capture ? "" : Counterfoil.hotspot(hs)}
      ${capture ? "" : NightRoster.studyHotspots(hs)}
      ${capture ? "" : CampaignWing.studyHotspot(hs) + CorkRoom.homeSpots(hs)}
      ${hs("shelf", 52, 100, 266, 416, "The bookshelf", "v_shelf")}
      ${hs("slamp", 428, 350, 62, 56, "The desk lamp", "v_slamp")}
      ${hs("type", 690, 313, 140, 97, !capture && OfficeReport.carbonReady() ? "Align the torn carbon at the typewriter" : "A typewriter", "v_type")}
      ${hs("oldphoto", 796, 360, 56, 48, "A small framed photo", "v_oldphoto")}
      ${lensTaken ? "" : hs("lens", 830, 382, 44, 34, "A small brass lens", "v_lens")}
      ${hs("swin", 948, 98, 244, 286, "The window", "v_swin")}
      ${hs("drawer1", 396, 430, 120, 84, "Desk drawers", "v_desk")}
      ${satchelPresent ? hs("satchel", 552, 488, 132, 94, "A small satchel under the desk", "v_satchel") : ""}
      ${hs("sback", 0, 160, 60, 400, "Back to the upstairs corridor", "")}
      ${capture ? "" : ReferenceReplay.fieldHotspot("study", hs)}
    </g>
    </svg>`;
  }

  /* =====================================================================
     BASEMENT
  ===================================================================== */
  function svgBasement() {
    const power = State.flag("basementPower");
    const kpOk = State.flag("keypadSolved");
    const returning = ReturnDelivery.active();
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    ${BasementArt.defs()}
    <g id="layer-back">${BasementArt.wall(power)}</g>
    <g id="layer-mid" ${power ? "" : 'opacity="0.52"'}>
      ${BasementArt.boiler(DeadFeed.pending())}
      <g transform="translate(138 -169)">${GateNegative.shelfArt()}</g>
      ${BasementArt.bench()}
      ${Survey.enabled() ? `<g id="v_receiver">
        <path d="M499 415v57m229-57v57" stroke="#222822" stroke-width="7"/>
        <path d="M491 437h242l-8 34H499Z" fill="#1e2621" stroke="#664c35" stroke-width="2"/>
        <rect x="502" y="432" width="218" height="31" rx="4" fill="#545d50" stroke="#292d27" stroke-width="2"/>
        ${BasementArt.texture("deck","steel","M504 433h214v29H504Z",504,433,214,29,.3)}
        <path d="M501 463h220m-206 3h105" fill="none" stroke="#979072" stroke-width="1.2" opacity=".53"/>
        <path d="M510 436h196" stroke="#96917a" opacity=".45"/>
        <rect x="510" y="438" width="110" height="16" rx="2" fill="#20342a" stroke="#303d31"/>
        <path d="M516 448h20l4-6 5 10 5-4h17l6-7 4 10h33" stroke="${power ? "#87a77e" : "#3c4938"}" opacity=".82" fill="none"/>
        ${[634, 653, 672].map(x => `<circle cx="${x}" cy="447" r="5" fill="#333c31" stroke="#7b7c63"/><path d="M${x} 447l3-3" stroke="#b1ad8e"/>`).join("")}
        <circle cx="706" cy="447" r="3" fill="${power ? "#9bb67c" : "#3d4837"}"/>
        ${power && ReferenceReplay.pending() ? '<path d="M679 437h17v18h-17Z" fill="#b99b62"/><path d="M685 441v10m5-10v10" stroke="#3a3024" stroke-width="2"/>' : ""}
      </g>` : ""}
      ${power && OfficeReport.available() ? OfficeReport.deckArt() : ""}
      ${power ? ReferenceReplay.stripArt() : ""}
      ${["6:52","7:46","8:17","9:03"].map((time,i)=>BasementArt.crt(i,348+136*i,296,power,{time,
        mark:i===2?surveyMark(57,43,.7,"#cfecb1"):""})).join("")}
      ${BasementArt.floorMonitor(returning)}
      ${BasementArt.breaker(power)}
      <!-- metal door + keypad + knocker: framed, recessed, seated on the floor line -->
      <g id="v_mdoor" ${RoomArt.aperture(156, 340)}>
        <!-- contact shadow + threshold so the door sits ON the floor, not in it -->
        <ellipse cx="1160" cy="506" rx="104" ry="9" fill="#000000" opacity="0.4"/>
        <rect x="1068" y="497" width="184" height="9" rx="2" fill="#26282b"/>
        <rect x="1068" y="497" width="184" height="3" fill="#4a4d50"/>
        <!-- steel frame: lit on top/left, shadowed on bottom/right -->
        <rect x="1072" y="150" width="176" height="350" fill="#33363a" stroke="#1c1e20" stroke-width="4"/>
        <polygon points="1072,150 1248,150 1240,158 1080,158" fill="#4d5257"/>
        <polygon points="1072,150 1080,158 1080,500 1072,500" fill="#45494e"/>
        <polygon points="1248,150 1248,500 1240,500 1240,158" fill="#17191b"/>
        <!-- dark reveal: the gap the leaf sits back into -->
        <rect x="1082" y="160" width="156" height="340" fill="#0d0e10"/>
        <!-- the leaf itself, set back into the reveal -->
        <rect x="1088" y="166" width="144" height="334" fill="url(#metalg)" stroke="#1c1e20" stroke-width="3"/>
        <!-- directional falloff: the one bulb hangs far to the left -->
        ${BasementArt.texture("vault","steel","M1089 168h142v330h-142Z",1089,168,142,330,.54)}
        <path d="M1096 189h129m-129 283h129" stroke="#747059" opacity=".34" stroke-width="3"/>
        <line x1="1091" y1="168" x2="1091" y2="498" stroke="#5a6066" stroke-width="2" opacity="0.7"/>
        <line x1="1090" y1="169" x2="1230" y2="169" stroke="#5a6066" stroke-width="2" opacity="0.6"/>
        <line x1="1229" y1="170" x2="1229" y2="498" stroke="#101214" stroke-width="3" opacity="0.8"/>
        <line x1="1090" y1="497" x2="1230" y2="497" stroke="#101214" stroke-width="3" opacity="0.8"/>
        <!-- recessed center panel: dark top/left lip, light bottom/right lip -->
        <rect x="1106" y="202" width="108" height="238" fill="#2d312d"/>
        ${BasementArt.texture("panel","steel","M1106 202h108v238h-108Z",1106,202,108,238,.63)}
        <path d="M1117 218v208h85V218Z" stroke="#8b7a5d" opacity=".23" fill="none"/>
        <path d="M1210 305h25v15h-25zm0 90h25v15h-25Z" fill="#3e4035" stroke="#23251d"/>
        <rect x="1106" y="202" width="108" height="18" fill="#0d0e10" opacity="0.35"/>
        <rect x="1106" y="202" width="10" height="238" fill="#0d0e10" opacity="0.22"/>
        <polyline points="1106,440 1106,202 1214,202" fill="none" stroke="#17191b" stroke-width="3"/>
        <polyline points="1214,202 1214,440 1106,440" fill="none" stroke="#4d5257" stroke-width="2"/>
        <!-- bolts, each catching the bulb light from the upper left -->
        ${[...Array(4)].map((_, i) => `<circle cx="1098" cy="${186 + i * 100}" r="5" fill="#26282b"/><circle cx="1096.6" cy="${184.6 + i * 100}" r="1.8" fill="#565b60"/><circle cx="1222" cy="${186 + i * 100}" r="5" fill="#26282b"/><circle cx="1220.6" cy="${184.6 + i * 100}" r="1.8" fill="#565b60"/>`).join("")}
        <!-- handle bar with its own shadow and lit top edge -->
        <rect x="1132" y="333" width="60" height="14" rx="7" fill="#101214" opacity="0.6"/>
        <rect x="1130" y="330" width="60" height="14" rx="7" fill="#26282b"/>
        <line x1="1136" y1="333" x2="1184" y2="333" stroke="#565b60" stroke-width="2" stroke-linecap="round"/>
        <!-- knocker, lifted off the leaf by a soft shadow -->
        <ellipse cx="1163" cy="274" rx="21" ry="20" fill="#000000" opacity="${kpOk ? 0.35 : 0.15}"/>
        <circle cx="1160" cy="270" r="20" fill="none" stroke="#8a7148" stroke-width="7" opacity="${kpOk ? 1 : 0.35}"/>
        <path d="M1146,256 A20,20 0 0 1 1174,256" fill="none" stroke="#b39662" stroke-width="2.5" opacity="${kpOk ? 0.9 : 0.3}"/>
        <circle cx="1160" cy="252" r="6" fill="#8a7148" opacity="${kpOk ? 1 : 0.35}"/>
        <circle cx="1158.4" cy="250.4" r="2" fill="#b39662" opacity="${kpOk ? 0.9 : 0.3}"/>
      </g>
      <g id="v_keypad">
        <rect x="1026" y="304" width="46" height="64" rx="4" fill="#000000" opacity="0.35"/>
        <path d="M1068,332 q10,-2 14,0" stroke="#26282b" stroke-width="4" fill="none"/>
        <rect x="1022" y="300" width="46" height="64" rx="4" fill="#2e3134" stroke="#1c1e20" stroke-width="3"/>
        ${BasementArt.texture("keypad","steel","M1024 302h42v60h-42Z",1024,302,42,60,.34)}
        <line x1="1025" y1="303" x2="1065" y2="303" stroke="#565b60" stroke-width="2"/>
        <line x1="1025" y1="303" x2="1025" y2="361" stroke="#4d5257" stroke-width="2"/>
        ${[...Array(6)].map((_, i) => `<rect x="${1031 + (i % 2) * 16}" y="${309 + Math.floor(i / 2) * 16}" width="12" height="11" rx="2" fill="#17191b" opacity="0.7"/><rect x="${1030 + (i % 2) * 16}" y="${308 + Math.floor(i / 2) * 16}" width="12" height="11" rx="2" fill="${kpOk ? "#3a4a40" : "#4a4d50"}"/><line x1="${1031 + (i % 2) * 16}" y1="${309 + Math.floor(i / 2) * 16}" x2="${1040 + (i % 2) * 16}" y2="${309 + Math.floor(i / 2) * 16}" stroke="#6a7076" stroke-width="1" opacity="0.6"/>`).join("")}
        <circle cx="1045" cy="358" r="3.4" fill="${kpOk ? "#9ec7a8" : "#a5503c"}"/>
      </g>
      ${SluiceEscape.basementArt()}
      ${QuietCircuitRoom.homeArt()}
      ${BrassReaderPuzzle.prop("lug")}
      ${DocketRoom.homeArt()}
      ${SurveyHandoff.basementArt()}
      ${Annex.entranceArt("basement")}
      <!-- Cropped steps curl out of frame; the exit is behind the camera, not the reel door. -->
      <g id="v_basement-up">
        <path d="M0 548h83l53 172H0Z" fill="#42382b" stroke="#252019" stroke-width="4"/>
        ${BasementArt.texture("upper-stair","concrete","M0 548h83l53 172H0Z",0,548,136,172,.49)}
        <path d="M0 562h87M0 582h94M0 608h102M0 641h113M0 682h125" stroke="#1d1915" stroke-width="7"/>
        <path d="M0 559h83M0 579h90M0 605h98M0 638h109M0 679h121" stroke="#786247" opacity=".7" stroke-width="2"/>
        <path d="M76 539v30m47 45v75m-54-173 59 106" fill="none" stroke="#1e1b17" stroke-width="9"/>
        <path d="M68 514l60 107" stroke="#796c54" stroke-width="2" fill="none"/>
      </g>
    </g>
    <g id="layer-front">
      <rect width="1280" height="720" fill="url(#security-vignette)" pointer-events="none"/>
      ${power ? "" : `<rect width="1280" height="720" fill="#060505" opacity="0.41"/>`}
    </g>
    <g id="hotspots">
      ${Annex.entranceHotspot("basement", hs)}
      ${GateNegative.shelfHotspot((id,x,y,w,h,label,target)=>hs(id,x+138,y-169,w,h,label,target))}
      ${SluiceEscape.basementHotspots(hs)}
      ${QuietCircuitRoom.homeSpot(hs)}
      ${DocketRoom.homeSpot(hs)}
      ${SurveyHandoff.basementSpot(hs)}
      ${BrassReaderPuzzle.prop("lug",hs)}
      ${hs("breaker", 244, 141, 79, 113, power ? "The breaker box" : "A breaker box, a red light blinks", "v_breaker")}
      ${power ? `
        ${hs("mon0", 346, 282, 128, 118, "CAM 01 · 6:52", "v_mon0")}
        ${hs("mon1", 482, 282, 128, 118, "CAM 02 · 7:46", "v_mon1")}
        ${hs("mon2", 618, 282, 128, 118, "CAM 03 · 8:17", "v_mon2")}
        ${hs("mon3", 754, 282, 128, 118, "CAM 04 · 9:03", "v_mon3")}
        ${Survey.enabled() ? hs("receiver", 498, 426, 232, 53,
          SluiceEscape.pending() ? "Inspect the receiver’s street lockout" : GateNegative.pending() ? "Inspect the unchecked receiver feed" : ReferenceReplay.pending() ? "Use the second-pass cassette in the receiver" : "Adjust the recorder's receiver deck", "v_receiver") : ""}
        ${ReferenceReplay.stripSpot(hs)}
        ${OfficeReport.available() ? hs("office-line", 385, 421, 111, 78, "Play the original office recordings", "v_office-line") : ""}
        ${hs("mon5", 374, 532, 166, 124, returning ? "Review CAM 05 street exposures" : "A fifth monitor, unplugged", "v_mon5")}
        ${hs("keypad", 1008, 288, 62, 90, "A keypad", "v_keypad")}
        ${hs("mdoor", 1071, 140, 185, 371, kpOk ? "The knocker" : "A sealed metal door", "v_mdoor")}
      ` : ""}
      ${power || DeadFeed.pending() ? hs("boiler", 199, 286, 129, 242, "The boiler", "v_boiler") : ""}
      ${hs("goup", 0, 537, 143, 163, "Back up the stairs", "v_basement-up")}
    </g>
    </svg>`;
  }

  /* =====================================================================
     MEMORY (fifth room)
  ===================================================================== */
  function svgMemory() {
    const returning = ReturnDelivery.active();
    const fieldSurvey = Survey.enabled();
    const spliceRig = SurveySplice.sceneArt();
    const exit = { x: 352, y: 145, width: 139, height: 355 };
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    <defs><filter id="blurf2"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <g id="layer-back">
      <rect width="1280" height="720" fill="#0e0c0a"/>
      <rect width="1280" height="500" fill="#171410"/>
      <line x1="640" y1="0" x2="640" y2="150" stroke="#1c1610" stroke-width="4"/>
      <ellipse cx="640" cy="158" rx="13" ry="8" fill="#f0c884">
        <animate attributeName="opacity" values="1;0.8;1;0.65;1" dur="5s" repeatCount="indefinite"/>
      </ellipse>
      <!-- The platen throws a crooked duplicate onto the splicing-room wall. -->
      <g id="v_figure" opacity=".68">
        <path d="M987 286h126v145H987Z" fill="#604831" opacity=".17" transform="skewX(-6)"/>
        ${surveyMark(1049, 350, 4.2, "#745145")}
        <path d="M1013 408l70-14m-45 25 18-4" stroke="#755546" stroke-width="2" opacity=".55"/>
      </g>
    </g>
    <g id="layer-mid">
      ${returning ? `${RoomArt.door("returnbasement", exit, { label: "BASEMENT", color: "#505754", ajar: true, receiving: "basement" })}
      <path d="M353 500h116l34 41H313Z" fill="#89a59a" opacity=".13"/>` : ""}
      <g id="v_bed">
        <path d="M94 416H317l23 24H78Z" fill="#514238" stroke="#2b211b" stroke-width="4"/>
        <path d="M78 440h262v14H78ZM95 454h13v89H95Zm216 0h13v89h-13Z" fill="#463429" stroke="#2b211b" stroke-width="2"/>
        <path d="M126 426h111l8 7H119Z" fill="#a48d70" opacity=".6"/>
        <path d="M127 429h111" stroke="#2a2625" stroke-dasharray="2 4" stroke-width="2.6"/>
        ${spliceRig}
      </g>
      ${MinuteCarrierArt.entryArt()}
      <!-- table with reel machine -->
      <g id="v_machine">
        ${FurnitureArt.table("reel-machine-stand",{x:508,y:427,w:284,depth:12,splay:8,apron:13,floor:568,material:"walnut",wrap:false})}
        <rect x="540" y="350" width="220" height="82" rx="8" fill="#3c4043" stroke="#22262a" stroke-width="4"/>
        <circle cx="600" cy="384" r="24" fill="#22262a" stroke="#8a8378" stroke-width="4"/>
        <circle cx="600" cy="384" r="9" fill="#15181b"/>
        <circle cx="700" cy="384" r="24" fill="#22262a" stroke="#8a8378" stroke-width="4"/>
        <circle cx="700" cy="384" r="9" fill="#15181b"/>
        <path d="M600,360 q50,-16 100,0" stroke="#8a7148" stroke-width="3" fill="none"/>
        <rect x="632" y="408" width="18" height="12" rx="2" fill="#9ec7a8"/>
        <rect x="656" y="408" width="18" height="12" rx="2" fill="#a5503c"/>
        ${SkyArchive.filed() ? `<g transform="rotate(8 741 415)">
          <rect x="719" y="398" width="40" height="30" fill="#c4ac83" stroke="#49382a" stroke-width="2"/>
          <path d="M725 405h27m-27 6h24m-24 6h21" stroke="#715945" stroke-width="1.3"/>
          <path d="M721 423h41v10h-41Z" fill="#353739"/>
        </g>` : ""}
        <text x="650" y="344" text-anchor="middle" font-family="monospace" font-size="12" fill="#6b6252">NOV 14 · MASTER</text>
      </g>
      <!-- Registration notes on the wall beside the splicer. -->
      <g id="v_drawings">
        <rect x="880" y="180" width="80" height="60" fill="#d8c9a8" transform="rotate(-4 920 210)"/>
        <rect x="975" y="190" width="80" height="60" fill="#d8c9a8" transform="rotate(3 1015 220)"/>
        <path d="M900,225 l14,-18 l14,18 Z M932,225 h-46" stroke="#6b5b45" stroke-width="2.5" fill="none" transform="rotate(-4 920 210)"/>
        ${[0,1,2,3,4].map(i => surveyMark(988 + i * 12, 222, .39, i === 4 ? "#973e3a" : "#6b5b45")).join("")}
        ${fieldSurvey ? `<text x="918" y="202" text-anchor="middle" font-family="monospace" font-size="9" fill="#594b38" transform="rotate(-4 920 210)">LEADER 12</text>
        <text x="1015" y="205" text-anchor="middle" font-family="monospace" font-size="9" fill="#594b38" transform="rotate(3 1015 220)">9 FR/PRINT</text>` : ""}
      </g>
      <!-- small camera in corner -->
      <g id="v_smallcam">
        <rect x="180" y="120" width="44" height="28" rx="5" fill="#3c4043" transform="rotate(18 202 134)"/>
        <circle cx="222" cy="142" r="7" fill="#15181b" stroke="#8a8378" stroke-width="2"/>
        <circle cx="222" cy="142" r="2.4" fill="#a5503c"><animate attributeName="opacity" values="1;0.2;1" dur="2.4s" repeatCount="indefinite"/></circle>
        ${fieldSurvey ? `<path d="M177 153v11h44v-11Z" fill="#514637" stroke="#857153"/>
        <text x="199" y="161" text-anchor="middle" font-family="monospace" font-size="7" fill="#ecce9d">12 FPS</text>` : ""}
      </g>
    </g>
    <g id="layer-front"></g>
    <g id="hotspots">
      ${returning ? RoomArt.doorHit(hs, "returnbasement", exit, "Go back to the basement") : ""}
      ${MinuteCarrierArt.entrySpot(hs)}
      ${hs("machine", 520, 330, 260, 122, "The master recording", "v_machine")}
      ${hs("figure", 990, 330, 130, 170, "An extra stamp in the light", "v_figure")}
      ${hs("drawings", 866, 168, 210, 100, "Notes on each side of the film", "v_drawings")}
      ${hs("smallcam", 168, 106, 76, 60, "A small camera. It is on.", "v_smallcam")}
      ${hs("bed", 78, spliceRig ? 332 : 410, 271, spliceRig ? 62 : 137,
        spliceRig ? "Look closer at the film controls or the dispatch envelope" : "The film inspection bench", "v_bed")}
      ${SurveySplice.sceneHotspots(hs)}
    </g>
    </svg>`;
  }

  /* ============ THE SMALL BATHROOM (off the back landing) ============
     Where the steps-down door used to be, there is now a plain door into
     a small tiled bathroom that the house keeps ready for someone: a
     clawfoot bath full of still warm water, and a high window looking
     out on a moonlit sea, twenty miles from any coast. */
  function svgBathroom() {
    const cabinetClosed = State.flag("bathCabinetClosed");
    const cabinetCracked = State.flag("bathCabinetCracked");
    const cabinetMoving = RoomArt.consume("bath-cabinet");
    const cabinetMirrorQuality = Settings.get("quality");
    const housekeeping=HouseReactions.bathPhase();
    const reduced = Settings.get("reducedMotion")||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    /* one tile row of the wainscot, with the odd tile cracked or gone */
    const tiles = cabinetMirrorQuality==="low"?(() => {
      let out = "";
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 24; c++) {
          const x = c * 56, y = 300 + r * 38;
          const miss = (r === 2 && c === 9) || (r === 5 && c === 17);
          const crack = (r === 1 && c === 14) || (r === 4 && c === 4);
          out += miss
            ? `<rect x="${x + 2}" y="${y + 2}" width="52" height="34" fill="#0b0e10"/>`
            : `<rect x="${x + 2}" y="${y + 2}" width="52" height="34" rx="2" fill="${(r + c) % 2 ? "#20282b" : "#242d30"}" opacity="0.9"/>`;
          if (crack) out += `<path d="M${x + 10},${y + 6} l14,12 l-6,10 l12,8" stroke="#0b0e10" stroke-width="1.6" fill="none" opacity="0.8"/>`;
        }
      }
      return out;
    })():WetFixtureArt.bathroomWall();
    /* the checkerboard floor, drawn in four receding bands */
    const floor = cabinetMirrorQuality==="low"?(() => {
      let out = "";
      const bands = [[560, 34, 64], [594, 40, 80], [634, 46, 96], [680, 40, 120]];
      for (let b = 0; b < bands.length; b++) {
        const [y, h, w] = bands[b];
        for (let c = -1; c < 1280 / w + 1; c++) {
          out += `<rect x="${c * w + (b % 2 ? w / 2 : 0)}" y="${y}" width="${w}" height="${h}" fill="${(c + b) % 2 ? "#161b1e" : "#22292c"}"/>`;
        }
      }
      return out;
    })():WetFixtureArt.bathroomFloor();
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    ${DEFS}
    <defs>
      <linearGradient id="bwall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#14181a"/><stop offset="1" stop-color="#0e1214"/>
      </linearGradient>
      <linearGradient id="bsea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0b1119"/><stop offset="0.55" stop-color="#15222c"/><stop offset="1" stop-color="#0d1820"/>
      </linearGradient>
      <linearGradient id="btub" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5d656b"/><stop offset="0.5" stop-color="#414a50"/><stop offset="1" stop-color="#2b3238"/>
      </linearGradient>
    </defs>
    <g id="layer-back">
      <rect width="1280" height="720" fill="url(#bwall)"/>
      <!-- damp plaster above the tiles, with a tide line of its own -->
      <path d="M0,120 q160,26 320,10 q200,-18 400,8 q180,22 360,4 q120,-10 200,2 l0,-124 l-1280,0 Z" fill="#101416" opacity="0.8"/>
      ${WetFixtureArt.bathroomPlaster()}
      <path d="M0,296 q220,10 440,2 q260,-8 520,4 q180,8 320,0" stroke="#0a0d0f" stroke-width="3" fill="none" opacity="0.7"/>
      <g id="v_btiles">${tiles}</g>
      <rect x="0" y="556" width="1280" height="6" fill="#0a0d0f"/>
      <g id="v_bfloor">${floor}</g>
      <!-- wet sheen on the checkers, and the bath's dark reflection -->
      <polygon points="430,596 900,596 950,668 380,668" fill="#0d1418" opacity="0.5"/>
      <polygon points="520,600 820,600 850,640 490,640" fill="#2a3a44" opacity="0.18"/>
      <polygon points="60,600 260,600 280,636 40,636" fill="#2a3a44" opacity="0.12"/>
      ${BathroomDreadArt.behind(cabinetMirrorQuality,housekeeping)}
      <!-- the high window: a moonlit sea, horizon dead flat, moon path on it -->
      <g id="v_bwin">
        <rect x="852" y="102" width="256" height="176" rx="4" fill="#3d4348"/>
        <rect x="862" y="112" width="236" height="156" fill="url(#bsea)"/>
        ${moonView(1012, 152, 13, { soft: false, glowOp: 0.4, skyTop: "#0b1119", skyBot: "#15222c" })}
        <line x1="862" y1="200" x2="1098" y2="200" stroke="#0a1016" stroke-width="2" opacity="0.9"/>
        <rect x="862" y="200" width="236" height="68" fill="#12202a" opacity="0.8"/>
        ${[...Array(10)].map((_, i) => `<rect x="${984 + (i % 3) * 9 - i * 2}" y="${205 + i * 6}" width="${28 - i * 2}" height="2.2" rx="1.1" fill="#cfd8de" opacity="${0.45 - i * 0.035}"/>`).join("")}
        ${[...Array(5)].map((_, i) => `<rect x="${880 + i * 26}" y="${214 + (i % 3) * 14}" width="14" height="1.6" rx="0.8" fill="#8fa8b8" opacity="0.22"/>`).join("")}
        ${[...Array(6)].map((_, i) => `<circle cx="${880 + i * 38}" cy="${126 + (i % 3) * 12}" r="1.1" fill="#cfd8de" opacity="0.5"/>`).join("")}
        <!-- a far headland, low and wrong, on an inland horizon -->
        <path d="M862,196 q40,-10 74,-2 q30,6 52,2 l0,6 l-126,0 Z" fill="#0a1218" opacity="0.9"/>
        ${windowBirds("bwin", { x: 862, y: 112, w: 236, h: 156 }, { scale: 0.9, band: [0.08, 0.55], flock: true, color: "#0a1016" })}
        ${WindowFinish.pane("bath",862,112,236,156,{damp:true})}
        ${WindowFinish.frame("bath",862,112,236,156,{cold:true,rim:9,glazing:true})}
        <line x1="980" y1="112" x2="980" y2="268" stroke="#3d4348" stroke-width="7"/>
        <line x1="862" y1="190" x2="1098" y2="190" stroke="#3d4348" stroke-width="7"/>
        <rect x="846" y="276" width="268" height="10" rx="3" fill="#4a5157"/>
        <rect x="846" y="284" width="268" height="4" fill="#2c3236"/>
      </g>
      <!-- a pipe down the right wall, sweating -->
      <rect x="1168" y="0" width="14" height="560" fill="#33393d"/>
      <rect x="1170" y="0" width="4" height="560" fill="#4a5157" opacity="0.7"/>
      ${[80, 240, 400].map(y => `<rect x="1162" y="${y}" width="26" height="9" rx="3" fill="#272c30"/>`).join("")}
      <circle cx="1175" cy="332" r="2.6" fill="#9cc3dc" opacity="0.5"/>
      <circle cx="1175" cy="470" r="2.2" fill="#9cc3dc" opacity="0.4"/>
      ${FixtureLight.bathDome("bath-ceiling",610,94,{roof:24})}
    </g>
    <g id="layer-mid">
      ${RoomArt.door("bback", RoomArt.layout.bathExit, { label: "LANDING", color: "#55463b" })}
      <!-- the clawfoot bath: full, still, and warm after eleven years -->
      <g id="v_bbath">
        ${WetFixtureArt.bathtubShadow()}
        ${WetFixtureArt.enamelTub()}
        <!-- steam that the fog layer will carry; a hint left here to read -->
        ${reduced ? "" : `<path d="M560,436 q10,-18 0,-34 q-8,-14 2,-28 M660,432 q12,-20 2,-38 q-8,-14 2,-26 M760,436 q10,-18 0,-34 q-8,-14 2,-28" stroke="#9cc3dc" stroke-width="2.4" fill="none" opacity="0.14"/>`}
      </g>
      <!-- a washstand: jug full, basin clean, towel folded beneath -->
      <g id="v_bstand">
        ${BathFurnishings.washstand()}
        ${OperatorTrail.artwork("bathroom")}
      </g>
      <!-- a mirror cabinet, door ajar: the mirror gives back the room -->
      <g id="v_bcab" data-prop-state="${cabinetClosed ? "closed" : "open"}" transform="translate(24 0)">
        <rect x="196" y="206" width="124" height="150" rx="4" fill="#3a2c1e"/>
        <rect x="204" y="214" width="108" height="134" fill="#101416"/>
        <rect x="208" y="252" width="100" height="6" fill="#2c211a"/>
        <rect x="208" y="300" width="100" height="6" fill="#2c211a"/>
        <rect x="226" y="226" width="14" height="22" rx="3" fill="#22392c" opacity="0.85"/>
        <rect x="250" y="232" width="12" height="16" rx="3" fill="#4a3826"/>
        <rect x="272" y="228" width="10" height="20" rx="3" fill="#31503c" opacity="0.7"/>
        <rect x="222" y="312" width="40" height="10" rx="4" fill="#4a4f54"/>
        ${RoomArt.hinge(196, 206, !cabinetClosed, cabinetMoving, [-.39, .10], `
          <rect width="124" height="150" rx="4" fill="#4d3b28" stroke="#261e18" stroke-width="3"/>
          <rect x="6" y="7" width="109" height="135" fill="#101b21" stroke="#756753" stroke-width="3"/>
          <svg x="9" y="10" width="103" height="129" viewBox="0 0 103 129" overflow="hidden" data-mirror-optics="bath" data-mirror-quality="${cabinetMirrorQuality}">
            <!-- Local fixed planar views: an ajar door mostly sees a return wall. -->
            <rect width="103" height="129" fill="#293a42"/>
            ${cabinetClosed ? `<path d="M32 13H90V66H32Z" fill="#16242b"/>
              <path d="M37 18H85V61H37Z" fill="#354f61"/>
              <path d="M37 48q9-5 24 0t24 1v12H37Z" fill="#223641"/>
              <path d="M60 18v43M37 41h48" fill="none" stroke="#729299" stroke-width="2" opacity=".66"/>`
              : `<path d="M4 6H41V95L4 109Z" fill="#16282e"/>
              <path d="M12 24H33V83L12 91Z" fill="#5b6c65" opacity=".68"/>
              <path d="M14 32v53m9-56v54" fill="none" stroke="#3e5658" opacity=".7"/>
              <path d="M75 17l24-7v45l-21 4Z" fill="#354b56" opacity=".63"/>
              <path d="M76 42l23-6" stroke="#729299" opacity=".4"/>`}
            <path d="M-9 79l120-15v65H-9Z" fill="#3c5055"/>
            <path d="M0 85l103-14M0 99l103-11M0 115l103-9m-80-22 3 45m31-49 4 49m25-52 5 52" fill="none" stroke="#273b43" stroke-width="2"/>
            <path d="M-4 0H16L13 96l-17 15Z" fill="#212e32"/>
            <path d="M0 0H103V5H6V129H0ZM97 0h6v129h-8Z" fill="#142128" opacity=".68"/>
            ${cabinetMirrorQuality !== "low" ? '<path d="M10 9 7 40m88-16 2 29m-85 53-1 17m55 1 22-2" fill="none" stroke="#98a49d" stroke-width="1.2" opacity=".32" data-mirror-wear="bath"/>' : ""}
            ${cabinetMirrorQuality === "high" ? '<path d="M25 11l2 18m47-15-8 40m11-16-5 27m-53 39 10-3m51-2 6-11" fill="none" stroke="#a7bbb8" stroke-width=".7" opacity=".23" data-mirror-grain="bath"/>' : ""}
          </svg>
          <path d="M102 106l-17-12 9-19-22-17m13 36-19 7-15-10m43-16 15-10m-24 29 6 24-8 14" fill="none" stroke="#b0c0bf" stroke-width="1.4" data-door-mounted="crack" opacity="${cabinetCracked ? .83 : 0}">
            ${cabinetCracked && cabinetMoving && cabinetClosed ? '<animate attributeName="opacity" values="0;0;.83; .83" keyTimes="0;.88;.9;1" dur=".41s" fill="freeze"/>' : ""}
          </path>
          <circle cx="119" cy="88" r="3" fill="#a38a61" data-door-mounted="handle"/>
        `)}
      </g>
      ${BathroomDreadArt.folded(housekeeping)}
      ${BathFurnishings.towel()}
      ${PlumbingFixtures.toilet()}
      <!-- a bath mat, wrung out and laid straight -->
      <g id="v_bmat">
        <rect x="520" y="640" width="280" height="42" rx="16" fill="#2a2f33"/>
        <rect x="528" y="646" width="264" height="30" rx="12" fill="#343a3f" opacity="0.8"/>
        ${[...Array(9)].map((_, i) => `<line x1="${540 + i * 30}" y1="650" x2="${540 + i * 30}" y2="672" stroke="#2a2f33" stroke-width="3" opacity="0.7"/>`).join("")}
      </g>
    </g>
    <g id="layer-front"></g>
    <g id="hotspots">
      ${RoomArt.doorHit(hs, "bback", RoomArt.layout.bathExit, "Return to the Back Landing")}
      ${hs("bbath", 400, 420, 520, 200, "A clawfoot bath, full and still", "v_bbath")}
      ${hs("bbathwater", 440, 440, 436, 43, "Touch the warm water", "")}
      ${hs("bwin", 846, 100, 268, 190, "A high window over a moonlit sea", "v_bwin")}
      ${hs("bstand", 150, 420, 190, 190, "A washstand, jug and basin", "v_bstand")}
      ${hs("bcab", 166, 200, 182, 172, cabinetClosed ? "Open the bathroom cabinet" : "Shut the bathroom cabinet", "v_bcab")}
      ${PlumbingFixtures.toiletSpots(hs)}
      ${hs("btowel", 940, 304, 168, 140, "A grey towel on a rail", "v_btowel")}
      ${hs("bmat", 516, 636, 288, 50, "A bath mat, wrung out", "v_bmat")}
      ${ColdGlassRoom.entry(hs)}
      ${OperatorTrail.spots("bathroom").map(spot => hs(...spot, "v_transfer-book")).join("")}
    </g>
    </svg>`;
  }

  function outsideRain(id, { x, y, w, h }) {
    const on = outdoorMotion("rainfall");
    const rng = rngFrom(id.length * 149 + x * 3);
    const count = { low: 10, medium: 19, high: 31 }[quality()];
    return `<g data-window-rain="${id}" stroke="#afc7d4" stroke-linecap="round">
      ${Array.from({ length: count }, () => {
        const left = x + rng() * (w + 21);
        const top = on ? y - 18 : y + rng() * h;
        const run = 6 + rng() * 13;
        const duration = .66 + rng() * .58;
        return `<path d="M${left} ${top}l-${(run * .12).toFixed(1)} ${run.toFixed(1)}" stroke-width="${rng() * .61 + .42}" opacity="${rng() * .24 + .12}">
          ${on ? `<animateTransform attributeName="transform" type="translate" values="0 0;-24 ${h + 35}" begin="-${rng() * duration}s" dur="${duration}s" repeatCount="indefinite"/>` : ""}
        </path>`;
      }).join("")}
    </g>`;
  }

  function guestWindow(id, x, y, w, h, { reverse = false, open = false, crack = false, leafMoves = false } = {}) {
    const glass = { x: x + 6, y: y + 6, w: w - 12, h: h - 12 };
    const mid = x + w / 2;
    const half = y + h / 2;
    const sash = x + 7;
    const wet = open ? { x: mid + 4, y: y + 7, w: w / 2 - 11, h: h - 14 } : glass;
    return `<g id="v_${id}" data-prop-state="${open ? "open" : "closed"}">
      <defs>
        <clipPath id="${id}glass"><rect x="${glass.x}" y="${glass.y}" width="${glass.w}" height="${glass.h}"/></clipPath>
        <clipPath id="${id}wet"><rect x="${wet.x}" y="${wet.y}" width="${wet.w}" height="${wet.h}"/></clipPath>
      </defs>
      <rect x="${x - 9}" y="${y - 8}" width="${w + 19}" height="${h + 23}" fill="#181716"/>
      <g clip-path="url(#${id}glass)">
        ${bedroomGarden(glass.x, glass.y, glass.w, glass.h, reverse)}
        ${windowBirds(id, glass, { scale: .85, band: [.03, .37], flock: true, color: "#142838" })}
        ${outsideRain(id, glass)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#13151d" opacity=".13"/>
      </g>
      ${WindowFinish.pane(id+"-fixed",mid+5,y+8,w/2-12,h-16,{damp:true})}
      ${WindowFinish.frame(id,glass.x,glass.y,glass.w,glass.h,{rim:8,glazing:true})}
      <path d="M${mid} ${y + 5}V${y + h - 5}M${mid} ${half}H${x + w - 5}" fill="none" stroke="#342a26" stroke-width="7"/>
      <path d="M${x} ${y}h${w}v${h}h-${w}Z" fill="none" stroke="#3d3129" stroke-width="10"/>
      <path d="M${x} ${y + h}h${w}l13 5v8h-${w + 27}v-8Z" fill="#59493a" stroke="#271e1b" stroke-width="2.5"/>
      <g clip-path="url(#${id}wet)">${glassDrops(id, wet)}</g>
      ${RoomArt.hinge(sash, y + 6, open, leafMoves, [-.62, .095], `
        <path d="M0 0h${mid - sash}v${h - 12}H0Z" fill="#879c9b" fill-opacity=".11" stroke="#42342b" stroke-width="6"/>
        ${WindowFinish.pane(id+"-leaf",4,4,mid-sash-8,h-20,{damp:true})}
        <path d="M0 ${h / 2 - 6}h${mid - sash}" stroke="#3c2f27" stroke-width="5"/>
        <path d="M${mid - sash - 8} ${h * .56}v12" data-door-mounted="handle" stroke="#a88d67" stroke-width="3" stroke-linecap="round"/>
        ${crack ? `<path d="M19 ${h - 27}l23-16 12 8 20-23m-32 15-9-18 6-10m15 36 3 14" data-door-mounted="crack" fill="none" stroke="#b9cfdb" stroke-width="1.6" opacity=".62"/>` : ""}
      `)}
    </g>`;
  }

  function bedroomScene(front) {
    const wideWest = !front && NeighbourRoom.available();
    const w = wideWest ? { x: 842, y: 140, w: 188, h: 200 } : { x: 891, y: 140, w: 226, h: 200 };
    const exit = { x: 173, y: 154, width: 156, height: 332 };
    const quality = Settings.get("quality");
    const material = quality !== "low" ? `art/service-interiors/plaster-${quality}.webp` : "";
    const wall = front ? "#554337" : "#41444a";
    const oak = front ? "#694a34" : "#57473f";
    const open = front && !!State.flag("frontSashOpen");
    const clearWestExit = !front && !!State.flag("portraitSorted");
    const wallRight = wideWest ? 1270 : 1150;
    // Furniture feet land just ahead of the 486 wall/floor seam, not midway into the room.
    const chest = { x: 917, y: 367, w: 122, h: 132, depth: 17 };
    const bedside = { x: 849, y: 379, w: 189, h: 126 };
    const folioX = chest.x + 39, folioY = chest.y - 29;
    const drawerOpen = State.flag("bedside-drawer") === true;
    const floor = `<path d="M0 720L134 486H${wallRight}L1280 720Z" fill="#332923"/>
        <path d="M134 486H${wallRight}M104 539H${wideWest?1265:1175}M73 594H${wideWest?1270:1209}M42 647H${wideWest?1274:1241}M18 694H${wideWest?1278:1267}M324 486L206 720M503 486L432 720M683 486L685 720M867 486L932 720M1047 486L1157 720" stroke="#1b1815" stroke-width="3" opacity=".8"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-door-wall="134,76,${wallRight},486">
      ${DEFS}
      <defs>
        <radialGradient id="guestwall" cx=".68" cy=".38" r=".72"><stop stop-color="${wall}"/><stop offset="1" stop-color="#292320"/></radialGradient>
        <linearGradient id="guestlight" x2="0" y2="1"><stop stop-color="#a0b9c3" stop-opacity=".18"/><stop offset="1" stop-color="#a0b9c3" stop-opacity=".04"/></linearGradient>
        ${quality==="high" ? '<filter id="guest-window-feather" x="-.12" y="-.12" width="1.24" height="1.24"><feGaussianBlur stdDeviation="7"/></filter><filter id="guest-garden-distance" x="-.06" y="-.06" width="1.12" height="1.12" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.7"/></filter>' : ""}
        ${material? `<pattern id="guest-patina" width="566" height="323" patternUnits="userSpaceOnUse"><image href="${material}" width="566" height="323" preserveAspectRatio="none"/></pattern>` : ""}
      </defs>
      <g id="layer-back">
        <rect width="1280" height="720" fill="#262121"/>
        <path d="M134 76H${wallRight}V486H134Z" fill="url(#guestwall)"/>
        ${material ? `<path d="M134 76H${wallRight}V486H134Z" fill="url(#guest-patina)" opacity=".38" style="mix-blend-mode:soft-light" pointer-events="none"/>` : ""}
        <path d="M0 18l134 58v410L0 720ZM1280 18L${wallRight} 76v410L1280 720Z" fill="${front ? "#382d27" : "#303237"}"/>
        <path d="M137 101H${wallRight-3}M136 478H${wallRight-1}" stroke="#261f1b" stroke-width="11"/>
        ${Array.from({ length: 16 }, (_, i) => `<path d="M${145 + i * 65} 114v348" stroke="#b0a080" stroke-width="1" opacity=".10"/>`).join("")}
        ${floor}
        ${guestWindow("roomwindow", w.x, w.y, w.w, w.h, { reverse: !front, open, leafMoves: front && RoomArt.consume("front-sash") })}
        ${front ? HouseReactions.warning("sash") : ""}
        <path d="M${w.x+18} 341h${w.w-29}l${open ? "153" : "83"} 223-${w.w+44} 54-${open ? "177" : "103"}-220Z" fill="url(#guestlight)" ${quality==="high" ? 'filter="url(#guest-window-feather)"' : ""} pointer-events="none"/>
        <path d="M952 548l57 65m2-72 63 58m-142-27 196-28" fill="none" stroke="#252529" stroke-width="4" opacity=".39"/>
      </g>
      <g id="layer-mid">
        <g data-wall-frame="${[exit.x-11,exit.y-11,exit.width+22,exit.height+11].join(",")}">
        ${RoomArt.door("roomreturn", exit, { label: front ? "LANDING" : "WEST", color: oak, ajar: clearWestExit, receiving: clearWestExit ? "gallery" : "" })}
        </g>
        ${front ? "" : RefugeArt.westArt()+NeighbourRoom.entryArt()}
        ${front ? (PaintedWitness.art() || Bedrooms.art()) : `<g id="v_register" transform="translate(229 0) scale(.89 1)">
          <path d="M374 169h280v117H374Z" fill="#271f1c" stroke="#705d46" stroke-width="7"/>
          <path d="M385 179h258v93H385Z" fill="#ac9879"/>
          <text x="514" y="201" fill="#423124" font-size="13" text-anchor="middle" font-family="Georgia">PROPERTY 17</text>
          ${[407, 463, 519, 575].map(x => `<rect x="${x}" y="217" width="45" height="35" fill="#938775" stroke="#514936" stroke-width="3"/>
            <path d="M${x + 12} 233l9 7 13-17" fill="none" stroke="#3e5b51" stroke-width="3"/>`).join("")}
        </g>`}
        ${front ? `<g data-bedroom-cabinet="front">
          <ellipse cx="${bedside.x+94}" cy="${bedside.y+bedside.h-2}" rx="101" ry="11" fill="#171619" opacity=".36" pointer-events="none"/>
          ${FurnitureArt.sideboard("bedside-front",bedside.x,bedside.y,bedside.w,bedside.h,{material:"walnut",drawer:propDrawer("bedside-drawer")})}
          ${HouseReactions.warning("drawer")}
          ${FixtureLight.desk("bedside-front-lamp",bedside.x+Math.round(bedside.w*.64),bedside.y-15,true,"#675740")}
        </g>` : `<g>
          ${FurnitureArt.chest("west-linen-chest",chest.x,chest.y,chest.w,chest.h,{material:"oak",depth:chest.depth,strapped:true})}
          ${Survey.enabled() ? `<g id="v_surveyfolio" transform="translate(${folioX} ${folioY})">
            <path d="M-3 27l64-3 13 8-74-1Z" fill="#291f18" opacity=".8"/>
            <path d="M0 26l11-14 51 1 11 13-3 5H0Z" fill="#714833" stroke="#46342a" stroke-width="1.4"/>
            <path d="M4 26l10-13h45l11 13Z" fill="#c9b693" stroke="#8e775a" stroke-width="1.2"/>
            <path d="M13 27h44m-40-7h31m-34 2 40 1" fill="none" stroke="#7e664e" stroke-width="1"/>
            <path d="M44 14l6 11-5-2-2 3-4-11Z" fill="#8e5d4b"/>
          </g>` : ""}
        </g>`}
        ${front ? PaintedWitness.partArt() : ""}
        ${RoomArt.bed("bed", { x: front ? 577 : 727, y: 482, scale: front ? 1.04 : 1.085, width: front ? 1.12 : 1.18, drift: front ? -14 : 13, wood: oak,
          linen: front ? "#c5b597" : "#b6b4a8", blanket: front ? "#727656" : "#4d6461", throwColor: front ? "#80534c" : "#86734d" })}
      </g>
      <g id="layer-front"><path d="M0 0h24v720H0Zm1256 0h24v720h-24Z" fill="#191517" opacity=".6"/></g>
      <g id="hotspots">
        ${RoomArt.doorHit(hs, "roomreturn", exit, front && State.flag("portraitDetour") ? "Return to the Back Landing" : "Leave the bedroom")}
        ${hs(front ? "witnesses" : "register", front?347:531, 141, front?397:320, 184, front ? "Inspect the three witness plates" : "Read the vacancy register", front ? "v_witnesses" : "v_register")}
        ${front ? PaintedWitness.partHotspot(hs) : RefugeArt.westSpot(hs)+NeighbourRoom.entrySpot(hs)}
        ${!front && Survey.enabled() ? hs("surveyfolio", folioX - 3, folioY + 4, 77, 33, "Inspect the folio on the bedside chest", "v_surveyfolio") : ""}
        ${hs("bed", front ? 349 : 552, 318, front ? 474 : 393, 330, "Inspect the bed", "v_bed")}
        ${front ? hs("bedside-drawer", bedside.x + 7, bedside.y + (drawerOpen ? 38 : 24), 63, 29, drawerOpen ? "Close the bedside drawer" : "Open the bedside drawer", "v_bedside-drawer") : ""}
        ${hs("roomwindow", w.x - 18, w.y - 9, w.w + 35, w.h + 28, front ? open ? "Close the window" : "Open the window" : "Look out at the garden", "v_roomwindow")}
      </g>
    </svg>`;
  }

  const builders = { frontbedroom: () => bedroomScene(true), westbedroom: () => bedroomScene(false), porch: svgPorch, hallway: svgHallway, kitchen: svgKitchen, study: svgStudy, basement: svgBasement, memory: svgMemory, landing: svgLanding, childroom: svgChildroom, attic: svgAttic, diningroom: svgDining, conservatory: svgConservatory, gallery: svgGallery, bathroom: svgBathroom };

  let frameSequence = 0;
  function cameraFrame(room, reading, intake) {
    const template = document.createElement("template");
    template.innerHTML = builders[room]({ reading, intake });
    const svg = template.content.firstElementChild;
    svg.setAttribute("data-recorded-room", room);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.querySelectorAll("#hotspots, [data-roomlabel], animate, animateMotion, animateTransform, set")
      .forEach(el => el.remove());

    // Isolate SVG references when both frames share the screen.
    const prefix = `recording-${++frameSequence}-`;
    const ids = new Map();
    for (const el of svg.querySelectorAll("[id]")) {
      const id = prefix + el.id;
      ids.set(el.id, id);
      el.id = id;
    }
    for (const el of svg.querySelectorAll("*")) {
      for (const attr of el.attributes) {
        const value = attr.value;
        if (value.includes("url(#")) {
          attr.value = value.replace(/url\(#([^)]+)\)/g, (ref, id) =>
            ids.has(id) ? `url(#${ids.get(id)})` : ref);
        } else if (attr.localName === "href" && value.startsWith("#") && ids.has(value.slice(1))) {
          attr.value = `#${ids.get(value.slice(1))}`;
        }
      }
    }
    return svg;
  }

  const doorwayBuilders = { attic:()=>svgAttic(),
    starplates:()=>MovingPointRoom.scene(()=>"","starplates",true),
    secondsky:()=>MovingPointRoom.scene(()=>"","secondsky",true),
    roofwitness:()=>MovingPointRoom.scene(()=>"","roofwitness",true),
    porch:()=>svgPorch(), kitchen:()=>svgKitchen(), gallery:()=>svgGallery(), landing:()=>svgLanding(),
    conservatory:()=>svgConservatory(), basement:()=>svgBasement(),
    servicepassage:()=>Annex.rooms.servicepassage(()=>""),
    linenroom:()=>Annex.rooms.linenroom(()=>""),
    pmarchive:PrintmakerRoom.archivePreview,fixedlanding:FixedLandingRoom.preview(),landingwitness:FixedLandingRoom.preview(true),
    blindinterval:BlindIntervalRoom.preview(false),intervalshelter:BlindIntervalRoom.preview(true),
    longrecord:LongWardRoom.recordPreview,
    shuntworks:ReturnShuntRoom.preview("shuntworks"),shuntcover:ReturnShuntRoom.preview("shuntcover"),
    shunteast:ReturnShuntRoom.preview("shunteast"),shuntwest:ReturnShuntRoom.preview("shuntwest"),
    nightroster:()=>NightRoster.scene(()=>""),
    handoff:()=>SurveyHandoff.scene(()=>""),
    drystairjunction:DryStairWitnessRoom.scene("drystairjunction",true),drystairrail:DryStairWitnessRoom.scene("drystairrail",true),drystairshutter:DryStairWitnessRoom.scene("drystairshutter",true),
    lininghoop:WitnessLiningRoom.scene("lininghoop",true),liningsample:WitnessLiningRoom.scene("liningsample",true),
    cornerstudio:CornerDepositionRoom.scene("cornerstudio",true),cornerproof:CornerDepositionRoom.scene("cornerproof",true),cornerstock:CornerDepositionRoom.scene("cornerstock",true),
    orchardrunoff:OrchardRunoffRoom.preview,shiftbay:ShiftDummyRoom.preview("shiftbay"),shiftclock:ShiftDummyRoom.preview("shiftclock"),shiftlistener:ShiftDummyRoom.preview("shiftlistener"),
    sootbay:UnfiredPlateRoom.preview("sootbay"),ceramicrack:UnfiredPlateRoom.preview("ceramicrack"),coldrange:UnfiredPlateRoom.preview("coldrange"),
    coatrack:CoatShadeRoom.preview("coatrack"),coatglass:CoatShadeRoom.preview("coatglass"),coatrail:CoatShadeRoom.preview("coatrail"),
    pinvest:PinPocketRoom.preview("pinvest"),pinwall:PinPocketRoom.preview("pinwall"),pindesk:PinPocketRoom.preview("pindesk"),
    levelvest:LevelTableRoom.preview("levelvest"),levelmarks:LevelTableRoom.preview("levelmarks"),levelbench:LevelTableRoom.preview("levelbench"),
    shadowlanding:SecondShadowRoom.preview("shadowlanding"),shadowoblique:SecondShadowRoom.preview("shadowoblique"),shadowbench:SecondShadowRoom.preview("shadowbench"),
    namegallery:NameSidingRoom.preview("namegallery"),namedepot:NameSidingRoom.preview("namedepot"),nameoffice:NameSidingRoom.preview("nameoffice"),
    rookeryglass:FalseRookeryRoom.preview("rookeryglass"),rookerygarden:FalseRookeryRoom.preview("rookerygarden"),rookeryrecess:FalseRookeryRoom.preview("rookeryrecess"),
    quietthroat:QuietCircuitRoom.preview("quietthroat"),quietbend:QuietCircuitRoom.preview("quietbend"),quietpress:QuietCircuitRoom.preview("quietpress"),
    thirdfootfall:ThirdFootfallRoom.preview(false),footfallward:ThirdFootfallRoom.preview(true),
    stonecutaway:()=>StoneStayedRoom.scene(()=>"", "stonecutaway",true),
    stonebond:()=>StoneStayedRoom.scene(()=>"", "stonebond",true),
    dryrefuge:()=>StoneStayedRoom.scene(()=>"", "dryrefuge",true),
    chalkstore:()=>ChalkYard.storeScene(()=>""),chalkyard:()=>ChalkYard.yardScene(()=>"",true),
    sillalcove:()=>GreenSillRoom.bayScene(()=>""),
    hdproof:()=>DocketRoom.preview(),sightloft:LowShelfRoom.preview("sightloft"),lowshelf:LowShelfRoom.preview("lowshelf"),
    warmreturn:ColdHandoffRoom.preview("warmreturn"),warmahandoff:ColdHandoffRoom.preview("warmahandoff"),
    sillwitness:()=>GreenSillRoom.witnessScene(()=>""),cotward:EmptyCotRoom.preview("cotward"),cotwash:EmptyCotRoom.preview("cotwash"),falsemeridian:FalseMeridianRoom.preview,surveyunderprint:SurveyUnderprintRoom.preview,
    erasedfootway:ErasedFootwayRoom.preview(),underprintstep:ErasedFootwayRoom.preview(true),
    refugeloft:()=>RefugeArt.loft(()=>""),
    hoistledger:()=>HoistRoom.scene(()=>"","hoistledger",true),
    engineplates:()=>ColdStrokeRoom.scene(()=>"","engineplates",true),
    enginecold:()=>ColdStrokeRoom.scene(()=>"","enginecold",true),
    enginebay:()=>ColdStrokeRoom.scene(()=>"","enginebay",true),
    footstepfloor:()=>FootstepWitnessRoom.scene(()=>"","footstepfloor",true),
    footstepwindow:()=>FootstepWitnessRoom.scene(()=>"","footstepwindow",true),
    footstepstore:()=>FootstepWitnessRoom.scene(()=>"","footstepstore",true),
    softlanding:()=>SoftLandingRoom.scene(()=>"","softlanding",true),
    stoolbay:()=>HeldStoolRoom.scene(()=>"","stoolbay",true),
    stoollanding:()=>HeldStoolRoom.scene(()=>"","stoollanding",true),
    neighbourlanding:NeighbourRoom.preview,
    neighbourrefuge:()=>NeighbourRoom.refugeScene(()=>""), windapron:()=>ShutWindRoom.preview("windapron"),
    windintake:()=>ShutWindRoom.preview("windintake"),windreturn:()=>ShutWindRoom.preview("windreturn"),
    offsetprint:()=>OffsetRoom.bay(()=>""),
    offsetwindow:()=>OffsetRoom.view(()=>""),
    signalstreet:()=>WaitingRoom.street(()=>""),
    warmvestibule:()=>WarmRoom.vestibule(()=>""),
    warmrecess:()=>WarmRoom.recess(()=>""),
    dryingservice:()=>DryingPassageRoom.annex(()=>""),lowercistern:LowerCisternRoom.preview,siltnursery:SiltNurseryRoom.preview,backlitalibi:BacklitAlibiRoom.preview,tensionshelf:TensionShelfRoom.preview,
     reelbay:()=>StilledReelArt.scene("reelbay",StilledReel.normalize(State.flag("stilled-reel"),State.get().counts.code),StilledReel.edition(State.get().counts.code),()=>"",Settings.get("quality")),
    dryingdrop:()=>DryingPassageRoom.drop(()=>""),unplayednote:UnplayedNoteRoom.preview,outlineward:BorrowedOutlineRoom.preview("outlineward"),outlinemount:BorrowedOutlineRoom.preview("outlinemount"),dutygear:DutyGearRoom.preview,
    behindreturns:BlindPassageRoom.preview,
    returnbench:ReturnTicketRoom.preview,
    cylinderroom:WaxWitnessRoom.preview,
    releasecage:ReleaseCageRoom.preview,
    paintedstreet:PaintedStreetRoom.preview,
    rainlane:RainLaneRoom.preview,
    waitplatform:WaitingPlatformRoom.preview,
    plancloset:StitchedPlanRoom.preview("plancloset"),stitchtable:StitchedPlanRoom.preview("stitchtable"),
    thirdlanding:ThirdLandingRoom.preview("thirdlanding"),casefreight:ThirdLandingRoom.preview("casefreight"),
    tubeloft:SpeakingTubeRoom.preview("tubeloft"),tubeend:SpeakingTubeRoom.preview("tubeend"),
    cargobay:NarrowCargoRoom.preview("cargobay"),cargoalcove:NarrowCargoRoom.preview("cargoalcove"),
    norththreshold:SecondHeadcountRoom.preview("norththreshold"),northclock:SecondHeadcountRoom.preview("northclock"),
    countercopy:CountercopyRoom.preview("countercopy"),copywash:CountercopyRoom.preview("copywash"),
    stillworkshop:()=>StillLifeWorkshop.scene(()=>""),
    impressionarchive:()=>PressureArchive.scene(()=>""), officegallery:()=>OfficeGallery.scene(()=>""),
    hemhall:TideCabinetArt.hemArrival,
    rainbasin:RainRoom.basinPreview,buttonhooks:ButtonLedgerRoom.preview,transomcross:TransomRoom.crossingPreview,
    stockpantry:()=>WashReceiptArt.pantry(()=>"",true),
    tapevestibule:ReceivingWitnessTapeRoom.scene("tapevestibule",true),tapesurvey:ReceivingWitnessTapeRoom.scene("tapesurvey",true),
    receivinggallery:ReceivingTurntableRoom.scene("receivinggallery",true),receivingalcove:ReceivingTurntableRoom.scene("receivingalcove",true),
    creasedpress:CreasedAddressRoom.scene("creasedpress",true),creasedstock:CreasedAddressRoom.scene("creasedstock",true),
    countervoice:CountervoiceRoom.preview,
    tinesbay:TwoTinesRoom.scene("tinesbay",true),tinesledger:TwoTinesRoom.scene("tinesledger",true),
    coldglassbay:ColdGlassRoom.scene("coldglassbay",true),coldglassprep:ColdGlassRoom.scene("coldglassprep",true),
    returnservingfront:ReturnedServingsRoom.scene("returnservingfront",true),returnservingrail:ReturnedServingsRoom.scene("returnservingrail",true),returnservingback:ReturnedServingsRoom.scene("returnservingback",true),
    stockwash:()=>WashReceiptArt.wash(()=>""),
    underpaintstudio:()=>UnderpaintRoom.preview("underpaintstudio"),underpaintglass:()=>UnderpaintRoom.preview("underpaintglass"),
    turnedplace:()=>UnderpaintRoom.preview("turnedplace"),
    lastreply:()=>UnderpaintRoom.preview("lastreply"),
    servicecourt:()=>UnderpaintRoom.preview("servicecourt"),
    keeperbolt:()=>KeeperBoltRoom.preview("keeperbolt"), keeperback:()=>KeeperBoltRoom.preview("keeperback"), undershelf:UnderShelfRoom.preview,
    borrowedminute:BorrowedMinuteRoom.preview,emptyshift:EmptyShiftRoom.preview,
    unheardfloor:UnheardFloorArt.arrival,
    dresserbench:()=>DressersDoubleRoom.preview("dresserbench"),dressershoe:()=>DressersDoubleRoom.preview("dressershoe"),
    dressersorting:()=>DressersDoubleRoom.preview("dressersorting"),glasssiding:()=>GlassSidingRoom.preview(),
    dressingloft:()=>DressingLoftRoom.preview(),
    scenerydock:()=>SceneryDockRoom.preview(),
    flyloft:()=>FlyLoftRoom.preview(),
    audiencegallery:()=>AudienceGalleryRoom.preview(),
    prompterpit:()=>PrompterPitRoom.preview(),
    ghostapron:()=>GhostApronRoom.preview(),
    quietmask:()=>QuietMaskRoom.preview(),
    hushedusher:()=>HushedUsherRoom.preview(),
    unclaimedrow:()=>UnclaimedRow.preview(),
    tidegallery:()=>TideCabinetRoom.preview("tidegallery"),tidecabinet:()=>TideCabinetRoom.preview("tidecabinet"),
    claimroom:()=>ClaimRoom.scene(()=>""), tetherdispatch:()=>TetherRoom.previewDispatch() };
  function doorwayDestination(room){
    const build=doorwayBuilders[room];
    if(!build)return null;
    const t=document.createElement("template");
    t.innerHTML=RoomArt.preview(build);
    return t.content.firstElementChild;
  }

  /* ---------- render + wiring ---------- */
  function render() {
    const room = State.get().room;
    const holder = document.getElementById("scene-holder");
    const stage = document.getElementById("stage");
    const previousRoom = stage.dataset.room;
    const focused = holder.contains(document.activeElement) && document.activeElement.dataset.hs;
    if (previousRoom !== room && stage.classList.contains("room-zoomed")) setRoomZoom(false);
    stage.dataset.room = room;
    stage.setAttribute("aria-label", ROOM_CONFIG[room].name);
    holder.inert = false;
    holder.classList.remove("has-pixel-room");
    holder.innerHTML = builders[room] ? builders[room]() : Annex.rooms[room](hs);
    DoorwayView.mount(holder.querySelector("svg"),room,doorwayDestination);
    SurfaceTraces.mount(holder.querySelector("svg"),room,hs);
    HistoryArchive.mount(holder.querySelector("svg"),room,hs);
    wireHotspots(holder, room);
    SecondShadowRoom.mount(holder,room);
    LevelTableRoom.mount(holder,room);
    WetFixtureArt.mountWater(holder,room);
    ColdGlassRoom.mount(holder,room);
    CreasedAddressRoom.mount(holder,room);
    ReceivingWitnessTapeRoom.mount(holder,room);
    EchoJointRoom.onView(room);
    CorkRoom.mountWet(holder,room);
    StilledReelRoom.mount(holder,room);
    BorrowedWall.mount(holder,room);
    NellRoom.mount(holder,room);
    LintelRoom.mount(holder,room);
    ProcessionRoom.mount(holder,room);
    BellRoom.mount(holder,room);
    TransomRoom.mount(holder,room);
    TetherRoom.mount(holder,room);
    LongWardRoom.mount(holder,room);
    WitnessRoom.mount(holder,room);
    UnderpaintRoom.mount(holder,room);
    DressersDoubleRoom.mount(holder,room);
    GlassSidingRoom.mount(holder,room);
    DressingLoftRoom.mount(holder,room);
    SceneryDockRoom.mount(holder,room);
    FlyLoftRoom.mount(holder,room);
    AudienceGalleryRoom.mount(holder,room,previousRoom);
    PrompterPitRoom.mount(holder,room);
    GhostApronRoom.mount(holder,room);
    QuietMaskRoom.mount(holder,room);
    HushedUsherRoom.mount(holder,room);
    UnclaimedRow.mount(holder,room);
    BorrowedMinuteRoom.mount(holder,room);
    EmptyShiftRoom.mount(holder,room);
    UnplayedNoteRoom.mount(holder,room);
    DutyGearRoom.mount(holder,room);
    CountercopyRoom.mount(room);
    FalseMeridianRoom.mount(holder,room);
    SurveyUnderprintRoom.mount(holder,room);
    ErasedFootwayRoom.mount(holder,room);
    FixedLandingRoom.mount(holder,room);
    BlindIntervalRoom.mount(holder,room);
    OrchardRunoffRoom.mount(holder,room);
    ThirdFootfallRoom.mount(holder,room,previousRoom);
    QuietCircuitRoom.mount(holder,room);
    FalseRookeryRoom.mount(holder,room);
    LowerCisternRoom.mount(holder,room);
    SiltNurseryRoom.mount(holder,room);
    TensionShelfRoom.mount(holder,room);
    StitchedPlanRoom.mount(holder,room);
    WaitingPlatformRoom.mount(holder,room);
    WaxWitnessRoom.mount(room);
    wireRoomInput(holder);
    if (focused && !Popups.count()) {
      const next = previousRoom === room && [...holder.querySelectorAll(".hotspot")].find(el => el.dataset.hs === focused);
      (next || stage).focus({ preventScroll: true });
    }
    wireParallax(holder);
    wireTorch(holder, room);
    startMoonCycle();
    updateNavArrows(holder, room);
    if (typeof FX !== "undefined" && FX.apply) FX.apply(holder, room);
    if (typeof Fog !== "undefined" && Fog.apply) Fog.apply(holder, room);
    HouseLightCuts.mount(holder, room);
    if (Investigation.trapped()) PixelRoom.copy(holder, quality() === "low" ? 8 : 4);
    // the birds live on their own canvas overlay, mounted only on the porch
    // and removed everywhere else so other rooms cost nothing.
    if (typeof Birds !== "undefined" && Birds.mount && Birds.unmount) {
      Birds.unmount();
      if (room === "porch") Birds.mount();
    }
    // object loops only sound while you are in the room with them;
    // once the house shuts the tap, the full flow dies and only drips remain
    AudioM.syncLoops({
      water: room === "kitchen" && !!State.flag("tapOn") && !State.flag("tapHouseOff"),
      fire: room === "kitchen" && !!State.flag("stoveOn"),
    });
    if (AudioM.dripLoop) AudioM.dripLoop(room === "kitchen" && !!State.flag("tapOverflow"));
  }

  // Swap selected live parts without restarting the lamp, fog, doorway
  // compositor or ambient room audio. Reject partial/mismatched mounts.
  function redrawParts(room, ids, build){
    if(State.get().room!==room||document.getElementById("stage").dataset.room!==room)return false;
    const holder=document.getElementById("scene-holder"),current=holder.querySelector(":scope > svg");
    if(!current||!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||!ids.every(id=>/^[A-Za-z][\w-]*$/.test(id)))return false;
    const tmp=document.createElement("template");tmp.innerHTML=build(hs);
    const generated=tmp.content.querySelector("svg");
    if(!generated)return false;
    const swaps=ids.map(id=>[current.querySelector("#"+id),generated.querySelector("#"+id)]);
    if(swaps.some(([attached,replacement])=>!attached||!replacement||attached.localName!==replacement.localName))return false;
    for(const [old,next] of swaps)old.replaceWith(next);
    const hotspots=swaps.find(([,next])=>next.id==="hotspots")?.[1];
    if(hotspots)wireHotspots(holder,room,hotspots);
    return true;
  }

  function setRoomZoom(zoomed) {
    const stage = document.getElementById("stage");
    const view = document.getElementById("scene-view");
    stage.classList.toggle("room-zoomed", zoomed);
    view.scrollLeft = zoomed ? (view.scrollWidth - view.clientWidth) / 2 : 0;
    view.scrollTop = zoomed ? (view.scrollHeight - view.clientHeight) / 2 : 0;
    view.tabIndex = zoomed ? 0 : -1;
    if (zoomed) view.setAttribute("aria-describedby", "room-zoom-guide");
    else view.removeAttribute("aria-describedby");
    const zoom = document.getElementById("btn-room-zoom");
    zoom.title = zoomed ? "Full room" : "Zoom room";
    zoom.setAttribute("aria-label", zoom.title);
    document.getElementById("room-zoom-guide").hidden = !zoomed;
  }

  function nearbyHotspot(holder, x, y) {
    const visible = holder.parentElement.getBoundingClientRect();
    const matches = [];
    for (const spot of holder.querySelectorAll(".hotspot[data-target]")) {
      const rect = spot.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.left >= visible.right || rect.right <= visible.left
        || rect.top >= visible.bottom || rect.bottom <= visible.top) continue;
      const dx = Math.max(0, rect.left - x, x - rect.right);
      const dy = Math.max(0, rect.top - y, y - rect.bottom);
      const distance = Math.hypot(dx, dy);
      // The archive objects stay small in the picture. Give them their full
      // 44px touch envelope without changing existing objects, or
      // intercepting direct taps on any other prop, door or control.
      const historyProp = spot.dataset.hs === "history-shelf" || spot.dataset.hs === "history-station";
      const limit = historyProp ? 22 : 12;
      if (distance > 0 && distance <= limit
        && dx <= Math.max(0, (44 - rect.width) / 2)
        && dy <= Math.max(0, (44 - rect.height) / 2)) {
        matches.push({ spot, distance });
      }
    }
    const [first, second] = matches.sort((a, b) => a.distance - b.distance);
    if (first && (!second || second.distance - first.distance >= 4)) return first.spot;
  }

  let roomInputBound = false;
  function wireRoomInput(holder) {
    if (roomInputBound) return;
    roomInputBound = true;
    const view = holder.parentElement;
    const stage = document.getElementById("stage");
    const button = document.getElementById("btn-room-zoom");
    const zoomActive = () => stage.classList.contains("room-zoomed");
    button.addEventListener("click", () => {
      if (moving || Popups.count()) return;
      const zooming = !zoomActive();
      setRoomZoom(zooming);
      if (zooming) view.focus({ preventScroll: true });
    });
    view.addEventListener("keydown", event => {
      if (zoomActive() && event.key.startsWith("Arrow")) event.stopPropagation();
    });
    window.addEventListener("resize", () => {
      if (zoomActive() && !button.getClientRects().length) setRoomZoom(false);
    });

    // Let the browser finish the tap. A native pan or pinch cancels the click.
    let tap = null;
    view.addEventListener("pointerdown", event => {
      tap = event.pointerType === "touch" && event.isPrimary
        ? { x: event.clientX, y: event.clientY, scene: holder.firstElementChild } : null;
    });
    view.addEventListener("pointercancel", () => { tap = null; });
    view.addEventListener("click", event => {
      const start = tap;
      tap = null;
      if (!start || event.detail === 0 || start.scene !== holder.firstElementChild
        || moving || Popups.count() || holder.inert || event.target.closest(".hotspot,.borrow-target")) return;
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) return;
      const spot = nearbyHotspot(holder, start.x, start.y);
      if (!spot) return;
      event.stopPropagation();
      spot.focus({ preventScroll: true });
      spot.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }, true);
  }

  /* HUD shortcuts: shown only when that direction is a real, currently
     existing exit of this room (deleted doors take the arrow with them) */
  let navBound = false;
  function placeNavRail(holder,rail) {
    if (!rail || rail.hidden) return;
    rail.style.removeProperty("--nav-clearance");
    const stage=rail.parentElement.getBoundingClientRect(), base=rail.getBoundingClientRect();
    if (!base.width || !stage.width) return;
    const targets=[...holder.querySelectorAll(".hotspot,[data-door-width],[data-door-casing]"),
      ...rail.parentElement.querySelectorAll("#hud-left .hud-btn:not([hidden])")]
      .map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.top<base.bottom&&r.bottom>base.top);
    const overlap=(shift,r)=>Math.max(0,Math.min(base.right-shift,r.right)-Math.max(base.left-shift,r.left))*
      Math.max(0,Math.min(base.bottom,r.bottom)-Math.max(base.top,r.top));
    let best=0,least=Infinity;
    for(const fraction of [0,.06,.12,.18,.24,.30,.36,.42,.48,.54]){
      const shift=fraction*stage.width;
      if(base.left-shift<stage.left) break;
      const cost=targets.reduce((n,r)=>n+overlap(shift,r),0);
      if(cost<least){least=cost;best=fraction;}
      if(!cost)break;
    }
    // Top rail is already above the scene on portrait. In compact landscape
    // move sideways when its default position would cover a tall prop or door.
    if(best)rail.style.setProperty("--nav-clearance",Math.round(best*1280)+"px");
  }
  function updateNavArrows(holder, room) {
    const map = room === "hallway" && ReturnDelivery.active() ? { left: "leave", right: "goup" } : NAV_ARROWS[room] || {};
    [["left", "nav-left"], ["right", "nav-right"]].forEach(([dir, id]) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const hsId = Investigation.trapped() && dir === "right" ? "cback" : map[dir];
      const target = hsId && holder.querySelector(`.hotspot[data-hs="${hsId}"]`);
      const label = target?.dataset.label || (dir === "left" ? "Go left" : "Go right");
      btn.hidden = !target;
      btn.title = label;
      btn.setAttribute("aria-label", label);
      btn.dataset.hs = target ? hsId : "";
    });
    const rail = document.getElementById("nav-rail");
    if (rail) rail.hidden = !rail.querySelector(".nav-arrow:not([hidden])");
    placeNavRail(holder,rail);
    if (!navBound) {
      navBound = true;
      window.addEventListener("resize",()=>requestAnimationFrame(()=>placeNavRail(holder,rail)));
      ["nav-left", "nav-right"].forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.addEventListener("click", () => {
          const cur = State.get().room;
          const hsId = btn.dataset.hs;
          const acts = (typeof RoomActions !== "undefined") ? RoomActions : null;
          const fn = hsId && acts && acts[cur] && acts[cur][hsId];
          if (fn && !btn.hidden && !Popups.count() && !moving) { AudioM.click(); fn(); }
        });
      });
    }
  }

  let torchAim = { room: "", x: 640, y: 400 };

  function wireTorch(holder, room) {
    const svg = holder.querySelector("svg");
    if (torchAim.room !== room) torchAim = { room, x: 640, y: 400 };
    if (room !== "attic" && Flashlight.reading().on) {
      svg?.querySelector("#layer-front")?.insertAdjacentHTML("beforeend", `<g data-player-lamp pointer-events="none" aria-hidden="true">
        <defs><radialGradient id="flashlight-wash"><stop stop-color="#ffe9b4" stop-opacity=".45"/>
          <stop offset=".24" stop-color="#e9c98d" stop-opacity=".34"/><stop offset=".66" stop-color="#d3a762" stop-opacity=".12"/>
          <stop offset="1" stop-color="#c9a474" stop-opacity="0"/></radialGradient>
          <linearGradient id="flashlight-cone" gradientUnits="userSpaceOnUse" x1="832" y1="696" x2="640" y2="400"><stop stop-color="#edcd9a" stop-opacity=".18"/><stop offset="1" stop-color="#edcd9a" stop-opacity="0"/></linearGradient>
          <linearGradient id="torch-metal" x2="0" y2="1"><stop stop-color="#524d4c"/><stop offset=".58" stop-color="#25252a"/><stop offset="1" stop-color="#141319"/></linearGradient>
        </defs>
        <path id="torch-shaft" fill="url(#flashlight-cone)" style="mix-blend-mode:screen"/>
        <circle id="torch-hole" data-radius="169" cx="640" cy="400" r="169" fill="url(#flashlight-wash)" style="mix-blend-mode:screen"/>
        <g id="torch-housing">
          <path d="M-52-11H-13l10-7H8v36H-3l-10-7h-39Z" fill="url(#torch-metal)" stroke="#171519" stroke-width="2"/>
          <path d="M-49-8h34m-32 2v12m7-12V6m7-12V6" stroke="#7e7469" stroke-width="1.25" opacity=".72"/>
          <ellipse cx="8" rx="5" ry="15.3" fill="#a59b85" stroke="#534d43" stroke-width="1.6"/>
          <ellipse cx="9" rx="3.3" ry="10.7" fill="#f4ddb2" stroke="#b99f79" stroke-width="1.6"/>
          <path d="M10-5V4" stroke="#fff5d7" stroke-width="1.3"/>
        </g>
      </g>`);
    }
    const hole = svg?.querySelector("#torch-hole");
    if (!svg || !hole) return;
    function point(x, y) {
      torchAim.x = Math.max(0, Math.min(1280, Math.round(x)));
      torchAim.y = Math.max(0, Math.min(720, Math.round(y)));
      hole.setAttribute("cx", torchAim.x);
      hole.setAttribute("cy", torchAim.y);
      const shaft = svg.querySelector("#torch-shaft"), housing = svg.querySelector("#torch-housing");
      if (shaft && housing) {
        const sx=932, sy=705, dx=torchAim.x-sx, dy=torchAim.y-sy, d=Math.max(1,Math.hypot(dx,dy));
        const ux=dx/d, uy=dy/d, nx=-uy, ny=ux, tipX=sx+ux*9, tipY=sy+uy*9;
        const spread=Math.min(71,d*.23), vertex=(px,py)=>px.toFixed(1)+" "+py.toFixed(1);
        shaft.setAttribute("d","M"+vertex(tipX+nx*10,tipY+ny*10)+"L"+
          vertex(torchAim.x+nx*spread,torchAim.y+ny*spread)+" "+vertex(torchAim.x-nx*spread,torchAim.y-ny*spread)+" "+
          vertex(tipX-nx*10,tipY-ny*10)+"Z");
        const grad=svg.querySelector("#flashlight-cone");
        [["x1",tipX],["y1",tipY],["x2",torchAim.x],["y2",torchAim.y]].forEach(([key,value])=>grad.setAttribute(key,value));
        housing.setAttribute("transform","translate("+sx+" "+sy+") rotate("+(Math.atan2(dy,dx)*180/Math.PI).toFixed(1)+")");
      }
    }
    point(torchAim.x, torchAim.y);
    Flashlight.paint();
    function pointAtPointer(e) {
      const r = svg.getBoundingClientRect();
      if (r.width && r.height) point((e.clientX - r.left) / r.width * 1280, (e.clientY - r.top) / r.height * 720);
    }
    svg.addEventListener("pointermove", pointAtPointer, { passive: true });
    svg.addEventListener("pointerdown", pointAtPointer, { passive: true });
    svg.addEventListener("focusin", event => {
      const spot = event.target;
      if (spot.classList.contains("hotspot")) {
        point(Number(spot.getAttribute("x")) + Number(spot.getAttribute("width")) / 2,
          Number(spot.getAttribute("y")) + Number(spot.getAttribute("height")) / 2);
      }
    });
  }

  function wireHotspots(holder, room, scope=null) {
    const group=scope||holder.querySelector("#hotspots");
    // interaction priority: smaller hotspots must sit ABOVE larger overlapping ones,
    // so re-append in descending area order (last-in-DOM = topmost in SVG)
    if (group) {
      const dim = (el, attr) => {
        const v = el[attr];
        if (v && v.baseVal) return v.baseVal.value;
        return parseFloat(el.getAttribute(attr)) || 0;
      };
      [...group.querySelectorAll(".hotspot")]
        .sort((a, b) => (dim(b, "width") * dim(b, "height")) - (dim(a, "width") * dim(a, "height")))
        .forEach(el => group.appendChild(el));
    }
    (scope||holder).querySelectorAll(".hotspot").forEach(el => {
      const targetId = el.dataset.target;
      const target = targetId ? holder.querySelector("#" + targetId) : null;
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", SplitTallyRoom.hotspotLabel(room,el.dataset.hs) || el.dataset.label);
      if (el.dataset.hs === "hlamp") el.setAttribute("aria-pressed", String(State.flag("hallLampOn") === true));
      el.addEventListener("focus", () => target?.classList.add("lit"));
      el.addEventListener("blur", () => target?.classList.remove("lit"));
      el.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      });
      el.addEventListener("pointerenter", () => { if (target) target.classList.add("lit"); });
      el.addEventListener("pointerleave", () => { if (target) target.classList.remove("lit"); });
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (Popups.count() || moving) return;
        const id = el.dataset.hs;
        if(id === "surface-trace"){ SurfaceTraces.inspect(room); return; }
        if (id === "history-shelf" || id === "history-station") { HistoryArchive.inspect(room,id); return; }
        if (Investigation.trapped() && !["bed", "cback"].includes(id)) {
          Dialogue.say("I should stay low. The bed or the seam. Nothing else matters right now.");
          return;
        }
        AudioM.click();
        if (typeof Game !== "undefined" && Game.noteClick) Game.noteClick();
        Survey.observe(room, id);
        const acts = (typeof RoomActions !== "undefined") ? RoomActions : null;
        const fn = acts && acts[room] && acts[room][el.dataset.hs];
        if (fn) fn();
      });
    });
  }

  let paraBound = false;
  function wireParallax(holder) {
    if (!GAME_CONFIG.parallax.enabled) return;
    if (paraBound) return;
    paraBound = true;
    const stage = document.getElementById("stage");
    stage.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || stage.classList.contains("room-zoomed") || !holder.contains(e.target)
        || Settings.get("reducedMotion") || !Settings.get("parallax") || !animOn("parallax") || Popups.count()) return;
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const h = document.getElementById("scene-holder");
      const back = h.querySelector("#layer-back"), mid = h.querySelector("#layer-mid"), front = h.querySelector("#layer-front");
      if (back) back.setAttribute("transform", `translate(${-nx * GAME_CONFIG.parallax.back},${-ny * GAME_CONFIG.parallax.back * 0.5})`);
      if (mid) mid.setAttribute("transform", `translate(${-nx * GAME_CONFIG.parallax.mid},${-ny * GAME_CONFIG.parallax.mid * 0.5})`);
      if (front) front.setAttribute("transform", `translate(${-nx * GAME_CONFIG.parallax.front},${-ny * GAME_CONFIG.parallax.front * 0.5})`);
      h.querySelectorAll("[data-window-depth]").forEach(plane => {
        const depth = Number(plane.dataset.windowDepth);
        plane.setAttribute("transform", `translate(${nx * depth * 3},${ny * depth * 1.2})`);
      });
    }, { passive: true });
  }

  let moving = false;
  function suspend() {
    GlassSidingRoom.suspend();
    BorrowedMinuteRoom.stop();
    EmptyShiftRoom.stop();
    UnplayedNoteRoom.stop();
    DutyGearRoom.stop();
    FalseMeridianRoom.stop();
    SurveyUnderprintRoom.stop();
    ErasedFootwayRoom.stop();
    FixedLandingRoom.stop();
    BlindIntervalRoom.stop();
    QuietCircuitRoom.stop();
    LowerCisternRoom.stop();
    SiltNurseryRoom.stop();
    TensionShelfRoom.stop();
    HouseLightCuts.reset();
    BorrowedWall.leave();
    LintelRoom.suspend();
    ProcessionRoom.suspend();
    BellRoom.suspend();
    TransomRoom.suspend();
    TetherRoom.suspend();
    LongWardRoom.suspend();
    WitnessRoom.suspend();
    cancelFade();
    moving = false;
    if (document.getElementById("stage").classList.contains("room-zoomed")) setRoomZoom(false);
    document.getElementById("scene-holder").inert = true;
    document.getElementById("nav-left").hidden = true;
    document.getElementById("nav-right").hidden = true;
    document.getElementById("nav-rail").hidden = true;
    if (moonRaf) cancelAnimationFrame(moonRaf);
    moonRaf = null;
    if (typeof FX !== "undefined") FX.teardown();
    if (typeof Fog !== "undefined") Fog.teardown();
    if (typeof Birds !== "undefined") Birds.unmount();
    AudioM.syncLoops({ water: false, fire: false });
    AudioM.dripLoop(false);
  }

  function goto(room, msg, checkpoint, afterEnter) {
    const from = State.get().room;
    if (moving || (from !== room && !HOUSE_GRAPH[from]?.includes(room))) return;
    if(from!==room&&(WindowLedgerRoom.own(from)||WindowLedgerRoom.own(room))){if(!WindowLedgerRoom.linked(from,room))return;}
    else if(from!==room&&(LandingMeasureRoom.own(from)||LandingMeasureRoom.own(room))){if(!LandingMeasureRoom.link(from,room))return;}
    else if(from!==room&&(SplitTallyRoom.owns(from)||SplitTallyRoom.owns(room))&&!SplitTallyRoom.linked(from,room))return;
    if(from!==room&&(WaitingRoom.owns(from)||WaitingRoom.owns(room))&&!WaitingRoom.linked(from,room))return;
    if(from!==room&&(WarmRoom.owns(from)||WarmRoom.owns(room))&&!WarmRoom.linked(from,room))return;
    if(from!==room&&(ShutWindRoom.owns(from)||ShutWindRoom.owns(room))){if(!ShutWindRoom.linked(from,room))return;}
    else if(from!==room&&(NeighbourRoom.owns(from)||NeighbourRoom.owns(room))){if(!NeighbourRoom.linked(from,room))return;}
    if(from!==room&&(SiltNurseryRoom.owns(from)||SiltNurseryRoom.owns(room))){if(!SiltNurseryRoom.linked(from,room))return;}
    else if(from!==room&&(LowerCisternRoom.owns(from)||LowerCisternRoom.owns(room))){if(!LowerCisternRoom.linked(from,room))return;}
    else if(from!==room&&(WaitingPlatformRoom.own(from)||WaitingPlatformRoom.own(room))){if(!WaitingPlatformRoom.linked(from,room))return;}
    else if(from!==room&&(RainLaneRoom.own(from)||RainLaneRoom.own(room))){if(!RainLaneRoom.linked(from,room))return;}
    else if(from!==room&&(PaintedStreetRoom.own(from)||PaintedStreetRoom.own(room))){if(!PaintedStreetRoom.linked(from,room))return;}
    else if(from!==room&&(ReleaseCageRoom.own(from)||ReleaseCageRoom.own(room))){if(!ReleaseCageRoom.linked(from,room))return;}
    else if(from!==room&&(WaxWitnessRoom.own(from)||WaxWitnessRoom.own(room))){if(!WaxWitnessRoom.linked(from,room))return;}
    else if(from!==room&&(BlindPassageRoom.owns(from)||BlindPassageRoom.owns(room))){if(!BlindPassageRoom.linked(from,room))return;}
    else if(from!==room&&(StitchedPlanRoom.owns(from)||StitchedPlanRoom.owns(room))){if(!StitchedPlanRoom.linked(from,room))return;}
    else if(from!==room&&(ThirdLandingRoom.owns(from)||ThirdLandingRoom.owns(room))){if(!ThirdLandingRoom.linked(from,room))return; if(SpeakingTubeRoom.owns(from))SpeakingTubeRoom.cancel(true);}
    else if(from!==room&&(SpeakingTubeRoom.owns(from)||SpeakingTubeRoom.owns(room))){if(!SpeakingTubeRoom.linked(from,room))return; if(SpeakingTubeRoom.owns(from))SpeakingTubeRoom.cancel(true);}
    else if(from!==room&&(NarrowCargoRoom.owns(from)||NarrowCargoRoom.owns(room))){if(!NarrowCargoRoom.linked(from,room))return;}
    else if(from!==room&&(SecondHeadcountRoom.owns(from)||SecondHeadcountRoom.owns(room))){if(!SecondHeadcountRoom.linked(from,room))return;}
    else if(from!==room&&(CountercopyRoom.owns(from)||CountercopyRoom.owns(room))){if(!CountercopyRoom.linked(from,room))return;}
    else if(from!==room&&(DutyGearRoom.owns(from)||DutyGearRoom.owns(room))){if(!DutyGearRoom.linked(from,room))return;}
    else if(from!==room&&(BorrowedOutlineRoom.owns(from)||BorrowedOutlineRoom.owns(room))){if(!BorrowedOutlineRoom.linked(from,room))return;}
    else if(from!==room&&(UnplayedNoteRoom.owns(from)||UnplayedNoteRoom.owns(room))){if(!UnplayedNoteRoom.linked(from,room))return;}
    else if(from!==room&&(DryingPassageRoom.owns(from)||DryingPassageRoom.owns(room))){if(!DryingPassageRoom.linked(from,room))return;}
    else if(from!==room&&(ErasedFootwayRoom.owns(from)||ErasedFootwayRoom.owns(room))){if(!ErasedFootwayRoom.linked(from,room))return;}
    else if(from!==room&&(SurveyUnderprintRoom.owns(from)||SurveyUnderprintRoom.owns(room))){if(!SurveyUnderprintRoom.linked(from,room))return;}
    else if(from!==room&&(FalseMeridianRoom.owns(from)||FalseMeridianRoom.owns(room))){if(!FalseMeridianRoom.linked(from,room))return;}
    else if(from!==room&&(ColdHandoffRoom.own(from)||ColdHandoffRoom.own(room))){if(!ColdHandoffRoom.linked(from,room))return;}
    else if(from!==room&&(EmptyCotRoom.owns(from)||EmptyCotRoom.owns(room))){if(!EmptyCotRoom.linked(from,room))return;}
    else if(from!==room&&(GreenSillRoom.owns(from)||GreenSillRoom.owns(room))){if(!GreenSillRoom.linked(from,room))return;}
    else if(from!==room&&(StoneStayedRoom.owns(from)||StoneStayedRoom.owns(room))){if(!StoneStayedRoom.linked(from,room))return;}
    else if(from!==room&&(ChalkYard.owns(from)||ChalkYard.owns(room))){if(!ChalkYard.linked(from,room))return;}
    else if(from!==room&&(RainBench.owns(from)||RainBench.owns(room))&&!RainBench.linked(from,room))return;
    if (from !== room && (StillLifeWorkshop.owns(from)||StillLifeWorkshop.owns(room))) {
      if(!StillLifeWorkshop.linked(from,room))return;
    } else if (from !== room && [from,room].includes("impressionarchive") && !PressureArchive.hereLink(from,room)) return;
    if (from !== room && (ChimeRoom.owns(from) || ChimeRoom.owns(room)) && !ChimeRoom.linked(from,room)) return;
    if(from!==room&&(EmptyShiftRoom.owns(from)||EmptyShiftRoom.owns(room))){
      if(!EmptyShiftRoom.linked(from,room))return;
    }else if(from!==room&&(BorrowedMinuteRoom.owns(from)||BorrowedMinuteRoom.owns(room))){
      if(!BorrowedMinuteRoom.linked(from,room))return;
    }else if (from!==room&&(UnderShelfRoom.owns(from)||UnderShelfRoom.owns(room))){
      if(!UnderShelfRoom.linked(from,room))return;
    }else if (from!==room&&(KeeperBoltRoom.owns(from)||KeeperBoltRoom.owns(room))){
      if(!KeeperBoltRoom.linked(from,room))return;
    }else if (from!==room&&(UnderpaintRoom.owns(from)||UnderpaintRoom.owns(room))){
      if(!UnderpaintRoom.linked(from,room))return;
    }else if(from!==room&&(ReceivingWitnessTapeRoom.owns(from)||ReceivingWitnessTapeRoom.owns(room))){
       if(!ReceivingWitnessTapeRoom.linked(from,room))return;
    }else if(from!==room&&(ReceivingTurntableRoom.owns(from)||ReceivingTurntableRoom.owns(room))){
      if(!ReceivingTurntableRoom.linked(from,room))return;
    }else if(from!==room&&(CreasedAddressRoom.owns(from)||CreasedAddressRoom.owns(room))){
      if(!CreasedAddressRoom.linked(from,room))return;
    }else if(from!==room&&(CountervoiceRoom.owns(from)||CountervoiceRoom.owns(room))){
      if(!CountervoiceRoom.linked(from,room))return;
    }else if(from!==room&&(TwoTinesRoom.owns(from)||TwoTinesRoom.owns(room))){
      if(!TwoTinesRoom.linked(from,room))return;
    }else if(from!==room&&(ColdGlassRoom.owns(from)||ColdGlassRoom.owns(room))){
      if(!ColdGlassRoom.linked(from,room))return;
    }else if(from!==room&&(ReturnedServingsRoom.owns(from)||ReturnedServingsRoom.owns(room))){
      if(!ReturnedServingsRoom.linked(from,room))return;
    }else if (from !== room && (WashReceipt.owns(from) || WashReceipt.owns(room)) && !WashReceipt.linked(from,room)) return;
    if (from !== room && (MinuteCarrier.owns(from) || MinuteCarrier.owns(room)) && !MinuteCarrier.linked(from,room)) return;

    if (from!==room){
      if(OffsetRoom.owns(from)||OffsetRoom.owns(room)){if(!OffsetRoom.linked(from,room))return;}
      else if((FoldStair.owns(from)||FoldStair.owns(room))&&!FoldStair.linked(from,room))return;
    }
    if (from !== room) {
      if (ReliefWing.owns(from) || ReliefWing.owns(room)) {
        if (!ReliefWing.linked(from,room)) return;
      } else if (RepairWing.owns(from) || RepairWing.owns(room)) {
        if (!RepairWing.linked(from,room)) return;
      } else if ((LouverRoom.owns(from) || LouverRoom.owns(room)) && !LouverRoom.linked(from,room)) return;
      if(MovingPointRoom.owns(from)||MovingPointRoom.owns(room)){if(!MovingPointRoom.linked(from,room))return;}
      if(ColdStrokeRoom.owns(from)||ColdStrokeRoom.owns(room)){if(!ColdStrokeRoom.link(from,room))return;}
      if(FootstepWitnessRoom.owns(from)||FootstepWitnessRoom.owns(room)){if(!FootstepWitnessRoom.link(from,room))return;}
      if(SoftLandingRoom.owns(from)||SoftLandingRoom.owns(room)){if(!SoftLandingRoom.link(from,room))return;}
      if(HeldStoolRoom.owns(from)||HeldStoolRoom.owns(room)){if(!HeldStoolRoom.linked(from,room))return;}
      if(LowShelfRoom.own(from)||LowShelfRoom.own(room)){if(!LowShelfRoom.linked(from,room))return;}
      else if ((DocketRoom.owns(from) || DocketRoom.owns(room)) && !DocketRoom.linked(from,room)) return;
      if ((MarginRoom.owns(from) || MarginRoom.owns(room)) && !MarginRoom.linked(from,room)) return;
      if(DryStairWitnessRoom.owns(from)||DryStairWitnessRoom.owns(room)){
        if(!DryStairWitnessRoom.linked(from,room))return;
      }else if(WitnessLiningRoom.owns(from)||WitnessLiningRoom.owns(room)){
        if(!WitnessLiningRoom.linked(from,room))return;
      }else if(CornerDepositionRoom.owns(from)||CornerDepositionRoom.owns(room)){
        if(!CornerDepositionRoom.linked(from,room))return;
      }else if(OrchardRunoffRoom.owns(from)||OrchardRunoffRoom.owns(room)){
        if(!OrchardRunoffRoom.linked(from,room))return;
      }else if(ShiftDummyRoom.owns(from)||ShiftDummyRoom.owns(room)){
        if(!ShiftDummyRoom.linked(from,room))return;
      }else if(UnfiredPlateRoom.owns(from)||UnfiredPlateRoom.owns(room)){
        if(!UnfiredPlateRoom.linked(from,room))return;
      }else if(CoatShadeRoom.owns(from)||CoatShadeRoom.owns(room)){
        if(!CoatShadeRoom.linked(from,room))return;
      }else if(PinPocketRoom.owns(from)||PinPocketRoom.owns(room)){
        if(!PinPocketRoom.linked(from,room))return;
      }else if(LevelTableRoom.owns(from)||LevelTableRoom.owns(room)){
        if(!LevelTableRoom.linked(from,room))return;
      }else if(SecondShadowRoom.owns(from)||SecondShadowRoom.owns(room)){
        if(!SecondShadowRoom.linked(from,room))return;
      }else if(NameSidingRoom.owns(from)||NameSidingRoom.owns(room)){
        if(!NameSidingRoom.link(from,room))return;
      }
      if(FalseRookeryRoom.owns(from)||FalseRookeryRoom.owns(room)){
        if(!FalseRookeryRoom.link(from,room))return;
      }else if(QuietCircuitRoom.owns(from)||QuietCircuitRoom.owns(room)){
        if(!QuietCircuitRoom.linked(from,room))return;
      }else if(ThirdFootfallRoom.owns(from)||ThirdFootfallRoom.owns(room)){
        if(!ThirdFootfallRoom.linked(from,room))return;
      }else if(BlindIntervalRoom.owns(from)||BlindIntervalRoom.owns(room)){
        if(!BlindIntervalRoom.linked(from,room))return;
      }else if(FixedLandingRoom.owns(from)||FixedLandingRoom.owns(room)){
        if(!FixedLandingRoom.linked(from,room))return;
      }else if (PrintmakerRoom.owns(from) || PrintmakerRoom.owns(room)) {
        if (!PrintmakerRoom.linked(from,room)) return;
      } else if (CallerRoom.owns(from) || CallerRoom.owns(room)) {
        if (!CallerRoom.linked(from,room)) return;
      } else if (ApertureRoom.owns(from) || ApertureRoom.owns(room)) {
        if (!ApertureRoom.linked(from,room)) return;
      } else if (EchoJointRoom.owns(from) || EchoJointRoom.owns(room)) {
        if (!EchoJointRoom.linked(from,room)) return;
      } else if (HandoffRoom.owns(from) || HandoffRoom.owns(room)) {
        if (!HandoffRoom.linked(from,room)) return;
      } else if (WitnessRoom.owns(from) || WitnessRoom.owns(room)) {
        if (!WitnessRoom.linked(from,room)) return;
      } else if (ReturnShuntRoom.owns(from) || ReturnShuntRoom.owns(room)) {
        if (!ReturnShuntRoom.linked(from,room)) return;
      } else if (LongWardRoom.owns(from) || LongWardRoom.owns(room)) {
        if (!LongWardRoom.linked(from,room)) return;
      } else if (TetherRoom.owns(from) || TetherRoom.owns(room)) {
        if (!TetherRoom.linked(from,room)) return;
      } else if (TensionShelfRoom.owns(from)||TensionShelfRoom.owns(room)) {
        if(!TensionShelfRoom.linked(from,room))return;
      } else if (BacklitAlibiRoom.owns(from) || BacklitAlibiRoom.owns(room)) {
        if (!BacklitAlibiRoom.linked(from,room)) return;
      } else if (StilledReelRoom.owns(from) || StilledReelRoom.owns(room)) {
        if (!StilledReelRoom.linked(from,room)) return;
      } else if (TransomRoom.owns(from) || TransomRoom.owns(room)) {
        if (!TransomRoom.linked(from,room)) return;
      } else if(UnclaimedRow.own(from)||UnclaimedRow.own(room)){
        if(!UnclaimedRow.linked(from,room))return;
      } else if(HushedUsherRoom.own(from)||HushedUsherRoom.own(room)){
        if(!HushedUsherRoom.linked(from,room))return;
      } else if(QuietMaskRoom.own(from)||QuietMaskRoom.own(room)){
        if(!QuietMaskRoom.linked(from,room))return;
      } else if(GhostApronRoom.own(from)||GhostApronRoom.own(room)){
        if(!GhostApronRoom.linked(from,room))return;
      } else if(PrompterPitRoom.own(from)||PrompterPitRoom.own(room)){
        if(!PrompterPitRoom.linked(from,room))return;
      } else if(AudienceGalleryRoom.own(from)||AudienceGalleryRoom.own(room)){
        if(!AudienceGalleryRoom.linked(from,room))return;
      } else if(FlyLoftRoom.own(from)||FlyLoftRoom.own(room)){
        if(!FlyLoftRoom.linked(from,room))return;
      } else if(SceneryDockRoom.own(from)||SceneryDockRoom.own(room)){
        if(!SceneryDockRoom.linked(from,room))return;
      } else if(DressingLoftRoom.own(from)||DressingLoftRoom.own(room)){
        if(!DressingLoftRoom.linked(from,room))return;
      } else if (GlassSidingRoom.owns(from)||GlassSidingRoom.owns(room)) {
        if (!GlassSidingRoom.linked(from,room)) return;
      } else if (DressersDoubleRoom.owns(from)||DressersDoubleRoom.owns(room)) {
        if (!DressersDoubleRoom.linked(from,room)) return;
      } else if (UnheardFloorRoom.owns(from) || UnheardFloorRoom.owns(room)) {
        if (!UnheardFloorRoom.linked(from,room)) return;
      } else if (TideCabinetRoom.owns(from) || TideCabinetRoom.owns(room)) {
        if (!TideCabinetRoom.linked(from,room)) return;
      } else if (HemExchangeRoom.owns(from) || HemExchangeRoom.owns(room)) {
        if (!HemExchangeRoom.linked(from,room)) return;
      } else if (ButtonLedgerRoom.owns(from) || ButtonLedgerRoom.owns(room)) {
        if (!ButtonLedgerRoom.linked(from,room)) return;
      } else if (RainRoom.owns(from) || RainRoom.owns(room)) {
        if (!RainRoom.linked(from,room)) return;
      } else if (BellRoom.owns(from) || BellRoom.owns(room)) {
        if (!BellRoom.linked(from,room)) return;
      } else if (ProcessionRoom.owns(from) || ProcessionRoom.owns(room)) {
        if (!ProcessionRoom.linked(from,room)) return;
      } else if (LintelRoom.owns(from) || LintelRoom.owns(room)) {
        if (!LintelRoom.linked(from,room)) return;
      } else if (NellRoom.owns(from) || NellRoom.owns(room)) {
        if (!NellRoom.linked(from,room)) return;
      } else if (BlindRoom.owns(from) || BlindRoom.owns(room)) {
        if (!BlindRoom.linked(from,room)) return;
      } else if (BreathRoom.owns(from) || BreathRoom.owns(room)) {
        if (!BreathRoom.linked(from,room)) return;
      } else if ((HoistRoom.owns(from) || HoistRoom.owns(room)) && !(ColdStrokeRoom.owns(from)||ColdStrokeRoom.owns(room)) && !HoistRoom.linked(from,room)) return;
    }
    if (from !== room && (CorkRoom.owns(from) || CorkRoom.owns(room)) && !CorkRoom.linked(from,room)) return;
    if (from !== room && (PumpRoom.owns(from) || PumpRoom.owns(room))) {
      if (!PumpRoom.linked(from,room)) return;
    } else if (from !== room && (WeightRoom.owns(from) || WeightRoom.owns(room)) && !WeightRoom.linked(from,room)) return;
    moving = true;
    Dialogue.clear();
    RoomFeedback.clear();
    fadeTransition(() => {
      moving = false;
      HouseReactions.onTravel(from,room);
      if(from==="stoolbay"&&room==="refugeloft")HeldStoolRoom.onTravel(from,room);
      if(from!==room&&(StillLifeWorkshop.owns(from)||StillLifeWorkshop.owns(room)))StillLifeWorkshop.onTravel(from,room);
      State.setRoom(room);
      ReturnShuntRoom.onTravel(from,room);
      SecondShadowRoom.onTravel(from,room);
      LevelTableRoom.onTravel(from,room);
      PinPocketRoom.travel(from,room);
      if (checkpoint) State.setCheckpoint(checkpoint);
      Bedrooms.onTravel(from, room);
      RoomArt.clearMotion();
      Annex.visit(room);
      render();
      /* the fog surges in from the doorway as the room settles */
      if (typeof Fog !== "undefined" && Fog.gustNow) Fog.gustNow(0.8);
      if (msg) Dialogue.say(msg);
      /* the house gets one chance to act every time a room is entered */
      if (typeof HouseTricks !== "undefined") HouseTricks.onEnter(room);
      /* the shattered mirror, if the house has quietly put it back, is noticed now */
      if (room === "hallway" && !ReturnDelivery.active() && State.flag("mirrorReturned") && !State.flag("mirrorReturnSeen")) {
        State.setFlag("mirrorReturnSeen");
        const lines = (typeof Mirror !== "undefined" && Mirror.returnLines) ? Mirror.returnLines() : [
          "What? No. I broke this mirror.",
          "It hangs where it always hung. Cracked, watching the hallway, as if it never came apart.",
        ];
        Dialogue.say(lines);
      }
      Game.refreshHUD();
      AudioM.randomCreak();
      if(typeof afterEnter==="function")queueMicrotask(afterEnter);
    });
  }

  return { render, redrawParts, goto, suspend, cameraFrame,
    weatherWindow:(id,x,y,w,h)=>guestWindow(id,x,y,w,h,{reverse:true}),
    transitioning: () => moving, _moonState: () => ({ ...moonState }), _moonJump: () => { moonT0 = typeof performance !== "undefined" ? performance.now() : 0; } };
})();
