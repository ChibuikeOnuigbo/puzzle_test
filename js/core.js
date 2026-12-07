/* HOUSE 17 — core systems: state/save, popups (z-managed), cursor, dialogue, hints, stage scaling. */
"use strict";

/* ---------------- Event bus ---------------- */
const EVENTS = (() => {
  const map = {};
  return {
    on(ev, fn) { (map[ev] = map[ev] || []).push(fn); },
    emit(ev, data) { (map[ev] || []).forEach(fn => fn(data)); },
  };
})();

/* ---------------- Settings ---------------- */
const Settings = (() => {
  let s = { ...DEFAULT_SETTINGS };
  function load() {
    try {
      const raw = localStorage.getItem(GAME_CONFIG.settingsKey);
      if (raw) s = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch (e) {}
    apply();
  }
  function save() { try { localStorage.setItem(GAME_CONFIG.settingsKey, JSON.stringify(s)); } catch (e) {} }
  function apply() {
    document.body.classList.toggle("reduced", !!s.reducedMotion);
    document.documentElement.style.setProperty("--tx", s.textSize);
    document.body.classList.toggle("q-medium", s.quality === "medium");
    document.body.classList.toggle("q-low", s.quality === "low");
    document.body.classList.toggle("no-shadows", s.shadows === false);
    AudioM.setVolumes({ master: s.master, sfx: s.sfx, ambient: s.ambient });
  }
  return {
    get: k => s[k],
    set(k, v) { s[k] = v; apply(); save(); },
    all: () => s,
    load,
  };
})();

/* ---------------- Controls: rebindable keys ----------------
   KEYBOARD_KEYS is the gamified list of every key on the keyboard, so the
   settings "Controls" page can render and validate any binding. */
const Controls = (() => {
  const reserved = key => typeof key === "string" && /^[1-6]$/.test(key);
  function all() {
    const keys = Object.entries(Settings.get("keys") || {}).filter(([, key]) => !reserved(key));
    return { ...DEFAULT_KEYS, ...Object.fromEntries(keys) };
  }
  function get(action) { return all()[action] || DEFAULT_KEYS[action]; }
  function set(action, key) {
    if (reserved(key)) return false;
    const keys = { ...(Settings.get("keys") || {}) };
    keys[action] = key;
    Settings.set("keys", keys);
    return true;
  }
  function reset() { Settings.set("keys", {}); }
  function glyph(key) {
    if (typeof KEYBOARD_KEYS === "undefined") return key;
    const k = KEYBOARD_KEYS.find(k => k.key === key);
    return k ? k.glyph : key;
  }
  function label(key) {
    const g = glyph(key);
    if (g === "Space") return "Space";
    if (g.length === 1) return g.toUpperCase();
    return g;
  }
  return { all, get, set, reset, glyph, label, reserved };
})();

/* ---------------- Game state + save ---------------- */
const State = (() => {
  const quickSize = 6, bagSize = 5;
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const fresh = () => ({
    room: "porch",
    objective: "find_key",
    flags: {},            // arbitrary boolean/int flags
    inventory: [],        // item ids
    quickSlots: Array(quickSize).fill(null),
    secrets: [],          // found secret ids
    hintsUsed: 0,
    startedAt: Date.now(),
    playMs: 0,
    clickCounts: {},      // per-hotspot click counters for varied responses
    bag: [],              // the satchel: up to 5 stored item ids
    selected: null,       // the tool currently in hand, used with the E key
    collected: {},        // item id -> timestamp of when it was picked up
    // per-run randomized counting puzzle: the kitchen contains these amounts,
    // and the lockbox code is the counts in shopping list order
    counts: (() => {
      const c = { milk: rnd(2, 5), bread: rnd(1, 3), apples: rnd(3, 6), batteries: rnd(2, 4) };
      c.code = PUZZLE_CONFIG.lockbox.order.map(id => c[id]).join("");
      return c;
    })(),
    // the house remembers what you said, and what you did
    speechLog: [],      // everything the protagonist says out loud
    monologueCount: 0,  // how much talking the player has done
    chronicle: [],      // speech + events, a running transcript
    checkpoint: null,   // { room, objective } — where the house lets you return
    notes: [],          // mission notes collected at checkpoints
    investigation: { checked: [], cases: {}, encounter: "", reel: 0 },
    chapterMs: {},
    ending: null,
  });
  let st = fresh();
  let lastTick = Date.now();
  let clockVisible = !document.hidden;

  let tracking = false;
  let timedChapter = "The Delivery";
  function chapter() {
    if (st.room === "windowcountcourt" || st.room === "windowcountdesk") return "The Window Ledger";
    if (st.room === "measurewell" || st.room === "measureloft") return "The Missing Landing";
    if (st.room === "tallyshelf" || st.room === "tallybench") return "The Split Tally";
    if (typeof CampaignWing !== "undefined" && CampaignWing.isOpen()) return CampaignWing.chapter();
    if (typeof ReliefWing !== "undefined" && ReliefWing.owns(st.room)) return "The Relief Clerk";
    if (typeof RepairWing !== "undefined" && RepairWing.owns(st.room)) return "The Repair Room";
    if (typeof LouverRoom !== "undefined" && LouverRoom.owns(st.room)) return "Lantern Semaphore";
    if (typeof LowShelfRoom !== "undefined" && LowShelfRoom.own(st.room)) return "The Low Shelf";
    if (typeof DocketRoom !== "undefined" && DocketRoom.owns(st.room)) return "The Hanging Docket";
    if (typeof MarginRoom !== "undefined" && MarginRoom.owns(st.room)) return "The Margin of Error";
    if(typeof ReceivingWitnessTapeRoom!=="undefined"&&ReceivingWitnessTapeRoom.owns(st.room))return "Mara’s Witness Tape";
    if(typeof ReceivingTurntableRoom!=="undefined"&&ReceivingTurntableRoom.owns(st.room))return "The Receiving Turntable";
    if(typeof CreasedAddressRoom!=="undefined"&&CreasedAddressRoom.owns(st.room))return "The Creased Address";
    if(typeof CountervoiceRoom!=="undefined"&&CountervoiceRoom.owns(st.room))return "The Countervoice";
    if(typeof TwoTinesRoom!=="undefined"&&TwoTinesRoom.owns(st.room))return "The Two Tines";
    if(typeof ColdGlassRoom!=="undefined"&&ColdGlassRoom.owns(st.room))return "The Cold Glass";
    if(typeof ReturnedServingsRoom!=="undefined"&&ReturnedServingsRoom.owns(st.room))return "Three Servings Returned";
    if(typeof DryStairWitnessRoom!=="undefined"&&DryStairWitnessRoom.owns(st.room))return "Two Witnesses, One Dry Stair";
    if(typeof WitnessLiningRoom!=="undefined"&&WitnessLiningRoom.owns(st.room))return "The Witness Lining";
    if(typeof CornerDepositionRoom!=="undefined"&&CornerDepositionRoom.owns(st.room))return "The Corner That Stayed Dry";
    if(typeof OrchardRunoffRoom!=="undefined"&&OrchardRunoffRoom.owns(st.room))return "The Orchard Runoff";
    if(typeof ShiftDummyRoom!=="undefined"&&ShiftDummyRoom.owns(st.room))return "The Second Shift Dummy";
    if(typeof UnfiredPlateRoom!=="undefined"&&UnfiredPlateRoom.owns(st.room))return "The Unfired Plate";
    if(typeof CoatShadeRoom!=="undefined"&&CoatShadeRoom.owns(st.room))return "The Room That Kept Its Coat";
    if(typeof PinPocketRoom!=="undefined"&&PinPocketRoom.owns(st.room))return "The Punched Pocket";
    if(typeof LevelTableRoom!=="undefined"&&LevelTableRoom.owns(st.room))return "The Level Table";
    if(typeof SecondShadowRoom!=="undefined"&&SecondShadowRoom.owns(st.room))return "The Second Shadow";
    if(st.room==="namegallery"||st.room==="namedepot"||st.room==="nameoffice")return "The Siding of Names";
    if(st.room==="rookeryglass"||st.room==="rookerygarden"||st.room==="rookeryrecess")return "The False Rookery";
    if(st.room==="quietthroat"||st.room==="quietbend"||st.room==="quietpress")return "The Keeper’s Quiet Circuit";
    if(st.room==="thirdfootfall"||st.room==="footfallward")return "The Third Footfall";
    if(st.room==="blindinterval"||st.room==="intervalshelter")return "The Blind Interval";
    if (st.room==="fixedlanding"||st.room==="landingwitness") return "Mara’s Fixed Landing";
    if (typeof PrintmakerRoom !== "undefined" && PrintmakerRoom.owns(st.room)) return "The Printmaker’s Survey";
    if (typeof CallerRoom !== "undefined" && CallerRoom.owns(st.room)) return "The Absent Caller";
    if (typeof ApertureRoom !== "undefined" && ApertureRoom.owns(st.room)) return "The Aperture Ward";
    if (typeof EchoJointRoom !== "undefined" && EchoJointRoom.owns(st.room)) return "The Echo Joint";
    if (typeof HandoffRoom !== "undefined" && HandoffRoom.owns(st.room)) return "The Second Crossing";
    if (typeof WitnessRoom !== "undefined" && WitnessRoom.owns(st.room)) return "Witness Quarters";
    if (typeof ReturnShuntRoom !== "undefined" && ReturnShuntRoom.owns(st.room)) return "The Return Shunt";
    if (typeof LongWardRoom !== "undefined" && LongWardRoom.owns(st.room)) return "The Long Ward";
    if(st.room==="claimroom") return "The Claim Room";
    if (typeof TetherRoom !== "undefined" && TetherRoom.owns(st.room)) return "Tether Court";
    if (typeof TransomRoom !== "undefined" && TransomRoom.owns(st.room)) return "Transom Watch";
    if (st.room==="tensionshelf") return "The Tension Shelf";
    if (st.room==="backlitalibi") return "The Backlit Alibi";
    if (typeof StilledReelRoom !== "undefined" && StilledReelRoom.owns(st.room)) return "The Stilled Reel";
    if (st.room === "rainbench") return "The Rain Bench";
    if (typeof WaitingRoom !== "undefined" && WaitingRoom.owns(st.room)) return "The Waiting Signal";
    if (typeof WarmRoom !== "undefined" && WarmRoom.owns(st.room)) return "The Warm Copy";
    if (typeof OffsetRoom !== "undefined" && OffsetRoom.owns(st.room)) return "The Offset Print";
    if (typeof ShutWindRoom !== "undefined" && ShutWindRoom.owns(st.room)) return "The Shut Wind";
    if (typeof NeighbourRoom !== "undefined" && NeighbourRoom.owns(st.room)) return "The Neighbour’s Landing";
    if (st.room==="siltnursery") return "The Silt Nursery";
    if (st.room==="lowercistern") return "The Lower Cistern";
    if (st.room==="dutygear") return "The Duty Gear";
    if (st.room==="unplayednote") return "The Unplayed Note";
    if (typeof DryingPassageRoom !== "undefined" && DryingPassageRoom.owns(st.room)) return "The Blanket Drop";
    if (st.room==="erasedfootway"||st.room==="underprintstep") return "The Erased Footway";
    if (st.room==="surveyunderprint") return "Survey Underprint";
    if (st.room==="falsemeridian") return "The False Meridian";
    if (st.room==="waitplatform") return "The Waiting Platform";
    if (st.room==="rainlane") return "The Lane Under Rain";
    if (st.room==="paintedstreet") return "Outside the Painted Street";
    if (st.room==="releasecage") return "The Release Cage";
    if (st.room==="cylinderroom") return "The Uncut Recording";
    if (st.room==="returnbench") return "The Original Return";
    if (st.room==="behindreturns") return "Behind the Returns";
    if (st.room==="plancloset"||st.room==="stitchtable") return "The Stitched Plan";
    if (st.room==="thirdlanding"||st.room==="casefreight") return "The Third Landing";
    if (st.room==="tubeloft"||st.room==="tubeend") return "The Speaking Tube";
    if (st.room==="cargobay"||st.room==="cargoalcove") return "The Narrow Cargo";
    if (st.room==="norththreshold"||st.room==="northclock") return "The Second Headcount";
    if (st.room==="countercopy"||st.room==="copywash") return "The Countercopy";
    if (st.room==="outlineward"||st.room==="outlinemount") return "The Borrowed Outline";
    if (st.room==="warmreturn"||st.room==="warmahandoff") return "A Warm Place for Nell";
    if (st.room==="cotward"||st.room==="cotwash") return "Under the Empty Cot";
    if (typeof GreenSillRoom !== "undefined" && GreenSillRoom.owns(st.room)) return "The Green Sill";
    if (typeof ChalkYard !== "undefined" && ChalkYard.owns(st.room)) return "The Chalk Yard";
    if(st.room==="dressingloft")return "Nell’s Dressing Loft";
    if(st.room==="scenerydock")return "Scenery Dock";
    if(st.room==="flyloft")return "Nell’s Fly Loft";
    if(st.room==="audiencegallery")return "Audience Gallery";
    if(st.room==="ghostapron")return "Ghost Apron";
    if(st.room==="quietmask"||st.room==="hushedusher"||st.room==="unclaimedrow"||st.room==="sluice")
      return ROOM_CONFIG[st.room].name;
    if(st.room==="prompterpit")return "Prompter’s Pit";
    if (typeof GlassSidingRoom !== "undefined" && GlassSidingRoom.owns(st.room)) return "The Glass Siding";
    if (typeof DressersDoubleRoom !== "undefined" && DressersDoubleRoom.owns(st.room)) return "The Dresser’s Double";
    if (typeof UnheardFloorRoom !== "undefined" && UnheardFloorRoom.owns(st.room)) return "The Unheard Floor";
    if (typeof TideCabinetRoom !== "undefined" && TideCabinetRoom.owns(st.room)) return "The Tide Cabinet";
    if (typeof HemExchangeRoom !== "undefined" && HemExchangeRoom.owns(st.room)) return "The Hem Exchange";
    if (typeof ButtonLedgerRoom !== "undefined" && ButtonLedgerRoom.owns(st.room)) return "The Button Ledger";
    if (typeof RainRoom !== "undefined" && RainRoom.owns(st.room)) return "The Mile of Rain";
    if (typeof BellRoom !== "undefined" && BellRoom.owns(st.room)) return "The Second Bell Exchange";
    if (typeof ProcessionRoom !== "undefined" && ProcessionRoom.owns(st.room)) return "The Last Procession";
    if (typeof LintelRoom !== "undefined" && LintelRoom.owns(st.room)) return "The Lintel Survey";
    if (typeof NellRoom !== "undefined" && NellRoom.owns(st.room)) return "The Returned Hem";
    if (typeof BlindRoom !== "undefined" && BlindRoom.owns(st.room)) return "The Blind Landing";
    if (typeof BreathRoom !== "undefined" && BreathRoom.owns(st.room)) return "The Breath Register";
    if (typeof HoistRoom !== "undefined" && HoistRoom.owns(st.room)) return "The Stone Hoist";
    if (typeof CorkRoom !== "undefined" && CorkRoom.owns(st.room)) return "The Cork Walk";
    if (typeof PumpRoom !== "undefined" && PumpRoom.owns(st.room)) return "The Return Pump";
    if (typeof WeightRoom !== "undefined" && WeightRoom.owns(st.room)) return "The Weighing Junction";
    if (["collectorpassage","collectorstair"].includes(st.room)) return "The Collector’s Round";
    if (["keeperbolt","keeperback"].includes(st.room)) return "The Keeper’s Bolt";
    if (st.room==="emptyshift") return "The Empty Shift";
    if (st.room==="borrowedminute") return "The Borrowed Minute";
    if (st.room==="undershelf") return "The Under-Shelf Route";
    if (st.room === "servicecourt") return "The Service Court";
    if (st.room === "lastreply") return "The Last Reply";
    if (st.room === "turnedplace") return "The Turned Place";
    if (typeof UnderpaintRoom !== "undefined" && UnderpaintRoom.owns(st.room)) return "The Underpaint";
    if (["stockpantry","stockwash"].includes(st.room)) return "The Washhouse Receipt";
    if (["minuterack","minutegantry","minutemouth"].includes(st.room)) return "The Uncut Carrier";
    if (["foldcourt","foldrelay","foldlobby","foldstair"].includes(st.room)) return "The Folded Stair";
    if (["trackload","trackpoints","trackreceive"].includes(st.room)) return "The Blank Track";
    if(typeof StoneStayedRoom!=="undefined"&&StoneStayedRoom.owns(st.room))return "The Stone That Stayed";
    if (typeof MovingPointRoom !== "undefined" && MovingPointRoom.owns(st.room)) return "A Point That Moved";
    if (typeof ColdStrokeRoom !== "undefined" && ColdStrokeRoom.owns(st.room)) return "A Cold Stroke";
    if (typeof FootstepWitnessRoom !== "undefined" && FootstepWitnessRoom.owns(st.room)) return "The Second Pair";
    if (typeof SoftLandingRoom !== "undefined" && SoftLandingRoom.owns(st.room)) return "The Soft Landing";
    if (typeof HeldStoolRoom !== "undefined" && HeldStoolRoom.owns(st.room)) return "Held in Place";
    if (["refugeloft","refugewalk"].includes(st.room)) return "The Empty Hammocks";
    if (["lanterncut","waitingroom","tramsteps"].includes(st.room)) return "Beyond the Last Lamp";
    if (st.room === "streetindex" && !st.flags["street-index-filed"]) return "The Street Index";
    if (st.room === "officegallery" && !st.flags["office-gallery"]?.filed) return "The Watch Gallery";
    if (st.room === "impressionarchive") return "The Impression Archive";
    if (st.room === "handoff" && !st.flags["handoff-filed"]) return "The Transfer Landing";
    if (st.room === "nightroster" && !st.flags["roster-filed"]) return "The Night Roster";
    if (st.flags.returnDelivery) return st.flags.windowCustodyTaken ? "The Window Archive" : "The Second Delivery";
    if ((st.flags.officeReportRequired || st.flags["report-letter"]) &&
        st.investigation.encounter === "restored" && st.flags.annexProof && st.flags.signalReturnComplete &&
        !st.flags["report-filed"] && !st.flags.finalOpen) return "The Unsent Report";
    if ((st.flags.operatorTrailRequired || st.flags["operator-carrier"]) && st.investigation.encounter === "restored" &&
        !st.flags["operator-order"] && !st.flags.finalOpen) return "The Transfer Book";
    if (st.room === "frontbedroom" || st.room === "westbedroom") return "The West Door";
    if (st.room === "projection" || st.room === "vault") return "The Cut Frames";
    if (st.flags.finalOpen) return "The Splice Room";
    if (st.investigation.encounter === "restored") return "The Sealed Door";
    if (st.investigation.encounter === "escaped") return "Where Things Go";
    if (st.investigation.encounter) return "The Room That Goes Missing";
    if (st.room === "basement" && st.flags["gate-negative-started"] && !st.flags["gate-negative-filed"]) return "The Gate Negative";
    if (st.flags.dispatchCageRequired && st.flags["service-wing-filed"] && !st.flags["cage-filed"] && st.room === "dispatchcage") return "The Dispatch Cage";
    if (typeof ChimeRoom !== "undefined" && ChimeRoom.owns(st.room)) return "A Door That Breathes";
    if (st.flags["service-wing-started"] && !st.flags["service-wing-filed"] && ["servicepassage","linenroom"].includes(st.room)) return "A Door That Breathes";
    if (st.flags.basementPower) return "The Reference Frames";
    if (st.flags.act2) return "The Iron Key";
    if (st.flags.visitedKitchen || st.flags.studyUnlocked) return "Four in the Frame";
    return "The Delivery";
  }
  let activityBudget=0;
  const activityRun=()=>FirstPlay.opted&&st.flags["first-play-local"]?.build===FirstPlayActivity.version
    ? st.flags["first-play-local"].activity : null;
  function tick() {
    const now = Date.now();
    if (tracking && clockVisible && (typeof CampaignWing === "undefined" || !CampaignWing.clockPaused()) && (typeof Popups === "undefined" || !Popups.clockPaused())) {
      const elapsed = Math.max(0, now - lastTick);
      st.playMs += elapsed;
      st.chapterMs[timedChapter] = (st.chapterMs[timedChapter] || 0) + elapsed;
      if(activityBudget)activityBudget=FirstPlayActivity.accrue(activityRun(),activityBudget,elapsed,timedChapter);
    }
    timedChapter = chapter();
    lastTick = now;
  }
  document.addEventListener("visibilitychange", () => {
    if (tracking) save();
    clockVisible = !document.hidden;
    if (!clockVisible) activityBudget=0;
  });
  if(FirstPlay.opted){
    const markInput=e=>{
      if(!tracking||!clockVisible||!activityRun()||!FirstPlayActivity.eventCounts(e,!!document.pointerLockElement))return;
      tick();
      activityBudget=FirstPlayActivity.graceMs;
    };
    for(const name of ["keydown","pointerdown","wheel","pointermove"])
      document.addEventListener(name,markInput,{capture:true,passive:true});
  }
  window.addEventListener("pagehide", () => { if (tracking) save(); });
  setInterval(tick, 5000);

  function save() {
    tick();
    try { localStorage.setItem(GAME_CONFIG.saveKey, JSON.stringify(st)); } catch (e) {}
  }
  function arrangeQuickSlots() {
    const available = new Set(st.inventory);
    const slots = Array.from({ length: quickSize }, (_, index) => {
      const id = st.quickSlots?.[index];
      return available.delete(id) ? id : null;
    });
    for (const id of available) {
      const empty = slots.indexOf(null);
      if (empty < 0) break;
      slots[empty] = id;
    }
    st.quickSlots = slots;
    if (!slots.includes(st.selected)) st.selected = null;
  }

  function inventoryChanged(id) {
    arrangeQuickSlots();
    save();
    EVENTS.emit("inventory", id);
  }

  const ownsItem = id => st.inventory.includes(id) || st.bag.includes(id);

  function updatePageStorage(stowed) {
    st.flags.pageInBag = stowed;
    st.flags.bagRooms = 0;
  }

  function load() {
    try {
      const raw = localStorage.getItem(GAME_CONFIG.saveKey);
      if (!raw) return false;
      const data = parseSave(raw);
      if (!data) return false;
      const defaults = fresh();
      const savedInvestigation = data.investigation || {};
      const cases = Object.fromEntries(
        ["hallway", "kitchen", "study"].filter(room => ["reported", "confirmed"].includes(savedInvestigation.cases?.[room]))
          .map(room => [room, savedInvestigation.cases[room]])
      );
      const renamedNotes = new Map([
        ["A place at the edge", "A stamp at the edge"],
        ["The child’s room is back. The recording has somewhere to go.", "The spare bedroom is back. The recording has somewhere to go."],
        ["Recovered the visitor’s uncropped signature.", "Recovered the uncropped print marked VACANT."],
      ]);
      const chapterMs = {};
      for (const [previous, ms] of Object.entries(data.chapterMs || {})) {
        const name = previous === "The Fifth Room" ? "The Splice Room" : previous;
        if (CHAPTER_TIMINGS.includes(name) && Number.isFinite(ms) && ms >= 0) chapterMs[name] = (chapterMs[name] || 0) + ms;
      }
      // Older saves kept their total even if an unlisted chapter split
      // was lost on Continue. Reconcile the recorded total without inventing
      // which chapter those milliseconds belonged to.
      const splitTotal = Object.values(chapterMs).reduce((sum, ms) => sum + ms, 0);
      if (Number.isFinite(data.playMs) && splitTotal < data.playMs) {
        chapterMs[CHAPTER_UNASSIGNED] = (chapterMs[CHAPTER_UNASSIGNED] || 0) + data.playMs - splitTotal;
      }
      st = { ...defaults, ...data, flags: { ...data.flags, falseKitchen: false },
        investigation: {
          checked: Array.isArray(savedInvestigation.checked) ? savedInvestigation.checked.filter(room => ["porch", "kitchen", "hallway", "study"].includes(room)) : [],
          cases,
          encounter: ["search", "pursuit", "hidden", "clear", "caught", "escaped", "restored"].includes(savedInvestigation.encounter) ? savedInvestigation.encounter : "",
          reel: Number.isInteger(savedInvestigation.reel) && savedInvestigation.reel >= 0 && savedInvestigation.reel <= 3 ? savedInvestigation.reel : 0,
        },
        notes: (data.notes || []).filter(entry => typeof entry?.note === "string" && typeof entry.room === "string")
          .map(entry => ({ ...entry, note: renamedNotes.get(entry.note) ?? entry.note })),
        chapterMs,
        ending: ["erase", "remember"].includes(data.ending) ? data.ending : null,
      };
      st.inventory = [...new Set(st.inventory.filter(id => typeof id === "string" && id))];
      st.bag = [...new Set(st.bag.filter(id => typeof id === "string" && id && !st.inventory.includes(id)))];
      if (st.bag.length && !st.flags.hasBag) {
        st.inventory.push(...st.bag);
        st.bag = [];
      }
      if (st.flags.pageEaten && !st.flags.pageRewritten && st.inventory.includes("notePage")) {
        st.flags.pageEaten = false;
        if (st.objective === "page_gone") st.objective = st.flags.prevObj || "after_notebook";
      } else if (st.flags.pageEaten) {
        st.inventory = st.inventory.filter(id => id !== "notePage");
        st.bag = st.bag.filter(id => id !== "notePage");
      }
      if (st.flags.pageInBag !== st.bag.includes("notePage")) updatePageStorage(st.bag.includes("notePage"));
      arrangeQuickSlots();
      lastTick = Date.now();
      timedChapter = chapter();
      activityBudget=0;
      return true;
    } catch (e) { return false; }
  }
  function parseSave(raw) {
    const data = JSON.parse(raw);
    if (!data || !Object.hasOwn(ROOM_CONFIG, data.room)) return null;
    for (const field of ["flags", "clickCounts", "counts", "collected"]) {
      if (Object.hasOwn(data, field) && (!data[field] || typeof data[field] !== "object" || Array.isArray(data[field]))) return null;
    }
    for (const field of ["inventory", "bag", "secrets", "notes", "speechLog", "chronicle"]) {
      if (Object.hasOwn(data, field) && !Array.isArray(data[field])) return null;
    }
    if (!Array.isArray(data.quickSlots)) delete data.quickSlots;
    if (Object.hasOwn(data, "playMs") && (!Number.isFinite(data.playMs) || data.playMs < 0)) return null;
    if (data.counts && (!/^[0-9]{4}$/.test(data.counts.code) ||
        ["milk", "bread", "apples", "batteries"].some(key => !Number.isInteger(data.counts[key])))) return null;
    return data;
  }
  function hasSave() {
    try { return !!parseSave(localStorage.getItem(GAME_CONFIG.saveKey)); } catch (e) { return false; }
  }
  function reset() {
    tracking = false; activityBudget=0;
    st = fresh(); lastTick = Date.now(); timedChapter = chapter();
    try { localStorage.removeItem(GAME_CONFIG.saveKey); } catch (e) {}
  }
  return {
    get: () => st,
    flag: (k) => st.flags[k],
    setFlag(k, v = true) { st.flags[k] = v; save(); },
    setFlags(entries) { Object.assign(st.flags,entries); save(); },
    /* House awareness: the house learns from how the player behaves */
    addAware(n = 1) { st.flags.aware = (st.flags.aware || 0) + n; save(); },
    aware() { return st.flags.aware || 0; },
    addItem(id) {
      if (ownsItem(id)) return;
      if (st.inventory.length >= quickSize && st.flags.hasBag && st.bag.length < bagSize && !["page17", "notePage"].includes(id)) {
        st.bag.push(id);
        toast("Stowed in backpack");
      } else {
        st.inventory.push(id);
        if (!st.selected) st.selected = id;
      }
      st.collected[id] = Date.now();
      inventoryChanged(id);
    },
    removeItem(id) {
      st.inventory = st.inventory.filter(i => i !== id);
      st.bag = st.bag.filter(i => i !== id);
      if (id === "notePage") updatePageStorage(false);
      inventoryChanged(null);
    },
    hasItem: ownsItem,
    setObjective(o) { st.objective = o; save(); EVENTS.emit("objective", o); },
    setRoom(r) {
      const chair=st.flags["furniture-gallery-chair"];
      if(chair||HouseCleanup.activeRooms.includes(st.room)||HouseCleanup.activeRooms.includes(r)){
        tick();
        if(chair)FurnitureWear.move(st,r);
        HouseCleanup.travel(st,r);
      }
      st.room = r;
      save();
    },
    foundSecret(id) {
      if (st.secrets.includes(id)) return false;
      st.secrets.push(id); save(); EVENTS.emit("secret", id); return true;
    },
    bumpClick(id) { st.clickCounts[id] = (st.clickCounts[id] || 0) + 1; return st.clickCounts[id]; },
    bagList: () => st.bag.slice(),
    stowItem(id) {
      if (!st.flags.hasBag || st.bag.length >= bagSize || !st.inventory.includes(id) || id === "page17") return false;
      st.inventory = st.inventory.filter(item => item !== id);
      st.bag.push(id);
      if (id === "notePage") updatePageStorage(true);
      inventoryChanged(id);
      return true;
    },
    retrieveItem(id) {
      if (!st.bag.includes(id) || st.inventory.length >= quickSize) return false;
      st.bag = st.bag.filter(item => item !== id);
      st.inventory.push(id);
      if (id === "notePage") updatePageStorage(false);
      inventoryChanged(id);
      return true;
    },
    quickList: () => st.quickSlots.slice(),
    bagCapacity: bagSize,
    select(id) {
      if (id !== null && !st.quickSlots.includes(id)) return false;
      if (id !== st.selected) {
        st.selected = id;
        save();
        EVENTS.emit("inventory", id);
      }
      return true;
    },
    selected: () => st.selected,
    collectedAt: id => (st.collected && st.collected[id]) || null,
    useHint() { st.hintsUsed++; save(); },
    /* speech + events: the house keeps a transcript of everything you say and do */
    logSpeech(text) {
      if (!st.speechLog) st.speechLog = [];
      st.speechLog.push({ t: Date.now(), text });
      if (st.speechLog.length > 250) st.speechLog = st.speechLog.slice(-250);
      st.monologueCount = (st.monologueCount || 0) + 1;
      if (!st.chronicle) st.chronicle = [];
      st.chronicle.push({ t: Date.now(), kind: "say", text });
      if (st.chronicle.length > 500) st.chronicle = st.chronicle.slice(-500);
      // save is intentionally throttled: only every 20 lines to avoid churn
      if (st.monologueCount % 20 === 0) save();
    },
    logEvent(kind, text) {
      if (!st.chronicle) st.chronicle = [];
      st.chronicle.push({ t: Date.now(), kind, text });
      if (st.chronicle.length > 500) st.chronicle = st.chronicle.slice(-500);
      save();
    },
    /* checkpoints: the house lets you keep a foothold after hard tasks */
    setCheckpoint(note) {
      st.checkpoint = { room: st.room, objective: st.objective };
      if (!st.notes) st.notes = [];
      st.notes.push({ t: Date.now(), note, room: st.room });
      save();
      EVENTS.emit("checkpoint", note);
      if (typeof Game !== "undefined" && Game.refreshHUD) Game.refreshHUD();
    },
    respawnCheckpoint() {
      if (!st.checkpoint) return false;
      st.room = st.checkpoint.room;
      st.objective = st.checkpoint.objective;
      save();
      return true;
    },
    notesList: () => st.notes || [],
    speechList: () => st.speechLog || [],
    chronicle: () => st.chronicle || [],
    monologue: () => st.monologueCount || 0,
    save, load, hasSave, reset,
    trackTime(active) {
      tick(); tracking=active;
      activityBudget=active&&activityRun()?FirstPlayActivity.graceMs:0;
    },
    logTime: tick,
    currentChapter: chapter,
    playMinutes: () => { tick(); return Math.max(1, Math.round(st.playMs / 60000)); },
  };
})();

/* ---------------- Popup manager (strict z-stacking) ---------------- */
const Popups = (() => {
  const root = () => document.getElementById("popup-root");
  const stage = () => document.getElementById("stage");
  const stack = [];
  const BASE_Z = 1000;
  const tabbable = 'button, input, select, textarea, a[href], summary, [tabindex]';
  let titleCount = 0;

  function syncLayers() {
    for (const id of ["stage", "menu", "ending"]) {
      document.getElementById(id).inert = stack.length > 0;
    }
    stack.forEach((handle, depth) => {
      const active = depth === stack.length - 1;
      handle.overlay.style.zIndex = BASE_Z + depth * 10;
      handle.overlay.inert = !active;
      handle.panel.setAttribute("aria-modal", active ? "true" : "false");
    });
  }

  function usable(element) {
    return element?.isConnected && !element.matches(":disabled") && !element.closest("[inert], [hidden], .hidden");
  }

  function restoreFocus(opener, next) {
    let target = opener.element;
    if (!target?.isConnected && opener.hotspot && opener.room === stage().dataset.room) {
      target = [...stage().querySelectorAll(".hotspot")].find(el => el.dataset.hs === opener.hotspot);
    }
    if (next) target = usable(target) && next.panel.contains(target) ? target : next.panel;
    else if (!usable(target) || target === document.body) target = stage();
    target?.focus({ preventScroll: true });
  }

  function open(opts) {
    // opts: {title, bodyHTML|bodyEl, buttons:[{label,cls,onClick,close}], closable=true, className, onClose, noHead}
    const overlay = document.createElement("div");
    overlay.className = "popup-overlay";

    const panel = document.createElement("div");
    panel.className = "popup-panel" + (opts.className ? " " + opts.className : "");
    panel.setAttribute("role", "dialog");
    panel.tabIndex = -1;

    if (!opts.noHead) {
      const head = document.createElement("div");
      head.className = "popup-head";
      const title = document.createElement("h2");
      title.id = "popup-title-" + ++titleCount;
      title.textContent = opts.title || "";
      head.appendChild(title);
      panel.setAttribute("aria-labelledby", title.id);
      if (opts.closable !== false) {
        const x = document.createElement("button");
        x.type = "button";
        x.className = "popup-close";
        x.setAttribute("aria-label", "Close");
        x.innerHTML = '<svg class="ui-control-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6.5 6.5 11 11m0-11-11 11"/></svg>';
        x.addEventListener("click", () => close(handle));
        head.appendChild(x);
      }
      panel.appendChild(head);
    } else panel.setAttribute("aria-label", opts.title || "House 17");

    const body = document.createElement("div");
    body.className = "popup-body";
    if (opts.bodyEl) body.appendChild(opts.bodyEl);
    else body.innerHTML = opts.bodyHTML || "";
    panel.appendChild(body);

    if (opts.buttons && opts.buttons.length) {
      const foot = document.createElement("div");
      foot.className = "popup-foot";
      opts.buttons.forEach(b => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn small" + (b.cls ? " " + b.cls : "");
        btn.textContent = b.label;
        btn.addEventListener("click", () => {
          if (b.onClick) b.onClick(handle);
          if (b.close !== false) close(handle);
        });
        foot.appendChild(btn);
      });
      panel.appendChild(foot);
    }

    overlay.appendChild(panel);
    // click outside closes (topmost only)
    overlay.addEventListener("pointerdown", (e) => {
      if (e.target === overlay && opts.closable !== false && top() === handle) close(handle);
    });
    panel.addEventListener("pointerdown", e => e.stopPropagation());

    const element = document.activeElement;
    const opener = { element, room: stage().dataset.room, hotspot: element?.matches(".hotspot") ? element.dataset.hs : null };
    root().appendChild(overlay);
    const handle = { overlay, panel, body, opts, opener };
    if (opts.pausesClock) State.logTime();
    stack.push(handle);
    syncLayers();
    panel.focus({ preventScroll: true });
    AudioM.open();
    return handle;
  }

  function close(handle) {
    const i = stack.indexOf(handle);
    if (i < 0) return;
    if (handle.opts.pausesClock) State.logTime();
    const wasTop = top() === handle;
    for (const child of stack.slice(i + 1)) {
      if (handle.overlay.contains(child.opener.element)) child.opener = handle.opener;
    }
    stack.splice(i, 1);
    handle.overlay.inert = true;
    handle.overlay.classList.add("closing");
    syncLayers();
    const next = top();
    AudioM.close();
    setTimeout(() => handle.overlay.remove(), Settings.get("reducedMotion") ? 0 : 160);
    if (handle.opts.onClose) handle.opts.onClose();
    if (wasTop && top() === next) restoreFocus(handle.opener, next);
  }
  function top() { return stack[stack.length - 1] || null; }
  function closeTop() { const t = top(); if (t && t.opts.closable !== false) close(t); }
  function closeAll() { [...stack].reverse().forEach(close); }

  window.addEventListener("keydown", event => {
    const handle = top();
    if (!handle || event.defaultPrevented) return;
    if (event.key === "Escape" && !event.repeat) {
      event.preventDefault();
      closeTop();
    } else if (event.key === "Tab") {
      const items = [...handle.panel.querySelectorAll(tabbable)].filter(el =>
        el.tabIndex >= 0 && usable(el) && el.getClientRects().length);
      const at = items.indexOf(document.activeElement);
      if (at === -1 || (event.shiftKey ? at === 0 : at === items.length - 1)) {
        event.preventDefault();
        const target = (event.shiftKey ? items.at(-1) : items[0]) || handle.panel;
        target.focus();
      }
    }
  });
  return { open, close, closeTop, closeAll, top, count: () => stack.length,
    clockPaused: () => stack.some(handle => handle.opts.pausesClock) };
})();

/* ---------------- Custom cursor + click ripple ---------------- */
const Cursor = (() => {
  const el = () => document.getElementById("cursor");
  const label = () => document.getElementById("cursor-label");
  let x = -100, y = -100, raf = null;
  const isTouch = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;

  function init() {
    // click ripple + audio unlock work on ALL devices, including touch
    window.addEventListener("pointerdown", (e) => {
      spawnRipple(e.clientX, e.clientY);
      AudioM.unlockOnGesture();
      if (!isTouch) el().classList.add("down");
    });
    if (isTouch) { document.body.classList.add("touch"); return; }
    document.body.classList.add("custom-cursor");
    window.addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    window.addEventListener("pointerup", () => el().classList.remove("down"));
    document.addEventListener("mouseleave", () => el().classList.add("hidden"));
    document.addEventListener("mouseenter", () => el().classList.remove("hidden"));
    // hover state via delegation
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("button, .hotspot, a, input, .inv-item, [data-hoverable]");
      const lbl = label();
      if (t) {
        el().classList.add("hover");
        const txt = t.dataset && t.dataset.label;
        lbl.textContent = txt || "";
        if (txt) {
          // measure the label, then keep it inside the viewport: flip it to
          // the left of the cursor near the right edge, and above near the bottom
          lbl.style.left = "20px";
          lbl.style.top = "12px";
          lbl.style.display = "block";
          const w = lbl.offsetWidth, h = lbl.offsetHeight;
          const vw = window.innerWidth, vh = window.innerHeight;
          if (x + 20 + w > vw - 8) {
            const leftAligned = -(w + 20);
            lbl.style.left = (x - w - 20 < 0) ? `${8 - x}px` : `${leftAligned}px`;
          }
          if (y + 12 + h > vh - 8) lbl.style.top = `${-(h + 20)}px`;
        } else {
          lbl.style.display = "none";
        }
        if (t.classList.contains("hotspot") || t.tagName === "BUTTON") AudioM.hover();
      } else {
        el().classList.remove("hover");
        lbl.style.display = "none";
      }
    }, true);
  }
  function paint() { raf = null; el().style.transform = `translate(${x}px,${y}px)`; }

  function spawnRipple(cx, cy) {
    if (Settings.get("reducedMotion")) return;
    const roomCfg = ROOM_CONFIG[State.get().room];
    const color = (Popups.count() > 0) ? "#d8c9a8" : (roomCfg ? roomCfg.ripple : "#d8c9a8");
    const wrap = document.createElement("div");
    wrap.className = "ripple";
    wrap.style.transform = `translate(${cx}px,${cy}px)`;
    wrap.innerHTML = `<i style="border-color:${color}"></i><i style="border-color:${color}"></i>`;
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 750);
  }
  return { init };
})();

/* ---------------- Dialogue (typewriter, state machine — input is NEVER buffered) ----------------
   Rule: a new say() REPLACES whatever is queued. Spam clicking can never bank up
   future lines; when the player stops clicking, the narration stops with them. */
const Dialogue = (() => {
  const box = () => document.getElementById("dialogue");
  const txt = () => document.getElementById("dialogue-text");
  const keycap = () => document.getElementById("dialogue-key");
  let queue = [], typing = false, timer = null, full = "", idx = 0, hideTimer = null;
  let advancing = false; // consume-token: one advance per pointer event

  function refreshKeycap() {
    const k = keycap();
    if (!k) return;
    const key = typeof Controls !== "undefined" ? Controls.get("skip") : "Enter";
    const label = typeof Controls !== "undefined" ? Controls.label(key) : key;
    k.title = "Next line (" + label + ")";
    k.setAttribute("aria-keyshortcuts", key === " " ? "Space" : key);
  }

  function say(lines) {
    if (!Array.isArray(lines)) lines = [lines];
    lines = lines.filter(l => l && typeof l === "string" && l.trim());
    // REPLACE the queue — never accumulate stale narration from click spam
    queue = [...lines];
    clearTimeout(timer); clearTimeout(hideTimer);
    typing = false;
    // the house writes down everything you say, and so do you
    lines.forEach(t => { try { State.logSpeech(t); } catch (e) {} });
    refreshKeycap();
    next();
  }
  function scheduleNext(delay) {
    hideTimer = setTimeout(() => {
      // Keep a scrollable line open until the player chooses Next.
      if (txt().scrollHeight <= txt().clientHeight) next();
    }, delay);
  }
  function next() {
    clearTimeout(hideTimer);
    if (!queue.length) { hide(); return; }
    full = queue.shift(); idx = 0; typing = true;
    box().classList.remove("hidden");
    txt().textContent = "";
    txt().scrollTop = 0;
    if (Settings.get("reducedMotion")) { txt().textContent = full; typing = false; scheduleNext(Math.max(1700, full.length * 34)); return; }
    step();
  }
  function step() {
    if (idx <= full.length) {
      txt().textContent = full.slice(0, idx);
      idx += 1;
      timer = setTimeout(step, GAME_CONFIG.typewriterMs);
    } else {
      typing = false;
      scheduleNext(Math.max(1500, full.length * 30));
    }
  }
  /* advance right now: completes the typewriter and moves to the next line
     (or hides the box when the queue runs dry). Enter uses this so skipping
     is instant and repeatable; the pointer keeps its one-advance-per-event rule. */
  function advanceNow() {
    clearTimeout(timer); clearTimeout(hideTimer);
    if (typing) { txt().textContent = full; typing = false; }
    if (queue.length) next();
    else hide();
  }
  function skipOrAdvance(fromKey) {
    if (fromKey) {
      const k = keycap();
      if (k) { k.classList.remove("pressed"); void k.offsetWidth; k.classList.add("pressed"); }
      advanceNow();
      return;
    }
    if (advancing) return;           // consume: one advance per pointer event
    advancing = true;
    setTimeout(() => { advancing = false; }, 120);
    if (typing) { clearTimeout(timer); txt().textContent = full; typing = false; scheduleNext(Math.max(1400, full.length * 26)); }
    else { clearTimeout(hideTimer); next(); }
  }
  function hide() { box().classList.add("hidden"); }
  function clear() { queue = []; clearTimeout(timer); clearTimeout(hideTimer); typing = false; hide(); }
  function initEvents() {
    box().addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (keycap().contains(e.target) || Popups.count() || (e.target === txt() && txt().scrollHeight > txt().clientHeight)) return;
      skipOrAdvance(false);
    });
    const k = keycap();
    function advanceFromButton() {
      if (Popups.count()) return;
      skipOrAdvance(true);
      if (box().classList.contains("hidden")) document.getElementById("stage").focus({ preventScroll: true });
    }
    // A tap can end a scroll fling without generating a click.
    k?.addEventListener("pointerup", event => {
      if (event.pointerType === "touch" && event.isPrimary && k.contains(document.elementFromPoint(event.clientX, event.clientY))) {
        advanceFromButton();
      }
    });
    k?.addEventListener("click", event => {
      if (event.detail && (event.pointerType === "touch" || event.sourceCapabilities?.firesTouchEvents)) return;
      advanceFromButton();
    });
    refreshKeycap();
    window.addEventListener("keydown", (e) => {
      const key = (typeof Controls !== "undefined" ? Controls.get("skip") : "Enter");
      if (e.key !== key || e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey
        || e.target?.closest?.('button, input, select, textarea, summary, a[href], [role="button"], [contenteditable]')) return;
      if (box().classList.contains("hidden")) return;
      if (Popups.count() > 0) return;
      e.preventDefault();
      skipOrAdvance(true);
    });
  }
  /* Varied response picker. The protagonist notices their own repetition:
     heavy spam earns self aware lines instead of endlessly cycling the pool. */
  const REPEAT_LINES = [
    "Why am I counting these?",
    "That is the fourth time I have checked.",
    "I keep checking the same thing. It has not changed.",
    "What am I doing? It was the same a second ago.",
    "I know what is there. I looked. Twice.",
    "If it changes, it will not be while I am staring at it.",
    "Enough. The house is patient. I should be too.",
  ];
  function pick(id, pool) {
    const n = State.bumpClick(id);
    if (n >= 4) {
      // from the 4th rapid re-check onward, mix in self aware commentary
      if ((n - 4) % 2 === 0) return REPEAT_LINES[Math.floor((n - 4) / 2) % REPEAT_LINES.length];
    }
    return pool[(n - 1) % pool.length];
  }
  function append(line) {
    if (typeof line !== "string" || !line.trim()) return;
    if (box().classList.contains("hidden")) { say(line); return; }
    queue.push(line);
    try { State.logSpeech(line); } catch (e) {}
  }
  return { say, append, hide, clear, initEvents, pick, refreshKeycap };
})();

/* ---------------- Mirror return: the house repairs the glass ----------------
   Once the mirror is shattered, every 17 seconds the house checks whether
   the player has left the hallway. The moment they are gone, the mirror
   quietly comes back whole. One return only: the surprise is in the
   noticing, and the house never repeats a trick it has already landed. */
const MirrorReturn = (() => {
  let iv = null;
  const CADENCE_MS = 17000;
  function attempt() {
    if (!State.flag("mirrorShattered") || State.flag("mirrorReturned")) { stop(); return false; }
    if (State.get().room === "hallway") return false; // the glass waits to be unobserved
    stop();
    if (typeof Mirror !== "undefined" && Mirror.heal) {
      Mirror.heal();
    } else {
      State.setFlag("mirrorShattered", false);
      State.setFlag("mirrorCracked", false);
      State.setFlag("mirrorHealed", true);
      State.setFlag("mirrorReturned", true);
    }
    return true;
  }
  function start() {
    if (iv || State.flag("mirrorReturned")) return;
    iv = setInterval(attempt, CADENCE_MS);
  }
  function stop() { if (iv) { clearInterval(iv); iv = null; } }
  return { start, stop, attempt, cadence: CADENCE_MS };
})();

/* ---------------- Stage scaling ---------------- */
const Stage = (() => {
  function fit() {
    const st = document.getElementById("stage");
    const s = Math.min(window.innerWidth / GAME_CONFIG.stage.w, window.innerHeight / GAME_CONFIG.stage.h);
    st.style.transform = `translate(-50%,-50%) scale(${s})`;
    st.style.setProperty("--stage-ui", Math.max(s, .8) / s);
    st.style.setProperty("--stage-viewport-height", window.innerHeight / s + "px");
  }
  function init() { fit(); window.addEventListener("resize", fit); }
  return { init, fit };
})();

/* ---------------- Small helpers ---------------- */
function $(sel) { return document.querySelector(sel); }
// One room notice at a time. Optional ambient captions cannot replace action feedback.
const RoomFeedback = (() => {
  const line = () => $("#room-feedback");
  let timer = null, activeAction = false;
  function clear() {
    clearTimeout(timer);
    timer = null;
    activeAction = false;
    line().textContent = "";
  }
  function show(text, ambient = false) {
    if (ambient && (activeAction || !$("#dialogue").classList.contains("hidden"))) return;
    clearTimeout(timer);
    activeAction = !ambient;
    line().textContent = text;
    timer = setTimeout(clear, 3100);
  }
  return { show, clear };
})();
function toast(msg) { RoomFeedback.show(msg); }
let fadeTimer, fadeRelease;
function cancelFade() {
  clearTimeout(fadeTimer);
  clearTimeout(fadeRelease);
  $("#fader").classList.remove("on");
}
function fadeTransition(fn, dur) {
  const f = $("#fader");
  cancelFade();
  f.classList.add("on");
  const wait = Settings.get("reducedMotion") ? 130 : (dur || 460);
  fadeTimer = setTimeout(() => { fn(); fadeRelease = setTimeout(() => f.classList.remove("on"), 60); }, wait);
}
