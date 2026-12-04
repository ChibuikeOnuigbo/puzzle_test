/* Shared interior geometry. Coordinates are in the 1280 × 720 stage. */
const RoomArt = (() => {
  const doorRatio = 0.36;
  const motion = new Set();
  const maps = {};

  const layout = {
    staff: { x: 855, y: 178, width: 132, height: 322 },
    projection: { x: 892, y: 158, width: 126, height: 342 },
    linen: { x: 268, y: 160, width: 118, height: 316 },
    front: { x: 335, y: 170, width: 147, height: 322 },
    lodger: { x: 810, y: 156, width: 142, height: 320 },
    bathExit: { x: 12, y: 150, width: 127, height: 330 },
    spareExit: { x: 1133, y: 172, width: 133, height: 328 },
  };

  function aperture(width, height) {
    return `data-door-width="${width}" data-door-height="${height}"`;
  }

  function doorCaption(label, x, y, { lens = false, width = 54 } = {}) {
    return `<g data-door-mounted="label">
      ${lens ? "" : `<rect x="${x-width/2}" y="${y-13.5}" width="${width}" height="20" rx="2" fill="#29231e" stroke="#a88b65"/>`}
      <text x="${x}" y="${y}" text-anchor="middle" fill="#d6c2a6" font-size="${lens ? 10.5 : 9}" font-family="system-ui,sans-serif"
        ${lens ? 'data-roomlabel="1"' : ""}>${label}</text>
    </g>`;
  }

  function frontFace(content, open, moving, face = "front") {
    // Front-mounted writing disappears at edge-on. Never paint it backwards on the rear.
    return `<g data-door-face="${face}" visibility="${open ? "hidden" : "visible"}">
      ${moving ? `<animate attributeName="visibility" values="${open ? "visible;hidden;hidden" : "hidden;visible;visible"}"
        keyTimes="0;.55;1" calcMode="discrete" dur=".41s" fill="freeze"/>` : ""}
      ${content}
    </g>`;
  }

  function door(id, { x, y, width, height }, { label, color = "#624d3a", ajar = false, moving = false } = {}) {
    const floor = y + height, hingeId = `v_${id}-opening`;
    const plate = label ? doorCaption(label,width/2,30.5) : "";
    return `<g id="v_${id}" ${aperture(width, height)} data-door-pose="${ajar ? "ajar" : "closed"}">
      <path d="M${x - 9} ${floor}V${y - 9}H${x + width + 9}V${floor}Z" fill="#211a16" stroke="#15120f" stroke-width="4"/>
      <path d="M${x - 5} ${floor - 5}V${y - 5}H${x + width + 5}" fill="none" stroke="#ab8965" stroke-width="2" opacity=".48"/>
      <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#171816"/>
      ${ajar ? `<path d="M${x + 9} ${floor}l-22 38h${width + 38}l-26 -38Z" fill="#c7a67c" opacity=".15"/>` : ""}
      <defs><clipPath id="${hingeId}"><rect x="${x}" y="${y}" width="${width + 1}" height="${height}"/></clipPath></defs>
      <g clip-path="url(#${hingeId})">
        ${hinge(x,y,ajar,moving,[.24,.14],`
          <rect width="${width}" height="${height}" fill="${color}"/>
          <rect x="13" y="58" width="${width-26}" height="${height-82}" rx="2" fill="#171311" opacity=".24"/>
          <path d="M14 ${height-25}V59h${width-28}" fill="none" stroke="#211815" stroke-width="2" opacity=".65"/>
          <path d="M14 ${height-25}h${width-28}V59" fill="none" stroke="#b99c76" stroke-width="1.5" opacity=".32"/>
          <circle cx="${width-13}" cy="${height*.61}" r="5" fill="#d3aa70" stroke="#6b4e35" stroke-width="1.5" data-door-mounted="handle"/>
          ${plate}`)}
      </g>
      <path d="M${x - 6} ${floor}h${width + 12}" stroke="#ac8b63" stroke-width="2.5" opacity=".44"/>
    </g>`;
  }

  function doorHit(hs, id, { x, y, width, height }, label) {
    return hs(id, x - 6, y - 6, width + 12, height + 8, label, "v_" + id);
  }

  function hinge(x, y, open, moving, swung, content) {
    const lean = Math.atan(swung[1]) * 180 / Math.PI;
    const frames = (a, b, c) => (open ? [a, b, c] : [c, b, a]).join(";");
    const midpoint = swung[0] < 0 ? .025 : (1 + swung[0]) / 2;
    const animate = (type, values) => moving ? `<animateTransform attributeName="transform" type="${type}" values="${values}" keyTimes="0;.55;1" dur=".41s" fill="freeze"/>` : "";
    return `<g data-door-leaf transform="translate(${x} ${y})">
      <g transform="scale(${open ? swung[0] : 1} 1)">${animate("scale", frames("1 1", `${midpoint} 1`, `${swung[0]} 1`))}
        <g transform="skewY(${open ? lean : 0})">${animate("skewY", frames(0, lean * .5, lean))}${content}</g>
      </g>
    </g>`;
  }

  function shade(hex, factor) {
    const rgb = hex.slice(1).match(/../g).map(c => Math.min(255, Math.round(parseInt(c, 16) * factor)));
    return "#" + rgb.map(n => n.toString(16).padStart(2, "0")).join("");
  }

  function bed(id, { x, y, scale = 1, width = 1, wood = "#6d4d36", linen = "#b6a889", blanket = "#696b50", throwColor = "#795248", mirror = false } = {}) {
    // The head lies on the back plane. The four feet share the floor,
    // and the foot of the bed opens toward the viewer.
    const p = (u, v, z) => {
      const across = (u - 105) * width * (0.82 + v / 1400);
      return [+(x + (mirror ? -1 : 1) * (104 + across + v * 0.54) * scale).toFixed(1),
        +(y + (v * .44 + u * .075 - z) * scale).toFixed(1)];
    };
    const points = coords => coords.map(c => p(...c).join(",")).join(" ");
    const panel = (coords, fill, stroke = shade(wood, .49), sw = 2) => `<polygon points="${points(coords)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw * scale}" stroke-linejoin="round"/>`;
    const edge = (coords, color, sw = 1.5) => `<polyline points="${points(coords)}" fill="none" stroke="${color}" stroke-width="${sw * scale}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const curve = (a, b, c, color, width) => `<path d="M${p(...a)} Q${p(...b)} ${p(...c)}" fill="none" stroke="${color}" stroke-width="${width * scale}" stroke-linecap="round"/>`;
    const foot = (u, v, h) => panel([[u, v, 0], [u + 13, v, 0], [u + 15, v, h], [u - 2, v, h]], shade(wood, .73))
      + panel([[u + 13, v, 0], [u + 20, v + 8, 0], [u + 22, v + 8, h], [u + 15, v, h]], shade(wood, .48));
    const pillow = (a, b) => {
      const mid = (a + b) / 2;
      return panel([[a, 32, 78], [b, 28, 79], [b + 5, 65, 82], [b, 76, 81], [a - 4, 78, 81]], shade(linen, 1.10), shade(linen, .72))
        + panel([[a - 4, 78, 81], [b, 76, 81], [b + 2, 68, 74], [a - 4, 78, 75]], shade(linen, .77), shade(linen, .65), .9)
        + curve([a + 3, 35, 81], [mid, 36, 91], [b - 2, 34, 81], shade(linen, 1.24), 1.8);
    };
    const shadow = points([[-16, -6, 0], [235, -3, 0], [264, 283, 0], [201, 317, 0], [-17, 308, 0], [-29, 249, 0]]);
    return `<g id="v_${id}">
      <polygon points="${shadow}" fill="#0c0b0a" opacity=".54"/>
      ${foot(13, 17, 63)}${foot(187, 26, 62)}
      ${panel([[0, 0, 57], [218, 0, 57], [218, 0, 155], [0, 0, 155]], wood)}
      ${panel([[7, 0, 155], [218, 0, 155], [218, 10, 149], [7, 10, 149]], shade(wood, 1.32))}
      ${[16, 78, 140].map(u => panel([[u, 0, 72], [u + 54, 0, 72], [u + 54, 0, 141], [u, 0, 141]], shade(wood, .82))).join("")}
      ${panel([[0, 10, 46], [0, 296, 46], [0, 296, 74], [0, 10, 74]], shade(wood, 1.04))}
      ${panel([[211, 10, 46], [211, 296, 46], [211, 296, 73], [211, 10, 73]], shade(wood, .58))}
      ${panel([[5, 15, 75], [213, 15, 75], [213, 288, 75], [5, 288, 75]], linen, shade(linen, .52))}
      ${panel([[5, 15, 72], [5, 288, 72], [5, 288, 58], [5, 15, 58]], shade(linen, .68), shade(linen, .51))}
      ${panel([[5, 288, 72], [213, 288, 72], [213, 288, 57], [5, 288, 57]], shade(linen, .59), shade(linen, .42))}
      ${width > 1.12 ? pillow(16, 99) + pillow(112, 197) : pillow(34, 178)}
      ${panel([[6, 104, 78], [126, 91, 78], [210, 107, 81], [212, 286, 76], [6, 286, 76]], blanket, shade(blanket, .64))}
      ${panel([[6, 104, 77], [6, 287, 76], [3, 287, 54], [-3, 157, 57]], shade(blanket, .72), shade(blanket, .5))}
      ${panel([[211, 109, 81], [212, 286, 76], [214, 286, 56], [220, 136, 52]], shade(blanket, .58), shade(blanket, .43))}
      ${curve([15, 114, 78], [69, 160, 82], [42, 234, 80], shade(blanket, 1.22), 2)}
      ${curve([80, 101, 81], [103, 174, 82], [113, 265, 78], shade(blanket, .70), 2)}
      ${curve([163, 123, 83], [143, 194, 84], [177, 240, 80], shade(blanket, 1.21), 1.5)}
      ${curve([28, 185, 82], [66, 178, 83], [114, 172, 82], shade(blanket, .87), 1.6)}
      ${panel([[5, 217, 80], [212, 209, 80], [215, 260, 79], [5, 268, 80]], throwColor, shade(throwColor, .57))}
      ${edge([[8, 219, 81], [79, 219, 85], [153, 212, 82], [210, 213, 82]], shade(throwColor, 1.33), 2)}
      ${edge([[8, 261, 81], [86, 259, 82], [165, 255, 81], [210, 256, 81]], shade(throwColor, .67), 1.6)}
      ${foot(4, 293, 92)}${foot(202, 293, 92)}
      ${panel([[10, 296, 49], [216, 296, 49], [216, 296, 85], [10, 296, 85]], shade(wood, 1.06))}
      ${edge([[10, 296, 85], [216, 296, 85]], shade(wood, 1.44), 2.8)}
      ${edge([[31, 296, 60], [112, 296, 62], [195, 296, 57]], shade(wood, .76))}
    </g>`;
  }

  function garden(x, y, width, height, tier, reverse = false) {
    const atlas = GUEST_GARDEN[tier] || GUEST_GARDEN.high;
    if (!maps[tier]) {
      const paths = atlas.palette.map(() => "");
      for (const [row, line] of atlas.rows.entries()) {
        for (let start = 0; start < line.length;) {
          let end = start + 1;
          while (line[end] === line[start]) end++;
          const span = end - start;
          paths[parseInt(line[start], 32)] += `M${start} ${row}h${span}v1H${start}Z`;
          start = end;
        }
      }
      maps[tier] = paths.map((d, i) => d ? `<path d="${d}" fill="${atlas.palette[i]}"/>` : "").join("");
    }
    const place = reverse ? x + width + 4 : x - 4;
    return `<g data-window-depth=".65"><g transform="translate(${place} ${y - 4}) scale(${(reverse ? -1 : 1) * (width + 8) / atlas.width} ${(height + 8) / atlas.height})" shape-rendering="crispEdges">${maps[tier]}</g></g>`;
  }

  function trigger(id) { motion.add(id); }
  function consume(id) { return motion.delete(id) && !Settings.get("reducedMotion"); }
  function clearMotion() { motion.clear(); }

  return { doorRatio, layout, aperture, door, doorHit, doorCaption, frontFace, hinge, bed, garden, trigger, consume, clearMotion };
})();
