/* HOUSE 17 — main game controller: menus, HUD, hints, settings, act transitions, endings, boot. */
"use strict";

const Game = (() => {

  /* ---------- inventory icons (vector, replaceable via this registry) ---------- */
  const ITEM_DEFS = {
    houseKey: { name: "House key", svg: `<svg viewBox="0 0 40 40"><circle cx="12" cy="20" r="7" fill="none" stroke="#c9a35f" stroke-width="3.4"/><rect x="18" y="18" width="18" height="4" fill="#c9a35f"/><rect x="30" y="22" width="3" height="5" fill="#c9a35f"/><rect x="25" y="22" width="3" height="4" fill="#c9a35f"/></svg>` },
    studyKey: { name: "Study key", svg: `<svg viewBox="0 0 40 40"><circle cx="12" cy="20" r="6" fill="none" stroke="#e8a04c" stroke-width="3"/><rect x="17" y="18.4" width="17" height="3.4" fill="#e8a04c"/><rect x="29" y="21" width="2.6" height="5" fill="#e8a04c"/></svg>` },
    ironKey: { name: "Iron key", svg: `<svg viewBox="0 0 40 40"><circle cx="11" cy="20" r="7" fill="none" stroke="#8f9691" stroke-width="4"/><rect x="17" y="18" width="19" height="4.6" fill="#8f9691"/><rect x="31" y="22" width="3.4" height="6" fill="#8f9691"/><rect x="25" y="22" width="3.4" height="5" fill="#8f9691"/></svg>` },
    torch: { name: "Torch", svg: `<svg viewBox="0 0 40 40"><rect x="6" y="16" width="20" height="8" rx="3" fill="#8f9691"/><rect x="24" y="13" width="8" height="14" rx="2" fill="#6b7370"/><circle cx="34" cy="20" r="4" fill="#e8c87a"/></svg>` },
    pen: { name: "Fountain pen", svg: `<svg viewBox="0 0 40 40"><rect x="6" y="18" width="22" height="5" rx="2.5" fill="#c9a35f" transform="rotate(-18 17 20)"/><polygon points="28,13 35,16 28,19" fill="#8a7148" transform="rotate(-18 17 20)"/></svg>` },
    paper: { name: "Blank sheet", svg: `<svg viewBox="0 0 40 40"><rect x="10" y="7" width="20" height="26" fill="#ded4bb"/><rect x="10" y="7" width="20" height="26" fill="none" stroke="#8f8778" stroke-width="1.4"/></svg>` },
    page17: { name: "The rewritten page", svg: `<svg viewBox="0 0 40 40"><rect x="10" y="7" width="20" height="26" fill="#ded4bb"/><path d="M13,13 h14 M13,18 h14 M13,23 h9" stroke="#5d4a35" stroke-width="1.6"/><text x="24" y="30" font-size="9" fill="#8a3a2c" font-family="Georgia">17</text></svg>` },
    notePage: { name: "The loose page", svg: `<svg viewBox="0 0 40 40"><rect x="11" y="8" width="18" height="24" fill="#d8c9a8" transform="rotate(6 20 20)"/><path d="M14,14 h11 M14,18 h11 M14,22 h7" stroke="#6b5544" stroke-width="1.4" transform="rotate(6 20 20)"/></svg>` },
    lens: { name: "Surveyor's lens", svg: `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="12" ry="12" fill="none" stroke="#c9a35f" stroke-width="3.2"/><ellipse cx="20" cy="20" rx="8" ry="8" fill="#6a86a8" opacity="0.65"/><path d="M18,13 q2,-5 5,0" stroke="#c9d8e6" stroke-width="2" fill="none"/><rect x="28" y="28" width="4" height="9" rx="1.6" fill="#c9a35f" transform="rotate(45 30 32)"/></svg>` },
    shard: { name: "A sliver of black glass", svg: `<svg viewBox="0 0 40 40"><polygon points="20,4 32,16 24,34 12,22" fill="#1a2730" stroke="#c9d8e6" stroke-width="1.2"/><polygon points="20,4 24,12 16,14" fill="#3a5266" opacity="0.8"/></svg>` },
  };

  /* where each item was collected, and what it is for. Shown in full under
     every tool in the inventory, exactly as the house would like you to
     forget. */
  const ITEM_META = {
    houseKey: { found: "Under the third flowerpot, out of the porch light's reach.", does: "Opens the front door. After that it is spent, and the house keeps it." },
    studyKey: { found: "Inside the steel lockbox in the kitchen.", does: "Unlocks the study upstairs. Small, brass, warm." },
    ironKey: { found: "In the hollow back cover of the red notebook.", does: "Opens the hatch lying flat in the hallway floor." },
    torch: { found: "On the bottom shelf of the linen closet.", does: "A light you switch on yourself. The house will not do it for you. Use it in the attic dark." },
    pen: { found: "In the sideboard drawer, after the page was eaten.", does: "Rewrites what the house swallowed, once you hold paper too." },
    paper: { found: "At the bottom of the spare bedroom's plans, or filed in the archive.", does: "A blank sheet. The most dangerous thing in this house, according to the house." },
    page17: { found: "Rewritten from memory, in your own hand.", does: "Entry 17. It stays in your coat, never in the satchel." },
    notePage: { found: "Pinned under the satchel in the study.", does: "The loose page. Keep it out of the satchel if you want to keep it." },
    lens: { found: "At the edge of the desk in the study.", does: "Reads the room labels the house writes on its own walls. Use it to switch them on and off." },
    shard: { found: "A sliver of black glass from the broken mirror.", does: "A gift, and a warning. It has no use. It is a thing you keep, not a thing you use." },
  };

  /* ---------------- the selected tool + the E key ----------------
     One thing is in hand at a time. Double clicking an icon (or pressing E)
     uses the tool in hand. Keys are never "used": they spend themselves the
     moment a lock wants them. */
  const toolUse = (id) => {
    switch (id) {
      case "torch": {
        const on = !!State.flag("torchOn");
        State.setFlag("torchOn", !on);
        AudioM.click();
        if (State.get().room === "attic") Rooms.render();
        Dialogue.say(on
          ? Dialogue.pick("torchOff", ["I click the torch off. The dark closes the distance at once, polite about it.", "Off. The dark up here does not wait to be invited back."])
          : Dialogue.pick("torchOn", ["I click the torch on. The dark steps back a little, but only a little. It does not go far.", "On. The beam is steady. The batteries are not the ones from the drawer."]));
        refreshHUD();
        return true;
      }
      case "lens": {
        const on = Settings.get("labelsOn");
        if (typeof FX !== "undefined") FX.labelsOn(!on);
        AudioM.click();
        Dialogue.say(on
          ? Dialogue.pick("lensOff", ["The little labels sink back into the walls. The house pretends it never wrote them.", "I lower the lens. The walls go back to being walls."])
          : Dialogue.pick("lensOn", ["I raise the lens. The house has been labeling its rooms the whole time.", "Through the brass, the tiny names come up out of the plaster like a watermark."]));
        refreshHUD();
        return true;
      }
      default: {
        const d = ITEM_DEFS[id];
        const name = d ? d.name : "it";
        Dialogue.say(Dialogue.pick("use_" + id, [
          `I turn ${name.toLowerCase()} over in my hand. It is not a tool with a switch. It is a key with a lock somewhere in this house.`,
          `${name} has no use on its own. It wants the thing it was made to fit.`,
          `Not here. ${name} is patient. I have to be too.`,
        ]));
        return false;
      }
    }
  };

  function selectTool(id) {
    State.select(id);
    refreshHUD();
  }

  function useSelected() {
    const id = State.selected();
    if (!id) {
      Dialogue.say("My hands are empty. Or the house would rather I think so.");
      return;
    }
    toolUse(id);
  }

  /* ---------------- confusion: the hint button knows when you are lost ----------------
     Wasted time, aimless clicking and long minutes with nothing solved raise
     the needle. Progress (an objective, a checkpoint, an item, a discovery)
     settles it. When the needle is high, the ? button glows: a quiet way of
     saying "you are not stuck. You are between ideas." */
  const Confusion = (() => {
    let pts = 0, lastProgress = Date.now(), nudged = false;
    const cap = 100;
    function add(n) { const was = pts; pts = Math.min(cap, pts + n); if (was < 45 && pts >= 45 && !nudged) { nudged = true; try { toast("The hint button is warm. It wants to help."); } catch (e) {} } }
    function onProgress() { lastProgress = Date.now(); pts = Math.max(0, pts - 34); }
    function onWastedClick() { add(2); }
    function tick() {
      pts = Math.max(0, pts - 1);
      const idle = Date.now() - lastProgress;
      if (idle > 150000) add(2);   // more than two and a half minutes with nothing solved
      if (idle > 300000) add(3);   // five minutes: the house is the only one talking
    }
    function settle() { pts = 0; lastProgress = Date.now(); nudged = false; }
    function level() { return pts; }
    function isStuck() { return pts >= 45; }
    return { tick, onProgress, onWastedClick, settle, level, isStuck };
  })();

  /* ---------- the full inventory: satchel left, tools right ---------- */
  function minsAgo(ts) {
    const m = Math.max(1, Math.round((Date.now() - ts) / 60000));
    return m === 1 ? "a minute ago" : m + " minutes ago";
  }

  function openInventory() {
    const el = document.createElement("div");
    const paint = () => {
      const bag = State.bagList();
      const carried = State.get().inventory.filter(i => ITEM_DEFS[i]);
      const sel = State.selected();
      el.innerHTML = `
        <div class="inv-grid">
          <div class="inv-pane">
            <h3>THE SATCHEL</h3>
            <div class="inv-satchel">
              ${[...Array(5)].map((_, i) => {
                const id = bag[i];
                return ITEM_DEFS[id]
                  ? `<div class="inv-bag-row">${ITEM_DEFS[id].svg}<span class="ib-name">${ITEM_DEFS[id].name}<span class="dim"><br>pocket ${i + 1} · stored</span></span><button class="bag-btn" data-take="${id}">TAKE OUT</button></div>`
                  : `<div class="inv-bag-row empty"><span class="ib-name dim">pocket ${i + 1} · empty</span></div>`;
              }).join("")}
              ${State.flag("pageEaten") ? `<p class="small-note" style="color:#a5503c">One pocket holds an ink stain shaped like a paragraph.</p>` : ""}
              ${carried.filter(i => i !== "page17").length
                ? `<p class="small-note" style="margin:2px 0 6px">Stow away:</p>` + carried.filter(i => i !== "page17").map(id => `<button class="bag-btn" data-put="${id}">STOW · ${ITEM_DEFS[id].name}</button>`).join("")
                : ""}
              ${State.hasItem("page17") ? `<p class="small-note" style="color:#d8c9a8">The rewritten page stays in my coat. Not in anything the house has held.</p>` : ""}
              ${State.flag("pageEaten") && !State.flag("pageRewritten") && State.hasItem("pen") && State.hasItem("paper")
                ? `<button class="bag-btn bag-rewrite" id="rewriteBtn">REWRITE THE PAGE FROM MEMORY</button>` : ""}
            </div>
          </div>
          <div class="inv-pane">
            <h3>IN HAND</h3>
            ${carried.length
              ? carried.map(id => {
                  const d = ITEM_DEFS[id];
                  const meta = ITEM_META[id] || {};
                  const took = State.collectedAt(id);
                  return `
                  <div class="inv-tool${sel === id ? " selected" : ""}" data-sel="${id}">
                    ${d.svg}
                    <div class="it-body">
                      <div class="it-name">${d.name}</div>
                      <div class="it-found">${took ? "Taken " + minsAgo(took) + " · " : ""}${meta.found || ""}</div>
                      <div class="it-does">${meta.does || ""}</div>
                    </div>
                    <button class="it-use" data-use="${id}">USE</button>
                  </div>`;
                }).join("")
              : `<p class="inv-empty">Nothing in hand. The house will provide, whether I ask it to or not.</p>`}
            <p class="inv-foot-note">Click a tool to hold it. Press <b>${Controls.label(Controls.get("tool"))}</b> to use it, or double click its icon. <b>${Controls.label(Controls.get("inventory"))}</b> opens and closes the satchel.</p>
          </div>
        </div>`;
      el.querySelectorAll("[data-take]").forEach(b => b.addEventListener("click", () => {
        State.bagTake(b.dataset.take); State.addItem(b.dataset.take); AudioM.pickup(); paint();
      }));
      el.querySelectorAll("[data-put]").forEach(b => b.addEventListener("click", () => {
        const id = b.dataset.put;
        if (!State.bagPut(id)) { AudioM.error(); toast("The satchel is full"); return; }
        State.removeItem(id); AudioM.close(); paint();
      }));
      const markSel = (id) => {
        el.querySelectorAll(".inv-tool").forEach(r => r.classList.toggle("selected", r.dataset.sel === id));
      };
      el.querySelectorAll("[data-sel]").forEach(row => {
        row.addEventListener("click", (e) => { if (e.target.closest(".it-use")) return; selectTool(row.dataset.sel); markSel(row.dataset.sel); });
        row.addEventListener("dblclick", (e) => { e.preventDefault(); selectTool(row.dataset.sel); toolUse(row.dataset.sel); markSel(row.dataset.sel); });
      });
      el.querySelectorAll("[data-use]").forEach(b => b.addEventListener("click", () => {
        const id = b.dataset.use; selectTool(id); toolUse(id); markSel(id);
      }));
      const rw = el.querySelector("#rewriteBtn");
      if (rw) rw.addEventListener("click", () => {
        State.removeItem("pen"); State.removeItem("paper");
        State.addItem("page17");
        State.setFlag("pageRewritten");
        if (State.get().objective === "page_gone") State.setObjective(State.flag("prevObj") || "after_notebook");
        State.addAware(3);
        AudioM.discover();
        Popups.closeAll();
        Puzzles.paperPopup("THE PAGE, REWRITTEN", `
          <p style="font-style:italic;line-height:2">Entry 17. It knows when I count. It waits for the numbers.</p>
          <p style="font-style:italic;line-height:2">The door under the house answers to the Study tape. Two quick, one slow.</p>
          <p style="font-style:italic;line-height:2">Paper is safe. Paper has no voice for it to hear. Unless it holds the paper. Never let it hold the paper.</p>
          <p class="small-note">My handwriting is shakier than the original. The words are the same. I checked them against my memory twice, and my memory is the one thing in this house I locked the door of.</p>`);
        Dialogue.say([
          "Rewritten. Every line of it, from memory, in borrowed ink.",
          "This copy goes in my coat pocket. The satchel can carry keys and torches. It does not get my words again.",
        ]);
        refreshHUD();
      });
    };
    paint();
    inventoryHandle = Popups.open({ title: "THE SATCHEL", bodyEl: el, onClose() { inventoryHandle = null; } });
  }

  /* ---------- HUD ---------- */
  function refreshHUD() {
    const st = State.get();
    document.getElementById("objective-text").innerHTML = objective();
    document.getElementById("btn-notes").hidden = false;
    document.getElementById("btn-inventory").hidden = !State.flag("hasBag") && st.inventory.length === 0;
    const hintBtn = document.getElementById("btn-hint");
    if (hintBtn) hintBtn.classList.toggle("glow", Confusion.isStuck());

    const bottom = document.getElementById("hud-bottom");
    const bar = document.getElementById("pocket-bar");
    const hand = document.getElementById("hand-slot");
    const barKey = document.getElementById("bar-key");
    if (!bottom) return;
    const hasBag = !!State.flag("hasBag");
    const sel = State.selected();
    const carried = st.inventory;

    /* the satchel's five pockets, bottom centre */
    const bag = State.bagList();
    bar.innerHTML = [...Array(5)].map((_, i) => {
      const id = bag[i];
      return ITEM_DEFS[id]
        ? `<div class="pocket full" data-label="${ITEM_DEFS[id].name} · pocket ${i + 1}" title="${ITEM_DEFS[id].name}">${ITEM_DEFS[id].svg}</div>`
        : `<div class="pocket" data-label="pocket ${i + 1} · empty" title="empty pocket"><span class="pocket-num">${i + 1}</span><span class="pocket-empty"></span></div>`;
    }).join("");
    bar.querySelectorAll(".pocket").forEach(p => p.addEventListener("click", openInventory));

    /* the item in hand: click uses it, I opens the satchel to choose */
    if (sel && ITEM_DEFS[sel] && carried.includes(sel)) {
      hand.classList.remove("hidden");
      hand.innerHTML = ITEM_DEFS[sel].svg;
      hand.dataset.label = "In hand: " + ITEM_DEFS[sel].name;
      hand.title = "Use " + ITEM_DEFS[sel].name + " (" + Controls.label(Controls.get("tool")) + ")";
      hand.onclick = () => { useSelected(); };
      hand.ondblclick = null;
    } else {
      hand.classList.add("hidden");
      hand.innerHTML = "";
      hand.onclick = null;
    }

    const showBar = hasBag || carried.length > 0;
    bottom.classList.toggle("hidden", !showBar);
    bar.classList.toggle("hidden", !hasBag);
    barKey.classList.toggle("hidden", !hasBag);
  }
/* The notebook keeps evidence within reach while a lock or report is open. */
  let notebookHandle = null;
  function objective() {
    return ReturnDelivery.objective() || OfficeReport.objective() || OperatorTrail.objective() || DemoRecords.objective()
      || ReferenceReplay.objective() || Survey.objective()
      || Investigation.objective() || OBJECTIVES[State.get().objective] || "Inspect the room.";
  }

  function openNotebook(tab, guide) {
    if (notebookHandle) {
      if (Popups.top() === notebookHandle) notebookHandle.showTab(tab, true);
      return;
    }
    const notes = State.notesList();
    const localHints = typeof guide?.hints === "function" ? guide.hints() : guide?.hints;
    const currentLead = ReturnDelivery.objective() || OfficeReport.objective() || OperatorTrail.objective()
      || DemoRecords.objective() || ReferenceReplay.objective() || Survey.objective();
    const tiers = localHints || (currentLead && [currentLead]) || SkyArchive.hints() || Investigation.hints()
      || HINTS[State.get().objective] || ["Inspect the room for a clue.", "Check the floor plan for doors you have not tried.", "Read the latest lead in Mission Notes."];
    const el = document.createElement("div");
    el.className = "mission-book";
    el.innerHTML = `
      <div class="mission-lead"><span>Current lead</span><p>${objective()}</p></div>
      <div class="mission-tabs" role="group" aria-label="Mission notebook sections">
        <button type="button" class="btn small" data-notebook="notes">Notes</button>
        <button type="button" class="btn small" data-notebook="hints">Hints</button>
        ${Survey.enabled() ? '<button type="button" class="btn small" data-open-survey>Survey file</button>' : ""}
      </div>
      <section data-notebook-page="notes">
        ${ReturnDelivery.journal()}
        ${OfficeReport.journal()}
        ${OperatorTrail.journal()}
        ${DemoRecords.journal()}
        ${ReferenceReplay.journal()}
        ${Puzzles.journal()}
        ${Investigation.journal()}
        ${SkyArchive.journal()}
        ${Bedrooms.journal()}
        ${Annex.journal()}
        ${Annex.floorPlan()}
        <div class="note-entries">${notes.length ? "<h3>Checkpoints</h3>" : '<p class="dim">Clues you inspect will appear here.</p>'}</div>
      </section>
      <section data-notebook-page="hints" hidden>
        ${guide ? `<h3>${guide.title}</h3>` : ""}
        <ol class="hint-steps" aria-live="polite">${tiers.map(t => `<li class="hint-tier" hidden>${t}</li>`).join("")}</ol>
        <button type="button" class="btn small primary" data-next-hint></button>
      </section>`;
    const entries = el.querySelector(".note-entries");
    for (const note of notes.slice(-12).reverse()) {
      const row = document.createElement("div");
      row.className = "note-row";
      row.innerHTML = '<span class="note-t"></span><span class="note-room"></span>';
      row.querySelector(".note-t").textContent = note.note;
      row.querySelector(".note-room").textContent = ROOM_CONFIG[note.room]?.name || note.room;
      entries.append(row);
    }
    const tabs = [...el.querySelectorAll("[data-notebook]")];
    const pages = [...el.querySelectorAll("[data-notebook-page]")];
    const steps = [...el.querySelectorAll(".hint-tier")];
    const reveal = el.querySelector("[data-next-hint]");
    let revealed = 0;

    function showTab(id, focus = false) {
      for (const page of pages) page.hidden = page.dataset.notebookPage !== id;
      for (const button of tabs) {
        const active = button.dataset.notebook === id;
        button.setAttribute("aria-pressed", String(active));
        if (active && focus) button.focus();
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
      State.useHint();
      AudioM.click();
      paintReveal();
      steps[revealed - 1].scrollIntoView?.({ block: "nearest" });
    });
    paintReveal();
    showTab(tab);
    notebookHandle = Popups.open({
      title: "MISSION NOTES",
      className: "mission-panel",
      bodyEl: el,
      onClose() { notebookHandle = null; },
    });
    notebookHandle.showTab = showTab;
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
    Popups.open({
      title: "PAUSED",
      pausesClock: true,
      bodyHTML: `<p class="dim" style="text-align:center">The house waits. It's good at that.</p>`,
      buttons: [
        { label: "Resume", cls: "primary" },
        { label: "Settings", close: false, onClick: () => openSettings() },
        { label: "Restart game", cls: "danger", close: false, onClick: confirmRestart },
        { label: "Main menu", close: false, onClick: confirmMenu },
      ],
    });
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
      bodyHTML: `<p>Your progress is saved automatically. The house will remember where you were. It remembers everything.</p>`,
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
    { id: "labels", name: "Room labels" },
  ];

  /* Settings — grouped sections with an info popup on each. */
  const SETTINGS_PAGES = [
    { id: "sound",    title: "SOUND",    info: "Every sound in HOUSE 17 is synthesised live in your browser — nothing was recorded. Master, effects and ambience are mixed separately." },
    { id: "controls", title: "CONTROLS", info: "Click any action, then press the key you want it bound to. Escape cancels. Every key on the keyboard is available." },
    { id: "graphics", title: "GRAPHICS", info: "Graphics quality trades painterly detail (shadows, blur, texture) for a flatter, faster 2D look. Fog is the house's own weather; switching it off removes every wisp." },
    { id: "motion",   title: "MOTION",   info: "Reduced motion stills the night. Choose Customize to switch individual ambient animations on or off — puzzles and doors always keep moving." },
    { id: "game",     title: "GAME",     info: "Text and helper options, plus save data. Turning tiredness off means the night never weighs on you." },
  ];

  function openSettings() {
    let page = 0;
    let cancelBinding = null;
    const el = document.createElement("div");

    const slider = (key, label) => `
      <div class="set-row"><label>${label}</label>
      <input type="range" min="0" max="1" step="0.05" value="${Settings.get(key)}" data-set="${key}"></div>`;
    const tog = (key, label, sub) => `
      <div class="set-row"><label>${label}${sub ? `<span class="sub">${sub}</span>` : ""}</label>
      <button class="toggle ${Settings.get(key) ? "on" : ""}" data-tog="${key}" aria-label="${label}"></button></div>`;
    const seg = (key, options) => `
      <div class="set-row"><label>Graphics quality</label>
        <div class="seg" data-seg="${key}">
          ${options.map(o => `<button class="seg-btn ${Settings.get(key) === o.v ? "on" : ""}" data-val="${o.v}">${o.label}</button>`).join("")}
        </div></div>`;
    const section = (label) => `<div class="set-section">${label}</div>`;

    el.innerHTML = `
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
              <button class="btn small keybind" data-action="${a.id}"><span class="keycap">${Controls.label(Controls.get(a.id))}</span></button>
            </div>`).join("")}
          <div class="set-row"><label>Restore default keys</label><button class="btn small" id="resetkeys">Reset</button></div>
          <p class="small-note">Click a key to rebind it. Press the new key, or Escape to cancel. Every key on the keyboard is on the table.</p>
        </div>
        <!-- GRAPHICS -->
        <div class="spage">
          ${section("Rendering")}
          ${seg("quality", [{v:"high",label:"High"},{v:"medium",label:"Medium"},{v:"low",label:"Low"}])}
          ${tog("shadows", "Shadows", "soft shading under and inside objects")}
          ${tog("parallax", "Parallax depth", "layers shift as you move the cursor")}
          ${section("Atmosphere")}
          ${tog("fog", "Fog", "the house keeps its own weather in every room")}
          ${slider("fogDensity", "Fog density")}
          <p class="small-note">Lower quality removes blur and soft shading for a simpler, flatter 2D look and a lighter load. Turning fog off removes every wisp, indoors and out.</p>
        </div>
        <!-- MOTION -->
        <div class="spage">
          ${section("Accessibility")}
          ${tog("reducedMotion", "Reduced motion", "stills the night: branches, birds, mist, the moon")}
          <div class="set-row"><label>Customize animations<span class="sub">switch individual ambient motions on or off</span></label>
            <button class="btn small" id="animcustom">Customize…</button></div>
          <div class="set-row"><label>Text size</label>
            <div style="display:flex;gap:8px">
              <button class="btn small" data-tx="0.9">A</button>
              <button class="btn small" data-tx="1" style="font-size:16px">A</button>
              <button class="btn small" data-tx="1.15" style="font-size:18px">A</button>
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
      <div class="spager">
        <button class="btn small" id="sprev">&larr; Back</button>
        <button class="btn small" id="spinfo" title="About this section">?</button>
        <button class="btn small" id="snext">Next &rarr;</button>
      </div>`;

    const paint = () => {
      el.querySelectorAll(".spage").forEach((p, i) => p.classList.toggle("active", i === page));
      el.querySelector("#sprev").disabled = page === 0;
      el.querySelector("#snext").disabled = page === SETTINGS_PAGES.length - 1;
      handle.panel.querySelector(".popup-head h2").textContent = "SETTINGS \u00b7 " + SETTINGS_PAGES[page].title;
    };
    let handle;
    el.querySelector("#sprev").addEventListener("click", () => { page = Math.max(0, page - 1); paint(); });
    el.querySelector("#snext").addEventListener("click", () => { page = Math.min(SETTINGS_PAGES.length - 1, page + 1); paint(); });
    el.querySelector("#spinfo").addEventListener("click", () => {
      Popups.open({ title: SETTINGS_PAGES[page].title, bodyHTML: `<p>${SETTINGS_PAGES[page].info}</p>` });
    });

    el.querySelectorAll("input[data-set]").forEach(inp => inp.addEventListener("input", () => {
      Settings.set(inp.dataset.set, parseFloat(inp.value));
      if (inp.dataset.set === "fogDensity") {
        if (typeof Fog !== "undefined") Fog.setDensity(Settings.get("fogDensity"));
        if (playing) Rooms.render();
      }
    }));
    el.querySelectorAll(".toggle").forEach(t => t.addEventListener("click", () => {
      const k = t.dataset.tog;
      Settings.set(k, !Settings.get(k));
      t.classList.toggle("on", Settings.get(k));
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
      segEl.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      if (playing) Rooms.render();
    })));
    el.querySelectorAll("button[data-tx]").forEach(b => b.addEventListener("click", () => {
      Settings.set("textSize", parseFloat(b.dataset.tx));
    }));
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
        b.querySelector(".keycap").textContent = Controls.label(Controls.get(b.dataset.action));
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

    handle = Popups.open({ title: "SETTINGS \u00b7 SOUND", bodyEl: el, onClose() { cancelBinding?.(); } });
    paint();
  }

  /* The ambient-animation picker: every non-gameplay motion as a short row. */
  function openAnimCustomize() {
    const regs = (typeof AnimReg !== "undefined") ? AnimReg.list() : [];
    const box = document.createElement("div");
    const rows = () => regs.map(r => `
      <div class="set-row anim-row">
        <label>${r.name}<span class="sub">${r.desc}</span></label>
        <button class="toggle ${AnimReg.on(r.id) ? "on" : ""}" data-anim="${r.id}"></button>
      </div>`).join("");
    box.innerHTML = `
      ${rows()}
      <div class="set-row"><label>Quick choices</label>
        <div style="display:flex;gap:8px">
          <button class="btn small" id="anim-all">All on</button>
          <button class="btn small" id="anim-none">All off</button>
        </div></div>
      <p class="small-note">These switches control the room atmosphere. The main Reduced Motion setting also simplifies prop animations.</p>`;
    const h = Popups.open({ title: "CUSTOMIZE MOTION", bodyEl: box });
    const refresh = () => { box.querySelectorAll("[data-anim]").forEach(t => t.classList.toggle("on", AnimReg.on(t.dataset.anim))); if (playing) Rooms.render(); };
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
        <p><b style="color:var(--amber)">Look.</b> Move your cursor around a scene. Anything that matters will answer to it. On a phone in portrait, use <b>Zoom room</b> and swipe to look closer.</p>
        <p><b style="color:var(--amber)">Click.</b> Inspect, open, count, read. On a keyboard, Tab selects room objects and Enter inspects them.</p>
        <p><b style="color:var(--amber)">Connect.</b> Every code, symbol and rhythm you need is somewhere in the house, usually pretending to be ordinary.</p>
        <p><b style="color:var(--amber)">Stuck?</b> The <b>?</b> button offers three tiers of hints, from a nudge to nearly-the-answer.</p>
        <p class="small-note">Press Enter to skip dialogue. The arrow keys move you through doors, up stairs, and down hallways. <b>I</b> opens your satchel, and <b>E</b> uses whatever tool is in your hand. Movement and dialogue keys can be rebound in Settings.</p>
        <p class="small-note">Progress saves automatically. Esc closes windows. There are six optional discoveries for the observant, and one lens for the ones who read the walls.</p>`,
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
      <p style="text-align:center;font-style:italic;font-size:18px;margin:10px 0">“If the house forgets, make it look again.”</p>
      <p>The back cover is thicker than the front. Hollow. Inside the hollow: <b>an iron key</b> with three teeth, older than the notebook by decades.</p>
      <p style="color:#a5503c;margin-top:8px">Downstairs, something clicks. Loudly. Once.</p>`;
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

  function downloadTiming(receipt) {
    const data = new Blob([JSON.stringify(receipt, null, 2) + "\n"], { type: "application/json" });
    const url = URL.createObjectURL(data);
    const link = document.createElement("a");
    link.href = url;
    link.download = "house-17-playtest.json";
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function ending(kind) {
    playing = false;
    State.trackTime(false);
    State.get().ending = kind;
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
      <button class="btn small" type="button" id="end-timing">Download timing receipt</button></details>`;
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
        You leave with a red notebook full of blank pages. The inspection office will ask for its proof. On the street there is a gap between gates sixteen and eighteen, wide enough for a house.`;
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
    endEl.querySelector("#end-timing").addEventListener("click", () => downloadTiming({
      format: 1,
      mode: Survey.enabled() ? "full-survey" : "standard-visit",
      ending: kind,
      destination: dispatch ? destination : null,
      foregroundMilliseconds: State.get().playMs,
      chapterMilliseconds: Object.fromEntries(timing),
      hintsUsed: hints,
      discoveries: secretsFound,
      checksFiled: {
        survey: Survey.totalFiled(), demonstration: DemoRecords.checks(), referenceReplay: ReferenceReplay.checks(),
        transfers: OperatorTrail.checks(), report: OfficeReport.checks(), closing: ReturnDelivery.progress(),
      },
    }));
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
    if (!playing || blackoutBusy || document.hidden || Popups.count() || Rooms.transitioning() || Investigation.trapped() || ReturnDelivery.active()) return;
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
        if (Settings.get("subtitles") && aware > 25 && Math.random() < 0.4) toast(upstairs ? "· something shifts downstairs ·" : "· footsteps upstairs ·");
      } else if (aware >= 20 && now - lastRiser > 240000) {
        lastRiser = now;
        AudioM.riser(12);
        if (Settings.get("subtitles")) toast("· a sound rising from nowhere ·");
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
    HouseTricks.resetTimers();
    State.reset();
    if (fullSurvey) {
      State.setFlag("fullSurvey");
      State.setFlag("demonstrationRequired");
      State.setFlag("referenceReplayRequired");
      State.setFlag("operatorTrailRequired");
      State.setFlag("officeReportRequired");
    }
    State.save();
    startPlay(true);
  }
  function continueGame() {
    if (!State.load()) { newGame(); return; }
    if (State.get().ending) { ending(State.get().ending); return; }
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
        Survey.enabled() ? "The office needs a full field record. Mission Notes points to the tools that can verify each entry." : "",
        "The property office sent me for one red notebook. Their street plan jumps from sixteen to eighteen.",
        "The porch light came on before I reached the step. The house has been empty eleven years.",
      ]);
    } else {
      Dialogue.say(ReturnDelivery.active() ? "The reel is still running. The office is waiting for my receipt." : "The house again. It doesn't look surprised to see me.");
    }
  }
  function toMenu(saveProgress = true) {
    playing = false;
    State.trackTime(false);
    if (saveProgress) State.save();
    Rooms.suspend();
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
  function bootLoader() {
    const loader = document.getElementById("loader");
    if (!loader) return;
    const bar = document.getElementById("loader-bar");
    const line = document.getElementById("loader-line");
    const LINES = ["the house is waking up", "dusting the hallway", "checking the locks", "setting your place at the table", "counting to seventeen"];
    let i = 0;
    const lineIv = setInterval(() => { i = (i + 1) % LINES.length; if (line) line.textContent = LINES[i]; }, 720);
    let p = 0;
    const barIv = setInterval(() => { p = Math.min(100, p + 13); if (bar) bar.style.width = p + "%"; if (p >= 100) clearInterval(barIv); }, 190);
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      clearInterval(lineIv); clearInterval(barIv);
      if (bar) bar.style.width = "100%";
      loader.classList.add("done");
      setTimeout(() => loader.remove(), 700);
    };
    if (document.readyState === "complete") setTimeout(done, 1500);
    else window.addEventListener("load", () => setTimeout(done, 500));
    setTimeout(done, 3600); // never let the loader outstay its welcome
  }

  function boot() {
    Settings.load();
    bootLoader();
    Stage.init();
    Cursor.init();
    Dialogue.initEvents();
    wireFatigueEase();
    setInterval(houseTick, 10000);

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
    document.getElementById("btn-continue").disabled = !State.hasSave();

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
      if (e.key === Controls.get("hints")) { if (!hudHidden) openHints(); }
      if (e.key === Controls.get("pause")) { if (!hudHidden && Popups.count() === 0) openPause(); }
      if (e.key === Controls.get("labels")) { if (!hudHidden && State.hasItem("lens")) { if (typeof FX !== "undefined") FX.labelsOn(!Settings.get("labelsOn")); refreshHUD(); } }
      if (e.key === Controls.get("inventory")) {
        if (!hudHidden) {
          e.preventDefault();
          if (inventoryHandle && Popups.top() === inventoryHandle) { Popups.close(inventoryHandle); inventoryHandle = null; }
          else if (Popups.count() === 0) openInventory();
        }
      } else if (e.key === Controls.get("tool")) {
        if (!hudHidden && Popups.count() === 0) { e.preventDefault(); useSelected(); }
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

    // graceful error fallback — never a blank screen
    window.addEventListener("error", (e) => {
      if (document.getElementById("scene-holder").innerHTML === "" && document.getElementById("menu").classList.contains("hidden")) {
        toMenu();
        Popups.open({ title: "SOMETHING SLIPPED", bodyHTML: "<p>The house dropped a thought. Your progress is saved. Continue from the menu.</p>" });
      }
    });
  }

  return { boot, newGame, continueGame, toMenu, notebookOpened, finalDoorOpened, remember, ending, refreshHUD, openSettings, openHints, puzzleGuide, openInventory, useSelected, noteClick: () => Confusion.onWastedClick() };
})();

document.addEventListener("DOMContentLoaded", Game.boot);
