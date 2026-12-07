/* House 17: fictional stalker movement, camera visibility and acoustic memory.
   Coordinate units are arbitrary but must match the renderer/collision system. */
"use strict";

const EntityAI = (() => {
  const empty = { x: 0, y: 0, z: 0 };
  const good = p => p && [p.x, p.y, p.z].every(Number.isFinite);
  const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
  const mul = (p, s) => ({ x: p.x * s, y: p.y * s, z: p.z * s });
  const dot = (a, b) => a.x*b.x + a.y*b.y + a.z*b.z;
  const cross = (a, b) => ({ x: a.y*b.z - a.z*b.y, y: a.z*b.x - a.x*b.z, z: a.x*b.y - a.y*b.x });
  const length = p => Math.hypot(p.x, p.y, p.z);
  const unit = p => good(p) && length(p) > 1e-10 ? mul(p, 1 / length(p)) : null;

  // Full vertical FOV in radians. Aspect ratio defines the independent horizontal FOV.
  function inFrustum(position, camera) {
    if (!good(position) || !good(camera?.position)) return false;
    const forward = unit(camera.forward);
    const upHint = unit(camera.up ?? { x: 0, y: 1, z: 0 });
    if (!forward || !upHint) return false;
    const right = unit(cross(forward, upHint));
    if (!right) return false;
    const up = cross(right, forward);
    const fovY = camera.fovY;
    const aspect = camera.aspect;
    if (!(fovY > 0 && fovY < Math.PI && aspect > 0 && Number.isFinite(aspect))) return false;
    const relative = sub(position, camera.position);
    const depth = dot(relative, forward);
    if (depth < Math.max(0.00001, camera.near ?? 0.01) || depth > (camera.far ?? Infinity)) return false;
    const vertical = depth * Math.tan(fovY / 2);
    return Math.abs(dot(relative, up)) <= vertical && Math.abs(dot(relative, right)) <= vertical * aspect;
  }

  function inLight(position, camera, flashlight, sight) {
    if (!flashlight?.enabled) return false;
    const origin = flashlight.origin ?? camera.position;
    const axis = unit(flashlight.forward ?? camera.forward);
    if (!good(origin) || !axis || !(flashlight.range > 0) ||
        !(flashlight.halfAngle > 0 && flashlight.halfAngle < Math.PI / 2)) return false;
    const relative = sub(position, origin);
    const distance = length(relative);
    return distance <= flashlight.range && (distance < 1e-6 ||
      dot(axis, relative) / distance >= Math.cos(flashlight.halfAngle)) && sight(origin, position);
  }

  // neighbors(room) may return IDs or { room, attenuation } records. Sealed doors
  // should be omitted. Return the strongest path and its first doorway.
  function acousticPath(origin, target, neighbors) {
    if (origin === target) return { signal: 1, next: null };
    if (!origin || !target || typeof neighbors !== "function") return null;
    const queue = [{ room: origin, signal: 1, next: null }];
    const best = new Map();
    while (queue.length && best.size < 512) {
      queue.sort((a, b) => b.signal - a.signal);
      const state = queue.shift();
      if (best.has(state.room)) continue;
      if (state.room === target) return state;
      best.set(state.room, state.signal);
      for (const edge of neighbors(state.room) ?? []) {
        const room = typeof edge === "string" ? edge : edge.room;
        const attenuation = typeof edge === "string" ? 0.65 : edge.attenuation;
        if (!room || best.has(room) || !(attenuation > 0 && attenuation <= 1)) continue;
        queue.push({ room, signal: state.signal * attenuation, next: state.next ?? room });
      }
    }
    return null;
  }

  return class EntityAI {
    constructor({ position = empty, room = null, speed = 4, hearingRadius = 14, memorySeconds = 12, unseenPace = null, perception = "sight-and-sound" } = {}) {
      if (!good(position) || !Number.isFinite(speed) || speed <= 0 || !Number.isFinite(hearingRadius) ||
          hearingRadius <= 0 || !Number.isFinite(memorySeconds) || memorySeconds <= 0) {
        throw new TypeError("Invalid entity tuning");
      }
      if (!["sight-and-sound", "sound-only"].includes(perception)) throw new TypeError("Invalid entity perception");
      this.perception = perception;
      this.position = { ...position };
      this.room = room;
      this.speed = speed;
      if (unseenPace != null && (![unseenPace.creep, unseenPace.delay, unseenPace.ramp].every(Number.isFinite) ||
          unseenPace.creep <= 0 || unseenPace.creep >= 1 || unseenPace.delay < 0 || unseenPace.ramp <= 0)) {
        throw new TypeError("Invalid stalking pace");
      }
      this.unseenPace = unseenPace ? { ...unseenPace } : null;
      this.unseenSeconds = 0;
      this.pace = "still";
      this.hearingRadius = hearingRadius;
      this.memorySeconds = memorySeconds;
      this.time = 0;
      this.frozen = false;
      this.threat = false;
      this.target = null;
      this.noises = [];
    }

    hear({ position, room = this.room, kind = "sound", loudness = 1 } = {}) {
      if (!good(position) || !Number.isFinite(loudness) || loudness <= 0) return false;
      this.noises.push({ position: { ...position }, room, kind, loudness: Math.min(4, loudness) });
      if (this.noises.length > 32) this.noises.shift();
      return true;
    }

    update(seconds, world = {}) {
      const dt = Number.isFinite(seconds) ? Math.max(0, Math.min(seconds, 0.25)) : 0;
      this.time += dt;
      const { camera, flashlight, neighbors, positionForRoom } = world;
      const sight = world.hasLineOfSight ?? (() => false);
      const player = world.player ?? (camera && { position: camera.position, room: this.room });
      const litInView = point => inFrustum(point, camera) &&
        sight(camera.position, point) && inLight(point, camera, flashlight, sight);
      const observed = () => {
        if (this.perception === "sound-only" || !good(camera?.position) || !flashlight?.enabled) return false;
        if (litInView(this.position)) return true;
        // A 3D adapter can sample the visible body rather than freezing only
        // on its origin. Every point must independently pass FOV, light,
        // and the same solid scene visibility check.
        if (world.observationPoints?.(this.position, camera)?.some(litInView)) return true;
        return flashlight.enabled === true && world.reflectsObservation?.(this.position, camera, flashlight) === true;
      };
      this.frozen = !!observed();
      if(this.frozen) this.unseenSeconds=0;

      const canSeePlayer = this.perception !== "sound-only" && good(player?.position) && sight(this.position, player.position);
      if (canSeePlayer) {
        this.target = { position: { ...player.position }, room: player.room ?? this.room, kind: "last-seen",
          strength: 0, expires: this.time + this.memorySeconds };
      } else {
        let strongest = null;
        for (const noise of this.noises) {
          const path = acousticPath(this.room, noise.room, neighbors);
          const distance = length(sub(noise.position, this.position));
          const strength = path ? noise.loudness * path.signal / (1 + distance / this.hearingRadius) : 0;
          if (distance <= this.hearingRadius * noise.loudness && strength >= 0.08 &&
              (!strongest || strength >= strongest.strength)) strongest = { ...noise, strength, expires: this.time + this.memorySeconds };
        }
        if (strongest && (this.perception !== "sound-only" || !this.target ||
            this.target.expires <= this.time || strongest.strength >= this.target.strength)) this.target = strongest;
      }
      this.noises = [];

      if (this.target?.expires <= this.time) this.target = null;
      if(!this.target) this.unseenSeconds=0;
      if (!this.frozen && this.target && dt > 0) {
        const profile=this.unseenPace,start=this.unseenSeconds;
        if(profile)this.unseenSeconds=Math.min(profile.delay+profile.ramp,start+dt);
        const route = acousticPath(this.room, this.target.room, neighbors);
        let toward = this.target.position;
        if (this.target.room !== this.room) {
          toward = route && positionForRoom?.(route.next, this.room);
          if (!good(toward)) return this.snapshot(camera);
        }
        if(world.waypoint){const next=world.waypoint(this.position,toward);if(good(next))toward=next;}
        // Small substeps reduce crossing collision/freeze boundaries on slow frames.
        const steps = Math.ceil(dt / 0.025);
        for (let i = 0; i < steps; i++) {
          const delta = sub(toward, this.position), distance = length(delta);
          if (distance <= 0.00001) break;
          const elapsed=start+(i+.5)*dt/steps;
          const progress=profile?Math.max(0,Math.min(1,(elapsed-profile.delay)/profile.ramp)):1;
          const stride=profile?profile.creep+(1-profile.creep)*progress:1;
          const proposal = add(this.position, mul(delta, Math.min(1, this.speed * stride * dt / steps / distance)));
          // The adapter owns world collision and room transitions. False means blocked.
          const resolved = world.nextPosition ? world.nextPosition(proposal, this.position, this.room) : proposal;
          if (!resolved || !good(resolved.position ?? resolved)) break;
          this.position = { ...(resolved.position ?? resolved) };
          this.room = resolved.room ?? this.room;
          if (observed()) { this.frozen = true; this.unseenSeconds=0; break; }
          if (route?.next === this.room) break;
        }
        if (!canSeePlayer && this.room === this.target.room && length(sub(this.target.position, this.position)) < 0.0001) {
          this.target = null;
        }
      }
      return this.snapshot(camera);
    }

    snapshot(camera) {
      const offscreen = good(camera?.position) && !inFrustum(this.position, camera);
      this.threat = !!(offscreen && !this.frozen && this.target && length(sub(this.position, camera.position)) < 4);
      const p=this.unseenPace;
      this.pace=this.frozen?"frozen":!this.target?"still":!p?"pursuit":
        this.unseenSeconds<=p.delay?"creep":this.unseenSeconds<p.delay+p.ramp?"quickening":"pursuit";
      return { position: { ...this.position }, room: this.room, frozen: this.frozen, pace:this.pace,
        target: this.target?.kind ?? null, heartbeat: this.threat };
    }

    static inFrustum(position, camera) { return inFrustum(position, camera); }
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = EntityAI;
