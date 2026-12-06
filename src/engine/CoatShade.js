/* The chamber reads the geometry of the coat rather than accepting a code.
 * Coordinates are on the same plane used by the painted slit and catch. */
(function(root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CoatShade = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function() {
  "use strict";
  const home = "pinwall", rack = "coatrack", glass = "coatglass", rail = "coatrail";
  const rooms = Object.freeze([rack, glass, rail]), stops = Object.freeze([-2, 0, 2]);
  const coats = Object.freeze([
    Object.freeze({name:"corded canvas", color:"#7f6851", light:"#b49775", seams:"rope", points:[[-.7,-.4],[.7,-.4],[1.66,.17],[2.28,2.45],[1.6,2.82],[.96,1.89],[.92,5.14],[-.33,5.24],[-.54,4.4],[-1.09,4.74],[-.89,1.8],[-1.86,2.97],[-2.51,2.55],[-1.52,.3]]}),
    Object.freeze({name:"striped wool", color:"#59574e", light:"#9d9580", seams:"stripe", points:[[-.65,-.39],[.64,-.36],[1.82,.31],[2.63,3.15],[1.96,3.37],[1.22,2.34],[1.48,4.52],[.49,4.52],[.02,3.94],[-.36,4.77],[-1.11,4.88],[-1.2,2.14],[-1.66,3],[-2.28,2.82],[-1.72,.59]]}),
    Object.freeze({name:"patched oilskin", color:"#555f56", light:"#959b77", seams:"square", points:[[-.62,-.28],[.68,-.36],[1.5,.1],[2.2,2.09],[1.91,2.78],[1.36,2.29],[1.51,4.9],[.89,5.03],[.73,4.27],[.17,4.36],[-.17,5.19],[-1.28,5.13],[-1.1,2.09],[-2.36,2.54],[-2.61,1.92],[-1.52,.25]]})
  ]);
  for (const c of coats) { c.points.forEach(Object.freeze); Object.freeze(c.points); }
  const clampVariants = Object.freeze(coats.flatMap((_, coat) => stops.flatMap((__, stop) =>
    [false, true].map(reverse => Object.freeze({coat, stop, reverse})))));
  function polygon(coat, stop, reverse) {
    return coats[coat].points.map(([x, y]) => [stops[stop] + (reverse ? -x : x), y]);
  }
  function inside(x, y, pts) {
    let inPoly = false;
    for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
      const [u, v] = pts[a], [s, t] = pts[b];
      if ((v > y) !== (t > y) && x < (s - u) * (y - v) / (t - v) + u) inPoly = !inPoly;
    }
    return inPoly;
  }
  // A real, small mark must fit fully inside fabric or outside its hem.
  // Five samples reject an ambiguous edge, rather than relying on the
  // centre of an illustrated circle that looks visibly half exposed.
  function fillFor(pts, p) {
    const [x, y] = p;
    const r = .135;
    return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].reduce((n,[dx,dy]) => n + Number(inside(x+dx,y+dy,pts)), 0);
  }
  function condition(e, c) {
    if (!c || !valid(c.coat) || !valid(c.stop)) return {blocked: [false,false,false], free: true, ready: false};
    const shape = polygon(c.coat, c.stop, c.reverse);
    const blocked = e.beams.map(a => fillFor(shape, a) === 5), free = fillFor(shape, e.catch) === 0;
    return {blocked, free, ready: blocked.every(Boolean) && free};
  }
  // Installations vary in where the three original observation tubes and
  // service hook were drilled. Authored data are just physical gaps.
  const slots = [
    [[-3.6,1.13],[0,2.22],[-1.2,4.18],[-3.2,4.82]],
    [[0,1.13],[-2,2.22],[-.8,4.18],[1.2,4.82]],
    [[-1.6,1.13],[2,2.22],[.8,4.18],[-1.2,4.82]],
    [[2,1.13],[0,2.22],[1.2,4.18],[3.2,4.82]],
    [[-3.6,1.13],[-.4,2.58],[-1.2,4.18],[-4.4,2.92]],
    [[-3.2,1.13],[-.4,2.58],[-1.2,4.18],[-3.2,4.82]],
    [[-1.6,1.13],[1.6,2.58],[.8,4.18],[-2.4,2.92]],
    [[-1.2,1.13],[1.6,2.58],[.8,4.18],[-1.2,4.82]],
    [[2.4,1.13],[.4,2.58],[1.2,4.18],[3.2,4.82]],
    [[2,1.13],[.4,2.58],[1.2,4.18],[4.4,2.92]],
    [[-3.6,1.13],[-.4,2.22],[-1.2,4.18],[-3.6,2.92]],
    [[-1.6,1.13],[1.6,2.22],[.8,4.18],[-1.6,2.92]],
    [[0,1.13],[-1.6,2.22],[-.8,4.18],[1.6,2.92]],
    [[2,1.13],[.4,2.22],[1.2,4.18],[3.6,2.92]]
  ];
  const installations = Object.freeze(slots.map(([a,b,c,k]) => Object.freeze({
    beams:Object.freeze([Object.freeze(a),Object.freeze(b),Object.freeze(c)]), catch:Object.freeze(k)
  })));
  function edition(seed) {
    const n = Number(seed);
    const i = Number.isFinite(n) ? ((Math.trunc(n) % installations.length) + installations.length) % installations.length : 0;
    return installations[i];
  }
  function linked(a,b) {
    return [[home,rack],[rack,glass],[rack,rail]].some(pair =>
      pair[0] === a && pair[1] === b || pair[0] === b && pair[1] === a);
  }
  const valid = n => Number.isInteger(n) && n >= 0 && n < 3;
  function init(e, raw={}) {
    if (!raw || typeof raw !== "object") raw = {};
    const coat = valid(raw.coat) ? raw.coat : -1;
    const s = {coat, stop:coat >= 0 && valid(raw.stop) ? raw.stop : -1,
      reverse:coat >= 0 && raw.reverse === true, latch:false, filed:false, tried:false};
    s.latch = raw.latch === true && condition(e,s).ready;
    s.filed = raw.filed === true && s.latch;
    s.tried = !s.filed && !s.latch && s.stop >= 0 && raw.tried === true;
    return s;
  }
  function act(e,s,room,verb,n) {
    if (!rooms.includes(room) || s.filed) return null;
    switch (verb) {
      case "take":
        if (room !== rack || !valid(n) || s.coat === n) return null;
        Object.assign(s,{coat:n,stop:-1,reverse:false,latch:false,tried:false});
        return "take";
      case "hang":
        if (room !== rail || !valid(n)) return null;
        if (s.coat < 0) return "coat-first";
        if (s.stop === n) return null;
        Object.assign(s,{stop:n,latch:false,tried:false});
        return "hang";
      case "flip":
        if (room !== rail || s.stop < 0) return null;
        Object.assign(s,{reverse:!s.reverse,latch:false,tried:false});
        return "flip";
      case "release":
        if (room !== rail || s.stop < 0 || s.latch) return null;
        if (!condition(e,s).free) return "covered";
        if (!condition(e,s).ready) {
          s.tried = true; return "seen";
        }
        s.latch = true; s.tried = false; return "release";
      case "collect":
        if (room !== rail || !s.latch || !condition(e,s).ready) return null;
        s.filed = true; return "collect";
      default:
        return null;
    }
  }
  return Object.freeze({home,rack,glass,rail,rooms,coats,stops,clampVariants,edition,installations,polygon,fillFor,condition,linked,init,act});
});
