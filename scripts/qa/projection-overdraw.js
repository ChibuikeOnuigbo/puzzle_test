"use strict";

const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

const root = path.join(__dirname, "../..");
const source = file => readFileSync(path.join(root, "js", file), "utf8");
const baseline = process.env.HOUSE17_BASELINE_RENDER;
const expected = {
  // SHA-256 of RGBA surface before sprites/overlays, sampled on 8874e5e.
  "Signal corridor": "f146fe4b3dec627fd7490d30da6137712d991f97f5bb03749cca54955cdb146f",
  "Signal aimed and pulsing": "d25e48845bfc744aea27adb9304460e6f36f26140d0e978e9b7161818ad40a6d",
  "Signal near a side wall": "5d9145aac47cd87dfc578b72e199b2ab7d9ac795d2f768b92293684d2fc8c1b7",
  "Return corridor": "a10003510b0f42294641608727b66550bb10d4165d65ad7c4b0951f72734b0ce",
  "Closed shutter": "86e2f979508371d4f55ba04a86bdf82d2d2b144b49e9a6f3668d1b6d6cc608f4",
  "Rising shutter": "c570e179c49d4e4b5e0b5860a1882efc26ae7ebca5ec939610db843f10e8ca59",
  "Raised shutter with visible gap": "30adfc2418a2a45a0f43ec526d7d17f8bd174c00496ec99e2834d8b09537bc71",
  "Open shutter": "5d9c4d19298f52d3b2e805f0ade5408250e5fd7a8fbba39c595fe266ee5f13f1",
  "Lowered shutter again": "86e2f979508371d4f55ba04a86bdf82d2d2b144b49e9a6f3668d1b6d6cc608f4",
  "Open shutter off-axis and aimed": "5912fe3302f7e027e4998e0b0f8817d0bec3e9b4dfc468049e1dd020a168354a",
};
const spriteAndOverlay = () => {};
const total = 384 * 216;

function renderer(projection, countSamples) {
  // Expose the private painter in this harness only. Do not add diagnostic
  // branches/counters to the shipped rendering loop.
  const expose = "return { open, create, ray, step, pulse, use };";
  assert.ok(projection.includes(expose));
  let runtime = projection.replace(expose, "return { create, makePainter };");
  if (countSamples) {
    const pixel = "const pixel = (i, sample, at, light) => {";
    assert.ok(runtime.includes(pixel));
    runtime = runtime.replace(pixel, pixel + " if (sample === tex[3] || sample === tex[4]) sampleFloor();");
  }
  let samples = 0;
  let output;
  const ctx = new Proxy({
    createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4) }; },
    putImageData(frame) { output = frame.data; },
  }, { get: (target, key) => target[key] ?? spriteAndOverlay });
  const { ProjectionRun, PROJECTION_PLANS } = new Function("sampleFloor", [
    source("projection-plans.js"), source("creature-art.js"), runtime, "return { ProjectionRun, PROJECTION_PLANS };",
  ].join("\n"))(() => samples++);
  const states = new Map();
  return (circuit, patch, reduced = false) => {
    if (!states.has(circuit)) states.set(circuit, ProjectionRun.makePainter(ctx, PROJECTION_PLANS[circuit]));
    const state = ProjectionRun.create(() => .137, circuit, 1);
    Object.assign(state, patch);
    samples = 0;
    states.get(circuit)(state, false, reduced);
    return { output, samples };
  };
}

const gate = { x: 11.5, y: 4.35, angle: -Math.PI / 2 };
const cases = [
  ["Signal corridor", "signal", {}],
  ["Signal aimed and pulsing", "signal", { aiming: true, pulseFor: .18 }],
  ["Signal near a side wall", "signal", { player: { x: 3.21, y: 5.89, angle: -.89 } }, true],
  ["Return corridor", "return", {}],
  ["Closed shutter", "return", { player: gate, shutter: 0 }],
  ["Rising shutter", "return", { player: gate, shutter: .35 }],
  ["Raised shutter with visible gap", "return", { player: gate, shutter: .88 }, true],
  ["Open shutter", "return", { player: gate, shutter: 1 }],
  ["Lowered shutter again", "return", { player: gate, shutter: 0 }],
  ["Open shutter off-axis and aimed", "return", { player: { ...gate, x: 11.21, angle: -1.30 }, shutter: 1, aiming: true }],
];

const newSource = source("projection-run.js");
const oldSource = baseline && readFileSync(baseline, "utf8");
const paint = renderer(newSource, true);
const before = oldSource && renderer(oldSource, true);
let saved = 0;
for (const [name, ...pose] of cases) {
  const { output, samples } = paint(...pose);
  const hash = createHash("sha256").update(output).digest("hex");
  assert.ok(samples >= 0 && samples < total, name);
  if (before) {
    const previous = before(...pose);
    assert.equal(previous.samples, total, name);
    assert.deepEqual(output, previous.output, name);
  } else {
    assert.equal(hash, expected[name], name);
  }
  saved += total - samples;
  console.log(`${name}: ${total - samples} / ${total} hidden samples skipped; ${hash}`);
}
console.log(`PASS: byte-identical surface buffers; ${(100 * saved / (total * cases.length)).toFixed(1)}% of surface samples avoided.`);

if (oldSource) {
  const previous = renderer(oldSource, false), next = renderer(newSource, false);
  function run(painter, wholePasses) {
    const start = performance.now();
    for (let pass = 0; pass < wholePasses; pass++) for (const [, ...pose] of cases) painter(...pose);
    return (performance.now() - start) / (wholePasses * cases.length);
  }
  run(previous, 20); run(next, 20);
  const old = [], current = [];
  for (let i = 0; i < 7; i++) {
    if (i % 2) current.push(run(next, 12));
    old.push(run(previous, 12));
    if (!(i % 2)) current.push(run(next, 12));
  }
  const median = times => times.sort((a, b) => a - b)[Math.floor(times.length / 2)];
  console.log(`Local Node paint microbenchmark (median ms/frame; no browser compositing): ${median(old).toFixed(2)} → ${median(current).toFixed(2)}`);
}
