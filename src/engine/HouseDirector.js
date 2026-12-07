/* House 17: atomic fictional room-graph shifts. No DOM or clock dependency. */
"use strict";

class HouseDirector {
  constructor({ rooms, edges, start, exit, critical, items = [] }) {
    const roomIds = rooms.map(room => typeof room === "string" ? room : room.id);
    if (roomIds.some(id => typeof id !== "string" || !id) || new Set(roomIds).size !== roomIds.length) {
      throw new TypeError("Room IDs must be nonempty and unique");
    }
    this.rooms = new Set(roomIds);
    this.authoredRooms = new Set(roomIds);
    if (!this.rooms.has(start) || !this.rooms.has(exit)) throw new TypeError("Unknown start or exit");
    this.start = start;
    this.exit = exit;
    this.edges = new Map();
    this.critical = new Map();
    this.voids = new Map();
    this.revision = 0;
    for (const item of critical ?? items.filter(item => item.critical)) {
      if (!item.id || !this.rooms.has(item.room) || this.critical.has(item.id)) {
        throw new TypeError("Invalid critical item or room");
      }
      this.critical.set(item.id, item.room);
    }
    for (const edge of edges) this.addEdge(this.edges, this.rooms, edge);
    const available = this.reachable(this.start);
    if (!available.has(exit) || [...this.critical.values()].some(room => !available.has(room))) {
      throw new TypeError("The initial topology is disconnected");
    }
  }

  addEdge(map, rooms, edge) {
    const { id, from, to, requires = [], oneWay = false } = edge;
    if (typeof id !== "string" || !id || map.has(id) || !rooms.has(from) || !rooms.has(to) || from === to ||
        !Array.isArray(requires) || requires.some(key => typeof key !== "string")) {
      throw new TypeError("Invalid edge: " + id);
    }
    map.set(id, Object.freeze({ id, from, to, oneWay: !!oneWay, requires: Object.freeze(requires.slice()) }));
  }

  // Omit solved for an optimistic topology check. Supply it for current-stage access.
  reachable(room, solved, map = this.edges) {
    const accessible = new Set([room]);
    const queue = [room];
    const flags = solved === undefined ? null : new Set(solved);
    const neighbors = new Map();
    const link = (from, to) => {
      if (!neighbors.has(from)) neighbors.set(from, []);
      neighbors.get(from).push(to);
    };
    for (const edge of map.values()) {
      if (flags && !edge.requires.every(key => flags.has(key))) continue;
      link(edge.from, edge.to);
      if (!edge.oneWay) link(edge.to, edge.from);
    }
    for (let i = 0; i < queue.length; i++) {
      for (const next of neighbors.get(queue[i]) ?? []) {
        if (!accessible.has(next)) { accessible.add(next); queue.push(next); }
      }
    }
    return accessible;
  }

  // Reverse traversal finds every room that can reach either the current
  // anchor or the exit. Unlike traversing from the player, it cannot mistake
  // a one-way branch mouth for a viable return.
  retreatSet(playerRoom, solved, edges) {
    const open = solved === undefined ? null : new Set(solved);
    const parents = new Map();
    const backLink = (from,to) => {
      if (!parents.has(to)) parents.set(to, []);
      parents.get(to).push(from);
    };
    for (const edge of edges.values()) {
      if (open && !edge.requires.every(key => open.has(key))) continue;
      backLink(edge.from, edge.to);
      if (!edge.oneWay) backLink(edge.to, edge.from);
    }
    const safe = new Set([playerRoom, this.exit]), queue = [...safe];
    for (let i=0; i<queue.length; i++) for (const prior of parents.get(queue[i]) ?? []) {
      if (!safe.has(prior)) { safe.add(prior); queue.push(prior); }
    }
    return safe;
  }

  // Make no assumptions about scripted endings or room-local puzzle side
  // effects. For a shift, defend routes it newly offers or changes.
  losesRetreat(playerRoom, solved, after, edges, requireNew) {
    const safe = this.retreatSet(playerRoom, solved, edges);
    const stranded = [...after].filter(room => !safe.has(room));
    if (!stranded.length) return false;
    const before = this.reachable(playerRoom, solved);
    const wasSafe = this.retreatSet(playerRoom, solved, this.edges);
    return stranded.some(room => before.has(room) ? wasSafe.has(room) : requireNew);
  }

  // Pass preservedRooms to protect currently needed clues or unlock mechanisms, in
  // addition to the critical inventory and exit. Model checks aren't a complete
  // game solvability proof: doors can have arbitrary script conditions.
  tryShift({ remove = [], add = [], deleteRooms = [], restoreRooms = [], trigger = "lookAway" } = {},
      { playerRoom = this.start, collected = [], itemLocations = {}, solved, preservedRooms = [], visibleDoors = [] } = {}) {
    const deny = reason => ({ ok: false, reason, revision: this.revision });
    if (!["lookAway", "blink", "chime"].includes(trigger)) return deny("unsupported-trigger");
    if (!this.rooms.has(playerRoom)) return deny("unknown-player-room");
    const rooms = new Set(this.rooms);
    const edges = new Map(this.edges);
    const deleted = new Set(deleteRooms);
    const restored = new Set(restoreRooms);
    if (restored.size !== restoreRooms.length) return deny("duplicate-restored-room");
    for (const room of restored) {
      if (!this.authoredRooms.has(room) || this.rooms.has(room) || deleted.has(room)) {
        return deny("invalid-restored-room");
      }
      rooms.add(room);
    }
    const visible = new Set(visibleDoors);
    const collectedIds = new Set(collected);
    const protectedRooms = new Set([this.exit, ...preservedRooms]);
    if (deleted.has(playerRoom) || deleted.has(this.exit)) return deny("protected-room");
    if (deleted.has(this.start)) return deny("protected-origin");
    for (const [id, original] of this.critical) {
      const wasMoved = Object.hasOwn(itemLocations, id);
      const room = wasMoved ? itemLocations[id] : original;
      // An explicit room overrides collected: the item was dropped again.
      if ((collectedIds.has(id) && !wasMoved) || room === "inventory") continue;
      // A formerly carried item may be recorded in an absent bay by an
      // older save. It is recoverable only as part of this same restoration.
      if (!rooms.has(room)) return deny("unknown-critical-location");
      protectedRooms.add(room);
    }
    for (const room of deleted) {
      if (!rooms.has(room)) return deny("unknown-delete-room");
      if (protectedRooms.has(room)) return deny("protected-room");
      rooms.delete(room);
    }
    for (const id of remove) if (!edges.has(id)) return deny("unknown-remove-edge");
    const removed = new Set(remove);
    for (const edge of edges.values()) {
      if (deleted.has(edge.from) || deleted.has(edge.to)) removed.add(edge.id);
    }
    if (trigger === "lookAway" && [...removed].some(id => visible.has(id))) return deny("door-still-observed");
    for (const id of removed) edges.delete(id);
    try {
      for (const edge of add) this.addEdge(edges, rooms, edge);
    } catch {
      return deny("invalid-added-edge");
    }
    const afterFuture = this.reachable(playerRoom, undefined, edges);
    if ([...restored].some(room => {
      if (!afterFuture.has(room)) return true;
      const exits = this.reachable(room, undefined, edges);
      return !exits.has(playerRoom) && !exits.has(this.exit);
    })) return deny("stranded-restored-room");
    if ([...protectedRooms].some(room => !afterFuture.has(room))) return deny("severed-future-route");
    if (this.losesRetreat(playerRoom, undefined, afterFuture, edges, true)) return deny("stranded-enterable-room");
    if (solved !== undefined) {
      const before = this.reachable(playerRoom, solved);
      const after = this.reachable(playerRoom, solved, edges);
      if ([...restored].some(room => {
        if (!after.has(room)) return true;
        const exits = this.reachable(room, solved, edges);
        return !exits.has(playerRoom) && !exits.has(this.exit);
      })) return deny("stranded-restored-room");
      if ([...protectedRooms].some(room => before.has(room) && !after.has(room))) return deny("severed-open-route");
      if (before.size > 1 && after.size === 1) return deny("stranded-behind-locked-door");
      // A new encounter can have a room-local unlock, but a formerly open
      // return cannot quietly turn into an unavailable conditional door.
      if (this.losesRetreat(playerRoom, solved, after, edges, false)) return deny("stranded-enterable-room");
    }
    for (const id of removed) {
      const door = this.edges.get(id);
      // A void marker refers only to the authored source-side doorway.
      if (!edges.has(id) && !deleted.has(door.from)) this.voids.set(id, door);
    }
    for (const [id, prior] of this.voids) {
      if (edges.has(id) || !rooms.has(prior.from)) this.voids.delete(id);
    }
    this.rooms = rooms;
    this.edges = edges;
    this.revision++;
    return { ok: true, revision: this.revision, removed: [...removed], deletedRooms: [...deleted], ...(restored.size ? { restoredRooms: [...restored] } : {}), trigger };
  }

  // The puzzle manager owns the deduction; this adapter owns the reversible
  // trap clock and checks both authored exits against the live graph.
  startTrap({ room, safeDoor, voidDoor, act = 1, pardon = 100, minimumSeconds = 0, solved = [] } = {}) {
    const live = this.edges.get(safeDoor);
    const gap = this.voids.get(voidDoor);
    const flags = new Set(solved);
    const leadsOut = live && live.requires.every(key => flags.has(key)) &&
      (live.from === room || (!live.oneWay && live.to === room));
    if (!this.rooms.has(room) || !leadsOut || !gap || gap.from !== room || safeDoor === voidDoor ||
        !Number.isInteger(act) || act < 1 || act > 6 ||
        !Number.isFinite(pardon) || !Number.isFinite(minimumSeconds) || minimumSeconds < 0) return null;
    const nominal = [90, 72, 55, 42, 32, 25][act - 1];
    const configuredSeconds = pardon < 25 ? Math.max(20, nominal - 5) : nominal;
    const allottedSeconds = Math.max(minimumSeconds, configuredSeconds);
    // The authoring audit must flag a clamp: a 35s allotment isn't a 25s trap.
    return { room, safeDoor, voidDoor, revision: this.revision, remaining: allottedSeconds, nominalSeconds: nominal,
      configuredSeconds, minimumSeconds, allottedSeconds, clamped: minimumSeconds > configuredSeconds,
      status: "invitation", cue: "LET'S PLAY", choices: ["YES", "YES"] };
  }

  acceptTrap(trap) {
    if (trap?.status !== "invitation") return trap;
    return { ...trap, status: "escape", cue: "ESCAPE :)", choices: [], cueEvent: "door-slam-then-knock" };
  }

  tickTrap(trap, seconds) {
    if (trap?.status !== "escape" && trap?.status !== "retreat") return trap;
    if (!Number.isFinite(seconds) || seconds < 0) throw new TypeError("Invalid trap step");
    const remaining = Math.max(0, trap.remaining - seconds);
    return { ...trap, remaining, status: remaining ? trap.status : "retry" };
  }

  chooseTrapDoor(trap, door, { clueFiled = false } = {}) {
    if (trap?.status !== "escape") return trap;
    if (trap.revision !== this.revision) return { ...trap, status: "retry", reason: "topology-changed" };
    if (!clueFiled) return { ...trap, reason: "clue-not-filed" };
    if (door === trap.voidDoor) return { ...trap, status: "retry", reason: "deleted-void" };
    if (door !== trap.safeDoor) return trap;
    return { ...trap, status: "retreat", reason: null };
  }

  finishTrap(trap, { doorClosed = false, reachedCover = false } = {}) {
    return trap?.status === "retreat" && doorClosed && reachedCover ? { ...trap, status: "escaped" } : trap;
  }

  voidTells(edgeId) {
    if (!this.voids.has(edgeId)) return [];
    return [
      { id: "no-shadow", channel: "light", cue: "The jamb casts no shadow when the lamp crosses it." },
      { id: "no-rebound", channel: "sound", cue: "A tap on the threshold has no return echo." },
      { id: "still-draft", channel: "motion", cue: "The hanging thread never pulls toward this doorway." },
    ];
  }
}

if (typeof module !== "undefined" && module.exports) module.exports = HouseDirector;
