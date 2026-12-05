/* HOUSE 17 — central configuration. Everything tunable lives here. */
"use strict";

const GAME_CONFIG = {
  version: "1.0.0",
  saveKey: "house17_save_v1",
  settingsKey: "house17_settings_v1",
  stage: { w: 1280, h: 720 },
  parallax: { enabled: true, back: 4, mid: 8, front: 14 },
  typewriterMs: 16,
  hintCooldown: 0,
};

const CHAPTER_TIMINGS = ["The Delivery", "Four in the Frame", "The Washhouse Receipt", "The Iron Key", "A Door That Breathes", "The Dispatch Cage", "The Gate Negative", "The Street Below", "Beyond the Last Lamp", "The Reference Frames",
  "The West Door", "The Room That Goes Missing", "The Collector’s Round", "Where Things Go", "The Empty Hammocks", "The Transfer Book", "The Cut Frames", "The Blank Track", "The Folded Stair", "The Ash Annex",
  "The Unsent Report", "The Night Roster", "The Watch Gallery", "The Weighing Junction", "The Return Pump", "The Cork Walk", "The Stone Hoist", "The Breath Register", "The Blind Landing", "The Lintel Survey", "The Last Procession", "The Second Bell Exchange", "The Mile of Rain", "The Sealed Door", "The Splice Room", "The Uncut Carrier", "The Second Delivery", "The Window Archive"];

/* Per-room presentation config: ripple accent + ambient tint */
const ROOM_CONFIG = {
  porch:    { ripple: "#8ea4b8", name: "The Porch" },
  lanterncut: { ripple: "#b29974", name: "The Lantern Cut" },
  waitingroom: { ripple: "#c2976a", name: "The Waiting Room" },
  tramsteps: { ripple: "#a0a58a", name: "The Tram Steps" },
  hallway:  { ripple: "#c9a35f", name: "The Hallway" },
  diningroom: { ripple: "#b8a888", name: "The Dining Room" },
  stockpantry: { ripple: "#b8a27a", name: "The Cold Pantry" },
  stockwash: { ripple: "#8fa996", name: "The Washhouse" },
  kitchen:  { ripple: "#b8c98f", name: "The Kitchen" },
  conservatory: { ripple: "#a8c9b8", name: "The Conservatory" },
  bathroom: { ripple: "#7fa8b8", name: "The Small Bathroom" },
  gallery:    { ripple: "#9a8f7a", name: "The Back Landing" },
  streetindex: { ripple: "#b29969", name: "The Street Index" },
  handoff: { ripple: "#a78b64", name: "The Transfer Landing" },
  stonehoist: { ripple: "#a07859", name: "The Stone Hoist" },
  hoistapron: { ripple: "#8c6a58", name: "The Right Apron" },
  hoistledger: { ripple: "#89684e", name: "The Porter’s Ledger" },
  breathhall: {ripple:"#9c7656",name:"The Fitting Bay"},
  breathward: {ripple:"#89765e",name:"The Folded Ward"},
  breathregister: {ripple:"#987862",name:"The Breath Register"},
  quietward: {ripple:"#8b735c",name:"The Quiet Ward"},
  raingallery: {ripple:"#a6b3a2",name:"The Rain Gallery"},
  rainworkshop: {ripple:"#9e8772",name:"The Dry Workshop"},
  raingutter: {ripple:"#9aaea6",name:"The Sheltered Gutter"},
  rainwest: {ripple:"#8fa79c",name:"The West Tread"},
  raineast: {ripple:"#9aaca8",name:"The East Tread"},
  rainbasin: {ripple:"#93b0a4",name:"The Runoff Basin"},
  rainarchive: {ripple:"#9f9882",name:"The Washed Record Shed"},
  transomcross: {ripple:"#ae9475",name:"The Lantern Crossing"},
  transomglass: {ripple:"#ae9475",name:"The Glass Cabinet"},
  transombench: {ripple:"#ae9475",name:"The Sighting Bench"},
  transomdrapes: {ripple:"#ae9475",name:"The Draped Workroom"},
  transomsill: {ripple:"#ae9475",name:"The True Sill"},
  transomletter: {ripple:"#ae9475",name:"The Letter Recess"},
  tethercross: {ripple:"#9e7868",name:"The Tether Crossing"},
  tetherupper: {ripple:"#9e7868",name:"The Upper Catwalk"},
  tetherlower: {ripple:"#9e7868",name:"The Lower Track"},
  tetherfit: {ripple:"#9e7868",name:"The Tether Fitting Room"},
  tetherdispatch: {ripple:"#9e7868",name:"The Returned Ledger"},
  tetherstairs: {ripple:"#9e7868",name:"The Protected Stair"},
  tetherretort: {ripple:"#9e7868",name:"The Retort Bay"},
  tetherstacks: {ripple:"#9e7868",name:"The Broken Stacks"},
  tethertrolley: {ripple:"#9e7868",name:"The Trolley Bay"},
  longward: {ripple:"#9a8176",name:"The Long Ward"},
  longrub: {ripple:"#9a8176",name:"The Rubbed Bay"},
  longhinge: {ripple:"#9a8176",name:"The Hinge Bay"},
  longlinen: {ripple:"#9a8176",name:"The Linen Gantry"},
  longbed: {ripple:"#9a8176",name:"The Bed Cradle"},
  longshadow: {ripple:"#9a8176",name:"The Shadow Aisle"},
  longrecord: {ripple:"#9a8176",name:"The Empty Assignment"},
  wqcross: {ripple:"#a98b76",name:"The Witness Quarters"},
  wqwork: {ripple:"#a98b76",name:"The Ribbon Bench"},
  wqcloth: {ripple:"#a98b76",name:"The Folded Hem"},
  wqpantry: {ripple:"#a98b76",name:"The Damp Pantry"},
  wqrecess: {ripple:"#a98b76",name:"The Turned Ribbon"},
  wqtable: {ripple:"#a98b76",name:"The Witness Table"},
  wqrecord: {ripple:"#a98b76",name:"The Two Accounts"},
  belltower: {ripple:"#9a7a60",name:"The Second Bell Tower"},
  bellbench: {ripple:"#906c61",name:"The Curtained Bench"},
  bellstairs: {ripple:"#a08065",name:"The Protected Bell Stair"},
  bellwash: {ripple:"#827069",name:"The Wet Archive"},
  belldry: {ripple:"#9c826b",name:"The Dry Archive"},
  processiongallery: {ripple:"#a08165",name:"The Procession Gallery"},
  processionanchor: {ripple:"#967458",name:"The Anchor Station"},
  processionbrake: {ripple:"#8f6a58",name:"The Brake Station"},
  processionport: {ripple:"#a17e63",name:"The Port Platform"},
  processionstarboard: {ripple:"#997458",name:"The Starboard Platform"},
  processionloading: {ripple:"#9e7f66",name:"The Loading Room"},
  lintelthreshold: {ripple:"#9a795f",name:"The Protected Threshold"},
  lintelbay: {ripple:"#96745e",name:"The Gauge Bay"},
  lintelrecess: {ripple:"#906952",name:"The Curtained Alcove"},
  lintelhall: {ripple:"#937866",name:"The Far Gate"},
  lintelplate: {ripple:"#977d66",name:"The Far Face"},
  blindlanding: {ripple:"#96735d",name:"The Blind Landing"},
  blindrecessleft: {ripple:"#8b6b54",name:"The Left Recess"},
  blindrecessright: {ripple:"#96745a",name:"The Right Recess"},
  officegallery: { ripple: "#9a735a", name: "Watch Gallery" },
  weightjunction: { ripple: "#ad8966", name: "The Weighing Junction" },
  weightbell: { ripple: "#ad765f", name: "The Bell Room" },
  corkbench: { ripple: "#a18a70", name: "The Cork Bench" },
  corkwalk: { ripple: "#9c765f", name: "The Cork Walk" },
  returnpump: { ripple: "#8faba0", name: "The Return Pump" },
  weightledger: { ripple: "#8e9895", name: "The Ledger Recess" },
  nightroster: { ripple: "#b79668", name: "The Night Roster" },
  study:    { ripple: "#c98f6a", name: "The Study" },
  basement: { ripple: "#7fa89a", name: "The Basement" },
  memory:   { ripple: "#d8c9a8", name: "The Splice Room" },
  landing:  { ripple: "#a89a7f", name: "The Upstairs Corridor" },
  collectorpassage: { ripple: "#a79072", name: "The Linen Passage" },
  collectorstair: { ripple: "#ad956b", name: "The Bell Stair" },
  childroom:{ ripple: "#c9b8d8", name: "The Spare Bedroom" },
  attic:    { ripple: "#8f8778", name: "The Attic" },
  servicepassage: { ripple: "#c0a078", name: "The Service Passage" },
  linenroom: { ripple: "#b5b696", name: "The Linen Room" },
  sluice: { ripple: "#99a68e", name: "The Street Below" },
  dispatchcage: { ripple: "#c7a477", name: "The Dispatch Cage" },
  minuterack: { ripple: "#b6a089", name: "The Stock Rack" },
  minutegantry: { ripple: "#ac9493", name: "The Splice Gantry" },
  minutemouth: { ripple: "#b99675", name: "The Delivery Mouth" },
  foldcourt: { ripple: "#c89f7e", name: "The Fold Court" },
  foldrelay: { ripple: "#b68c71", name: "The Relay Cell" },
  foldlobby: { ripple: "#b99695", name: "The Paper Lobby" },
  foldstair: { ripple: "#d3ac82", name: "The Tenants’ Stair" },
  trackload: { ripple: "#b09871", name: "The Loading Bay" },
  trackpoints: { ripple: "#a58e6e", name: "The Points Gallery" },
  trackreceive: { ripple: "#8ea493", name: "The Cold Tray" },
  projection: { ripple: "#a0aba0", name: "The Projection Booth" },
  vault: { ripple: "#dbab9c", name: "The Negative Vault" },
  frontbedroom: { ripple: "#b49b76", name: "The Front Bedroom" },
  refugeloft: { ripple: "#b89b6b", name: "The Refuge Loft" },
  refugewalk: { ripple: "#9eab8b", name: "The Balance Walk" },
  westbedroom: { ripple: "#8fa8a0", name: "The West Bedroom" },
};

/* Puzzle answers & data — one source of truth */
const PUZZLE_CONFIG = {
  lockbox: { order: ["milk", "bread", "apples", "batteries"] },
  notebook: {
    photos: [
      { id: "photoC", subject: "The staircase", scene: "The landing is empty. Every stair nosing holds a fresh chalk mark.", minute: 31, symbol: "moon", mark: "☾" },
      { id: "photoA", subject: "The fireplace", scene: "The survey photograph catches a low fire behind the grille.", minute: 17, symbol: "sun", mark: "☀︎" },
      { id: "photoB", subject: "The window seat", scene: "The window seat is empty. Its cushion was turned over for the inspection.", minute: 23, symbol: "star", mark: "★" },
    ],
  },
  keypad817: { code: "817" },
  knock: { pattern: ["short", "short", "long"] },
  potIndex: 2, // the pot outside the porch light's reach (0-based, rightmost)
};

/* Secrets — 5 optional discoveries. All found = secret ending. */
const SECRETS = {
  drawing:  "A survey slip under the doormat",
  gclock:   "The grandfather clock's engraving",
  teacup:   "A cup of tea that is still warm",
  oldphoto: "The dated first inspection print",
  cam05:    "The unplugged fifth camera",
  gramophone: "A song the house refuses to let end",
};

/* Default settings */
const DEFAULT_SETTINGS = {
  master: 0.8, sfx: 0.9, ambient: 0.6,
  reducedMotion: false, textSize: 1, parallax: true,
  subtitles: true, tiredness: true,
  fog: true, fogDensity: 0.7,
  quality: "high",   // "high" | "medium" | "low" — realism vs. flat 2D
  shadows: true,     // soft shadows / ambient occlusion under objects
  // per-animation toggles for reduced-motion customization (null = use defaults).
  // Non-gameplay ambiance only; gameplay-critical motion is never listed.
  animToggles: null,
  labelsOn: false,   // room label text, toggled by the surveyor's lens
  keys: {},          // player key overrides (see Controls)
};

/* The full gamified keyboard, for the Controls page to render and validate. */
const KEYBOARD_KEYS = (() => {
  const letters = "abcdefghijklmnopqrstuvwxyz".split("").map(k => ({ key: k, glyph: k.toUpperCase() }));
  const digits = "0123456789".split("").map(k => ({ key: k, glyph: k }));
  const special = [
    { key: "Enter", glyph: "Enter" }, { key: "Space", glyph: "Space" },
    { key: "Escape", glyph: "Esc" }, { key: "Tab", glyph: "Tab" },
    { key: "Backspace", glyph: "Backspace" }, { key: "Delete", glyph: "Del" },
    { key: "Shift", glyph: "Shift" }, { key: "Control", glyph: "Ctrl" }, { key: "Alt", glyph: "Alt" },
    { key: "ArrowUp", glyph: "↑" }, { key: "ArrowDown", glyph: "↓" },
    { key: "ArrowLeft", glyph: "←" }, { key: "ArrowRight", glyph: "→" },
    { key: "Home", glyph: "Home" }, { key: "End", glyph: "End" },
    { key: "PageUp", glyph: "PgUp" }, { key: "PageDown", glyph: "PgDn" },
    { key: "`", glyph: "`" }, { key: "-", glyph: "-" }, { key: "=", glyph: "=" },
    { key: "[", glyph: "[" }, { key: "]", glyph: "]" }, { key: "\\", glyph: "\\" },
    { key: ";", glyph: ";" }, { key: "'", glyph: "'" }, { key: ",", glyph: "," },
    { key: ".", glyph: "." }, { key: "/", glyph: "/" },
  ];
  const fn = [...Array(12)].map((_, i) => ({ key: "F" + (i + 1), glyph: "F" + (i + 1) }));
  return [...letters, ...digits, ...special, ...fn];
})();

/* Default key bindings. Every action lives here so the Controls page can list them. */
const DEFAULT_KEYS = {
  skip: "Enter",        // skip / advance dialogue
  left: "ArrowLeft",    // left direction
  right: "ArrowRight",  // right direction
  hints: "h",
  pause: "p",
  labels: "l",          // toggle room labels (once the lens is found)
  inventory: "i",       // open the full inventory
  tool: "e",            // use the selected tool / equipped item
};

/* Objectives, in order */
const OBJECTIVES = {
  find_key:      "Find a way into <b>House 17</b>",
  find_study:    "Retrieve the <b>red notebook</b> from the study",
  study_locked:  "The study is locked. Find the <b>study key</b>",
  open_notebook: "The notebook has a strange <b>lock with three symbols</b>",
  after_notebook:"Something changed. Find what the <b>iron key</b> opens",
  page_gone:     "The satchel ate the page. Find a <b>pen</b> and <b>paper</b>, then rewrite it",
  basement:      "Understand what the <b>monitors</b> are showing",
  final_door:    "Open the door to the <b>splice room</b>",
  choice:        "Decide which inspection to <b>keep</b>",
};

/* Hints — 3 tiers each, keyed by current objective */
const HINTS = {
  find_key: [
    "The note on the door was written for someone who has never been here.",
    "Read the note again: “where the light doesn't reach.” Look at what the porch light touches.",
    "Two flowerpots sit in the lamplight. One sits in shadow. Look under that one.",
  ],
  find_study: [
    "The study is somewhere upstairs.",
    "Climb the stairs at the end of the hallway, then look along the upstairs corridor.",
    "On the landing, the tall door next to the linen closet is the study.",
  ],
  study_locked: [
    "The inventory sheet was copied from the objects still sitting in the kitchen.",
    "The shopping list on the fridge names four things, in a specific order. The kitchen still contains all four.",
    "Count them: milk bottles in the fridge, loaves by the board, apples in the bowl, batteries in the drawer. Enter the four counts, in list order, into the lockbox.",
  ],
  open_notebook: [
    "The photographs above the desk were not hung as decoration.",
    "Each photograph contains a clock, and each carries a small symbol. Times put things in order.",
    "Earliest to latest: 8:17, 8:23, 8:31. Set the dials to those photographs' symbols in that order: sun, star, moon.",
  ],
  page_gone: [
    "You read the page before the satchel took it. The words are still yours. You need something to write with, and something blank to write on.",
    "Look in the dining room sideboard for a pen. This side investigation can wait while you follow the recorder.",
    "Blank paper waits at the bottom of the plan stack in the spare bedroom. If that room is gone, the archive downstairs has filed its things. Then open the satchel and rewrite the page.",
  ],
  after_notebook: [
    "The hallway is not the same as when you arrived. Look at what hangs on its wall, and what lies in its floor.",
    "There is a hatch lying flat in the hallway floor. The iron key from inside the notebook has waited eleven years for it.",
    "Click the floor hatch in the hallway while the iron key is in your possession.",
  ],
  basement: [
    "The keypad asks when the house stopped. Match the time that keeps recurring in the evidence.",
    "Check the Study tape label or the grandfather clock in the Hallway. Enter the time without the colon.",
    "Enter 817. The recorder and Spare Bedroom investigation release the separate catch on the steel door.",
  ],
  final_door: [
    "You have heard this door's language before, on the tape upstairs.",
    "The tape ended with three knocks: two brief, one drawn out.",
    "Knock: SHORT, SHORT, LONG.",
  ],
  choice: [
    "There is no wrong answer. There is only what you can live with.",
    "Erase the master to stop the resurvey. Play the corrected reel to preserve the address.",
    "The master can be burned or played through to the next minute.",
  ],
};

/* =====================================================================
   HOUSE GRAPH: the single source of truth for how rooms connect.
   Every travel action in the game must correspond to an edge here.
   See docs/ROOM_GRAPH.md for the drawn map.
===================================================================== */
const HOUSE_GRAPH = {
  porch:     ["hallway", "sluice", "lanterncut"],
  lanterncut: ["porch", "waitingroom", "tramsteps"],
  waitingroom: ["lanterncut"],
  tramsteps: ["lanterncut"],
  hallway:   ["porch", "kitchen", "landing", "basement", "dispatchcage"],
  kitchen:   ["hallway", "diningroom", "stockpantry"],
  stockpantry: ["kitchen", "stockwash"],
  stockwash: ["stockpantry"],
  diningroom: ["kitchen", "servicepassage"],
  conservatory: ["gallery"],
  landing:   ["hallway", "study", "childroom", "attic", "gallery", "frontbedroom"],
  gallery:   ["landing", "conservatory", "bathroom", "linenroom", "westbedroom", "frontbedroom"],
  bathroom:  ["gallery"],
  study:     ["landing", "nightroster", "projection", "corkbench"],
  corkbench: ["study", "corkwalk"],
  corkwalk: ["corkbench"],
  nightroster: ["study", "handoff"],
  handoff:   ["nightroster", "basement", "streetindex", "officegallery", "stonehoist"],
  officegallery: ["handoff"],
  stonehoist: ["handoff","hoistapron","hoistledger"],
  hoistapron: ["stonehoist"],
  hoistledger: ["stonehoist","breathhall"],
  breathhall: ["hoistledger","breathward","breathregister"],
  breathward: ["breathhall"],
  breathregister: ["breathhall","quietward"],
  quietward: ["breathregister","blindlanding"],
  blindlanding: ["quietward","blindrecessleft","blindrecessright","lintelthreshold"],
  lintelthreshold: ["blindlanding","lintelbay"],
  lintelbay: ["lintelthreshold","lintelrecess","lintelhall"],
  lintelrecess: ["lintelbay"],
  lintelhall: ["lintelbay","lintelplate"],
  lintelplate: ["lintelhall","processiongallery"],
  processiongallery: ["lintelplate","processionanchor","processionbrake","processionport","processionstarboard"],
  processionanchor: ["processiongallery"],
  processionbrake: ["processiongallery"],
  processionport: ["processiongallery","processionloading"],
  processionstarboard: ["processiongallery","processionloading"],
  processionloading: ["processionport","processionstarboard","bellstairs"],
  bellstairs: ["processionloading","belltower"],
  belltower: ["bellstairs","bellbench","bellwash","belldry"],
  bellbench: ["belltower"],
  bellwash: ["belltower","raingallery"],
  belldry: ["belltower","raingallery"],
  raingallery: ["bellwash","belldry","rainworkshop","raingutter","rainwest","raineast"],
  rainworkshop: ["raingallery","rainbasin"],
  raingutter: ["raingallery"],
  rainwest: ["raingallery","rainbasin"],
  raineast: ["raingallery","rainbasin"],
  rainbasin: ["rainworkshop","rainwest","raineast","rainarchive"],
  rainarchive: ["rainbasin","transomcross"],
  transomcross: ["rainarchive", "transomglass", "transombench", "transomdrapes"],
  transomglass: ["transomcross", "transomdrapes"],
  transombench: ["transomcross", "transomdrapes", "transomsill"],
  transomdrapes: ["transomcross", "transomglass", "transombench", "transomletter"],
  transomsill: ["transombench", "transomletter", "tethercross", "tetherstairs"],
  transomletter: ["transomdrapes", "transomsill"],
  tethercross: ["transomsill", "tetherstairs", "tetherupper", "tetherlower"],
  tetherupper: ["tethercross", "tetherfit", "tetherdispatch", "tetherretort", "tetherstacks", "tethertrolley"],
  tetherlower: ["tethercross", "tetherfit", "tetherretort", "tetherstacks", "tethertrolley"],
  tetherfit: ["tetherupper", "tetherlower"],
  tetherdispatch: ["tetherupper", "longward"],
  tetherstairs: ["tethercross", "transomsill"],
  tetherretort: ["tetherupper", "tetherlower"],
  tetherstacks: ["tetherupper", "tetherlower"],
  tethertrolley: ["tetherupper", "tetherlower"],
  longward: ["tetherdispatch", "longrub", "longhinge", "longlinen"],
  longrub: ["longward", "longhinge", "longbed"],
  longhinge: ["longward", "longrub", "longlinen", "longbed"],
  longlinen: ["longward", "longhinge"],
  longbed: ["longrub", "longhinge", "longshadow"],
  longshadow: ["longbed", "longrecord"],
  longrecord: ["longshadow", "wqcross"],
  wqcross: ["longrecord", "wqwork", "wqtable", "wqcloth", "wqpantry"],
  wqwork: ["wqcross", "wqcloth", "wqrecess"],
  wqcloth: ["wqcross", "wqwork", "wqpantry"],
  wqpantry: ["wqcross", "wqcloth"],
  wqrecess: ["wqwork", "wqtable"],
  wqtable: ["wqcross", "wqwork", "wqrecess", "wqrecord"],
  wqrecord: ["wqtable"],
  blindrecessleft: ["blindlanding"],
  blindrecessright: ["blindlanding"],
  streetindex: ["handoff"],
  childroom: ["landing", "collectorpassage", "weightjunction"],
  weightjunction: ["childroom", "weightbell", "weightledger"],
  weightbell: ["weightjunction", "returnpump"],
  weightledger: ["weightjunction", "returnpump"],
  returnpump: ["weightledger", "weightbell"],
  collectorpassage: ["collectorstair", "landing"],
  collectorstair: ["collectorpassage", "landing"],
  attic:     ["landing"],
  basement:  ["hallway", "memory", "projection", "sluice", "handoff"],
  memory:    ["basement","minuterack"],
  minuterack: ["memory","minutegantry"],
  minutegantry: ["minuterack","minutemouth"],
  minutemouth: ["minutegantry","memory"],
  sluice:    ["basement", "porch"],
  servicepassage: ["diningroom", "linenroom"],
  linenroom: ["servicepassage", "gallery", "dispatchcage"],
  dispatchcage: ["linenroom", "hallway"],
  projection: ["basement", "vault", "study", "trackload"],
  trackload: ["projection", "trackpoints"],
  trackpoints: ["trackload", "trackreceive"],
  trackreceive: ["trackpoints", "projection", "foldcourt"],
  foldcourt: ["trackreceive", "foldrelay", "foldlobby", "foldstair"],
  foldrelay: ["foldcourt", "foldlobby"],
  foldlobby: ["foldcourt", "foldrelay"],
  foldstair: ["foldcourt"],
  vault: ["projection"],
  frontbedroom: ["landing", "gallery"],
  westbedroom: ["gallery", "refugeloft"],
  refugeloft: ["westbedroom", "refugewalk"],
  refugewalk: ["refugeloft", "westbedroom"],
};

/* Edge arrows forward to the same travel actions as their room hotspots.
   An arrow disappears when its exit hotspot is absent. */
const NAV_ARROWS = {
  porch:      {},
  hallway:    { left: "gokitchen", right: "goup" },
  kitchen:    { left: "godining", right: "goback" },
  diningroom: { right: "dback" },
  conservatory: { left: "cback" },
  gallery:    { right: "gback" },
  bathroom:   { left: "bback" },
  landing:    { left: "gogallery", right: "godown" },
  study:      { left: "sback" },
  childroom:  { right: "cback" },
  attic:      { right: "aback" },
  basement:   { left: "goup" },
  memory:     { left: "returnbasement" },
};
