
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const output = path.join(__dirname, "../../data/puzzle-library.jsonl");
const perMechanic = 168;
const letters = ["A", "B", "C", "D", "E"];
const stations = ["meter room", "east stair", "linen landing", "street relay", "ticket hall",
  "pump room", "clock booth", "dam gate", "lost-property desk", "turntable", "rear gallery",
  "reservoir house", "loading bay", "coal office", "footbridge", "lamp room", "glass corridor",
  "postal cage", "weigh house", "records shed", "tunnel station", "washhouse", "glasshouse", "service court"];
const terms = ["ash", "birch", "brass", "chalk", "cinder", "copper", "dam", "dawn", "edge", "elm",
  "film", "flint", "frame", "gate", "glass", "grit", "hinge", "ink", "iron", "lamp", "latch",
  "lead", "line", "lint", "mark", "moss", "oak", "quartz", "rail", "reed", "rim", "salt",
  "seal", "seam", "slate", "sleet", "slot", "soot", "spring", "stain", "stamp", "steel",
  "thorn", "thread", "tin", "trace", "valve", "wire", "wood", "wool", "yew", "zinc"];

let seed = 170817;
function int(max) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor(seed / 2 ** 32 * max);
}
function mix(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = int(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
const mod = (n, divisor) => (n % divisor + divisor) % divisor;
const shown = n => String(n).padStart(2, "0");
const clock = minute => `${shown(Math.floor(mod(minute, 1440) / 60))}:${shown(mod(minute, 60))}`;
const rotate = (word, n) => [...word].map(c => String.fromCharCode(97 + mod(c.charCodeAt(0) - 97 + n, 26))).join("");
const turn = (cells, n) => n ? turn(cells.map((_, r) => cells.map(row => row[r]).reverse()), n - 1) : cells;
const coordinates = (r, c) => `row ${r + 1}, column ${c + 1}`;
const permutations = values => values.length <= 1 ? [values] : values.flatMap((value, i) =>
  permutations(values.filter((_, j) => i !== j)).map(rest => [value, ...rest]));
const orders = permutations(letters);

const mechanics = [
  {
    id: "claims", name: "Contradiction / Liar Logs", title: "The Conflicting Plates",
    make() {
      const names = letters.slice(0, 4);
      return { names, lies: 1 + int(2), claims: names.map(name => ({
        target: names.filter(other => other !== name)[int(3)], agrees: int(2) === 1,
      })) };
    },
    solve({ names, lies, claims }) {
      return Array.from({ length: 2 ** names.length }, (_, mask) =>
        names.map((name, i) => Boolean(mask & (1 << i))))
        .filter(truth => truth.filter(v => !v).length === lies &&
          claims.every(({ target, agrees }, i) => truth[i] === (truth[names.indexOf(target)] === agrees)))
        .map(truth => names.filter((_, i) => !truth[i]).join(" and "));
    },
    clue({ names, lies, claims }) {
      return `Exactly ${lies} of these four stamped statements ${lies === 1 ? "is" : "are"} false. Which ${lies === 1 ? "plate is" : "plates are"} lying?\n${claims.map(({ target, agrees }, i) => `${names[i]} says ${target} is ${agrees ? "telling the truth" : "lying"}.`).join("\n")}`;
    },
    hint: "Try marking the allowed number of plates false. Test each spoken claim against those marks.",
  },
  {
    id: "cutoff", name: "Temporal / Clock Offsets", title: "The Late Recording",
    make() {
      const stop = int(1440);
      const late = int(4);
      return { stop, clocks: letters.slice(0, 4).map((id, i) => {
        const drift = int(23) - 11;
        const elapsed = i === late ? 1 + int(13) : -(1 + int(25));
        return { id, drift, reading: mod(stop + elapsed + drift, 1440) };
      }) };
    },
    solve({ stop, clocks }) {
      return clocks.flatMap(({ id, drift, reading }) => {
        const minutes = mod(reading - drift - stop + 720, 1440) - 720;
        return minutes > 0 ? [`${id}, ${minutes} minute${minutes === 1 ? "" : "s"} late`] : [];
      });
    },
    clue({ stop, clocks }) {
      return `The cutoff was ${clock(stop)}. The station assures all four recordings started within 30 minutes of it, possibly across midnight. Which recording started after cutoff, and by how many minutes?\n${clocks.map(({ id, drift, reading }) => `${id} displays ${clock(reading)}. Its clock ${drift === 0 ? "was correct" : `was ${Math.abs(drift)} min ${drift > 0 ? "ahead" : "behind"}`}.`).join("\n")}`;
    },
    hint: "Subtract the error for a fast clock. Add the error for a slow clock. Compare the corrected times to the cutoff.",
  },
  {
    id: "order", name: "Ordering / Film Assembly", title: "The Unspliced Reel",
    make() {
      const order = mix(letters);
      const constraints = [];
      for (let i = 0; i < order.length - 1; i++) {
        for (let j = i + 1; j < order.length; j++) {
          const distance = j - i;
          constraints.push({ a: order[i], b: order[j], distance: int(3) === 0 ? distance : 0 });
        }
      }
      return { constraints: mix(constraints).slice(0, 5).sort((a, b) => a.a.localeCompare(b.a) || a.b.localeCompare(b.b)) };
    },
    solve({ constraints }) {
      return orders.filter(order => constraints.every(({ a, b, distance }) => {
        const d = order.indexOf(b) - order.indexOf(a);
        return distance ? d === distance : d > 0;
      })).map(order => order.join(" → "));
    },
    clue({ constraints }) {
      return `Each frame A, B, C, D and E goes in exactly one slot. What is the full order?\n${constraints.map(({ a, b, distance }) => distance > 0
        ? `${b} is exactly ${distance} slot${distance === 1 ? "" : "s"} after ${a}.`
        : `${a} comes before ${b}.`).join("\n")}`;
    },
    hint: "Place the pair with a fixed gap first. Check the before and after directions for the remaining frames.",
  },
  {
    id: "shift", name: "Substitution / Caesar Wheel", title: "The Offset Label",
    make() {
      const [control, answer] = mix(terms).slice(0, 2);
      const offset = 1 + int(25);
      return { control, printedControl: rotate(control, offset), printedAnswer: rotate(answer, offset) };
    },
    solve({ control, printedControl, printedAnswer }) {
      return Array.from({ length: 26 }, (_, k) => k)
        .filter(k => rotate(printedControl, k) === control)
        .map(k => rotate(printedAnswer, k).toUpperCase());
    },
    clue({ control, printedControl, printedAnswer }) {
      return `A single alphabet wheel shifts every letter by the same amount, wrapping from Z to A. The calibration word ${control.toUpperCase()} printed as ${printedControl.toUpperCase()}. What word printed as ${printedAnswer.toUpperCase()}?`;
    },
    hint: "Match one letter of the calibration word to its print. Apply the reverse shift to every letter of the new word.",
  },
  {
    id: "anomaly", name: "Visual Anomaly / Rotated Feed", title: "The Reversed Contact Sheet",
    make() {
      const reference = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => int(4)));
      const altered = reference.map(row => [...row]);
      const r = int(3), c = int(3), turns = 1 + int(3);
      altered[r][c] = (altered[r][c] + 1 + int(3)) % 4;
      return { reference, live: turn(altered, turns), turns };
    },
    solve({ reference, live, turns }) {
      const aligned = turn(live, 4 - turns);
      return reference.flatMap((row, r) => row.flatMap((value, c) => value === aligned[r][c]
        ? [] : [`${coordinates(r, c)}, ${value} became ${aligned[r][c]}`]));
    },
    clue({ reference, live, turns }) {
      const grid = rows => rows.map(row => row.join(" ")).join("\n");
      return `The live camera is mounted ${turns * 90}° clockwise relative to the contact sheet. Each digit is the number of holes in a tag. One tag changed. Locate the change using the contact sheet's rows and columns, from the upper left, and give the old and new counts.\n\nContact sheet\n${grid(reference)}\n\nLive feed\n${grid(live)}`;
    },
    hint: "Turn the live grid back before comparing rows. The marker at its upper left is in a different corner from the old one.",
  },
  {
    id: "pulse", name: "Base Code / Parity", title: "The Broken Lamp Strip",
    make() {
      const rows = Array.from({ length: 4 }, () => {
        const digit = int(10);
        const bits = [8, 4, 2, 1].map(weight => Number(Boolean(digit & weight)));
        const parity = bits.reduce((sum, v) => sum + v, 0) % 2;
        return [...bits, parity].map(String);
      });
      for (const row of mix([0, 1, 2, 3]).slice(0, 2)) rows[row][int(5)] = "?";
      return { rows };
    },
    solve({ rows }) {
      const digits = rows.map(row => Array.from({ length: 10 }, (_, d) => d).filter(d => {
        const bits = [8, 4, 2, 1].map(weight => Number(Boolean(d & weight)));
        const parity = bits.reduce((a, b) => a + b, 0) % 2;
        return row.every((value, i) => value === "?" || Number(value) === [...bits, parity][i]);
      }));
      return digits.reduce((codes, row) => codes.flatMap(code => row.map(d => code + d)), [""]);
    },
    clue({ rows }) {
      return `Four lamps per row represent 8, 4, 2 and 1. A 1 is lit. The fifth lamp makes the total number of lit lamps in the row even. A question mark is unreadable. Decode the four digits in order, including a leading zero.\n${rows.map(row => row.join(" ")).join("\n")}`;
    },
    hint: "Count the visible lit lamps, including the check lamp. Fill any missing position to produce an even total, then read the first four lamps only.",
  },
  {
    id: "weights", name: "Arithmetic / Paired Measurements", title: "The Three Counterweights",
    make() {
      const [a, b, c] = mix(Array.from({ length: 30 }, (_, i) => i + 3)).slice(0, 3);
      return { ab: a + b, bc: b + c, ac: a + c, envelope: [a, b, c][int(3)] };
    },
    solve({ ab, bc, ac, envelope }) {
      return Array.from({ length: ab - 1 }, (_, i) => i + 1).flatMap(a => {
        const b = ab - a, c = ac - a;
        if (c < 1 || b + c !== bc) return [];
        return [a, b, c].flatMap((weight, i) => weight === envelope ? [letters[i]] : []);
      });
    },
    clue({ ab, bc, ac, envelope }) {
      return `The scale records A and B at ${ab} oz, B and C at ${bc} oz, and A and C at ${ac} oz. The envelope requires a single ${envelope} oz counterweight. Which letter fits?`;
    },
    hint: "Add the three scale readings. Every weight is counted twice. Halve the sum and subtract the reading for the other two.",
  },
];

function generate() {
  const records = [];
  for (const m of mechanics) {
    const seen = new Set();
    let attempts = 0;
    while (seen.size < perMechanic) {
      if (++attempts > perMechanic * 50) throw new Error("Too few unique cases for " + m.id);
      const params = m.make();
      const clue = m.clue(params);
      if (seen.has(clue)) continue;
      const answers = m.solve(params);
      if (answers.length !== 1) continue;
      seen.add(clue);
      const count = seen.size;
      records.push({
        id: `${m.id}-${String(count).padStart(3, "0")}`,
        puzzle_title: `${m.title} · File ${String(count).padStart(3, "0")}`,
        category: m.name,
        lore_context: `A report from the ${stations[(count - 1) % stations.length]}. Dispatch filed it under case ${shown(count)}. A replacement would carry the same number.`,
        clue_text: clue,
        solution: answers[0],
        hint: m.hint,
        parameters: params,
      });
    }
  }
  if (new Set(records.map(record => record.clue_text)).size !== records.length) throw new Error("Repeated clues");
  return records;
}

const records = generate();
const serialized = records.map(record => JSON.stringify(record)).join("\n") + "\n";
if (process.argv.includes("--check")) {
  const checked = fs.readFileSync(output, "utf8");
  if (checked !== serialized) throw new Error("Rebuild data/puzzle-library.jsonl with npm run puzzles:generate");
  console.log(`Verified ${records.length} unique clues with one solution each across ${mechanics.length} mechanics.`);
} else {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, serialized);
  console.log(`Wrote ${records.length} original puzzle records to ${path.relative(process.cwd(), output)}.`);
}
