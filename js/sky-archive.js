/* Filed window tracings identify which room the archive borrowed. */
const SkyArchive = (() => {
  const tracings = {
    dawn: {
      title: "Dawn",
      source: "Dining Archive window",
      detail: "A tall sash, crossed in the middle. A straight pale band runs behind it.",
      observation: "The dining table is gone. The dawn that used to fall across it is still right here. I trace the crossbars and that one unbroken strip of light.",
      art: '<rect x="31" y="7" width="58" height="67" fill="#4d515b"/><path d="M31 37h58v10H31Z" fill="#d7b67c"/><path d="M31 49h58v25H31Z" fill="#343938"/><path d="M31 7h58v67H31ZM60 7v67M31 40h58" fill="none" stroke="#e2d4b3" stroke-width="2"/>',
    },
    rain: {
      title: "Rain",
      source: "Archived music box",
      detail: "Four panes, with a forked crack in the lower-left one.",
      observation: "A sketch lies beneath the music box. I know that crack. It was in the spare bedroom glass, below the rain. Someone took the trouble to file even that.",
      art: '<rect x="24" y="13" width="72" height="56" fill="#455863"/><path d="M29 27l10-11m-5 22l16-17m15 7l9-11m3 20l16-17m-26 42l17-17" stroke="#9cb5bd" stroke-width="2"/><path d="M24 13h72v56H24ZM60 13v56M24 41h72" fill="none" stroke="#e2d4b3" stroke-width="2"/><path d="M27 61l12-9 7 9 8-13m-15 4-4-7m11 16 3 7" fill="none" stroke="#f2dcb1" stroke-width="2"/>',
    },
    sea: {
      title: "Sea",
      source: "Small Bathroom window",
      detail: "A wide sash. Short strokes of moonlight sit below its crossbar.",
      observation: "I follow the moonlight under the crossbar. It breaks into little strokes on water. A window this far inland should have no way to hold that view.",
      art: '<rect x="12" y="20" width="96" height="46" fill="#344650"/><circle cx="76" cy="30" r="5" fill="#e5d9bc"/><path d="M12 43h96v23H12Z" fill="#242f38"/><path d="M12 20h96v46H12ZM60 20v46M12 43h96" fill="none" stroke="#e2d4b3" stroke-width="2"/><path d="M69 50h15m-11 6h17m-22 5h12" stroke="#c5d3cc" stroke-width="2" stroke-linecap="round"/>',
    },
  };
  const slots = [
    { tag: "Jug", trace: "sea", mark: "Wide sash · broken reflection", symbol: '<path d="M40 22h38v9c-3 4-3 8 2 12 20 27-60 27-44 0 5-7 5-11 4-12Zm36 8h10q14 0 12 9-2 10-14 11" fill="none" stroke="currentColor" stroke-width="3"/>' },
    { tag: "Bed", trace: "rain", mark: "Four panes · fork in lower-left", symbol: '<path d="M28 26v38m64-25v25M28 52h64m-62-1V39h45q15 0 17 13M35 39v-8h16v8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' },
    { tag: "Table", trace: "dawn", mark: "Tall sash · continuous band", symbol: '<path d="M24 35h72v8H24Zm9 8v21m54-21v21m-41-32h29" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' },
  ];
  const deck = ["dawn", "sea", "rain"];
  const seen = id => !!State.flag("skyTrace_" + id);
  const filed = () => !!State.flag("skyFiled");

  function active() {
    return Investigation.encounter() === "escaped" && !!State.flag("roomDeleted_child") && !filed();
  }

  function objective() {
    if (!active()) return null;
    if (!State.flag("skyTicket")) return "Find the routing tray in the Dining Archive";
    const count = deck.filter(seen).length;
    return count === deck.length ? "Match the tracings to the archive tags" : `Collect the three window tracings · ${count}/${deck.length}`;
  }

  function hints() {
    if (!active()) return null;
    if (!State.flag("skyTicket")) return [
      "Go downstairs to the Dining Room. The house has turned it into an archive.",
      "Look below the shelves, to the right of the box marked NOV.",
      "Click the brass routing tray below the archived music box. It explains how to identify the missing room.",
    ];
    if (!deck.every(seen)) return [
      "The archive labels belongings by the light that fell on them.",
      deck.filter(id => !seen(id)).map(id => tracings[id].source).join(" · "),
      "Check the dining window for dawn, the music box on the archive shelf for rain, and the Small Bathroom window for the sea.",
    ];
    return [
      "Match the shape and the marks on each tracing to the tag in the tray.",
      "The jug shares the reflected moonlight. The bed kept the scratched pane.",
      "Fit Sea to Jug, Rain to Bed, and Dawn to Table. Then read the routing slip.",
    ];
  }

  function capture(id) {
    if (!active()) return false;
    const trace = tracings[id];
    if (!seen(id)) {
      State.setFlag("skyTrace_" + id);
      AudioM.discover();
      Game.refreshHUD();
    }
    Puzzles.paperPopup(trace.title.toUpperCase() + " TRACING", `<div class="sky-observation">
      ${traceArt(id)}<p>${trace.observation}</p><p class="dim">${trace.detail}</p>
    </div>`);
    return true;
  }

  function traceArt(id) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 82" aria-hidden="true">${tracings[id].art}</svg>`;
  }

  function writeout() {
    return `<p>The tray lets go of a stiff card. <strong>RAIN · BED · UPSTAIRS CORRIDOR.</strong></p>
      <p>Somebody pencilled a diagram under the entries. The bed and music box are filed on the same slip as the doorway. At the bottom, in a smaller hand: <em>Return together. Send the return signal through the wall.</em></p>
      <p class="dim">Go back to the upstairs wallpaper and use the welcome rhythm. You can take the service stair through the Linen Room.</p>`;
  }

  function open() {
    if (filed()) {
      Puzzles.paperPopup("THE BED'S ROUTING SLIP", writeout());
      return;
    }
    if (!active()) return;
    if (!State.flag("skyTicket")) {
      State.setFlag("skyTicket");
      Game.refreshHUD();
    }
    const layout = [null, null, null];
    const saved = State.flag("skyLayout");
    if (Array.isArray(saved)) {
      for (const [index, id] of saved.slice(0, slots.length).entries()) {
        if (deck.includes(id) && seen(id) && !layout.includes(id)) layout[index] = id;
      }
    }
    let selected = 0;
    const body = document.createElement("div");
    body.className = "sky-tray";
    body.innerHTML = `
      <p>The house files every object under the <strong>window that lit it</strong>. Match the frame and its marks. The correct tracings let you pull out the bed's routing slip.</p>
      <div class="sky-slots" role="group" aria-label="Archive tags"></div>
      <div class="sky-deck" role="group" aria-label="Window tracings"></div>
      <p class="sky-missing dim"></p>
      <div class="sky-actions">
        <button type="button" class="btn small primary" data-read-slip>Read routing slip</button>
        <button type="button" class="btn small" data-clear-slot>Clear selected tag</button>
      </div>
      <p role="status"></p>`;
    const slotRow = body.querySelector(".sky-slots");
    const deckRow = body.querySelector(".sky-deck");
    const status = body.querySelector("[role=status]");
    const missing = deck.filter(id => !seen(id));
    body.querySelector(".sky-missing").textContent = missing.length
      ? "Tracings still needed · " + missing.map(id => tracings[id].source).join(" · ")
      : "Choose a tag. Then place a tracing under it.";
    function paint() {
      slotRow.innerHTML = slots.map(({ tag, mark, symbol }, i) => {
        const id = layout[i];
        return `<button type="button" class="sky-card" data-sky-slot="${i}" aria-pressed="${selected === i}">
          <svg viewBox="0 0 120 82" aria-hidden="true">${symbol}</svg>
          <strong>${tag}</strong><span>${mark}</span>
          <small>${id ? tracings[id].title + " tracing" : "Empty"}</small></button>`;
      }).join("");
      deckRow.innerHTML = deck.filter(seen).map(id => {
        const trace = tracings[id];
        return `<button type="button" class="sky-card" data-sky-trace="${id}" aria-pressed="${id === layout[selected]}">
          ${traceArt(id)}<strong>${trace.title}</strong><span>${trace.detail}</span></button>`;
      }).join("");
      body.querySelector("[data-clear-slot]").disabled = !layout[selected];
    }
    function saveLayout() {
      State.setFlag("skyLayout", layout);
    }
    body.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.hasAttribute("data-sky-slot")) {
        selected = Number(button.dataset.skySlot);
        paint();
        slotRow.querySelector(`[data-sky-slot="${selected}"]`).focus();
      } else if (button.hasAttribute("data-sky-trace")) {
        const id = button.dataset.skyTrace;
        const previous = layout.indexOf(id);
        if (previous >= 0) layout[previous] = null;
        layout[selected] = id;
        saveLayout();
        paint();
        deckRow.querySelector(`[data-sky-trace="${id}"]`).focus();
        status.textContent = tracings[id].title + " fitted under " + slots[selected].tag + ".";
      } else if (button.hasAttribute("data-clear-slot")) {
        layout[selected] = null;
        saveLayout();
        paint();
        slotRow.querySelector(`[data-sky-slot="${selected}"]`).focus();
        status.textContent = slots[selected].tag + " tag cleared.";
      } else if (button.hasAttribute("data-read-slip")) {
        if (layout.some(id => !id)) {
          status.textContent = missing.length ? "Collect all three tracings, then place one under each tag." : "Place one tracing under each tag.";
          return;
        }
        const matches = slots.filter((slot, i) => slot.trace === layout[i]).length;
        if (matches !== slots.length) {
          AudioM.error();
          status.textContent = `${matches} of ${slots.length} tags fit. Compare the sash shapes and the marks above them.`;
          return;
        }
        State.setFlag("skyFiled");
        State.setCheckpoint("Matched the window tracings. The bedroom returns through the upstairs wall.");
        AudioM.unlock();
        Popups.close(handle);
        Puzzles.paperPopup("THE BED'S ROUTING SLIP", writeout());
      }
    });
    paint();
    const title = "WHERE THINGS GO";
    const handle = Popups.open({ title, className: "sky-tray-panel", bodyEl: body, ...Game.puzzleGuide({ title, hints: hints() }) });
  }

  function wallBlocked() {
    if (!active()) return false;
    Puzzles.paperPopup("THE WALL HOLDS", "<p>The outline is here, but the knock comes back from the other side of the house. Something down there is holding the room by a thread.</p><p class='dim'>Check the routing tray under the shelves in the Dining Archive. It shows how the furniture and the door were filed together.</p>");
    return true;
  }

  function journal() {
    if (!State.flag("skyTicket") && !State.flag("skyFiled") && !deck.some(seen)) return "";
    const records = deck.filter(seen).map(id => {
      const { title, detail } = tracings[id];
      return `<p><strong>${title}.</strong> ${detail}</p>`;
    }).join("");
    return `<section class="investigation-journal"><h3>Where Things Go</h3>${records}
      <p class="dim">${filed() ? "The bedroom and its doorway were filed together. The welcome knock calls them back through the upstairs wallpaper." : objective() || ""}</p></section>`;
  }

  function trayArt() {
    if (Investigation.encounter() !== "escaped") return "";
    return `<g id="v_skytray">
      <ellipse cx="667" cy="532" rx="146" ry="10" fill="#140e0c" opacity=".52"/>
      <path d="M555 504v28h12l9-27m189-1v28h12l9-27" fill="#3a2c23" stroke="#241a14" stroke-width="3"/>
      <path d="M534 482h269l-21-34H554Z" fill="#715b46" stroke="#30251e" stroke-width="5"/>
      <path d="M534 482h269v28H534Z" fill="#4e392d" stroke="#30251e" stroke-width="4"/>
      ${[568, 650, 732].map((x, i) => `<path d="M${x} 455h51l7 20h-64Z" fill="${filed() ? "#b0a075" : ["#9c8b66", "#8b8f80", "#a29572"][i]}"/>
      <path d="M${x + 2} 460h42m-34 6h28" stroke="#554536" stroke-width="1.4"/>`).join("")}
      <path d="M628 488h84v14h-84Z" fill="#9d7950"/>
      <text x="670" y="498" text-anchor="middle" font-size="9" font-family="Georgia" fill="#342820">ROUTING</text>
    </g>`;
  }

  function letterAvailable() {
    return !State.flag("tookLetter") && (State.flag("atticTruth") || (filed() && State.flag("childRestored")));
  }

  return { capture, objective, hints, open, wallBlocked, journal, trayArt, letterAvailable, filed };
})();
