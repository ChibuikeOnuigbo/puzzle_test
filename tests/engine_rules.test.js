"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const HouseDirector = require("../src/engine/HouseDirector.js");
const PardonMeter = require("../src/engine/PardonMeter.js");
const EntityAI = require("../src/engine/EntityAI.js");

function home() {
  return new HouseDirector({ rooms: ["entry", "hall", "store", "dummy", "exit"],
    start: "entry", exit: "exit", items: [{ id: "plate", room: "store", critical: true }],
    edges: [
      { id: "entry-hall", from: "entry", to: "hall" },
      { id: "hall-store", from: "hall", to: "store" },
      { id: "hall-exit", from: "hall", to: "exit" },
      { id: "hall-dummy", from: "hall", to: "dummy" },
    ] });
}

test("room edits are atomic and preserve critical items and last exit paths", () => {
  const h = home();
  assert.equal(h.tryShift({ deleteRooms: ["store"] }).reason, "protected-room");
  assert.equal(h.tryShift({ remove: ["hall-exit"] }).reason, "severed-future-route");
  assert.equal(h.tryShift({ remove: ["hall-exit"], add: [{ id: "new", from: "exit", to: "hall", oneWay: true }] }).reason, "severed-future-route");
  assert.equal(h.tryShift({ remove: ["hall-exit"], add: [{ id: "new", from: "hall", to: "exit", requires: ["key"] }] }, { solved: [] }).reason, "severed-open-route");
  assert.equal(h.tryShift({ remove: ["hall-dummy"] }, { visibleDoors: ["hall-dummy"] }).reason, "door-still-observed");
  assert.equal(h.tryShift({ deleteRooms: ["dummy"] }, { collected: ["plate"], itemLocations: { plate: "dummy" } }).reason, "protected-room");
  assert.equal(h.tryShift({ deleteRooms: ["dummy"] }, { preservedRooms: ["dummy"] }).ok, false);
  assert.deepEqual([...h.reachable("entry")].sort(), ["dummy", "entry", "exit", "hall", "store"]);
  assert.equal(h.revision, 0);
  assert.equal(h.tryShift({ deleteRooms: ["dummy"], trigger: "blink" }).ok, true);
  assert.ok(new Set(h.voidTells("hall-dummy").map(tell => tell.channel)).size >= 2);
  assert.deepEqual(h.voidTells("hall-exit"), []);
});

test("zero-pardon trap is beatable, rejects noise guesses, and expires to retry rather than permanent death", () => {
  const h = home();
  h.tryShift({ deleteRooms: ["dummy"], trigger: "chime" });
  const initial = h.startTrap({ room: "hall", safeDoor: "hall-exit", voidDoor: "hall-dummy", act: 6, pardon: 0 });
  assert.equal(initial.remaining, 20);
  assert.deepEqual(initial.choices, ["YES", "YES"]);
  let inTrap = h.acceptTrap(initial);
  assert.equal(inTrap.cue, "ESCAPE :)");
  assert.equal(h.chooseTrapDoor(inTrap, "hall-exit").reason, "clue-not-filed");
  assert.equal(h.chooseTrapDoor(inTrap, "hall-dummy", { clueFiled: true }).status, "retry");
  assert.equal(h.tickTrap(inTrap, 20).status, "retry");
  inTrap = h.chooseTrapDoor(h.tickTrap(inTrap, 12), "hall-exit", { clueFiled: true });
  assert.equal(h.finishTrap(inTrap, { doorClosed: true }).status, "retreat");
  assert.equal(h.finishTrap(h.tickTrap(inTrap, 2), { doorClosed: true, reachedCover: true }).status, "escaped");
  const clamped = h.startTrap({ room: "hall", safeDoor: "hall-exit", voidDoor: "hall-dummy", act: 6, pardon: 0, minimumSeconds: 35 });
  assert.deepEqual([clamped.nominalSeconds, clamped.configuredSeconds, clamped.minimumSeconds, clamped.allottedSeconds, clamped.clamped],
    [25, 20, 35, 35, true]);
});

test("Pardon reveal and penalties are bounded; repeat actions cannot farm rewards", () => {
  const p = new PardonMeter();
  assert.equal(p.advance(209).visible, false);
  assert.equal(p.advance(1).revealed.reason, "observation");
  assert.equal(p.advance(1).revealed, null);
  assert.equal(new PardonMeter().beginTrap().revealed.reason, "trap");
  const meter = new PardonMeter({ value: 65 });
  assert.deepEqual(meter.record("wrongGuess", { id: "A" }).feedback, { action: "wrongGuess", delta: -20 });
  assert.equal(meter.record("wrongGuess", { id: "B" }).revealed.reason, "second-wrong-guess");
  assert.equal(meter.record("wrongGuess", { id: "A" }).strikes, 2);
  assert.equal(meter.record("wrongGuess", { id: "A" }).guessesLocked, true);
  assert.equal(meter.record("wrongGuess", { id: "A" }).applied, false);
  assert.equal(meter.allowEvidenceRetry("A"), true);
  assert.equal(meter.record("firstSolve", { id: "A" }).applied, false);
  assert.equal(meter.record("firstSolve", { id: "fresh" }).value, 25);
  assert.equal(meter.record("firstSolve", { id: "fresh" }).applied, false);
  assert.equal(meter.record("woundClock", { id: "clock" }).value, 35);
  assert.equal(meter.record("straightenedFrame", { id: "clock" }).applied, false);
  assert.equal(meter.advance(14.99, { camping: true }).value, 35);
  assert.equal(meter.advance(0.02, { camping: true }).value, 30);
  assert.equal(meter.record("spam").value, 15);
  assert.equal(meter.record("spam").applied, false);
  meter.advance(3);
  assert.equal(meter.record("spam").value, 0);
  assert.equal(meter.record("voidLure", { id: "scene3" }).value, 35);
  assert.equal(meter.record("vandalism", { id: "prop" }).value, 10);
  assert.equal(meter.record("vandalism", { id: "prop" }).value, 10);
});

const pos = (x, y, z) => ({ x,y,z });
const camera = { position: pos(0,0,0), forward: pos(0,0,1), fovY: Math.PI/2, aspect: 2, near: 0.01 };
const lamp = { enabled: true, range: 10, halfAngle: Math.PI/6 };
const room = "hall";
const player = { room, position: camera.position };
const world = { camera, flashlight: lamp, player, hasLineOfSight: () => true };

test("statue freezes only if the viewport and separate beam both see it with LOS", () => {
  assert.equal(EntityAI.inFrustum(pos(3,0,3), camera), true);
  assert.equal(EntityAI.inFrustum(pos(0,3.1,3), camera), false);
  assert.equal(EntityAI.inFrustum(pos(0,0,-3), camera), false);
  const statue = new EntityAI({ position: pos(0,0,3), room });
  assert.equal(statue.update(0.25, world).frozen, true);
  assert.deepEqual(statue.position, pos(0,0,3));
  assert.equal(statue.update(0.1, { ...world, flashlight: { ...lamp, forward: pos(1,0,0) } }).frozen, false);
  assert.ok(statue.position.z < 3);
  assert.equal(statue.update(0.1, { ...world, hasLineOfSight: () => false, nextPosition: () => false }).frozen, false);
  assert.equal(statue.update(0.1, { ...world, flashlight: { ...lamp, origin: pos(1,0,0) },
    hasLineOfSight: origin => origin.x === 0 || origin.z !== 0 }).frozen, false);
});

test("when the player turns away, the statue tracks last known position, not hidden current position", () => {
  const statue = new EntityAI({ position: pos(0,0,4), room });
  statue.update(0, world);
  const away = { ...camera, forward: pos(0,0,-1) };
  const next = statue.update(.25, { ...world, camera: away, hasLineOfSight: () => false,
    player: { ...player, position: pos(2,0,0) } });
  assert.equal(next.frozen, false);
  assert.equal(next.target, "last-seen");
  assert.equal(next.position.x, 0);
  assert.ok(next.position.z < 4);
  assert.equal(next.heartbeat, true);
});

test("acoustic routes avoid sealed doors and honor stronger alternate doorway cues", () => {
  const statue = new EntityAI({ position: pos(0,0,0), room });
  statue.hear({ room: "service", position: pos(4,0,0), kind: "knock" });
  const blocked = statue.update(.25, { neighbors: () => [] });
  assert.equal(blocked.target, null);
  statue.hear({ room: "service", position: pos(4,0,0), kind: "knock" });
  const map = { hall: [{ room: "direct", attenuation: .2 }, { room: "clear", attenuation: .9 }],
    direct: [{ room: "service", attenuation: .3 }], clear: [{ room: "service", attenuation: .9 }] };
  let destination;
  const response = statue.update(.25, { neighbors: key => map[key], positionForRoom: key => {
    destination = key; return pos(2,0,0);
  }, nextPosition: (proposal) => ({ position: proposal, room: proposal.x >= 0.9 ? "clear" : room }) });
  assert.equal(destination, "clear");
  assert.equal(response.target, "knock");
  assert.equal(response.room, "clear");
  assert.ok(response.position.x > 0);
});
