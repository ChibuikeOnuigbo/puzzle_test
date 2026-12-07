/* HOUSE 17 — main game controller: menus, HUD, hints, settings, act transitions, endings, boot. */
"use strict";

const Game = (() => {

  /* ---------- inventory icons (vector, replaceable via this registry) ---------- */
  const ITEM_DEFS = {
    houseKey: { name: "House key", svg: `<svg viewBox="0 0 40 40"><circle cx="12" cy="20" r="7" fill="none" stroke="#c9a35f" stroke-width="3.4"/><rect x="18" y="18" width="18" height="4" fill="#c9a35f"/><rect x="30" y="22" width="3" height="5" fill="#c9a35f"/><rect x="25" y="22" width="3" height="4" fill="#c9a35f"/></svg>` },
    studyKey: { name: "Study key", svg: `<svg viewBox="0 0 40 40"><circle cx="12" cy="20" r="6" fill="none" stroke="#e8a04c" stroke-width="3"/><rect x="17" y="18.4" width="17" height="3.4" fill="#e8a04c"/><rect x="29" y="21" width="2.6" height="5" fill="#e8a04c"/></svg>` },
    ironKey: { name: "Iron key", svg: `<svg viewBox="0 0 40 40"><circle cx="11" cy="20" r="7" fill="none" stroke="#8f9691" stroke-width="4"/><rect x="17" y="18" width="19" height="4.6" fill="#8f9691"/><rect x="31" y="22" width="3.4" height="6" fill="#8f9691"/><rect x="25" y="22" width="3.4" height="5" fill="#8f9691"/></svg>` },
    torch: { name: "Flashlight", svg: `<svg viewBox="0 0 40 40"><rect x="6" y="16" width="20" height="8" rx="3" fill="#8f9691"/><rect x="24" y="13" width="8" height="14" rx="2" fill="#6b7370"/><circle cx="34" cy="20" r="4" fill="#e8c87a"/></svg>` },
    battery: { name: "Spare batteries", svg: `<svg viewBox="0 0 40 40"><rect x="9" y="10" width="10" height="23" rx="2" fill="#a98552"/><rect x="22" y="10" width="10" height="23" rx="2" fill="#a98552"/><path d="M12 7h4v4h-4zm13 0h4v4h-4z" fill="#d1c3a7"/><path d="M10 16h8m5 0h8" stroke="#3a3b31" stroke-width="3"/></svg>` },
    pen: { name: "Fountain pen", svg: `<svg viewBox="0 0 40 40"><rect x="6" y="18" width="22" height="5" rx="2.5" fill="#c9a35f" transform="rotate(-18 17 20)"/><polygon points="28,13 35,16 28,19" fill="#8a7148" transform="rotate(-18 17 20)"/></svg>` },
    paper: { name: "Blank sheet", svg: `<svg viewBox="0 0 40 40"><rect x="10" y="7" width="20" height="26" fill="#ded4bb"/><rect x="10" y="7" width="20" height="26" fill="none" stroke="#8f8778" stroke-width="1.4"/></svg>` },
    page17: { name: "The rewritten page", svg: `<svg viewBox="0 0 40 40"><rect x="10" y="7" width="20" height="26" fill="#ded4bb"/><path d="M13,13 h14 M13,18 h14 M13,23 h9" stroke="#5d4a35" stroke-width="1.6"/><text x="24" y="30" font-size="9" fill="#8a3a2c" font-family="Georgia">17</text></svg>` },
    notePage: { name: "The loose page", svg: `<svg viewBox="0 0 40 40"><rect x="11" y="8" width="18" height="24" fill="#d8c9a8" transform="rotate(6 20 20)"/><path d="M14,14 h11 M14,18 h11 M14,22 h7" stroke="#6b5544" stroke-width="1.4" transform="rotate(6 20 20)"/></svg>` },
    lens: { name: "Surveyor's lens", svg: `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="12" ry="12" fill="none" stroke="#c9a35f" stroke-width="3.2"/><ellipse cx="20" cy="20" rx="8" ry="8" fill="#6a86a8" opacity="0.65"/><path d="M18,13 q2,-5 5,0" stroke="#c9d8e6" stroke-width="2" fill="none"/><rect x="28" y="28" width="4" height="9" rx="1.6" fill="#c9a35f" transform="rotate(45 30 32)"/></svg>` },
    shard: { name: "A sliver of black glass", svg: `<svg viewBox="0 0 40 40"><polygon points="20,4 32,16 24,34 12,22" fill="#1a2730" stroke="#c9d8e6" stroke-width="1.2"/><polygon points="20,4 24,12 16,14" fill="#3a5266" opacity="0.8"/></svg>` },
  };

  const keyLocks = {
    houseKey: ["porch", "door", "The house key fits the front door on the porch."],
    studyKey: ["landing", "gostudy", "The study key fits the door off the upstairs landing."],
    ironKey: ["hallway", "udoor", "The iron key fits the basement hatch in the hallway floor."],
  };

  const toolUse = (id) => {
    if (Object.hasOwn(keyLocks, id)) {
      const [room, lock, hint] = keyLocks[id];
      if (State.get().room === room) RoomActions[room][lock]();
      else Dialogue.say(hint);
      return;
    }
    switch (id) {
      case "torch": Flashlight.toggle(); break;
      case "battery": Flashlight.reload(); break;
      case "lens": {
        const on = Settings.get("labelsOn");
        if (typeof FX !== "undefined") FX.labelsOn(!on);
        AudioM.click();
        Dialogue.say(on ? "The room labels sink back into the walls." : "The surveyor’s lens brings the room labels into view.");
        break;
      }
      case "pen":
      case "paper":
        if (canRewrite()) rewritePage();
        else Dialogue.say(id === "pen" ? "I need a blank sheet to rewrite Entry 17." : "I need a pen to rewrite Entry 17.");
        break;
      case "notePage": openLoosePage(); break;
      case "page17": showEntry(true); break;
      case "shard": Dialogue.say("The shard still reflects a corner of the mirror I broke."); break;
    }
  };

  function useSelected() {
    const id = State.selected();
    if (id && State.quickList().includes(id) && !Rooms.transitioning()) toolUse(id);
  }

  /* ---------------- confusion: the hint button knows when you are lost ----------------
     Wasted time, aimless clicking and long minutes with nothing solved raise
     the needle. Progress (an objective, a checkpoint, an item, a discovery)
     settles it. When the needle is high, the ? button glows: a quiet way of
     saying "you are not stuck. You are between ideas." */
  const Confusion = (() => {
    let pts = 0, lastProgress = Date.now();
    const cap = 100;
    function paint() { document.getElementById("btn-hint").classList.toggle("glow", isStuck()); }
    function add(n) { pts = Math.min(cap, pts + n); }
    function onProgress() { lastProgress = Date.now(); pts = Math.max(0, pts - 34); paint(); }
    function onWastedClick() { add(2); paint(); }
    function tick() {
      pts = Math.max(0, pts - 1);
      const idle = Date.now() - lastProgress;
      if (idle > 150000) add(2);   // more than two and a half minutes with nothing solved
      if (idle > 300000) add(3);   // five minutes: the house is the only one talking
      paint();
    }
    function settle() { pts = 0; lastProgress = Date.now(); paint(); }
    function level() { return pts; }
    function isStuck() { return pts >= 45; }
    return { tick, onProgress, onWastedClick, settle, level, isStuck };
  })();

  function canRewrite() {
    return State.flag("pageEaten") && !State.flag("pageRewritten") && State.hasItem("pen") && State.hasItem("paper");
  }

  function showEntry(rewritten) {
    const body = document.createElement("div");
    body.innerHTML = `
      <p>Entry 17. It knows when I count. It waits for the numbers.</p>
      <p>The door under the house answers to the Study tape. Two quick, one slow.</p>
      <p>Paper is safe. Paper has no voice for it to hear. Unless it holds the paper. Never let it hold the paper.</p>
      ${rewritten ? '<p class="small-note">Copied from memory in my own hand.</p>' : ""}`;
    if (!rewritten && State.flag("hasBag") && State.hasItem("notePage") && !State.bagList().includes("notePage")) {
      body.insertAdjacentHTML("beforeend", '<button class="btn small" type="button" data-stow-note>Stow the loose page</button>');
    }
    const handle = Popups.open({ title: rewritten ? "THE PAGE, REWRITTEN" : "A LOOSE PAGE", bodyEl: body });
    body.querySelector("[data-stow-note]")?.addEventListener("click", () => {
      if (!State.stowItem("notePage")) { toast("Backpack is full"); return; }
      AudioM.close();
      Popups.close(handle);
    });
  }

  function openLoosePage() { showEntry(false); }

  function rewritePage() {
    if (!canRewrite()) return;
    State.removeItem("pen");
    State.removeItem("paper");
    State.addItem("page17");
    State.setFlag("pageRewritten");
    if (State.get().objective === "page_gone") State.setObjective(State.flag("prevObj") || "after_notebook");
    State.addAware(3);
    AudioM.discover();
    if (inventoryHandle) Popups.close(inventoryHandle);
    showEntry(true);
    Dialogue.say("Entry 17 is in my coat pocket, where the house can’t take it again.");
    refreshHUD();
  }

  function chooseQuick(slot) {
    const id = State.quickList()[slot - 1];
    equip(id && id !== State.selected() ? id : null);
  }

  function equip(id) {
    if (State.selected() === "torch" && id !== "torch") Flashlight.stow();
    State.select(id);
  }

  function openInventory() {
    if (!State.flag("hasBag") || Popups.count()) return;
    const el = document.createElement("div");
    let handle;
    function paint(focus) {
      const quick = State.quickList();
      const carried = State.get().inventory.filter(id => Object.hasOwn(ITEM_DEFS, id));
      const bag = State.bagList().filter(id => Object.hasOwn(ITEM_DEFS, id));
      const selected = State.selected();
      el.innerHTML = `
        <div class="inv-grid">
          <section>
            <h3>Quick slots</h3>
            ${carried.map(id => `<div class="inv-tool${id === selected ? " selected" : ""}">
              ${ITEM_DEFS[id].svg}<span>${quick.includes(id) ? (quick.indexOf(id) + 1) + " · " : ""}${ITEM_DEFS[id].name}</span>
              ${quick.includes(id) ? `<button class="btn small" type="button" data-sel="${id}" aria-label="${id === selected ? "Put away" : "Equip"} ${ITEM_DEFS[id].name}">${id === selected ? "Put away" : "Equip"}</button>` : ""}
              ${id !== "page17" ? `<button class="btn small" type="button" data-put="${id}" aria-label="Stow ${ITEM_DEFS[id].name}">Stow</button>` : ""}
            </div>`).join("") || '<p class="inv-empty">Empty</p>'}
          </section>
          <section>
            <h3>Backpack <span>${bag.length}/${State.bagCapacity}</span></h3>
            ${bag.map(id => `<div class="inv-tool">${ITEM_DEFS[id].svg}<span>${ITEM_DEFS[id].name}</span>
              <button class="btn small" type="button" data-take="${id}" aria-label="Take out ${ITEM_DEFS[id].name}">Take out</button>
            </div>`).join("") || '<p class="inv-empty">Empty</p>'}
          </section>
        </div>
        <p class="inv-response" role="status"></p>
        ${canRewrite() ? '<button class="btn small primary" type="button" id="rewriteBtn">Rewrite Entry 17</button>' : ""}`;
      if (focus) (el.querySelector(focus) || el.querySelector("button") || handle.panel).focus();
    }

    el.addEventListener("click", event => {
      const action = event.target.closest("button");
      if (!action) return;
      const { sel, put, take } = action.dataset;
      if (sel) {
        equip(sel === State.selected() ? null : sel);
        Popups.close(handle);
      } else if (put) {
        if (!State.stowItem(put)) {
          el.querySelector(".inv-response").textContent = "Backpack is full.";
          return;
        }
        if (put === "torch") Flashlight.stow();
        AudioM.close();
        paint(`[data-take="${put}"]`);
      } else if (take) {
        if (!State.retrieveItem(take)) {
          el.querySelector(".inv-response").textContent = "Stow an item to free a quick slot.";
          return;
        }
        equip(take);
        AudioM.pickup();
        paint(`[data-sel="${take}"]`);
      } else if (action.id === "rewriteBtn") rewritePage();
    });

    paint();
    handle = Popups.open({ title: "BACKPACK", bodyEl: el, className: "backpack-panel", onClose() { inventoryHandle = null; } });
    inventoryHandle = handle;
    handle.refreshItems = paint;
  }

  /* ---------- HUD ---------- */
  function refreshHUD() {
    document.getElementById("btn-notes").hidden = false;
    const hasBag = !!State.flag("hasBag");
    document.getElementById("btn-inventory").hidden = !hasBag;
    document.getElementById("btn-hint").classList.toggle("glow", Confusion.isStuck());

    const bottom = document.getElementById("hud-bottom");
    const bar = document.getElementById("pocket-bar");
    const hand = document.getElementById("hand-slot");
    const selected = State.selected();
    const slots = State.quickList();
    const focus = bar.contains(document.activeElement) && document.activeElement.dataset.quickSlot;
    bar.innerHTML = slots.flatMap((id, index) => {
      const item = Object.hasOwn(ITEM_DEFS, id) && ITEM_DEFS[id];
      if (!item) return [];
      const number = index + 1;
      const name = item.name;
      return `<button class="pocket" type="button" data-quick-slot="${number}" data-quick-item="${id}"
        aria-label="Slot ${number} · ${name}" aria-pressed="${selected === id}" title="${name}" aria-keyshortcuts="${number}">
        <span class="pocket-num">${number}</span>${item.svg}
      </button>`;
    }).join("");
    if (focus) (bar.querySelector(`[data-quick-slot="${focus}"]`) || document.getElementById("stage")).focus({ preventScroll: true });

    const equipped = Object.hasOwn(ITEM_DEFS, selected) && ITEM_DEFS[selected];
    if (!equipped && document.activeElement === hand) document.getElementById("stage").focus({ preventScroll: true });
    hand.hidden = !equipped;
    hand.disabled = !equipped;
    hand.setAttribute("aria-label", equipped ? "Use " + equipped.name : "No item equipped");
    const key = Controls.label(Controls.get("tool"));
    hand.title = equipped ? `Use ${equipped.name} (${key})` : "No item equipped";
    hand.innerHTML = equipped
      ? `${equipped.svg}<span class="hand-action">
        <span class="hand-action-detail">Use <kbd>${key}</kbd>
          ${selected === "torch" ? `<span data-flashlight-reading>${Flashlight.label()}</span>` : ""}
        </span></span>`
      : "";
    bottom.classList.toggle("hidden", !slots.some(Boolean) && !equipped);
  }
/* The notebook keeps evidence within reach while a lock or report is open. */
  let notebookHandle = null;
  // A guide belongs to this live workbench. Returning to its notes should
  // not erase clues or increment the hint counter a second time.
  const workbenchHints = new WeakMap();
  const referenceFileLead = () => Survey.referenceOptional() ? null : Counterfoil.objective() || DemoRecords.objective();
  function referenceReplayLead() {
    if (!Survey.referenceOptional()) return ReferenceReplay.objective();
    // Side work can guide a player who has started the cassette, but it
    // should not steer the main investigation from unrelated rooms.
    if (State.flag("intakeReplayOpen") && ["hallway","kitchen","study","basement"].includes(State.get().room))
      return ReferenceReplay.objective();
    return null;
  }
  function objective() {
    return StoneStayedRoom.objective() || MovingPointRoom.objective() || ColdStrokeRoom.objective() || FootstepWitnessRoom.objective() || SoftLandingRoom.objective() || HeldStoolRoom.objective() || LowShelfRoom.objective() || ColdHandoffRoom.objective() || WindowLedgerRoom.objective() || LandingMeasureRoom.objective() || SplitTallyRoom.objective() || RainLaneRoom.objective() || PaintedStreetRoom.objective() || ReleaseCageRoom.objective() || WaxWitnessRoom.objective() || WaitingPlatformRoom.objective() || ReturnTicketRoom.objective() || BlindPassageRoom.objective() || StitchedPlanRoom.objective() || ThirdLandingRoom.objective() || SpeakingTubeRoom.objective() || NarrowCargoRoom.objective() || SecondHeadcountRoom.objective() || CountercopyRoom.objective() || BorrowedOutlineRoom.objective() || EmptyCotRoom.objective() || UnclaimedRow.objective() || HushedUsherRoom.objective() || QuietMaskRoom.objective() || GhostApronRoom.objective() || PrompterPitRoom.objective() || AudienceGalleryRoom.objective() || FlyLoftRoom.objective() || SceneryDockRoom.objective() || DressingLoftRoom.objective() || ReceivingWitnessTapeRoom.objective() || ReceivingTurntableRoom.objective() || CreasedAddressRoom.objective() || CountervoiceRoom.objective() || TwoTinesRoom.objective() || ColdGlassRoom.objective() || ReturnedServingsRoom.objective() || DryStairWitnessRoom.objective() || WitnessLiningRoom.objective() || CornerDepositionRoom.objective() || OrchardRunoffRoom.objective() || ShiftDummyRoom.objective() || UnfiredPlateRoom.objective() || CoatShadeRoom.objective() || PinPocketRoom.objective() || LevelTableRoom.objective() || SecondShadowRoom.objective() || ReturnShuntRoom.objective() || NameSidingRoom.objective() || FalseRookeryRoom.objective() || QuietCircuitRoom.objective() || ThirdFootfallRoom.objective() || BlindIntervalRoom.objective() || FixedLandingRoom.objective() || ErasedFootwayRoom.objective() || SurveyUnderprintRoom.objective() || FalseMeridianRoom.objective() || DutyGearRoom.objective() || TensionShelfRoom.objective() || BacklitAlibiRoom.objective() || SiltNurseryRoom.objective() || LowerCisternRoom.objective() || UnplayedNoteRoom.objective() || EmptyShiftRoom.objective() || BorrowedMinuteRoom.objective() || GlassSidingRoom.objective() || DressersDoubleRoom.objective() || ShutWindRoom.objective() || UnderShelfRoom.objective() || KeeperBoltRoom.objective() || UnderpaintRoom.objective() || UnheardFloorRoom.objective() || TideCabinetRoom.objective() || HemExchangeRoom.objective() || ButtonLedgerRoom.objective() || WarmRoom.objective() || WaitingRoom.objective() || OffsetRoom.objective() || NeighbourRoom.objective() || DryingPassageRoom.objective() || GreenSillRoom.objective() || ChalkYard.objective() || RainBench.objective() || DocketRoom.objective() || MarginRoom.objective() || PrintmakerRoom.objective() || CallerRoom.objective() || ApertureRoom.objective() || EchoJointRoom.objective() || HandoffRoom.objective() || WitnessRoom.objective() || LongWardRoom.objective() || TetherRoom.objective() || TransomRoom.objective() || RainRoom.objective() || BellRoom.objective() || ProcessionRoom.objective() || LintelRoom.objective() || NellRoom.objective() || BlindRoom.objective() || BreathRoom.objective() || HoistRoom.objective() || CorkRoom.objective() || PumpRoom.objective() || WashReceipt.objective() || MinuteCarrier.objective() || FoldStair.objective() || BlankTrack.objective() || Refuge.objective() || LanternCut.objective() || CollectorRun.objective() || StreetIndex.objective() || NightRoster.objective() || ReturnDelivery.objective() || WeightRoom.objective() || OfficeGallery.objective() || OfficeReport.objective() || OperatorTrail.objective()
      || referenceFileLead() || SluiceEscape.objective() || GateNegative.objective() || referenceReplayLead() || Survey.objective()
      || ServiceWing.objective() || DispatchCage.objective() || MissingMinute.objective() || BorrowedWall.currentLead() || Investigation.objective() || OBJECTIVES[State.get().objective] || "Inspect the room.";
  }

  const checkpointRoom = note => ROOM_CONFIG[note.room]?.name || note.room || "Unknown room";
  function checkpointRow(note) {
    const row = document.createElement("li");
    row.className = "note-row";
    row.innerHTML = '<span class="note-t"></span><span class="note-room"></span>';
    row.querySelector(".note-t").textContent = note.note;
    row.querySelector(".note-room").textContent = checkpointRoom(note);
    return row;
  }

  function wireCheckpointArchive(el, notes) {
    const byNewest = notes.slice().reverse();
    const roomNames = [...new Set(byNewest.map(checkpointRoom))].sort((a, b) => a.localeCompare(b));
    const query = el.querySelector("[data-checkpoint-search]");
    const room = el.querySelector("[data-checkpoint-room]");
    const status = el.querySelector("[data-checkpoint-status]");
    const list = el.querySelector("[data-checkpoint-results]");
    const more = el.querySelector("[data-checkpoint-more]");
    const pageSize = 12;
    let limit = pageSize;
    for (const name of roomNames) {
      const option = document.createElement("option");
      option.value = option.textContent = name;
      room.append(option);
    }

    function paint(keepPlace = false) {
      const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const matches = byNewest.filter(note => {
        const place = checkpointRoom(note);
        const haystack = `${note.note} ${place}`.toLowerCase();
        return (!room.value || room.value === place) && words.every(word => haystack.includes(word));
      });
      const visible = matches.slice(0, limit);
      list.replaceChildren(...visible.map(checkpointRow));
      status.textContent = !notes.length ? "Clues you inspect will appear here."
        : !matches.length ? "No checkpoints match. Try a different search or choose All rooms."
        : visible.length < matches.length ? `Showing ${visible.length} of ${matches.length} checkpoints. Newest first.`
        : `${matches.length} ${matches.length === 1 ? "checkpoint" : "checkpoints"}. Newest first.`;
      more.hidden = visible.length >= matches.length;
      if (keepPlace) {
        // Moving focus to the first newly displayed note makes the expanded
        // section immediately available to keyboard and screen-reader users.
        const firstNew = list.children[limit - pageSize];
        if (firstNew) {
          firstNew.tabIndex = -1;
          firstNew.focus();
        }
      }
    }
    const reset = () => { limit = pageSize; paint(); };
    query.addEventListener("input", reset);
    room.addEventListener("change", reset);
    more.addEventListener("click", () => { limit += pageSize; paint(true); });
    paint();
  }

  function openNotebook(tab, guide) {
    if (notebookHandle) {
      if (Popups.top() === notebookHandle) notebookHandle.showTab(tab, true);
      return;
    }
    const parent = Popups.top();
    const guideOwner = guide && parent?.opts.guide === guide ? parent : null;
    const notes = State.notesList().filter(note => typeof note?.note === "string");
    const localHints = typeof guide?.hints === "function" ? guide.hints() : guide?.hints;
    const currentLead = ReturnDelivery.objective() || DocketRoom.objective() || MarginRoom.objective() || PrintmakerRoom.objective() || CallerRoom.objective() || ApertureRoom.objective() || EchoJointRoom.objective() || HandoffRoom.objective() || WitnessRoom.objective() || LongWardRoom.objective() || TetherRoom.objective() || TransomRoom.objective() || RainRoom.objective() || BellRoom.objective() || ProcessionRoom.objective() || LintelRoom.objective() || NellRoom.objective() || BlindRoom.objective() || BreathRoom.objective() || HoistRoom.objective() || CorkRoom.objective() || PumpRoom.objective() || WeightRoom.objective() || OfficeGallery.objective() || OfficeReport.objective() || OperatorTrail.objective()
      || referenceFileLead() || SluiceEscape.objective() || GateNegative.objective() || referenceReplayLead() || Survey.objective();
    // Room guidance is available on request, never overlaid on arrival.
    const room = State.get().room;
    const earlyHall = room === "hallway" && State.get().objective === "find_study";
    const roomHints = (earlyHall && !State.flag("hallLampOn"))
      ? ["Try the hallway lamp first.", ...HINTS.find_study.slice(1)]
      : room === "attic" && State.hasItem("torch") && Flashlight.reading().status !== "empty" && !Flashlight.reading().on
        ? ["Equip the flashlight and select Use.", ...(HINTS[State.get().objective] || [])]
        : null;
    const tiers = (StoneStayedRoom.objective()&&StoneStayedRoom.hints) || (MovingPointRoom.objective() && MovingPointRoom.hints) || (ColdStrokeRoom.objective() && ColdStrokeRoom.hints) || (FootstepWitnessRoom.objective() && FootstepWitnessRoom.hints) || (SoftLandingRoom.objective() && SoftLandingRoom.hints) || (HeldStoolRoom.objective() && HeldStoolRoom.hints) || (LowShelfRoom.objective() && LowShelfRoom.hints) || (ColdHandoffRoom.objective() && ColdHandoffRoom.hints) || (WindowLedgerRoom.objective() && WindowLedgerRoom.hints) || (LandingMeasureRoom.objective() && LandingMeasureRoom.hints) || (SplitTallyRoom.objective() && SplitTallyRoom.hints) || (RainLaneRoom.objective() && RainLaneRoom.hints) || (PaintedStreetRoom.objective() && PaintedStreetRoom.hints) || (ReleaseCageRoom.objective() && ReleaseCageRoom.hints) || (WaxWitnessRoom.objective() && WaxWitnessRoom.hints) || (WaitingPlatformRoom.objective() && WaitingPlatformRoom.hints) || (ReturnTicketRoom.objective() && ReturnTicketRoom.hints) || (BlindPassageRoom.objective() && BlindPassageRoom.hints) || (StitchedPlanRoom.objective() && StitchedPlanRoom.hints) || (ThirdLandingRoom.objective() && ThirdLandingRoom.hints) || (SpeakingTubeRoom.objective() && SpeakingTubeRoom.hints) || (NarrowCargoRoom.objective() && NarrowCargoRoom.hints) || (SecondHeadcountRoom.objective() && SecondHeadcountRoom.hints) || (CountercopyRoom.objective() && CountercopyRoom.hints) || (BorrowedOutlineRoom.objective() && BorrowedOutlineRoom.hints) || (EmptyCotRoom.objective() && EmptyCotRoom.hints) || (UnclaimedRow.objective() && UnclaimedRow.hints) || (HushedUsherRoom.objective() && HushedUsherRoom.hints) || (QuietMaskRoom.objective() && QuietMaskRoom.hints) || (GhostApronRoom.objective() && GhostApronRoom.hints) || (PrompterPitRoom.objective() && PrompterPitRoom.hints) || (AudienceGalleryRoom.objective() && AudienceGalleryRoom.hints) || (FlyLoftRoom.objective() && FlyLoftRoom.hints) || (SceneryDockRoom.objective() && SceneryDockRoom.hints) || (DressingLoftRoom.objective() && DressingLoftRoom.hints) || (ReceivingWitnessTapeRoom.objective() && ReceivingWitnessTapeRoom.hints) || (ReceivingTurntableRoom.objective() && ReceivingTurntableRoom.hints) || (CreasedAddressRoom.objective() && CreasedAddressRoom.hints) || (CountervoiceRoom.objective() && CountervoiceRoom.hints) || (TwoTinesRoom.objective() && TwoTinesRoom.hints) || (ColdGlassRoom.objective() && ColdGlassRoom.hints) || (ReturnedServingsRoom.objective() && ReturnedServingsRoom.hints) || localHints || (DryStairWitnessRoom.objective() && DryStairWitnessRoom.hints) || (WitnessLiningRoom.objective() && WitnessLiningRoom.hints) || (CornerDepositionRoom.objective() && CornerDepositionRoom.hints) || (OrchardRunoffRoom.objective() && OrchardRunoffRoom.hints) || (ShiftDummyRoom.objective() && ShiftDummyRoom.hints) || (UnfiredPlateRoom.objective() && UnfiredPlateRoom.hints) || (CoatShadeRoom.objective() && CoatShadeRoom.hints) || (PinPocketRoom.objective() && PinPocketRoom.hints) || (LevelTableRoom.objective() && LevelTableRoom.hints) || (SecondShadowRoom.objective() && SecondShadowRoom.hints) || (ReturnShuntRoom.objective() && ReturnShuntRoom.hints) || (NameSidingRoom.objective() && NameSidingRoom.hints) || (FalseRookeryRoom.objective() && FalseRookeryRoom.hints) || (QuietCircuitRoom.objective() && QuietCircuitRoom.hints) || (ThirdFootfallRoom.objective() && ThirdFootfallRoom.hints) || (BlindIntervalRoom.objective() && BlindIntervalRoom.hints) || (FixedLandingRoom.objective() && FixedLandingRoom.hints) || (ErasedFootwayRoom.objective() && ErasedFootwayRoom.hints) || (SurveyUnderprintRoom.objective() && SurveyUnderprintRoom.hints) || (FalseMeridianRoom.objective() && FalseMeridianRoom.hints) || (DutyGearRoom.objective() && DutyGearRoom.hints) || (TensionShelfRoom.objective() && TensionShelfRoom.hints) || (BacklitAlibiRoom.objective() && BacklitAlibiRoom.hints) || (SiltNurseryRoom.objective() && SiltNurseryRoom.hints) || (LowerCisternRoom.objective() && LowerCisternRoom.hints) || (UnplayedNoteRoom.objective() && UnplayedNoteRoom.hints) || (EmptyShiftRoom.objective() && EmptyShiftRoom.hints) || (BorrowedMinuteRoom.objective() && BorrowedMinuteRoom.hints) || (GlassSidingRoom.objective() && GlassSidingRoom.hints) || (DressersDoubleRoom.objective() && DressersDoubleRoom.hints) || (ShutWindRoom.objective() && ShutWindRoom.hints) || (UnderShelfRoom.objective() && UnderShelfRoom.hints) || (KeeperBoltRoom.objective() && KeeperBoltRoom.hints) || (UnderpaintRoom.objective() && UnderpaintRoom.hints) || (UnheardFloorRoom.objective() && UnheardFloorRoom.hints) || (TideCabinetRoom.objective() && TideCabinetRoom.hints) || (HemExchangeRoom.objective() && HemExchangeRoom.hints) || (ButtonLedgerRoom.objective() && ButtonLedgerRoom.hints) || (WarmRoom.objective() && WarmRoom.hints) || (WaitingRoom.objective() && WaitingRoom.hints) || (OffsetRoom.objective() && OffsetRoom.hints) || (NeighbourRoom.objective() && NeighbourRoom.hints) || (DryingPassageRoom.objective() && DryingPassageRoom.hints) || (GreenSillRoom.objective() && GreenSillRoom.hints) || (ChalkYard.objective() && ChalkYard.hints) || (RainBench.objective() && RainBench.hints) || (DocketRoom.objective() && DocketRoom.hints) || (MarginRoom.objective() && MarginRoom.hints) || (PrintmakerRoom.objective() && PrintmakerRoom.hints) || (CallerRoom.objective() && CallerRoom.hints) || (ApertureRoom.objective() && ApertureRoom.hints) || (EchoJointRoom.objective() && EchoJointRoom.hints) || (HandoffRoom.objective() && HandoffRoom.hints) || (WitnessRoom.objective() && WitnessRoom.hints) || (LongWardRoom.objective() && LongWardRoom.hints) || (TetherRoom.objective() && TetherRoom.hints) || (TransomRoom.objective() && TransomRoom.hints) || (RainRoom.objective() && RainRoom.hints) || (BellRoom.objective() && BellRoom.hints) || (ProcessionRoom.objective() && ProcessionRoom.hints) || (LintelRoom.objective() && LintelRoom.hints) || (NellRoom.objective() && NellRoom.hints) || (BlindRoom.objective() && BlindRoom.hints) || (BreathRoom.objective() && BreathRoom.hints) || (HoistRoom.objective() && HoistRoom.hints) || (CorkRoom.objective() && CorkRoom.hints) || (PumpRoom.objective() && PumpRoom.hints) || (WeightRoom.active() && WeightRoom.pending() && WeightRoom.hints) || (BorrowedWall.currentLead() && BorrowedWall.hints) || (WashReceipt.objective() && WashReceipt.hints) || (MinuteCarrier.pending() && MinuteCarrier.hints) || (FoldStair.pending() && FoldStair.hints) || (BlankTrack.pending() && BlankTrack.hints) || (Refuge.active() && Refuge.pending() && Refuge.hints) || (LanternCut.active() && !LanternCut.complete() && LanternCut.hints) || CollectorRun.hints() || (SluiceEscape.objective() && SluiceEscape.hints) || (GateNegative.objective() && GateNegative.hints) || (currentLead && [currentLead]) || SkyArchive.hints() || Investigation.hints()
      || roomHints || HINTS[State.get().objective] || ["Inspect the room for a clue.", "Check the floor plan for doors you have not tried.", "Read the latest lead in Mission Notes."];
    const el = document.createElement("div");
    el.className = "mission-book";
    el.innerHTML = `
      <div class="mission-tabs" role="group" aria-label="Mission notebook sections">
        <button type="button" class="btn small" data-notebook="notes">Notes</button>
        <button type="button" class="btn small" data-notebook="field">My notebook</button>
        <button type="button" class="btn small" data-notebook="checkpoints">Checkpoints</button>
        <button type="button" class="btn small" data-notebook="hints">Hints</button>
        ${Survey.enabled() ? '<button type="button" class="btn small" data-open-survey>Survey file</button>' : ""}
      </div>
      <section data-notebook-page="notes">
        <div class="mission-lead"><span>Current lead</span><p>${objective()}</p></div>
        ${HeldStoolRoom.journal()}
        ${LowShelfRoom.journal()}
        ${ColdHandoffRoom.journal()}
        ${WindowLedgerRoom.journal()}
        ${LandingMeasureRoom.journal()}
        ${SplitTallyRoom.journal()}
        ${ReturnDelivery.journal()}
        ${OfficeReport.journal()}
        ${OperatorTrail.journal()}
        ${DemoRecords.journal()}
        ${Counterfoil.journal()}
        ${OfficeGallery.journal()}
        ${PressureArchive.journal()}
        ${WeightRoom.journal()}
        ${PumpRoom.journal()}
        ${CorkRoom.journal()}
        ${HoistRoom.journal()}
        ${BreathRoom.journal()}
        ${BlindRoom.journal()}
        ${NellRoom.journal()}
        ${LintelRoom.journal()}
        ${ProcessionRoom.journal()}
        ${BellRoom.journal()}
        ${RainBench.journal()}
        ${ChalkYard.journal()}
        ${GreenSillRoom.journal()}
        ${EmptyCotRoom.journal()}
        ${BlindPassageRoom.journal()}
        ${ReturnTicketRoom.journal()}
        ${WaitingPlatformRoom.journal()}
        ${RainLaneRoom.journal()}
        ${PaintedStreetRoom.journal()}
        ${ReleaseCageRoom.journal()}
        ${WaxWitnessRoom.journal()}
        ${StitchedPlanRoom.journal()}
        ${ThirdLandingRoom.journal()}
        ${SpeakingTubeRoom.journal()}
        ${NarrowCargoRoom.journal()}
        ${SecondHeadcountRoom.journal()}
        ${CountercopyRoom.journal()}
        ${BorrowedOutlineRoom.journal()}
        ${FalseMeridianRoom.journal()}
        ${SurveyUnderprintRoom.journal()}
        ${ErasedFootwayRoom.journal()}
        ${DryingPassageRoom.journal()}
        ${UnplayedNoteRoom.journal()}
        ${DutyGearRoom.journal()}
        ${LowerCisternRoom.journal()}
        ${SiltNurseryRoom.journal()}
        ${NeighbourRoom.journal()}
        ${GlassSidingRoom.journal()}
        ${FlyLoftRoom.journal()}
        ${AudienceGalleryRoom.journal()}
        ${PrompterPitRoom.journal()}
        ${GhostApronRoom.journal()}
        ${QuietMaskRoom.journal()}
        ${HushedUsherRoom.journal()}
        ${UnclaimedRow.journal()}
        ${SceneryDockRoom.journal()}
        ${DressingLoftRoom.journal()}
        ${BorrowedMinuteRoom.journal()}
        ${EmptyShiftRoom.journal()}
        ${DressersDoubleRoom.journal()}
        ${ShutWindRoom.journal()}
        ${OffsetRoom.journal()}
        ${WaitingRoom.journal()}
        ${Undelivered.journal()}
        ${WarmRoom.journal()}
        ${CampaignWing.dreamJournal()}
        ${CampaignWing.wardJournal()}
        ${CampaignWing.cinderJournal()}
        ${RainRoom.journal()}
        ${ButtonLedgerRoom.journal()}
        ${HemExchangeRoom.journal()}
        ${TideCabinetRoom.journal()}
        ${UnheardFloorRoom.journal()}
        ${UnderpaintRoom.journal()}
        ${KeeperBoltRoom.journal()}
        ${UnderShelfRoom.journal()}
        ${TransomRoom.journal()}
        ${StilledReelRoom.journal()}
        ${BacklitAlibiRoom.journal()}
        ${TensionShelfRoom.journal()}
        ${TetherRoom.journal()}
        ${ClaimRoom.journal()}
        ${LongWardRoom.journal()}
        ${ReturnShuntRoom.journal()}
        ${WitnessRoom.journal()}
        ${HandoffRoom.journal()}
        ${EchoJointRoom.journal()}
        ${ApertureRoom.journal()}
        ${CallerRoom.journal()}
        ${PrintmakerRoom.journal()}
        ${FixedLandingRoom.journal()}
        ${BlindIntervalRoom.journal()}
        ${ThirdFootfallRoom.journal()}
        ${QuietCircuitRoom.journal()}
        ${NameSidingRoom.journal()}
        ${SecondShadowRoom.journal()}
        ${LevelTableRoom.journal()}
        ${PinPocketRoom.journal()}
        ${CoatShadeRoom.journal()}
        ${UnfiredPlateRoom.journal()}
        ${ShiftDummyRoom.journal()}
        ${OrchardRunoffRoom.journal()}
        ${CornerDepositionRoom.journal()}
        ${WitnessLiningRoom.journal()}
        ${ColdGlassRoom.journal()}
        ${TwoTinesRoom.journal()}
        ${CountervoiceRoom.journal()}
        ${CreasedAddressRoom.journal()}
        ${ReceivingTurntableRoom.journal()}
        ${ReceivingWitnessTapeRoom.journal()}
        ${ReturnedServingsRoom.journal()}
        ${DryStairWitnessRoom.journal()}
        ${FalseRookeryRoom.journal()}
        ${MarginRoom.journal()}
        ${DocketRoom.journal()}
        ${LouverRoom.journal()}
        ${RepairWing.journal()}
        ${ReliefWing.journal()}
        ${ReferenceReplay.journal()}
        ${Puzzles.journal()}
        ${Investigation.journal()}
        ${CollectorRun.journal()}
        ${SkyArchive.journal()}
        ${Bedrooms.journal()}
        ${CampaignWing.journal()}
        ${SurveyHandoff.journal()}
        ${StreetIndex.journal()}
        ${LanternCut.journal()}
        ${Refuge.journal()}
        ${BlankTrack.journal()}
        ${FoldStair.journal()}
        ${BorrowedWall.notes()}
        ${MinuteCarrier.journal()}
        ${WashReceipt.journal()}
        ${Annex.journal()}
        ${Annex.floorPlan()}
      </section>
      <section data-notebook-page="field" hidden class="field-notebook-page">
        <label for="field-notebook-text">My field notes</label>
        <textarea id="field-notebook-text" maxlength="${FieldNotebook.limit}" rows="7" placeholder="Write down what you notice…" spellcheck="false"></textarea>
        <p data-field-notes-status role="status"></p>
        <details data-field-passages hidden><summary>Saved passages</summary><ul></ul></details>
      </section>
      <section data-notebook-page="checkpoints" hidden aria-label="Checkpoint archive">
        <div class="checkpoint-filters">
          <label>Search checkpoints<input type="search" data-checkpoint-search placeholder="A clue or a room name"></label>
          <label>Room<select data-checkpoint-room><option value="">All rooms</option></select></label>
        </div>
        <p class="checkpoint-status" data-checkpoint-status role="status"></p>
        <ol class="checkpoint-results" data-checkpoint-results></ol>
        <button type="button" class="btn small" data-checkpoint-more hidden>Show older checkpoints</button>
      </section>
      <section data-notebook-page="hints" hidden>
        ${guide ? `<h3>${guide.title}</h3>` : ""}
        <ol class="hint-steps" aria-live="polite">${tiers.map(t => `<li class="hint-tier" hidden>${t}</li>`).join("")}</ol>
        <button type="button" class="btn small primary" data-next-hint></button>
      </section>`;
    const tabs = [...el.querySelectorAll("[data-notebook]")];
    const pages = [...el.querySelectorAll("[data-notebook-page]")];
    const steps = [...el.querySelectorAll(".hint-tier")];
    const reveal = el.querySelector("[data-next-hint]");
    let revealed = guideOwner ? Math.min(steps.length, workbenchHints.get(guideOwner) || 0) : 0;
    steps.forEach((step, i) => { step.hidden = i >= revealed; });
    let archiveReady = false;

    function showTab(id, focus = false) {
      // Checkpoints have one home. Build their archive only when requested.
      if (id === "checkpoints" && !archiveReady) {
        wireCheckpointArchive(el, notes);
        archiveReady = true;
      }
      for (const page of pages) page.hidden = page.dataset.notebookPage !== id;
      for (const button of tabs) {
        const active = button.dataset.notebook === id;
        button.setAttribute("aria-pressed", String(active));
        if (active && focus) button.focus({ preventScroll: true });
      }
      if (id === "hints") {
        Confusion.settle();
        refreshHUD();
      }
    }
    function paintReveal() {
      reveal.textContent = revealed < steps.length ? `Reveal hint ${revealed + 1} of ${steps.length}` : "All hints revealed";
      reveal.setAttribute("aria-disabled", String(revealed === steps.length));
    }
    tabs.forEach(button => button.addEventListener("click", () => showTab(button.dataset.notebook)));
    el.querySelector("[data-open-survey]")?.addEventListener("click", () => Survey.open());
    reveal.addEventListener("click", () => {
      if (revealed >= steps.length) return;
      steps[revealed++].hidden = false;
      if (guideOwner) workbenchHints.set(guideOwner, revealed);
      State.useHint();
      AudioM.click();
      paintReveal();
      steps[revealed - 1].scrollIntoView?.({ block: "nearest" });
    });
    const closeFieldNotes = FieldNotebook.bind(el.querySelector("[data-notebook-page=field]"));
    paintReveal();
    showTab(tab);
    notebookHandle = Popups.open({
      title: "MISSION NOTES",
      className: "mission-panel",
      bodyEl: el,
      ...(guideOwner ? { buttons: [{ label: "Back to puzzle" }] } : {}),
      onClose() { closeFieldNotes(); notebookHandle = null; },
    });
    notebookHandle.showTab = showTab;
    if (guideOwner) tabs.find(button => button.dataset.notebook === tab)?.focus({ preventScroll: true });
  }

  function openHints() { openNotebook("hints", Popups.top()?.opts.guide); }
  function puzzleGuide(guide) {
    return {
      guide,
      buttons: [{ label: "Clues & hints", close: false, onClick: () => openNotebook("notes", guide) }],
    };
  }

  /* ---------- pause menu ---------- */
  function openPause() {
    const canCheckpoint=FirstPlay.opted&&FirstPlay.session()&&!FirstPlay.session().finishedAt;
    Popups.open({
      title: "PAUSED",
      pausesClock: true,
      bodyHTML:canCheckpoint?'<span class="first-play-result" role="status"></span>':"",
      buttons: [
        { label: "Resume", cls: "primary" },
        { label: "Settings", close: false, onClick: () => openSettings() },
        { label: "Restart game", cls: "danger", close: false, onClick: confirmRestart },
        { label: "Main menu", close: false, onClick: confirmMenu },
        ...(canCheckpoint?[{label:"Download progress",cls:"first-checkpoint-button",close:false,onClick:downloadProgress}]:[]),
      ],
    });
  }
  async function downloadProgress(handle){
    const button=handle.panel.querySelector(".first-checkpoint-button"),status=handle.body.querySelector('[role="status"]');
    if(button.disabled)return;
    button.disabled=true;
    try{
      State.logTime();
      const note=await FirstPlay.checkpoint(timingStats(null,null),State.currentChapter());
      if(note&&Popups.top()===handle){downloadTiming(note,"house-17-progress.json");status.textContent="Saved locally. This is not a completion receipt.";}
    }catch{status.textContent="Couldn’t save the checkpoint. Try again.";}
    finally{button.disabled=false;}
  }
  function confirmRestart() {
    Popups.open({
      title: "RESTART?",
      bodyHTML: `<p>Start over from the porch? Your current progress will be erased.</p>`,
      buttons: [
        { label: "Cancel" },
        { label: "Yes, restart", cls: "danger", onClick: () => { Popups.closeAll(); newGame(Survey.enabled()); } },
      ],
    });
  }
  function confirmMenu() {
    Popups.open({
      title: "LEAVE TO MENU?",
      bodyHTML: `<p>Your progress is saved.</p>`,
      buttons: [
        { label: "Stay" },
        { label: "Main menu", cls: "primary", onClick: () => { Popups.closeAll(); toMenu(); } },
      ],
    });
  }

  /* ---------- settings (paged) ---------- */
  const CONTROL_ACTIONS = [
    { id: "skip", name: "Skip dialogue" },
    { id: "left", name: "Left direction" },
    { id: "right", name: "Right direction" },
    { id: "hints", name: "Hints" },
    { id: "pause", name: "Pause menu" },
    { id: "inventory", name: "Backpack" },
    { id: "tool", name: "Use equipped item" },
  ];

  /* Settings — grouped sections with an info popup on each. */
  const SETTINGS_PAGES = [
    { id: "sound",    title: "SOUND",    info: "Every sound in HOUSE 17 is synthesised live in your browser — nothing was recorded. Master, effects and ambience are mixed separately." },
    { id: "controls", title: "CONTROLS", info: "Pick an action and press its new key. Escape cancels. Number keys 1–6 select quick slots." },
    { id: "graphics", title: "GRAPHICS", info: "Graphics quality trades painterly detail (shadows, blur, texture) for a flatter, faster 2D look. Fog is the house's own weather; switching it off removes every wisp." },
    { id: "motion",   title: "MOTION",   info: "Reduced motion stills the night. Choose Customize to switch individual ambient animations on or off — puzzles and doors always keep moving." },
    { id: "game",     title: "GAME",     info: "Text and helper options, plus save data. Turning tiredness off means the night never weighs on you." },
  ];

  function openSettings() {
    let page = 0;
    let cancelBinding = null;
    const el = document.createElement("div");

    const slider = (key, label) => `
      <div class="set-row set-range">
        <div class="set-range-label"><label for="setting-${key}">${label}</label><output aria-hidden="true"></output></div>
        <input id="setting-${key}" type="range" min="0" max="1" step="0.05" value="${Settings.get(key)}" data-set="${key}">
      </div>`;
    const tog = (key, label, sub) => `
      <div class="set-row"><label>${label}${sub ? `<span class="sub">${sub}</span>` : ""}</label>
      <button type="button" class="toggle ${Settings.get(key) ? "on" : ""}" data-tog="${key}" aria-label="${label}" aria-pressed="${!!Settings.get(key)}"></button></div>`;
    const seg = (key, options) => `
      <div class="set-row set-quality"><span class="setting-label">Graphics quality</span>
        <div class="seg" data-seg="${key}" role="group" aria-label="Graphics quality">
          ${options.map(o => `<button class="seg-btn ${Settings.get(key) === o.v ? "on" : ""}" data-val="${o.v}" aria-pressed="${Settings.get(key) === o.v}">${o.label}</button>`).join("")}
        </div></div>`;
    const section = (label) => `<div class="set-section">${label}</div>`;

    const tabLabels = ["Sound", "Keys", "Graphics", "Motion", "Game"];
    el.innerHTML = `
      <div class="settings-tabs" role="tablist" aria-label="Settings categories">
        ${SETTINGS_PAGES.map((category,i)=>`<button type="button" role="tab" id="settings-tab-${category.id}"
          aria-controls="settings-page-${category.id}" data-settings-tab="${i}">${tabLabels[i]}</button>`).join("")}
      </div>
      <div class="settings-pages">
        <!-- SOUND -->
        <div class="spage">
          ${section("Volume")}
          ${slider("master", "Master volume")}
          ${slider("sfx", "Effects")}
          ${slider("ambient", "Ambience")}
          <p class="small-note">All sound in HOUSE 17 is synthesized live. Nothing was recorded in the house. We checked.</p>
        </div>
        <!-- CONTROLS -->
        <div class="spage">
          ${section("Key bindings")}
          ${CONTROL_ACTIONS.map(a => `
            <div class="set-row key-row" data-action="${a.id}">
              <label>${a.name}</label>
              <button class="btn small keybind" data-action="${a.id}"><span class="keycap"></span></button>
            </div>`).join("")}
          <div class="set-row"><label>Restore default keys</label><button class="btn small" id="resetkeys">Reset</button></div>
          <p class="small-note">Pick an action and press its new key. Escape cancels. Number keys 1–6 select quick slots.</p>
        </div>
        <!-- GRAPHICS -->
        <div class="spage">
          ${section("Rendering")}
          ${seg("quality", [{v:"high",label:"High"},{v:"medium",label:"Medium"},{v:"low",label:"Low"}])}
          ${tog("shadows", "Shadows", "Shading under objects")}
          ${tog("parallax", "Parallax depth", "Layers shift as you look")}
          ${section("Atmosphere")}
          ${tog("fog", "Fog", "Indoor and outdoor mist")}
          ${slider("fogDensity", "Fog density")}
        </div>
        <!-- MOTION -->
        <div class="spage">
          ${section("Accessibility")}
          ${tog("reducedMotion", "Reduced motion", "stills the opening and simplifies room effects")}
          ${tog("houseLightCuts", "Surprise light cuts", "rare blinks and longer dips; disabled by reduced motion")}
          <div class="set-row"><label>Customize animations<span class="sub">switch individual ambient motions on or off</span></label>
            <button class="btn small" id="animcustom">Customize…</button></div>
          <div class="set-row"><label>Text size</label>
            <div class="settings-actions">
              <button class="btn small" data-tx="0.9" aria-label="Small text">A</button>
              <button class="btn small" data-tx="1" aria-label="Default text" style="font-size:16px">A</button>
              <button class="btn small" data-tx="1.15" aria-label="Large text" style="font-size:18px">A</button>
            </div></div>
          <p class="small-note">Reduced motion simplifies room effects. Puzzle controls and clues still work.</p>
        </div>
        <!-- GAME -->
        <div class="spage">
          ${section("Helpfulness")}
          ${tog("subtitles", "Describe sounds in text", "important audio clues always appear as text")}
          ${tog("tiredness", "Tiredness", "late in the game, staying awake becomes something you do")}
          ${section("Data")}
          <div class="set-row"><label>Erase save data<span class="sub">removes progress and discoveries</span></label>
            <button class="btn small danger" id="wipe">Erase</button></div>
        </div>
      </div>
      <details class="settings-about"><summary>About these settings</summary><p></p></details>`;

    const tabs = [...el.querySelectorAll("[data-settings-tab]")];
    const panes = [...el.querySelectorAll(".spage")];
    panes.forEach((pane,i)=>{
      pane.id="settings-page-"+SETTINGS_PAGES[i].id;
      pane.setAttribute("role","tabpanel");
      pane.setAttribute("aria-labelledby",tabs[i].id);
    });
    const paint = () => {
      tabs.forEach((tab,i)=>{
        tab.setAttribute("aria-selected",String(i===page));
        tab.tabIndex=i===page?0:-1;
      });
      panes.forEach((pane,i)=>{
        pane.hidden=i!==page;
        pane.classList.toggle("active",i===page);
      });
      el.querySelector(".settings-about p").textContent=SETTINGS_PAGES[page].info;
      if(handle)handle.panel.querySelector(".popup-body").scrollTop=0;
    };
    let handle;
    tabs.forEach((tab,i)=>{
      tab.addEventListener("click",()=>{page=i;paint();});
      tab.addEventListener("keydown",event=>{
        const delta={ArrowRight:1,ArrowLeft:-1}[event.key];
        if(delta===undefined && event.key!=="Home" && event.key!=="End")return;
        event.preventDefault();
        event.stopPropagation();
        page=event.key==="Home"?0:event.key==="End"?tabs.length-1:(i+delta+tabs.length)%tabs.length;
        paint();
        tabs[page].focus({preventScroll:true});
      });
    });

    el.querySelectorAll("input[data-set]").forEach(inp => {
      const display = () => {
        const percent = Math.round(Number(inp.value)*100)+"%";
        inp.style.setProperty("--range-fill",percent);
        inp.setAttribute("aria-valuetext",percent);
        inp.closest(".set-range").querySelector("output").textContent=percent;
      };
      display();
      inp.addEventListener("input", () => {
        Settings.set(inp.dataset.set, parseFloat(inp.value));
        display();
        if (inp.dataset.set === "fogDensity") {
          if (typeof Fog !== "undefined") Fog.setDensity(Settings.get("fogDensity"));
          if (playing) Rooms.render();
        }
      });
    });
    el.querySelectorAll(".toggle").forEach(t => t.addEventListener("click", () => {
      const k = t.dataset.tog;
      Settings.set(k, !Settings.get(k));
      t.classList.toggle("on", Settings.get(k));
      t.setAttribute("aria-pressed", String(!!Settings.get(k)));
      if (k === "fog") {
        if (typeof Fog !== "undefined") Fog.setEnabled(Settings.get("fog"));
        if (playing) Rooms.render();
      }
      if (k === "shadows" && playing) Rooms.render();
      if (k === "reducedMotion") {
        // entering reduced motion: clear any custom picks so the night stills;
        // the player can then re-enable individual motions via Customize.
        if (Settings.get(k)) Settings.set("animToggles", null);
        if (playing) Rooms.render();
      }
    }));
    el.querySelectorAll("[data-seg]").forEach(segEl => segEl.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
      const key = segEl.dataset.seg;
      Settings.set(key, b.dataset.val);
      document.body.classList.toggle("q-medium", b.dataset.val === "medium");
      document.body.classList.toggle("q-low", b.dataset.val === "low");
      segEl.querySelectorAll("button").forEach(x => {
        x.classList.toggle("on", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      if (playing) Rooms.render();
    })));
    const textButtons = [...el.querySelectorAll("button[data-tx]")];
    const paintTextSize = () => textButtons.forEach(b =>
      b.setAttribute("aria-pressed", String(Number(b.dataset.tx) === Settings.get("textSize"))));
    textButtons.forEach(b => b.addEventListener("click", () => {
      Settings.set("textSize", Number(b.dataset.tx));
      paintTextSize();
    }));
    paintTextSize();
    el.querySelector("#wipe").addEventListener("click", () => {
      Popups.open({
        title: "ERASE EVERYTHING?",
        bodyHTML: "<p>All progress, all discoveries. The house, however, will still remember you.</p>",
        buttons: [
          { label: "Cancel" },
          { label: "Erase", cls: "danger", onClick: () => { Popups.closeAll(); State.reset(); toMenu(false); } },
        ],
      });
    });

    /* controls page: rebind any action to any key */
    const repaintKeys = () => {
      el.querySelectorAll(".keybind").forEach(b => {
        const label = Controls.label(Controls.get(b.dataset.action));
        b.querySelector(".keycap").textContent = label;
        const name = CONTROL_ACTIONS.find(a => a.id === b.dataset.action)?.name || b.dataset.action;
        b.setAttribute("aria-label", name + ": " + label);
      });
      if (typeof Dialogue !== "undefined") Dialogue.refreshKeycap();
    };
    const bindKey = (btn) => {
      cancelBinding?.();
      btn.classList.add("capturing");
      btn.querySelector(".keycap").textContent = "press\u2026";
      const handler = (e) => {
        if (Popups.top() === handle) {
          e.preventDefault(); e.stopPropagation();
          if (e.key !== "Escape") Controls.set(btn.dataset.action, e.key);
        }
        cancelBinding();
      };
      cancelBinding = () => {
        window.removeEventListener("keydown", handler, true);
        cancelBinding = null;
        btn.classList.remove("capturing");
        repaintKeys();
      };
      window.addEventListener("keydown", handler, true);
    };
    el.querySelectorAll(".keybind").forEach(b => b.addEventListener("click", () => bindKey(b)));
    el.querySelector("#resetkeys").addEventListener("click", () => { Controls.reset(); repaintKeys(); });

    /* reduced-motion customization: the ambient animation registry */
    el.querySelector("#animcustom").addEventListener("click", () => openAnimCustomize());

    paint();
    handle = Popups.open({ title: "Settings", bodyEl: el, className: "settings-panel", onClose() { cancelBinding?.(); } });
    repaintKeys();
  }

  /* The ambient-animation picker: every non-gameplay motion as a short row. */
  function openAnimCustomize() {
    const regs = (typeof AnimReg !== "undefined") ? AnimReg.list() : [];
    const box = document.createElement("div");
    const rows = () => regs.map(r => `
      <div class="set-row anim-row">
        <label>${r.name}<span class="sub">${r.desc}</span></label>
        <button class="toggle ${AnimReg.on(r.id) ? "on" : ""}" data-anim="${r.id}" aria-label="${r.name}" aria-pressed="${AnimReg.on(r.id)}"></button>
      </div>`).join("");
    box.innerHTML = `
      ${rows()}
      <div class="set-row"><label>Quick choices</label>
        <div class="settings-actions">
          <button class="btn small" id="anim-all">All on</button>
          <button class="btn small" id="anim-none">All off</button>
        </div></div>
      <p class="small-note">These switches control the room atmosphere. The main Reduced Motion setting also simplifies prop animations.</p>`;
    const h = Popups.open({ title: "Customize motion", bodyEl: box, className: "settings-panel" });
    const refresh = () => {
      box.querySelectorAll("[data-anim]").forEach(t => {
        const on = AnimReg.on(t.dataset.anim);
        t.classList.toggle("on", on);
        t.setAttribute("aria-pressed", String(on));
      });
      if (playing) Rooms.render();
    };
    box.querySelectorAll("[data-anim]").forEach(t => t.addEventListener("click", () => {
      AnimReg.set(t.dataset.anim, !AnimReg.on(t.dataset.anim)); refresh();
    }));
    box.querySelector("#anim-all").addEventListener("click", () => { AnimReg.setAll(true); refresh(); });
    box.querySelector("#anim-none").addEventListener("click", () => { AnimReg.setAll(false); refresh(); });
  }

  /* ---------- how to play / credits ---------- */
  function openHow() {
    Popups.open({
      title: "HOW TO PLAY",
      bodyHTML: `
        <p>Click or tap objects to inspect them. With a keyboard, use Tab, then Enter. On a phone, tap the magnifier and swipe for a closer look.</p>
        <p>Open <b>Mission notes</b> for your lead and saved clues. The <b>Hints</b> button gives help one step at a time.</p>
        <p>Tap a quick slot or press <b>1–6</b> to equip an item. Select it again to put it away. Tap <b>Use</b> or press <b>E</b>. Press <b>I</b> to open the backpack once found.</p>
        <p class="small-note">Arrow keys turn, Enter advances dialogue, and Esc closes panels. Progress saves automatically.</p>`,
    });
  }
  function openCredits() {
    Popups.open({
      title: "CREDITS",
      bodyHTML: `
        <p><b>HOUSE 17</b> is a mystery about a house that remembers.</p>
        <p class="dim">The rooms use original vector artwork, with AI-generated references for the bedroom garden and bed. The Signal Test draws original pixel art. All sound is synthesized in your browser.</p>
        <p class="small-note">Design references include Forgotten Hill, Kritsana and Doom. See ASSET_SOURCES.md.</p>`,
    });
  }

  /* ---------- act transitions ---------- */
  function notebookOpened() {
    State.setFlag("notebookOpen");
    State.addItem("ironKey");
    State.setFlag("act2");
    State.setObjective("after_notebook");
    State.setCheckpoint("The notebook is open. The house noticed.");
    AudioM.dread();
    const el = document.createElement("div");
    el.innerHTML = `
      <p>The clasp springs. The red notebook holds a single sentence, written hundreds of times, page after page:</p>
      <p style="text-align:center;font-style:italic;font-size:18px;margin:10px 0">“${FieldNotebook.redSentence}”</p>
      <p>The back cover is thicker than the front. Hollow. Inside the hollow: <b>an iron key</b> with three teeth, older than the notebook by decades.</p>
      <p style="color:#a5503c;margin-top:8px">Downstairs, something clicks. Loudly. Once.</p>`;
    el.append(FieldNotebook.excerptButton("red:notebook","The red notebook",[FieldNotebook.redSentence]));
    Popups.open({
      title: "THE RED NOTEBOOK",
      bodyEl: el,
      onClose() {
        AudioM.flicker();
        Rooms.render();
        Dialogue.say([
          "The lights dip, then recover, like the house swallowed.",
          "I have the notebook. I could leave. The click downstairs says the house has other plans for the evening.",
        ]);
        refreshHUD();
      },
    });
    refreshHUD();
  }

  function finalDoorOpened() {
    if (!Investigation.ready()) return;
    State.setFlag("finalOpen");
    State.setObjective("choice");
    AudioM.creakDoor();
    Rooms.goto("memory", [
      "The steel door swings out. A splicing bench, a paper feed, and a lamp aimed at the master reel.",
      "For eleven years the machine has run as far as the bad stamp. It has never let the address reach the next frame.",
    ]);
  }

  /* ---------- endings ---------- */
  function remember() {
    if (!ReturnDelivery.start()) { ending("remember"); return; }
    fatigue = 0;
    paintFatigue(0);
  }

  function downloadTiming(receipt,filename="house-17-playtest.json") {
    const data = new Blob([JSON.stringify(receipt, null, 2) + "\n"], { type: "application/json" });
    const url = URL.createObjectURL(data);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function timingStats(kind,destination){
    const st=State.get();
    return {
      format: 1, mode: Survey.enabled()?"full-survey":"standard-visit", ending: kind, destination,
      foregroundMilliseconds: st.playMs,
      chapterMilliseconds: Object.fromEntries(CHAPTER_TIMINGS.map(chapter=>[chapter,st.chapterMs[chapter]]).filter(([,ms])=>ms>0)),
      hintsUsed: st.hintsUsed,
      discoveries: Object.keys(SECRETS).filter(secret=>st.secrets.includes(secret)).length,
      checksFiled: {
        survey: Survey.totalFiled(), demonstration: DemoRecords.checks(), referenceReplay: ReferenceReplay.checks(),
        transfers: OperatorTrail.checks(), report: OfficeReport.checks(), closing: ReturnDelivery.progress(),
      },
    };
  }

  function ending(kind) {
    playing = false;
    State.trackTime(false);
    State.get().ending = kind;
    FirstPlay.finish();
    State.save();
    paintFatigue(0);
    Popups.closeAll();
    Dialogue.clear();
    const secretsFound = Object.keys(SECRETS).filter(secret => State.get().secrets.includes(secret)).length;
    const all = Object.keys(SECRETS).length;
    const mins = State.playMinutes();
    const hints = State.get().hintsUsed;
    const timing = CHAPTER_TIMINGS
      .map(chapter => [chapter, State.get().chapterMs[chapter]]).filter(([, ms]) => ms > 0);
    const pace = `<details class="ending-timing"><summary>Time by chapter</summary>
      ${timing.length ? `<ul>${timing.map(([chapter, ms]) => `<li>${chapter} · ${Math.floor(ms / 60000)}m ${Math.floor(ms / 1000) % 60}s</li>`).join("")}</ul>` : ""}
      ${FirstPlay.opted&&FirstPlay.session()?'<label class="first-play-attest"><input id="end-first-play" type="checkbox"> This was my first play, with no walkthrough or outside solutions.</label>':""}
      <button class="btn small" type="button" id="end-timing">Download timing receipt</button><span class="first-play-result" id="first-play-result" role="status"></span></details>`;
    HouseTricks.resetTimers();
    AudioM.stopAmbient();
    AudioM.swell();

    const endEl = document.getElementById("ending");
    const destination = State.flag("dispatchDestination");
    const delivery = kind === "remember" ? ReturnDelivery.receipt() : "";
    let title, body;
    if (kind === "erase") {
      title = "THE EVENING, LOST";
      body = `The reel burns from the bad cut outward. A clock ticks past 8:17. It sounds so ordinary that for a second you want to put the noise back.<br><br>
        You leave with a red notebook full of blank pages. The inspection office will ask for its proof. On the street there is a gap between gates sixteen and eighteen, wide enough for a house.${MissingMinute.solved() ? "<br><br>Mara's proof reached the carrier. It never made it out of the room." : ""}`;
    } else {
      title = "THE EVENING, KEPT";
      let street = "At the street, the brass 17 is cold to the touch. It remains there when you stop looking at it.";
      if (destination === "sleeve" && delivery) {
        street = State.flag("windowCustodyFiled")
          ? "In the Dining Room you latch the original in the window archive. Later, the porch is still where the survey put it."
          : "At the gate you close the evidence sleeve on the original impression. The porch stays where the survey put it.";
      }
      body = `You let the corrected reel play past the splice. The first four stamps hold. At 8:18 the copying head lifts away from the paper.<br><br>
        You take the red notebook back through a hallway that finally keeps its own length. ${street}`;
    }
    const dispatch = Survey.enabled() ? SurveySplice.receipt(kind) : "";
    let secretHTML = "";
    if (kind === "remember" && secretsFound === all) {
      const release = delivery ? "The office keeps a copy of the street return." : "On your way out, the fifth monitor is plugged in.";
      secretHTML = `<p class="body" style="color:#9ec7a8;font-size:15px">EPILOGUE. ${release}
      CAM 05: STREET. The timestamp reads <b>tomorrow, 6:52 PM</b>. ${dispatch
        ? "The office rings once on the receiver. The monitor lights up again."
        : "A printer on the far side of the glass stamps the address once. The number stays legible after the monitor goes dark."}</p>
      ${dispatch ? '<figure class="ending-street-feed"><div data-street-frame></div><figcaption>CAM 05 · STREET · 6:52 PM</figcaption></figure>' : ""}`;
    }
    endEl.dataset.ending = kind;
    endEl.innerHTML = `
      <svg class="ending-reel" viewBox="0 0 520 100" aria-hidden="true">
        <path d="M0 92 Q260 -12 520 92" fill="none" stroke="currentColor" opacity=".22"/>
        <circle cx="260" cy="48" r="36" fill="none" stroke="currentColor" stroke-width="2"/>
        <path d="M260 48l-12 18m12-18l${kind === "remember" ? "24 10" : "22 16"}" stroke="currentColor" stroke-width="3"/>
        <circle cx="260" cy="48" r="3" fill="currentColor"/>
      </svg>
      <h2 tabindex="-1">${title}</h2>
      <p class="body">${body}</p>
      ${dispatch ? `<p class="body annex-ending" data-dispatch-receipt>${dispatch}</p>` : Annex.ending(kind)}
      ${delivery ? `<p class="body annex-ending" data-return-receipt>${delivery}</p>` : ""}
      ${Survey.enabled()?EndingStreet.html:""}
      ${secretHTML}
      <p class="stats">finished in about ${mins} minute${mins === 1 ? "" : "s"} · hints used: ${hints} · discoveries: ${secretsFound} / ${all}${secretsFound < all ? ", the house kept some things from you" : ""}</p>
      ${Survey.enabled() ? `<p class="stats">Survey cases filed · ${Survey.totalFiled()} of ${Survey.caseCount()}</p>` : ""}
      ${DemoRecords.checks() ? `<p class="stats">Demonstration checks filed · ${DemoRecords.checks()} of 4</p>` : ""}
      ${ReferenceReplay.checks() ? `<p class="stats">Second-pass checks filed · ${ReferenceReplay.checks()} of 4</p>` : ""}
      ${OperatorTrail.checks() ? `<p class="stats">Transfer checks filed · ${OperatorTrail.checks()} of 5</p>` : ""}
      ${OfficeReport.checks() ? `<p class="stats">Report checks filed · ${OfficeReport.checks()} of 5</p>` : ""}
      ${delivery ? `<p class="stats">Closing checks filed · ${ReturnDelivery.progress()} of ${ReturnDelivery.target()}</p>` : ""}
      ${pace}
      <div class="row">
        <button class="btn primary" id="end-again">Play again</button>
        <button class="btn" id="end-menu">Main menu</button>
        <button class="btn" id="end-credits">Credits</button>
      </div>`;
    EndingStreet.mount(endEl.querySelector(".ending-lookback"),kind,destination);
    const street = endEl.querySelector("[data-street-frame]");
    if (street) {
      const frame = Rooms.cameraFrame("porch", delivery ? "second-delivery" : undefined);
      frame.setAttribute("viewBox", "350 150 580 350");
      if (State.flag("dispatchDestination") === "sleeve") {
        frame.querySelector('[id$="-v_numplate"] text').textContent = "—";
      }
      street.appendChild(frame);
    }
    endEl.classList.remove("hidden");
    document.getElementById("hud").classList.add("hidden");
    Dialogue.hide();
    document.getElementById("menu").classList.add("hidden");
    Rooms.suspend();
    endEl.querySelector("h2").focus({ preventScroll: true });
    endEl.querySelector("#end-again").addEventListener("click", () => { endEl.classList.add("hidden"); newGame(Survey.enabled()); });
    endEl.querySelector("#end-menu").addEventListener("click", () => { endEl.classList.add("hidden"); toMenu(); });
    endEl.querySelector("#end-credits").addEventListener("click", openCredits);
    endEl.querySelector("#end-timing").addEventListener("click", async event => {
      const stats=timingStats(kind,dispatch?destination:null);
      if(!FirstPlay.opted||!FirstPlay.session()){downloadTiming(stats);return;}
      const status=endEl.querySelector("#first-play-result");
      const affirmed=endEl.querySelector("#end-first-play")?.checked===true;
      if(!affirmed){status.textContent="Confirm the first-play statement to export a blind receipt.";return;}
      const button=event.currentTarget;button.disabled=true;
      try{
        const receipt=await FirstPlay.receipt(stats,true);
        if(receipt){downloadTiming(receipt);status.textContent="Saved locally.";}
      }finally{button.disabled=false;}
    });
  }

  /* ---------- the living house: scheduled sounds + tiredness ---------- */
  let playing = false;
  let inventoryHandle = null;
  let fatigue = 0, fatStage = 0, lastRiser = 0, lastRoomSeen = null, blackoutBusy = false;

  function paintFatigue(stage) {
    if (stage === fatStage) return;
    fatStage = stage;
    const el = document.getElementById("fatigue");
    if (el) el.className = stage > 0 ? "f" + stage : "";
  }

  function blackout() {
    if (blackoutBusy) return;
    blackoutBusy = true;
    fatigue = 0;
    Popups.closeAll();
    AudioM.dread();
    fadeTransition(() => {
      const dest = State.get().room === "hallway" ? "kitchen" : "hallway";
      State.setRoom(dest);
      Rooms.render();
      State.addAware(12);
      paintFatigue(0);
      Dialogue.say([
        "…I was standing somewhere else a moment ago.",
        "I did not sit down. I did not close my eyes. I lost time anyway.",
        "Something crossed the room while I was gone. The air is still settling behind it.",
        'And on the wall, written small in the dust: "You missed something."',
      ]);
      blackoutBusy = false;
    });
  }

  function houseTick() {
    if (!playing || blackoutBusy || document.hidden || Popups.count() || Rooms.transitioning() || Investigation.trapped() || CollectorRun.active() || Refuge.active() || BlankTrack.active() || FoldStair.active() || WeightRoom.active() || MinuteCarrier.active() || WashReceipt.active() || LanternCut.active() || ReturnDelivery.active()) return;
    Confusion.tick();
    const st = State.get();
    const aware = State.aware() + (State.flag("act2") ? 15 : 0);

    /* ambient horror: starts near silence, grows bolder as the house learns you */
    const now = Date.now();
    const chance = Math.min(0.5, 0.05 + aware / 240);
    if (Math.random() < chance) {
      const r = Math.random();
      const upstairs = ["landing", "childroom", "attic", "gallery"].includes(st.room);
      if (r < 0.42) AudioM.randomCreak();
      else if (r < 0.66) AudioM.distantKnock();
      else if (r < 0.88) {
        if (upstairs) { AudioM.randomCreak(); } else { AudioM.footsteps(3 + Math.floor(Math.random() * 3)); }
        if (Settings.get("subtitles") && aware > 25 && Math.random() < 0.4) RoomFeedback.show(upstairs ? "[Movement downstairs]" : "[Footsteps upstairs]", true);
      } else if (aware >= 20 && now - lastRiser > 240000) {
        lastRiser = now;
        AudioM.riser(12);
        if (Settings.get("subtitles")) RoomFeedback.show("[A rising sound]", true);
      }
    }

    /* tiredness: only once the house is awake, only if enabled */
    if (!Settings.get("tiredness") || !State.flag("act2")) { fatigue = 0; paintFatigue(0); return; }
    if (st.room !== lastRoomSeen) { lastRoomSeen = st.room; fatigue = Math.max(0, fatigue - 120); }
    fatigue += 10;
    if (fatigue >= 480) { paintFatigue(4); blackout(); return; }
    const stage = fatigue >= 430 ? 4 : fatigue >= 360 ? 3 : fatigue >= 280 ? 2 : fatigue >= 180 ? 1 : 0;
    if (stage > fatStage) {
      if (stage === 1) Dialogue.say("My eyes are heavy. When did I last blink on purpose?");
      if (stage === 3) Dialogue.say("The edges of the room are going soft. I need to move, touch something, run the tap. Anything.");
      if (stage === 4) { AudioM.dread(); Dialogue.say(["Staying awake is becoming a decision I have to keep making.", "And I have the feeling the house is waiting for me to stop making it."]); }
    }
    paintFatigue(stage);
  }

  /* doing things keeps you awake: every deliberate interaction eases fatigue */
  function wireFatigueEase() {
    document.getElementById("stage").addEventListener("pointerdown", () => {
      fatigue = Math.max(0, fatigue - 15);
    }, { passive: true });
  }

  /* ---------- flow ---------- */
  function newGame(fullSurvey = false) {
    Rooms.suspend();
    RoomFeedback.clear();
    HouseTricks.resetTimers();
    State.reset();
    if (fullSurvey) {
      State.setFlag("fullSurvey");
      // The porch starts with its lamp clue, not the optional field-work station.
      // The Kitchen key comes from the stock wheels. The old cable stays on older saves.
      State.setFlag("washReceiptOptional");
      State.setFlag("studyContactStrip");
      State.setFlag("demonstrationRequired");
      State.setFlag("counterfoilRequired");
      State.setFlag("referenceReplayRequired");
      State.setFlag("referenceFileOptional");
      State.setFlag("westTracingMounted");
      State.setFlag("archiveReturnMap");
      State.setFlag("operatorTrailRequired");
      State.setFlag("officeReportRequired");
      State.setFlag("witnessDeskRequired");
      State.setFlag("quietCircuitRequired");
      State.setFlag("falseRookeryRequired");
      State.setFlag("darkroomBypassRequired");
      State.setFlag("blankTrackRequired");
      State.setFlag("foldStairRequired");
      State.setFlag("negativeSpaceRequired");
      State.setFlag("borrowedWallRequired");
      State.setFlag("refugeRequired");
      State.setFlag("deadFeedRequired");
      State.setFlag("deadFeedCompact");
      State.setFlag("serviceWingRequired");
      State.setFlag("serviceChimeTimerRequired");
      State.setFlag("serviceChimePhysicalRequired");
      State.setFlag("marginRoomEnabled");
      State.setFlag("hangingDocketRequired");
      State.setFlag("hangingDocketLoadRevision",2);
      State.setFlag("dispatchCageRequired");
      State.setFlag("gateNegativeRequired");
      State.setFlag("gateNegativeCompare");
      State.setFlag("sluiceEscapeRequired");
      State.setFlag("lanternCutEnabled");
      State.setFlag("paintedWitnessRequired");
      State.setFlag("nightRosterRequired");
      State.setFlag("nameSidingRequired");
      State.setFlag("secondShadowRequired");
      State.setFlag("surveyHandoffRequired");
      State.setFlag("unfiredPlateRequired");
      State.setFlag("shiftDummyRequired");
      State.setFlag("orchardRunoffRequired");
      State.setFlag("cornerDepositionRequired");
      State.setFlag("witnessLiningRequired");
      State.setFlag("dryStairWitnessRequired");
      State.setFlag("returnedServingsRequired");
      State.setFlag("coldGlassRequired");
      State.setFlag("twoTinesRequired");
      State.setFlag("creasedAddressRequired");
      State.setFlag("officeGalleryRequired");
      State.setFlag("weightJunctionRequired");
      State.setFlag("corkWalkRequired");
      State.setFlag("stoneHoistRequired");
      State.setFlag("breathRegisterRequired");
      State.setFlag("blindLandingRequired");
      State.setFlag("nellPassageRequired");
      State.setFlag("lintelSurveyRequired");
      State.setFlag("lastProcessionRequired");
      State.setFlag("bellExchangeRequired");
      State.setFlag("mileOfRainRequired");
      State.setFlag("transomWatchRequired");
      State.setFlag("tetherCourtRequired");
      State.setFlag("longWardRequired");
      State.setFlag("witnessQuartersRequired");
      State.setFlag("witnessHandoffRequired");
      State.setFlag("echoJointRequired");
      State.setFlag("apertureWardRequired");
      State.setFlag("returnPumpRequired");
      State.setFlag("streetIndexEnabled");
      State.setFlag("collectorRunRequired");
      State.setFlag("campaignWingRequired");
      State.setFlag("doorBackplateRequired");
      State.setFlag("brassReaderRequired");
      State.setFlag("missingMinuteRequired");
      State.setFlag("minuteCarrierRequired");
    }
    if(fullSurvey)FirstPlay.start();
    State.save();
    startPlay(true);
  }
  function continueGame() {
    if (!State.load()) { newGame(); return; }
    if (State.get().ending) { ending(State.get().ending); return; }
    if (State.selected() !== "torch") Flashlight.stow({ redraw: false });
    Investigation.recover();
    if (!ReturnDelivery.active()) HouseTricks.resumeTimers();
    startPlay(false);
  }
  function startPlay(fresh) {
    playing = true;
    State.trackTime(true);
    lastRoomSeen = State.get().room;
    fatigue = 0; paintFatigue(0);
    document.getElementById("menu").classList.add("hidden");
    document.getElementById("ending").classList.add("hidden");
    document.getElementById("hud").classList.remove("hidden");
    AudioM.unlockOnGesture();
    AudioM.startAmbient();
    document.getElementById("scene-holder").classList.remove("arrival");
    Rooms.render();
    refreshHUD();
    document.getElementById("stage").focus({ preventScroll: true });
    if (fresh) {
      const scene = document.getElementById("scene-holder");
      if (!Settings.get("reducedMotion") && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        scene.classList.add("arrival");
        scene.querySelector("svg").addEventListener("animationend", () => scene.classList.remove("arrival"), { once: true });
      }
      Dialogue.say([
        FieldNotebook.opening(),
        "The property office sent me for one red notebook. Their street plan jumps from sixteen to eighteen.",
        "The porch light came on before I reached the step. The house has been empty eleven years.",
      ]);
    } else {
      if (ReturnDelivery.active()) Dialogue.say("The office is still waiting for my receipt.");
    }
  }
  function toMenu(saveProgress = true) {
    playing = false;
    State.trackTime(false);
    if (saveProgress) State.save();
    Rooms.suspend();
    RoomFeedback.clear();
    HouseTricks.resetTimers();
    paintFatigue(0);
    document.getElementById("hud").classList.add("hidden");
    document.getElementById("ending").classList.add("hidden");
    document.getElementById("menu").classList.remove("hidden");
    document.getElementById("scene-holder").innerHTML = "";
    Dialogue.clear();
    AudioM.stopAmbient();
    const resume = document.getElementById("btn-continue");
    resume.disabled = !State.hasSave();
    (resume.disabled ? document.getElementById("btn-full-survey") : resume).focus({ preventScroll: true });
  }

  /* ---------- background-tab thrift: pause every SMIL clock while the
     tab is hidden, so the house holds its breath instead of burning CPU --> */
  function syncAnimPause() {
    document.querySelectorAll("svg").forEach(sv => {
      try { if (document.hidden) sv.pauseAnimations(); else sv.unpauseAnimations(); } catch (e) { /* not an SVG root */ }
    });
  }
  document.addEventListener("visibilitychange", syncAnimPause);

  /* ---------- boot ---------- */
  function revealTitle() {
    const loader = document.getElementById("loader");
    const menu = document.getElementById("menu");
    menu.removeAttribute("inert");
    if (!loader) return;
    const reduce = Settings.get("reducedMotion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { loader.remove(); return; }
    menu.classList.add("menu-intro");
    const finish = () => menu.classList.remove("menu-intro");
    menu.querySelector(".title-glow")?.addEventListener("animationend", finish, {once:true});
    loader.classList.add("done");
    loader.setAttribute("aria-hidden", "true");
    loader.addEventListener("transitionend", () => loader.remove(), {once:true});
    // Transition cleanup only: controls are already live.
    setTimeout(() => loader.remove(), 220);
    setTimeout(finish, 1100);
  }

  function boot() {
    Settings.load();
    Stage.init();
    Cursor.init();
    Dialogue.initEvents();
    wireFatigueEase();
    setInterval(houseTick, 10000);
    setInterval(() => {if(playing&&!blackoutBusy)HouseLightCuts.sample(performance.now());},500);
    setInterval(() => {
      if (playing && !blackoutBusy && !Investigation.trapped() && !ReturnDelivery.active()) {
        FurnitureWear.tick(); HouseReactions.tick();
      }
    }, 1000);

    function startFromMenu(fullSurvey) {
      if (State.hasSave()) {
        Popups.open({
          title: "START OVER?",
          bodyHTML: "<p>A saved visit exists. Starting a new game will erase it.</p>",
          buttons: [
            { label: "Cancel" },
            { label: "New game", cls: "danger", onClick: () => { Popups.closeAll(); newGame(fullSurvey); } },
          ],
        });
      } else newGame(fullSurvey);
    }
    document.getElementById("btn-new").addEventListener("click", () => startFromMenu(false));
    document.getElementById("btn-full-survey").addEventListener("click", () => startFromMenu(true));
    document.getElementById("btn-continue").addEventListener("click", continueGame);
    document.getElementById("btn-how").addEventListener("click", openHow);
    document.getElementById("btn-settings").addEventListener("click", openSettings);
    document.getElementById("btn-credits").addEventListener("click", openCredits);
    document.getElementById("btn-hint").addEventListener("click", openHints);
    document.getElementById("btn-menu").addEventListener("click", openPause);
    document.getElementById("btn-notes").addEventListener("click", () => openNotebook("notes"));
    document.getElementById("btn-inventory").addEventListener("click", openInventory);
    document.getElementById("pocket-bar").addEventListener("click", event => {
      const slot = event.target.closest("[data-quick-slot]");
      if (slot) chooseQuick(Number(slot.dataset.quickSlot));
    });
    document.getElementById("hand-slot").addEventListener("click", useSelected);
    document.getElementById("btn-continue").disabled = !State.hasSave();
    FirstPlay.init();

    EVENTS.on("objective", () => { Confusion.onProgress(); refreshHUD(); });
    EVENTS.on("inventory", refreshHUD);
    EVENTS.on("secret", () => { Confusion.onProgress(); });
    EVENTS.on("checkpoint", () => Confusion.onProgress());

    if (typeof FX !== "undefined" && FX.trackPointer) FX.trackPointer();
    if (typeof Fog !== "undefined" && Fog.trackPointer) Fog.trackPointer();

    window.addEventListener("keydown", (e) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey
        || e.target?.closest?.("input, textarea, select, [contenteditable]")) return;
      const hudHidden = document.getElementById("hud").classList.contains("hidden");
      const inBackpack = inventoryHandle && Popups.top() === inventoryHandle;
      if (!hudHidden && (!Popups.count() || inBackpack) && Controls.reserved(e.key)) {
        e.preventDefault();
        chooseQuick(Number(e.key));
        if (inBackpack) inventoryHandle.refreshItems();
        return;
      }
      if (e.key === Controls.get("hints")) { if (!hudHidden) openHints(); }
      if (e.key === Controls.get("pause")) { if (!hudHidden && Popups.count() === 0) openPause(); }
      if (e.key === Controls.get("inventory")) {
        if (!hudHidden) {
          e.preventDefault();
          if (inBackpack) Popups.close(inventoryHandle);
          else if (Popups.count() === 0) openInventory();
        }
      } else if (e.key === Controls.get("tool")) {
        if (!hudHidden && (!Popups.count() || inBackpack)) {
          e.preventDefault();
          if (inBackpack) Popups.close(inventoryHandle);
          useSelected();
        }
      }
      if (!hudHidden && Popups.count() === 0) {
        if (e.key === Controls.get("left")) {
          const b = document.getElementById("nav-left");
          if (b && !b.hidden) { e.preventDefault(); b.click(); }
        } else if (e.key === Controls.get("right")) {
          const b = document.getElementById("nav-right");
          if (b && !b.hidden) { e.preventDefault(); b.click(); }
        }
      }
    });

    revealTitle();

    // graceful error fallback — never a blank screen
    window.addEventListener("error", (e) => {
      if (document.getElementById("scene-holder").innerHTML === "" && document.getElementById("menu").classList.contains("hidden")) {
        toMenu();
        Popups.open({ title: "SOMETHING SLIPPED", bodyHTML: "<p>The house dropped a thought. Your progress is saved. Continue from the menu.</p>" });
      }
    });
  }

  return { boot, newGame, continueGame, toMenu, notebookOpened, finalDoorOpened, remember, ending, refreshHUD, openSettings, openHints, puzzleGuide, openFieldNotebook: () => openNotebook("field"), openInventory, openLoosePage, useSelected, noteClick: () => Confusion.onWastedClick() };
})();

document.addEventListener("DOMContentLoaded", Game.boot);
