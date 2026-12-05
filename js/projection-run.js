
/* The booth's 2.5D exposures. World units are one floor tile. */
const ProjectionRun = (() => {
  const W = 384, H = 216, center = H / 2, eye = .59, wallHeight = 1.14;
  const wideLens = .72, aimLens = .52, pulseDrop = .045, pulseRange = 7;
  const floorSteps = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const faultMotion = {
    crawler: { pace: 1.24, stride: 11, recovery: 1.15, recall: 2.6 },
    wraith: { pace: 1.01, stride: 6, recovery: 1.4, recall: 3.7 },
  };
  const enamel = new Uint8Array([163, 127, 81, 63, 53, 37, 181, 150, 96]);
  const shutterMetal = new Uint8Array([89, 109, 106, 142, 153, 139, 168, 120, 76]);
  const allLamps = 0b111;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const layout = s => PROJECTION_PLANS[s.circuit];
  const isFloor = (tile, shutterOpen) => tile === "." || (tile === "+" && shutterOpen);
  const lampNumbers = mask => [1, 2, 3].filter(number => mask & (1 << (number - 1)));
  const lampMask = (s, relays = layout(s).relays) => s.tuned.reduce((mask, tuned, i) =>
    tuned ? mask ^ relays[i].mask : mask, s.initialLamps);
  const ready = s => s.circuit === "return" ? lampMask(s) === allLamps : s.tuned.every(Boolean);

  function create(variant = Math.random, circuit = "signal", seed = 0) {
    const { start, faults, integrity, initialLamps, relays } = PROJECTION_PLANS[circuit];
    const places = faults.map(({ chance, positions }) => positions[variant() < chance ? 0 : 1]);
    const enemies = faults.map(({ kind, integrity }, i) => {
      const [x, y] = places[i];
      return { x, y, kind, integrity, phase: variant() * 5, hit: 0, down: 0, prep: 0, wait: .6 + variant() * .6, trail: null };
    });
    const returning = circuit === "return";
    return {
      circuit, player: { ...start }, enemies, tuned: relays.map(() => false), integrity,
      ...(returning ? { initialLamps: initialLamps[seed % initialLamps.length], shutter: 0 } : {}),
      status: "running", aiming: false, cooldown: 0, pulseFor: 0, impact: null, danger: 0, cue: null, feedbackFor: 0,
      dodgeFor: 0, dodgeCooldown: 0, dodgeX: 0, dodgeY: 0,
      message: returning ? "Check the starting lamps and the relay card before leaving the booth." : "Tune relay A and relay B, then find the exit lamp.",
    };
  }

  // Grid traversal reports the distance along the supplied ray. Camera rays
  // have a forward component of one so their depth needs no fish-eye correction.
  function ray(x, y, dx, dy, plan = PROJECTION_PLANS.signal.plan, shutterOpen = false) {
    let tx = Math.floor(x), ty = Math.floor(y);
    const sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1;
    const ix = Math.abs(1 / dx), iy = Math.abs(1 / dy);
    let nextX = (sx < 0 ? x - tx : tx + 1 - x) * ix;
    let nextY = (sy < 0 ? y - ty : ty + 1 - y) * iy;
    let opening;
    if (!Number.isFinite(nextX)) nextX = Infinity;
    if (!Number.isFinite(nextY)) nextY = Infinity;
    const hit = (depth, side, column, row, tile) => {
      const along = side === 0 ? y + depth * dy : x + depth * dx;
      return {depth, side, u: along - Math.floor(along), tx:column, ty:row, tile, opening,
        flip: side === 0 ? sx < 0 : sy > 0};
    };
    while (true) {
      // A diagonal step touches both side cells before entering its new
      // cell. Choosing Y on ties used to see through the same masonry
      // in one direction and hit it in the other.
      const tolerance=Number.EPSILON*8*Math.max(nextX,nextY,1);
      const corner=Number.isFinite(tolerance)&&Math.abs(nextX-nextY)<=tolerance;
      const side=nextX<nextY?0:1;
      const depth=Math.min(nextX,nextY);
      if(!Number.isFinite(depth))return {depth:Infinity,side:0,u:0,tx,ty,tile:undefined,opening,flip:false};
      if(corner) {
        const acrossX=plan[ty]?.[tx+sx], acrossY=plan[ty+sy]?.[tx];
        if(!isFloor(acrossX,shutterOpen))return hit(depth,0,tx+sx,ty,acrossX);
        if(!isFloor(acrossY,shutterOpen))return hit(depth,1,tx,ty+sy,acrossY);
        tx+=sx;ty+=sy;nextX+=ix;nextY+=iy;
      } else if (side === 0) { tx += sx; nextX += ix; }
      else { ty += sy; nextY += iy; }
      const tile = plan[ty]?.[tx];
      const floor = isFloor(tile, shutterOpen);
      if (!floor || tile === "+") {
        const edge=hit(depth,side,tx,ty,tile);
        if(!floor)return edge;
        opening ??= { depth, side, u:edge.u };
      }
    }
  }

  function sees(s, from, target) {
    const d = length(from, target);
    return d < .01 || ray(from.x, from.y, (target.x - from.x) / d,
      (target.y - from.y) / d, layout(s).plan, s.shutter === 1).depth >= d;
  }

  function walk(s, who, dx, dy, r) {
    const { plan } = layout(s);
    const shutterOpen = s.shutter === 1;
    const floorAt = (x, y) => isFloor(plan[Math.floor(y)]?.[Math.floor(x)], shutterOpen);
    const clear = (x, y) => floorAt(x - r, y - r) && floorAt(x - r, y + r)
      && floorAt(x + r, y - r) && floorAt(x + r, y + r);
    if (clear(who.x + dx, who.y)) who.x += dx;
    if (clear(who.x, who.y + dy)) who.y += dy;
  }

  function aim(player, target) {
    const dx = target.x - player.x, dy = target.y - player.y;
    const cos = Math.cos(player.angle), sin = Math.sin(player.angle);
    return { depth: dx * cos + dy * sin, side: dy * cos - dx * sin };
  }

  const floorIndex = (point, width) => Math.floor(point.y) * width + Math.floor(point.x);

  // The same grid routes a searching fault and limits which faults hear a pulse.
  function floorPaths(s, source, reach = Infinity) {
    const { plan } = layout(s);
    const width = plan[0].length;
    const open = s.shutter === 1;
    const origin = floorIndex(source, width);
    const steps = new Int16Array(width * plan.length).fill(-1);
    const queue = [[origin, 0]];
    steps[origin] = origin;
    for (let i = 0; i < queue.length; i++) {
      const [index, distance] = queue[i];
      if (distance >= reach) continue;
      const x = index % width, y = Math.floor(index / width);
      for (const [dx, dy] of floorSteps) {
        const next = (y + dy) * width + x + dx;
        if (steps[next] === -1 && isFloor(plan[y + dy]?.[x + dx], open)) {
          steps[next] = index;
          queue.push([next, distance + 1]);
        }
      }
    }
    return steps;
  }

  const spotsPlayer = (s, enemy) => length(s.player, enemy) < 7 && sees(s, enemy, s.player);

  function markCue(s, kind, enemy) {
    if (kind !== "strike" && (s.cue?.kind === "strike" || s.danger > 0)) return;
    const { depth, side } = aim(s.player, enemy);
    const direction = depth < -Math.abs(side) ? "behind you" : depth > Math.abs(side) ? "ahead"
      : side < 0 ? "to your left" : "to your right";
    const text = kind === "echo" ? "A scrape answers the pulse around the bend."
      : kind === "strike" ? `A fault braces to strike ${direction}.` : `A fault stirs ${direction}.`;
    s.cue = { kind, text, enemy, remaining: kind === "strike" ? .75 : 2.1 };
  }

  function remember(e, source, remaining) {
    e.trail = { x: source.x, y: source.y, remaining, route: null };
  }

  function hearPulse(s) {
    const listeners = s.enemies.filter(enemy => enemy.integrity && length(s.player, enemy) <= 5 && !spotsPlayer(s, enemy));
    if (!listeners.length) return;
    const width = layout(s).plan[0].length;
    const paths = floorPaths(s, s.player, 4);
    for (const enemy of listeners) {
      if (paths[floorIndex(enemy, width)] === -1) continue;
      if (!enemy.trail) markCue(s, "echo", enemy);
      remember(enemy, s.player, faultMotion[enemy.kind].recall);
    }
  }

  function pursue(s, enemy, target, dt, speedFactor = 1) {
    const remaining = length(enemy, target);
    if (remaining < .025) return;
    const { pace, stride } = faultMotion[enemy.kind];
    const speed = Math.min(remaining, pace * speedFactor * dt) / remaining;
    walk(s, enemy, (target.x - enemy.x) * speed, (target.y - enemy.y) * speed, .16);
    enemy.phase += dt * stride;
  }

  function search(s, enemy, dt) {
    const { trail } = enemy;
    const width = layout(s).plan[0].length;
    const index = floorIndex(enemy, width);
    if (index === floorIndex(trail, width)) {
      pursue(s, enemy, trail, dt, .72);
      return;
    }
    const open = s.shutter === 1;
    if (!trail.route || trail.open !== open) {
      trail.route = floorPaths(s, trail);
      trail.open = open;
    }
    const next = trail.route[index];
    if (next < 0) return;
    pursue(s, enemy, { x: next % width + .5, y: Math.floor(next / width) + .5 }, dt, .72);
  }

  function feedback(s, message) {
    s.message = message;
    s.feedbackFor = .95;
  }

  function tune(s, idx) {
    const relay = layout(s).relays[idx];
    if (s.circuit === "return") {
      s.tuned[idx] = !s.tuned[idx];
      const lights = lampNumbers(relay.mask).join(" and ");
      feedback(s, `Relay ${relay.label} flipped ${lights}. ${ready(s) ? "All three lamps are lit. The shutter is rising." : "Check which lamps are still out."}`);
      return ready(s) ? "shutter" : "tune";
    }
    s.tuned[idx] = true;
    feedback(s, ready(s) ? "Both relays tuned. The exit lamp is green." : "Relay " + relay.label + " is tuned.");
    return "tune";
  }

  function use(s) {
    if (s.status !== "running") return;
    const { relays, exit, shutter } = layout(s);
    const idx = relays.findIndex((relay, i) => (shutter || !s.tuned[i])
      && length(s.player, relay) < .96 && sees(s, s.player, relay));
    if (idx >= 0) return tune(s, idx);
    if (shutter) {
      if (ready(s)) feedback(s, "All three lamps are lit. Follow the corridor to the shutter.");
      else if (length(s.player, shutter) < 1.5) feedback(s, "The shutter needs all three lamps lit at the same time.");
      else feedback(s, "Step within reach of relay A, B or C and use Tune. The relay card shows what each one flips.");
      return;
    }
    if (ready(s)) feedback(s, "Both relays are tuned. Walk to the exit lamp.");
    else if (length(s.player, exit) < .9) feedback(s, "The exit needs both relays.");
    else feedback(s, "Move close to a relay or aim the projector and pulse.");
  }

  function pulse(s) {
    if (s.status !== "running" || s.cooldown > 0) return;
    const { player } = s;
    const { plan, relays, shutter } = layout(s);
    const dx = Math.cos(player.angle), dy = Math.sin(player.angle);
    s.cooldown = .46;
    s.pulseFor = .11;
    const wall = ray(player.x, player.y, dx, dy, plan, s.shutter === 1).depth;
    hearPulse(s);
    const targets = [...s.enemies.filter(enemy => enemy.integrity > 0),
      ...(shutter ? [] : relays.flatMap((relay, i) => s.tuned[i] ? [] : [{ ...relay, idx: i }]))];
    const hits = targets.map(target => ({ target, ...aim(player, target) })).filter(({ target, side, depth }) => {
      const radius = target.radius ?? CreatureArt.metrics[target.kind].radius;
      const hitHeight = eye - depth * pulseDrop;
      const withinHeight = target.idx === undefined ? hitHeight < CreatureArt.metrics[target.kind].height : hitHeight > .17;
      return depth > 0 && depth < Math.min(pulseRange, wall + .025) && Math.abs(side) < radius
        && withinHeight && sees(s, player, target);
    }).sort((a, b) => a.depth - b.depth);
    const distance = hits.length ? hits[0].depth : wall;
    const hit = hits[0]?.target;
    const stoppingPoint = Math.max(.05, distance - (hit ? .06 : .025));
    if (distance <= pulseRange) s.impact = { x: player.x + dx * stoppingPoint, y: player.y + dy * stoppingPoint,
      height: eye - distance * pulseDrop, remaining: .36, target: hit?.kind || (hit ? "relay" : "wall") };
    if (!hits.length) return "pulse";
    if (hit.idx !== undefined) return tune(s, hit.idx);
    hit.integrity--;
    hit.prep = 0;
    if (s.cue?.enemy === hit) s.cue = null;
    hit.hit = .2;
    hit.wait = .46;
    feedback(s, hit.integrity ? "The fault recoils." : "The fault drops out of the print.");
    return "hit";
  }

  function dodge(s, forward, strafe) {
    if (s.status !== "running" || s.dodgeCooldown > 0) return;
    const side = strafe || (forward ? 0 : 1);
    const norm = Math.hypot(forward, side);
    const cos = Math.cos(s.player.angle), sin = Math.sin(s.player.angle);
    s.dodgeX = (cos * forward - sin * side) / norm;
    s.dodgeY = (sin * forward + cos * side) / norm;
    s.dodgeFor = .21;
    s.dodgeCooldown = 1.15;
  }

  function step(s, dt, input) {
    if (s.status !== "running") return;
    dt = Math.min(.045, dt);
    const { player } = s;
    const { exit, shutter } = layout(s);
    const clear = ready(s);
    if (shutter) s.shutter = clamp(s.shutter + (clear ? 1.8 : -2.6) * dt, 0, 1);
    s.cooldown -= dt;
    s.pulseFor = Math.max(0, s.pulseFor - dt);
    s.feedbackFor = Math.max(0, s.feedbackFor - dt);
    if (s.impact && (s.impact.remaining -= dt) <= 0) s.impact = null;
    if (s.cue && (s.cue.remaining -= dt) <= 0) s.cue = null;
    s.danger = Math.max(0, s.danger - dt);
    s.dodgeCooldown = Math.max(0, s.dodgeCooldown - dt);
    player.angle = (player.angle + input.turn * 1.9 * dt + (input.look || 0)) % (Math.PI * 2);
    const cos = Math.cos(player.angle), sin = Math.sin(player.angle);
    if (input.dodge) dodge(s, input.forward, input.strafe);
    if (s.dodgeFor > 0) {
      const distance = 5.6 * Math.min(dt, s.dodgeFor);
      walk(s, player, s.dodgeX * distance, s.dodgeY * distance, .19);
      s.dodgeFor -= dt;
    } else {
      const speed = 2.25 * dt / Math.max(1, Math.hypot(input.forward, input.strafe));
      walk(s, player, (cos * input.forward - sin * input.strafe) * speed,
        (sin * input.forward + cos * input.strafe) * speed, .19);
    }

    if (clear && (!shutter || s.shutter === 1) && length(player, exit) <= .64 && sees(s, player, exit)) {
      s.status = "complete";
      s.message = shutter ? "The shutter clears. The contact frame reaches the splice." : "The exit holds. The test frame is clear.";
      return "complete";
    }

    let result;
    for (const e of s.enemies) {
      e.hit = Math.max(0, e.hit - dt);
      if (!e.integrity) {
        e.down = Math.min(1, e.down + dt * 2.2);
        continue;
      }
      const d = length(player, e);
      const visible = spotsPlayer(s, e);
      if (visible) {
        if (!e.trail) markCue(s, "notice", e);
        remember(e, player, faultMotion[e.kind].recall);
      } else if (e.trail && (e.trail.remaining -= dt) <= 0) e.trail = null;
      e.wait -= dt;
      if (e.prep > 0) {
        e.prep -= dt;
        if (e.prep <= 0) {
          e.wait = faultMotion[e.kind].recovery;
          if (d < .94 && visible && s.danger <= 0) {
            s.integrity--;
            s.danger = .64;
            s.cue = null;
            feedback(s, "The picture jolts. The fault got too close.");
            result = "hurt";
          }
        }
      } else if (visible && e.wait <= 0 && !e.hit) {
        if (d < .73) {
          e.prep = .41;
          markCue(s, "strike", e);
        } else pursue(s, e, player, dt);
      } else if (e.trail && e.wait <= 0 && !e.hit) {
        search(s, e, dt);
      } else {
        e.phase += dt * 2;
      }
    }
    if (s.integrity <= 0) {
      s.status = "failed";
      s.message = shutter ? "The fault ended the return exposure. Restart to restore the original lamp reading."
        : "The fault ended this exposure. Restart from the booth entrance.";
    }
    return result;
  }

  function texture(kind, palette) {
    const result = new Uint8Array(64 * 64 * 3);
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const grain = ((Math.imul(x + 41, 374761393) ^ Math.imul(y + kind * 13, 668265263)) >>> 24) % 17 - 8;
        const row = y >> 4;
        const brick = (x + (row % 2) * 16) & 31;
        const seam = kind < 3 ? y % 16 < 2 || brick < 2 : x < 2 || y < 2;
        const mark = ((x * 7 + y + 11) % 67 < 6) || (((x * 9) & 31) < 3 && y > 34);
        const moist = kind === 1 && mark ? -14 : 0;
        const bevel = (y % 16 === 2 || brick === 2) && kind < 3 ? 14 : 0;
        const tread = kind === 3 && ((x + y) & 15) < 2 && y > 4 ? 8 : 0;
        const rib = kind === 4 && (x % 16 < 3 || y > 58) ? -15 : 0;
        const shade = grain + bevel + moist + tread + rib + (seam ? -37 : 0) + (row % 2 ? -5 : 5);
        for (let c = 0; c < 3; c++) result[(y * 64 + x) * 3 + c] = clamp(palette[c] + shade, 0, 255);
      }
    }
    return result;
  }

  function bakeLights(plan, lamps, shutterOpen = false) {
    const resolution = 8;
    const width = plan[0].length * resolution;
    const height = plan.length * resolution;
    const values = new Float32Array(width * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (!isFloor(plan[Math.floor(y / resolution)][Math.floor(x / resolution)], shutterOpen)) continue;
        const wx = (x + .5) / resolution, wy = (y + .5) / resolution;
        let strength = 0;
        for (const [lx, ly] of lamps) {
          const dx = lx - wx, dy = ly - wy, d = Math.hypot(dx, dy);
          if (d > 2.6 || (d > .01 && ray(wx, wy, dx / d, dy / d, plan, shutterOpen).depth < d)) continue;
          strength = Math.max(strength, (2.6 - d) * .155);
        }
        values[y * width + x] = Math.round(strength * 32) / 32;
      }
    }
    return (x, y) => x >= 0 && x < width / resolution && y >= 0 && y < height / resolution
      ? values[Math.floor(y * resolution) * width + Math.floor(x * resolution)] : 0;
  }

  function makePainter(ctx, { plan, relays, exit, fixtures, palette, lights: lamps, shutter }) {
    const tex = palette.map((colors, i) => texture(i, colors));
    const roomLight = bakeLights(plan, lamps);
    const passageLight = shutter ? bakeLights(plan, lamps, true) : roomLight;
    const base = ctx.createImageData(W, H);
    const rgba = base.data;
    const z = new Float32Array(W);
    const gateDepth = new Float32Array(W);
    const gateEdge = new Int16Array(W);
    // Opaque spans written by each column. Keep the spans separate: the
    // wall of a distant room need not overlap a raised shutter's lintel.
    const wallStart = new Int16Array(W), wallEnd = new Int16Array(W);
    const gateStart = new Int16Array(W), gateEnd = new Int16Array(W);
    const vignette = new Float32Array(W);
    const beam = new Float32Array(W);
    for (let i = 0; i < rgba.length; i += 4) rgba[i + 3] = 255;
    for (let x = 0; x < W; x++) {
      const offAxis = ((x - W / 2) / (W / 2)) ** 2;
      vignette[x] = 1 - .32 * offAxis;
      beam[x] = Math.max(0, 1 - offAxis * 6);
    }
    const pixel = (i, sample, at, light) => {
      rgba[i] = 9 + sample[at] * light;
      rgba[i + 1] = 11 + sample[at + 1] * light;
      rgba[i + 2] = 12 + sample[at + 2] * light;
    };

    return (s, showPlan, reduced) => {
      const { player } = s;
      const lens = s.aiming ? aimLens : wideLens;
      const focal = W / (2 * lens);
      const clear = ready(s);
      const shutterOpen = s.shutter === 1;
      const pool = s.shutter > 0 ? passageLight : roomLight;
      const dx = Math.cos(player.angle), dy = Math.sin(player.angle);
      const lx = -dy * lens, ly = dx * lens;
      const flash = reduced ? 0 : s.pulseFor * 2.6;
      function faceLight(x, hit, rx, ry, distance) {
        // Wall cells themselves have no light samples. Read from the facing floor tile.
        const face = Math.max(0, hit.depth - .022);
        const local = pool(player.x + rx * face, player.y + ry * face) / (1 + distance * .22);
        return ((hit.side ? .69 : .88) / (1 + distance * .53) + local + flash * beam[x]) * vignette[x];
      }

      function wallColumn(x, hit, rx, ry) {
        const distance = Math.max(.07, hit.depth);
        const tile = (hit.tx * 3 + hit.ty * 7) % 9;
        const surface = tex[tile < 2 ? 2 : tile < 4 ? 1 : 0];
        const bottom = center + eye * focal / distance;
        const top = center - (wallHeight - eye) * focal / distance;
        const light = faceLight(x, hit, rx, ry, distance);
        const u = clamp(Math.floor((hit.flip ? 1 - hit.u : hit.u) * 64), 0, 63);
        const plate = u > 16 && u < 47 && fixtures.has(hit.tx + "," + hit.ty);
        const corner = Math.min(hit.u, 1 - hit.u);
        const end = hit.u < .5 ? -1 : 1;
        const endX = hit.tx + (hit.side ? end : 0), endY = hit.ty + (hit.side ? 0 : end);
        const turned = corner < .057 && isFloor(plan[endY]?.[endX], shutterOpen);
        const start = Math.max(0, Math.ceil(top));
        const stop = Math.min(H, Math.ceil(bottom));
        wallStart[x] = start;
        wallEnd[x] = stop;
        for (let y = start; y < stop; y++) {
          const v = clamp(Math.floor((y - top) / (bottom - top) * 64), 0, 63);
          const index = (y * W + x) * 4;
          if (plate && v > 11 && v < 21) {
            const inset = u > 20 && u < 43 && v > 13 && v < 19;
            const bar = inset && (u < 24 || u > 39 || v === 15 || v === 17);
            pixel(index, enamel, bar ? 6 : inset ? 3 : 0, light * (bar ? 1.55 : .99));
          } else {
            const trim = v > 54 ? .70 : v < 5 ? .74 : v === 53 ? 1.18 : 1;
            // An exposed stone corner catches light where a passage turns away.
            const bevel = turned && v > 5 && v < 54 ? (corner < .019 ? 1.63 : 1.16) : 1;
            pixel(index, surface, (v * 64 + u) * 3, light * trim * bevel);
          }
        }
      }

      function gateColumn(x, opening, rx, ry) {
        const distance = Math.max(.07, opening.depth);
        const height = wallHeight * focal / distance;
        const top = center - (wallHeight - eye) * focal / distance;
        const light = faceLight(x, opening, rx, ry, distance);
        const jamb = Math.min(opening.u, 1 - opening.u);
        const rail = jamb < .067;
        const lowerSlat = 1 - s.shutter;
        const edge = top + height * (rail ? 1 : Math.max(.082, lowerSlat));
        const stop = clamp(Math.ceil(edge), 0, H);
        // The raised slats roll behind the fixed lintel and the side guides remain in place.
        const start = Math.max(0, Math.ceil(top));
        gateStart[x] = start;
        gateEnd[x] = stop;
        for (let y = start; y < stop; y++) {
          const v = (y - top) / height;
          const slat = Math.floor((v + s.shutter) * 64) % 8;
          let color = slat === 1 ? 3 : 0;
          let shade = slat === 0 ? .46 : 1.03;
          if (rail || v < .082) {
            color = jamb < .018 || (v > .067 && v < .082) ? 3 : 6;
            shade = rail && jamb > .047 ? .58 : 1.12;
          } else if (lowerSlat - v < .02) {
            color = 3;
          }
          pixel((y * W + x) * 4, shutterMetal, color, light * shade);
        }
        gateDepth[x] = opening.depth;
        gateEdge[x] = rail ? H : stop;
      }

      for (let x = 0; x < W; x++) {
        const k = 2 * (x + .5) / W - 1;
        const rx = dx + lx * k, ry = dy + ly * k;
        const hit = ray(player.x, player.y, rx, ry, plan, shutterOpen);
        gateDepth[x] = Infinity;
        wallEnd[x] = gateEnd[x] = 0;
        const lowered = hit.tile === "+";
        const behind = lowered && s.shutter > 0 ? ray(player.x, player.y, rx, ry, plan, true) : hit;
        if (behind.tile !== "+") wallColumn(x, behind, rx, ry);
        z[x] = Math.max(.07, behind.depth);
        const opening = lowered ? hit : hit.opening;
        if (opening) gateColumn(x, opening, rx, ry);
      }

      // Paired floor and ceiling rays share a vanishing line.
      for (let y = 0; y < H; y++) {
        const floor = y >= center;
        const depth = focal * (floor ? eye : wallHeight - eye) / Math.abs(y - center + .5);
        const strideX = 2 * lx * depth / W, strideY = 2 * ly * depth / W;
        let xw = player.x + (dx - lx) * depth, yw = player.y + (dy - ly) * depth;
        const light = .50 / (1 + depth * .47);
        const surface = tex[floor ? 3 : 4];
        for (let x = 0; x < W; x++, xw += strideX, yw += strideY) {
          // Advance the world coordinates even when this sample is hidden.
          // The first exposed texel must stay on the original ray's path.
          if ((y >= wallStart[x] && y < wallEnd[x]) ||
              (y >= gateStart[x] && y < gateEnd[x])) continue;
          const at = (((Math.floor(yw * 64) & 63) * 64) + (Math.floor(xw * 64) & 63)) * 3;
          const local = pool(xw, yw) / (1 + depth * .26);
          pixel((y * W + x) * 4, surface, at, (light + local * (floor ? .78 : .96) + flash * beam[x] * .33) * vignette[x]);
        }
      }
      ctx.putImageData(base, 0, 0);

      const props = [...relays.map((relay, i) => ({ ...relay, lit: s.tuned[i], type: "relay" })),
        { ...exit, lit: clear && (!shutter || shutterOpen), type: "exit" },
        ...s.enemies.filter(enemy => enemy.down < 1)];
      if (s.impact) props.push({ ...s.impact, type: "impact" });
      const sprites = props.map(target => ({ target, ...aim(player, target) })).filter(p => p.depth > .12)
        .sort((a, b) => b.depth - a.depth);
      for (const { target, depth, side } of sprites) {
        const scale = focal / depth / 110;
        const x = W / 2 + side * focal / depth;
        const y = center + eye * focal / depth;
        const left = Math.max(0, Math.floor(x - 85 * scale));
        const right = Math.min(W, Math.ceil(x + 85 * scale));
        if (left >= right) continue;
        ctx.save();
        // Clip individual sprite columns to the same walls used for pulse hits.
        ctx.beginPath();
        for (let col = left; col < right; col++) {
          if (z[col] <= depth) continue;
          const top = gateDepth[col] < depth ? gateEdge[col] : 0;
          ctx.rect(col, top, 1, H - top);
        }
        ctx.clip();
        if (target.type === "impact") impactMark(ctx, target, x, y - target.height * focal / depth, reduced);
        else if (target.type) indicator(ctx, target, x, y, scale);
        else {
          const strike = target.prep > 0;
          CreatureArt.canvas(ctx, target.kind, x, y, scale, {
            phase: reduced ? 0 : target.phase, hit: target.hit / .2, down: reduced && target.down ? .94 : target.down,
            lunge: strike ? reduced ? .64 : 1 - target.prep / .41 : 0,
            strike, light: Math.min(1, .59 + .36 / (1 + depth * .55) + pool(target.x, target.y) * .38),
          });
        }
        ctx.restore();
      }

      instrument(ctx, s, reduced, center + Math.round(focal * pulseDrop));
      if (showPlan) circuit(ctx, s, clear);
      if (s.status === "failed") {
        ctx.fillStyle = "rgba(20,10,13,.79)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#e3ae96";
        ctx.textAlign = "center";
        ctx.font = "bold 23px monospace";
        ctx.fillText("SIGNAL LOST", W / 2, H / 2);
        ctx.textAlign = "start";
      }
    };
  }

  function impactMark(ctx, impact, x, y, reduced) {
    const fade = impact.remaining / .36;
    const reach = reduced ? 3 : 3 + (1 - fade) * 8;
    ctx.globalAlpha = reduced ? .85 : fade;
    ctx.strokeStyle = impact.target === "wall" ? "#e6bb80" : "#f6e7a9";
    ctx.beginPath();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [.7, .7], [-.7, .7]]) {
      ctx.moveTo(x + dx * 2, y + dy * 2);
      ctx.lineTo(x + dx * reach, y + dy * reach);
    }
    ctx.stroke();
  }

  function indicator(ctx, target, x, y, scale) {
    const border = target.lit ? "#91b29b" : "#b68c66";
    const led = target.lit ? "#d2ecd2" : "#edbd7e";
    const gate = target.type === "exit";
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#222622";
    ctx.fillRect(gate ? -39 : -18, gate ? -111 : -62, gate ? 78 : 36, gate ? 111 : 46);
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.strokeRect(gate ? -36 : -16, gate ? -108 : -60, gate ? 72 : 32, gate ? 108 : 42);
    if (!gate) {
      ctx.fillStyle = "#202521";
      ctx.fillRect(-4, -23, 8, 22);
      ctx.fillRect(-15, -4, 30, 5);
    }
    ctx.fillStyle = led;
    ctx.fillRect(-8, gate ? -103 : -53, 16, 5);
    ctx.font = gate ? "12px monospace" : "bold 16px monospace";
    ctx.textAlign = "center";
    ctx.fillText(gate ? "EXIT" : target.label, 0, gate ? -85 : -28);
    if (target.mask) {
      for (const number of lampNumbers(target.mask)) ctx.fillRect(-13 + number * 7, -19, 5, 3);
    }
    ctx.restore();
  }

  function instrument(ctx, s, reduced, reticleY) {
    const firing = s.pulseFor > 0;
    ctx.save();
    ctx.translate(0, firing && !reduced ? 5 : 0);
    const panel = (color, points) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (const [i, [x, y]] of points.entries()) i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      ctx.closePath();
      ctx.fill();
    };
    panel("#151816", [[295,216],[307,181],[335,166],[366,169],[383,185],[384,216]]);
    panel("#5c584a", [[312,188],[338,172],[364,175],[378,190],[364,204],[332,205]]);
    panel("#2d3631", [[331,181],[359,179],[367,187],[354,195],[330,193]]);
    panel(firing ? "#e7d4af" : s.cooldown > 0 ? "#836b48" : "#a5bb8a", [[334,184],[358,182],[362,186],[355,190],[332,189]]);
    const charge = 1 - clamp(s.cooldown / .46, 0, 1);
    ctx.fillStyle = "#38392e";
    ctx.fillRect(339, 198, 22, 3);
    ctx.fillStyle = "#b8bd87";
    ctx.fillRect(339, 198, Math.floor(22 * charge), 3);
    ctx.restore();
    ctx.fillStyle = s.cooldown > 0 ? "#a28e75" : s.aiming ? "#fff2c9" : "#eee0bb";
    const mark = s.aiming ? 5 : 3;
    ctx.fillRect(W / 2 - mark - 2, reticleY, mark, 1);
    ctx.fillRect(W / 2 + 3, reticleY, mark, 1);
    ctx.fillRect(W / 2, reticleY - mark, 1, mark);
    ctx.fillRect(W / 2, reticleY + 2, 1, mark);
  }

  function circuit(ctx, s, clear) {
    const { plan, relays, exit, shutter } = layout(s);
    const x = W - 83, y = 8, unit = Math.min(4.8, 73 / plan[0].length, 54 / plan.length);
    ctx.fillStyle = "rgba(12,15,14,.88)";
    ctx.fillRect(x - 3, y - 3, 78, 60);
    for (const [r, row] of plan.entries()) {
      for (let c = 0; c < row.length; c++) {
        ctx.fillStyle = row[c] === "+" && s.shutter < 1 ? "#c59360" : row[c] === "#" ? "#252b29" : "#5a6053";
        ctx.fillRect(x + c * unit, y + r * unit, unit, unit);
      }
    }
    ctx.fillStyle = clear ? "#b4d0ae" : "#bd8f69";
    ctx.fillRect(x + exit.x * unit - 2, y + exit.y * unit - 2, 4, 4);
    relays.forEach((relay, i) => {
      ctx.fillStyle = s.tuned[i] ? "#b4d0ae" : "#ebba7d";
      ctx.fillRect(x + relay.x * unit - 2, y + relay.y * unit - 2, 4, 4);
      if (shutter) {
        ctx.font = "bold 7px monospace";
        ctx.fillText(relay.label, x + relay.x * unit + 3, y + relay.y * unit + 1);
      }
    });
    ctx.fillStyle = "#f0e2c0";
    const px = x + s.player.x * unit, py = y + s.player.y * unit;
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f0e2c0";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(s.player.angle) * 5, py + Math.sin(s.player.angle) * 5);
    ctx.stroke();
  }

  const keys = {
    KeyW: "forward", ArrowUp: "forward", KeyS: "back", ArrowDown: "back",
    KeyA: "strafeleft", KeyD: "straferight", ArrowLeft: "left", ArrowRight: "right",
    KeyQ: "left", KeyR: "right", Space: "pulse", KeyE: "use", ShiftLeft: "dodge", ShiftRight: "dodge",
  };

  function open(circuitId = "signal") {
    const route = PROJECTION_PLANS[circuitId];
    const returning = !!route.shutter;
    const body = document.createElement("div");
    body.className = "signal-run";
    body.dataset.signalCircuit = circuitId;
    body.innerHTML = `
      <p>${route.instruction}${returning ? `<span class="signal-wiring">${route.relays.map(relay =>
        `${relay.label} flips ${lampNumbers(relay.mask).join(" + ")}`).join(" · ")}</span>` : ""}</p>
      <div class="signal-status">
        <span data-integrity></span>${returning ? `<div class="signal-lamps" aria-label="Return lamps">
          ${[1, 2, 3].map(i => `<span data-return-lamp="${i}"></span>`).join("")}</div>` : '<span data-relays></span>'}<span data-dodge></span>
        <label><input type="checkbox" data-plan checked> Circuit plan</label>
      </div>
      <canvas width="${W}" height="${H}" tabindex="0" aria-label="First-person ${returning ? "return circuit" : "signal test"}"></canvas>
      <p class="signal-message" role="status"></p>
      <div class="signal-controls" aria-label="Signal test controls">
        ${[["forward","Forward"],["back","Back"],["left","Turn left"],["right","Turn right"],["use","Tune"],["pulse","Pulse"],["dodge","Dodge"]]
          .map(([name, label]) => `<button class="btn small" data-control="${name}" type="button">${label}</button>`).join("")}
        <button class="btn small" data-retry hidden type="button">Restart test</button>
        ${returning ? '<button class="btn small primary" data-finish-return hidden type="button">Return to the booth</button>' : ""}
      </div>
      <p class="dim signal-keyboard">WASD moves, arrows or drag turn. E tunes, Shift dodges. Left click or Space pulses. Hold right click to aim.</p>`;
    const canvas = body.querySelector("canvas");
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      Popups.open({ title: route.title, bodyHTML: "<p>The projector needs a browser with Canvas support. The frame selector is still available.</p>" });
      return;
    }
    const paint = makePainter(ctx, route);
    const reduce = Settings.get("reducedMotion");
    const buttons = body.querySelectorAll("[data-control]");
    const shotButton = body.querySelector('[data-control="pulse"]');
    const retry = body.querySelector("[data-retry]");
    const finish = body.querySelector("[data-finish-return]");
    const planBox = body.querySelector("[data-plan]");
    const integrity = body.querySelector("[data-integrity]");
    const relayCount = body.querySelector("[data-relays]");
    const lamps = body.querySelectorAll("[data-return-lamp]");
    const dodgeStatus = body.querySelector("[data-dodge]");
    const message = body.querySelector(".signal-message");
    const keyHeld = new Set(), touchHeld = new Map();
    const listeners = new AbortController();
    const { signal } = listeners;
    const opts = { signal };
    const seed = Number(State.get().counts?.code) || 0;
    const newRun = () => window.__WALKTHROUGH__ ? create(() => .1, circuitId) : create(Math.random, circuitId, seed);
    let s = newRun(), raf = 0, last = 0, lastPaint = 0, look = 0, started = false, lastCue = null;
    let mouseDrag = null, aimX = null, touchDrag = null;
    if (window.__QA__) body.signalSnapshot = () => structuredClone(returning ? { ...s, lamps: lampMask(s) } : s);
    const handle = Popups.open({ title: route.title, bodyEl: body, className: "signal-panel",
      onClose() { cancelAnimationFrame(raf); listeners.abort(); } });
    const held = name => [...keyHeld].some(key => keys[key] === name) || [...touchHeld.values()].includes(name);
    const axis = (a, b) => Number(held(a)) - Number(held(b));
    const quickDodge = () => dodge(s, axis("forward", "back"), axis("straferight", "strafeleft"));

    function audio(type) {
      if (type === "tune" || type === "complete") AudioM.unlock();
      if (type === "shutter") AudioM.creakDoor();
      if (type === "hit" || type === "pulse") AudioM.signalPulse();
      if (type === "hurt") AudioM.woodCatch();
    }

    function fire() {
      s.player.angle = (s.player.angle + look) % (Math.PI * 2);
      look = 0;
      audio(pulse(s));
    }

    function releaseAim() {
      aimX = null;
      s.aiming = false;
    }

    function releaseInput() {
      keyHeld.clear();
      touchHeld.clear();
      mouseDrag = touchDrag = null;
      look = 0;
      releaseAim();
    }

    const beginDrag = x => ({ start: x, x, turned: false });
    function drag(gesture, x) {
      if (!gesture.turned && Math.abs(x - gesture.start) < 5) return;
      look += (x - gesture.x) * .008;
      gesture.turned = true;
      gesture.x = x;
    }

    function onStep(event) {
      if (event === "complete" && !State.flag(route.flag)) {
        State.setFlag(route.flag);
        State.setCheckpoint(route.checkpoint);
        Game.refreshHUD();
        Rooms.render();
      }
      audio(event);
      if (s.cue && s.cue !== lastCue) {
        lastCue = s.cue;
        if (s.cue.kind === "strike") AudioM.woodCatch();
        else AudioM.flicker();
      }
    }

    function show() {
      integrity.textContent = "Signal " + s.integrity + "/" + route.integrity;
      if (returning) {
        const lit = lampMask(s);
        lamps.forEach((lamp, i) => {
          const active = !!(lit & (1 << i));
          const label = `${i + 1} ${active ? "on" : "off"}`;
          if (lamp.textContent !== label) {
            lamp.textContent = label;
            lamp.dataset.lit = String(active);
          }
        });
        finish.hidden = s.status !== "complete";
      } else relayCount.textContent = "Relays " + s.tuned.filter(Boolean).length + "/2";
      dodgeStatus.textContent = s.dodgeCooldown > 0 ? "Dodge recovering" : "Dodge ready";
      const showCue = s.cue && s.status === "running" && (s.feedbackFor === 0 || s.cue.kind === "strike");
      const caption = showCue ? s.cue.text : s.message;
      if (message.textContent !== caption) message.textContent = caption;
      body.dataset.runState = s.status;
      body.dataset.aiming = String(s.aiming);
      canvas.classList.toggle("signal-damage", s.danger > 0 && !reduce);
      shotButton.classList.toggle("signal-charge", s.cooldown > 0);
      retry.hidden = s.status !== "failed";
      for (const button of buttons) button.disabled = s.status !== "running";
    }

    function loop(now) {
      if (Popups.top() === handle) {
        const event = started && step(s, last ? (now - last) / 1000 : 0, {
          forward: axis("forward", "back"), strafe: axis("straferight", "strafeleft"),
          turn: axis("right", "left"), dodge: held("dodge"), look,
        });
        look = 0;
        onStep(event);
        if (held("pulse")) fire();
        if (s.aiming && s.status !== "running") releaseAim();
        if (now - lastPaint >= 29) {
          show();
          paint(s, planBox.checked, reduce);
          lastPaint = now;
        }
      }
      last = now;
      raf = requestAnimationFrame(loop);
    }

    function keydown(event) {
      const name = keys[event.code];
      if (!name || Popups.top() !== handle || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.code === "Space" && ["INPUT", "BUTTON"].includes(event.target.tagName)) return;
      event.preventDefault();
      event.stopPropagation();
      started = true;
      if (name === "use" && !event.repeat) audio(use(s));
      if (name === "pulse" && !event.repeat) fire();
      if (name === "dodge" && !event.repeat) quickDodge();
      keyHeld.add(event.code);
    }
    window.addEventListener("keydown", keydown, { capture: true, signal });
    window.addEventListener("keyup", e => keyHeld.delete(e.code), opts);
    window.addEventListener("blur", releaseInput, opts);
    document.addEventListener("visibilitychange", () => { if (document.hidden) releaseInput(); }, opts);

    // Mouse events report a second button press even when another button is held.
    body.addEventListener("contextmenu", event => event.preventDefault(), opts);
    canvas.addEventListener("mousedown", event => {
      if (s.status !== "running" || (event.button !== 0 && event.button !== 2)) return;
      event.preventDefault();
      canvas.focus({ preventScroll: true });
      started = true;
      if (event.button === 2) {
        mouseDrag = null;
        aimX = event.clientX;
        s.aiming = true;
      } else if (s.aiming) fire();
      else mouseDrag = beginDrag(event.clientX);
    }, opts);
    window.addEventListener("mousemove", event => {
      if (aimX !== null) {
        if (!(event.buttons & 2)) releaseAim();
        else {
          look += (event.clientX - aimX) * .008 * aimLens / wideLens;
          aimX = event.clientX;
        }
      } else if (mouseDrag) {
        if (event.buttons & 1) drag(mouseDrag, event.clientX);
        else mouseDrag = null;
      }
    }, opts);
    window.addEventListener("mouseup", event => {
      if (event.button === 2) releaseAim();
      if (event.button !== 0 || !mouseDrag) return;
      const shouldFire = !mouseDrag.turned && Popups.top() === handle;
      mouseDrag = null;
      if (shouldFire) fire();
    }, opts);

    canvas.addEventListener("pointerdown", event => {
      if (event.pointerType === "mouse" || event.button !== 0 || touchDrag || s.status !== "running") return;
      event.preventDefault();
      started = true;
      touchDrag = { ...beginDrag(event.clientX), id: event.pointerId };
      canvas.setPointerCapture(event.pointerId);
    }, opts);
    canvas.addEventListener("pointermove", event => {
      if (event.pointerId === touchDrag?.id) drag(touchDrag, event.clientX);
    }, opts);
    canvas.addEventListener("pointerup", event => {
      if (event.pointerId !== touchDrag?.id) return;
      const shouldFire = !touchDrag.turned && Popups.top() === handle;
      touchDrag = null;
      if (shouldFire) fire();
    }, opts);
    canvas.addEventListener("lostpointercapture", event => {
      if (event.pointerId === touchDrag?.id) touchDrag = null;
    }, opts);
    for (const button of buttons) {
      const name = button.dataset.control;
      button.addEventListener("pointerdown", e => {
        if (e.button !== 0) return;
        e.preventDefault();
        started = true;
        button.setPointerCapture(e.pointerId);
        if (name === "use") audio(use(s));
        else touchHeld.set(e.pointerId, name);
        if (name === "pulse") fire();
        if (name === "dodge") quickDodge();
      }, opts);
      for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
        button.addEventListener(event, e => touchHeld.delete(e.pointerId), opts);
      }
      button.addEventListener("click", e => {
        if (e.detail) return;
        started = true;
        if (name === "use") audio(use(s));
        else if (name === "pulse") fire();
        else onStep(step(s, .045, {
          forward: Number(name === "forward") - Number(name === "back"),
          turn: Number(name === "right") - Number(name === "left"), strafe: 0, dodge: name === "dodge",
        }));
      }, opts);
    }
    retry.addEventListener("click", () => {
      s = newRun();
      started = false;
      releaseInput();
      canvas.focus({ preventScroll: true });
    }, opts);
    finish?.addEventListener("click", () => Popups.close(handle), opts);

    canvas.focus({ preventScroll: true });
    show();
    raf = requestAnimationFrame(loop);
  }

  return { open, create, ray, step, pulse, use };
})();
