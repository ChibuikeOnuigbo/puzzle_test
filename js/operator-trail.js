/* Mara's backing board and the original transfer receipts. */
const OperatorTrail = (() => {
  const variants = [
    { sketch: 84, rise: 18, tread: 26, middle: ["bathroom", "linenroom", "gallery", "servicepassage"] },
    { sketch: 91, rise: 17, tread: 25, middle: ["gallery", "bathroom", "servicepassage", "linenroom"] },
    { sketch: 96, rise: 19, tread: 24, middle: ["linenroom", "servicepassage", "bathroom", "gallery"] },
  ];
  const plates = {
    westbedroom: { name: "West Bedroom", short: "West Room", mark: "M14 19h34v27H14Zm8 5h18v17H22Z" },
    bathroom: { name: "Small Bathroom", short: "Bathroom", mark: "M11 38q7-11 15 0t15 0 14 0M11 46q7-11 15 0t15 0 14 0" },
    linenroom: { name: "Linen Room", short: "Linen Room", mark: "M12 42l9-20h25l8 20H12Zm7-8h28m-29 4h31" },
    gallery: { name: "Back Landing", short: "Back Landing", mark: "M12 45h41m-8-25L13 36m9-5v14m8-18v18m8-22v22" },
    servicepassage: { name: "Service Passage", short: "Staff Stair", mark: "M12 46h10v-8h10v-8h10v-8h10" },
    diningroom: { name: "Dining Room", short: "Archive", mark: "M13 22h38v23H13Zm19 0v23m-15-17h11m9 0h10m-30 6h11m9 0h10" },
  };
  const objects = {
    bathroom: { x: 279, y: 486, caption: "BLOTTER", hint: "the blotting stub on the bathroom washstand" },
    linenroom: { x: 662, y: 398, caption: "LINEN", hint: "the tagged seam on the Linen Room shelf" },
    servicepassage: { x: 1049, y: 362, caption: "STAIR", hint: "the tally card beside the service stair" },
    diningroom: { x: 1120, y: 373, caption: "TRANSFERS", hint: "the transfer book on the restored dining sideboard" },
  };
  const version = () => variants[(Number(State.get().counts?.code) || 0) % variants.length];
  const filed = key => State.flag("operator-" + key) === true;
  const complete = () => filed("order");
  function available() {
    return Survey.enabled() && Investigation.encounter() === "restored" && State.flag("portraitSorted") &&
      [0, 1, 2].every(index => State.flag("survey-case-west-" + index));
  }
  const pending = () => State.flag("operatorTrailRequired") === true && available() && !complete() && !State.flag("finalOpen");
  const checks = () => ["carrier", "bathroom", "linenroom", "servicepassage", "order"].filter(filed).length;

  function relation(kind) {
    const [first, second, third, fourth] = version().middle;
    const [left, right, proper] = {
      bathroom: [first, third, "before"],
      linenroom: [second, third, "next"],
      servicepassage: [third, fourth, "before"],
    }[kind];
    const phrase = `${plates[left].name} was ${proper === "next" ? "immediately before" : "before"} ${plates[right].name}.`;
    return { left, right, proper, phrase };
  }

  function note(kind) {
    const { left, right, proper, phrase } = relation(kind);
    return `<p data-transfer-relation="${proper}" data-left="${left}" data-right="${right}">${phrase}</p>`;
  }

  function objective() {
    if (!pending()) return null;
    if (!filed("carrier")) return "Reopen the folio on the West Bedroom chest";
    const next = ["bathroom", "linenroom", "servicepassage"].find(room => !filed(room));
    return next ? "Check " + objects[next].hint : "File the six original marks in the dining sideboard’s transfer book";
  }

  function journal() {
    if (!filed("carrier")) return "";
    const { rise, tread } = version();
    return `<section class="investigation-journal"><h3>The transfer book</h3><p>${checks()} of 5 checks filed.</p>
      <p>Mara lifted the original in the West Bedroom and signed it into the Dining Room archive. Those were the first and last marks.</p>
      ${["bathroom", "linenroom", "servicepassage"].filter(filed).map(note).join("")}
      ${filed("linenroom") ? `<p>The linen tag gives a ${rise} cm riser and ${tread} cm tread for each step.</p>` : ""}
      ${complete() ? "<p>The archive dispatch identifies the whole-edge contact print in the Negative Vault.</p>" : ""}
    </section>`;
  }

  function save(key, message) {
    State.setFlag("operator-" + key);
    State.setCheckpoint(message);
    AudioM.discover();
    Game.refreshHUD();
  }

  function artwork(room) {
    if (!filed("carrier")) return "";
    const { x, y, caption } = objects[room];
    const isBook = room === "diningroom";
    return `<g id="v_transfer-book" transform="translate(${x} ${y}) rotate(${isBook ? -7 : 4})">
      <path d="M2 4h66l5 28H-1Z" fill="#211b15" opacity=".7"/>
      <path d="M2 0h62v${isBook ? 19 : 29}H2Z" fill="${isBook ? "#705446" : "#bfaa83"}" stroke="#594737" stroke-width="1.6"/>
      ${isBook ? '<path d="M4 19h60v5H4Z" fill="#c8b391"/><path d="M7 2v17" stroke="#392b21" stroke-width="2"/>' : '<circle cx="8" cy="5" r="2" fill="#6b5d4f"/><path d="M10 20h46m-46 4h34" stroke="#785f48" opacity=".8"/>'}
      <text x="34" y="13" text-anchor="middle" font-family="monospace" font-size="8.1" fill="${isBook ? "#e1cca5" : "#4d3d2c"}">${caption}</text>
      ${filed(isBook ? "order" : room) ? '<path d="M52 10l4 3 6-7" stroke="#58714d" stroke-width="2" fill="none"/>' : ""}
    </g>`;
  }

  function spots(room) {
    if (!filed("carrier")) return [];
    const { x, y, hint } = objects[room];
    return [["transfer-book", x - 7, y - 8, 77, 43, "Check " + hint]];
  }

  function bookPanel(title, id, prompt, hints, setup) {
    const body = document.createElement("div");
    body.className = "survey-workbench";
    body.dataset.operatorWork = id;
    body.innerHTML = `<p class="work-prompt">${prompt}</p><div class="work-illustration"></div>
      <form class="work-controls"></form><p class="work-response" role="status"></p>`;
    const art = body.querySelector(".work-illustration");
    const form = body.querySelector("form");
    const status = body.querySelector(".work-response");
    const fail = message => { status.textContent = message; AudioM.error(); };
    const clear = () => { status.textContent = ""; };
    form.addEventListener("input", clear);
    const handle = Popups.open({ title, bodyEl: body, className: "work-panel", ...Game.puzzleGuide({ title, hints }) });
    setup({ art, form, fail, clear, close: () => Popups.close(handle) });
  }

  function openWest() {
    if (!available() || State.flag("finalOpen")) return false;
    if (!filed("carrier") && Refuge.pending()) {
      Refuge.explainFolio();
      return true;
    }
    if (filed("carrier")) {
      carrierReceipt();
      return true;
    }
    const spec=CarrierFit.layout(version().sketch);
    const {board,half,pad,openings}=spec;
    bookPanel("The carrier on the West folio", "carrier",
      "Keep the board snug between both felt pads.",
      ["One side of the drawing folds under the other. Lift its turned corner.",
       "Two pads go beside the full outline, not under it.",
       "The narrow frame pinches and the broad frame rattles. The latch will close on the steadier fit."],
      ({art,form,fail,clear,close})=>{
        let unfolded=false;
        const scale=1.77,pos=(w)=>330-w*scale/2;
        const slot=(width,i)=>{
          const span=width*.38,x=66-span/2;
          return `<label class="carrier-piece" data-carrier-opening="${width}">
            <input type="radio" name="carrier" value="${width}" ${i===0?"required":""} aria-label="${width} mm carrier">
            <svg viewBox="0 0 132 62" aria-hidden="true" focusable="false">
              <path d="M${x-8} 10h${span+16}l7 41H${x-15}Z" fill="#382d22"/>
              <path d="M${x-7} 12v34m${span+14}-34v34" stroke="#9f835c" stroke-width="9"/>
              <path d="M${x} 43h${span}" stroke="#645747" stroke-width="6"/>
              <path d="M${x} 29h${span}" stroke="#b0aa83" stroke-width="1.3" stroke-dasharray="2 3"/>
              <path d="M${x} 24v10m${span}-10v10" stroke="#c4b996" stroke-width="1.2"/>
              <circle cx="${x-7}" cy="19" r="1.9" fill="#e1b378"/><circle cx="${x+span+7}" cy="19" r="1.9" fill="#e1b378"/>
            </svg><span>${width} mm</span>
          </label>`;
        };
        const roll=(Number(State.get().counts.code) || 0)%openings.length;
        const listed=[...openings.slice(roll),...openings.slice(0,roll)];
        form.innerHTML=`<fieldset class="carrier-line">
          <legend>Carrier on the bench</legend><div class="carrier-rack">${listed.map(slot).join("")}</div>
          </fieldset><div class="carrier-readout"><button type="submit" class="btn small primary">Seat the board</button></div>`;
        // The paper itself is the first action, not a separate Inspect menu.
        // Keep the native button mounted while changing the art below it.
        const paper=document.createElement("button");paper.type="button";paper.className="carrier-folio";
        const preview=document.createElement("div");preview.className="carrier-bed";
        art.replaceChildren(paper,preview);
        function drawPaper(){
          const left=pos(board),right=left+scale*board;
          const ink=`<path d="M${left} 47h${unfolded?scale*board:scale*half}v34H${left}Z" fill="#a89872" stroke="#5b4a34" stroke-width="2.5"/>
          <path d="M${left+9} 57h${Math.max(0,(unfolded?scale*board:scale*half)-20)}" stroke="#e7d4a6" stroke-width="2" opacity=".63"/>`;
          paper.setAttribute("aria-label",unfolded?`Refold the drawing. Full board: ${board} millimetres, with a ${pad} millimetre pad at each edge.`:`Unfold the drawing at its turned corner. The visible half is ${half} millimetres.`);
          paper.setAttribute("aria-expanded",String(unfolded));
          paper.innerHTML=`<svg viewBox="0 0 660 145" aria-hidden="true">
            <rect x="4" y="7" width="652" height="132" rx="7" fill="#382e28"/>
            <path d="M${left-25} 18H${unfolded?right+28:350}v108H${left-28}Z" fill="#beaa82" stroke="#756046" stroke-width="4"/>
            ${ink}<path d="M330 22v100" stroke="#715d48" stroke-width="2" stroke-dasharray="4 3"/>
            ${unfolded?`<path d="M${left} 95v12m${scale*board} -12v12M${left} 101H${right}" fill="none" stroke="#604a37" stroke-width="2"/>
              <text data-board-full="${board}" x="330" y="122" text-anchor="middle" font-family="monospace" font-size="18" fill="#392d25">${board} mm</text>`:
            `<path d="M325 85l26 15-26 25Z" fill="#e1cc9b" stroke="#715a42" stroke-width="3"/>
            <text data-board-sketch="${half}" x="${left+13}" y="108" font-family="monospace" font-size="16" fill="#433725">${half} mm</text>`}
            </svg>`;
        }
        function drawBed(result){
          const open=Number(form.elements.carrier.value);
          const {kind}=result||CarrierFit.trial(spec,open,unfolded);
          const left=open?pos(open):pos(openings[1]),right=660-left;
          const bLeft=pos(board),bRight=660-bLeft,felt=pad*scale;
          // Once tested, the real board stops at contact or settles past the pads.
          // Visible gaps are drawn from the same dimensions used by the latch.
          const y=kind==="pinched"?22:kind==="seated"?49:kind==="loose"?46:18;
          const stroke=kind==="pinched"?"#a65239":"#514131";
          preview.innerHTML=`<svg viewBox="0 0 660 122" data-carrier-result="${kind}" role="img" aria-label="${{
            folded:"Drawing still folded",unset:"Empty bed, no carrier selected",
            pinched:"The board overlaps both felt pads",loose:"The board rattles; a gap remains beside both pads",
            seated:"The board fits between both felt pads"}[kind]}">
            <defs><linearGradient id="op-carrier-board" x2="0%" y2="100%"><stop stop-color="#c3ad80"/><stop offset="1" stop-color="#78644c"/></linearGradient></defs>
            <path d="M106 32h448l23 58H88Z" fill="#3b3027" stroke="#8f7357" stroke-width="3"/>
            <path d="M110 74h441m-408 9h375m-396-36 22 3m341 23 52-2" fill="none" stroke="#785d44" stroke-width="2"/>
            <path d="M${left-5} 39v44m${right-left+10}-44v44" fill="none" stroke="${open?"#b89159":"#6b5846"}" stroke-width="10"/>
            <path d="M${left} 47h${felt}v32h-${felt}Z M${right-felt} 47h${felt}v32h-${felt}Z" fill="#997756" stroke="#4f3d31" stroke-width="1.5"/>
            ${unfolded?`<rect x="${bLeft}" y="${y}" width="${board*scale}" height="32" rx="4" fill="url(#op-carrier-board)" stroke="${stroke}" stroke-width="2"/>
            <path d="M${bLeft+5} ${y+7}h${board*scale-10}m-9 17h-${board*scale-28}" stroke="#dfc498" stroke-width="2" opacity=".45"/>`:""}
            ${kind==="loose"?`<path d="M${left+felt} 85H${bLeft}m${bRight-bLeft} 0H${right-felt}" stroke="#e0bc82" stroke-width="6"/>`:""}
            </svg>`;
        }
        paper.addEventListener("click",()=>{unfolded=!unfolded;AudioM.woodCatch();drawPaper();drawBed();clear();});
        form.addEventListener("input",()=>drawBed());
        form.addEventListener("submit",event=>{
          event.preventDefault();
          const verdict=CarrierFit.trial(spec,Number(form.elements.carrier.value),unfolded);
          drawBed(verdict);
          if(verdict.kind==="folded")return fail("Only one side of the drawing is open.");
          if(verdict.kind==="pinched")return fail("Both felt edges pinch. The board cannot sit flat.");
          if(verdict.kind==="loose")return fail("The board rattles between the pads.");
          if(verdict.kind!=="seated")return;
          save("carrier", "Mara’s carrier is open. Check the blotter, linen tag and stair tally for the transfer marks.");
          Rooms.render();close();carrierReceipt();
        });
        drawPaper();drawBed();
      });
    return true;
  }

  function carrierReceipt() {
    Puzzles.paperPopup("INSIDE THE CARRIER", `<p>The latch drops. On the lining, in faint copy pencil, Mara wrote that she lifted the original here in the West Bedroom. The sixth mark was the Archive’s signature, on paper now kept in the restored dining sideboard.</p>
      <p>Between those marks, a blotting stub, a linen tag, and a measured stair tally record what reached her hands.</p>
      <p class="dim">The backing board is thick enough to take a stamp without leaving a mark on the print.</p>`);
  }

  function paperRecord(kind) {
    const { rise, tread } = version();
    const linen = kind === "linenroom";
    if (!filed(kind)) {
      save(kind, linen ? "Read the linen tag and the dimensions of the service stair." : "Read Mara’s blotting stub in the small bathroom.");
      Rooms.render();
    }
    Puzzles.paperPopup(linen ? "THE LINEN TRANSFER TAG" : "THE BLOTTING STUB", `
      <p>${linen ? "The seam hides a second tag, sewn in with grey thread. Two station initials sit on the same fold." : "One face has an ink transfer from the lintel. The other has a dried salt line. The sheet was held up near the window."}</p>
      ${note(kind)}
      ${linen ? `<p>The Staff stair repeats a <b data-step-rise="${rise}">${rise} cm</b> rise and a <b data-step-tread="${tread}">${tread} cm</b> tread. Her measuring tape followed both faces of each step.</p>` : ""}`);
  }

  function stair() {
    const { rise, tread } = version();
    const count = Annex.serviceSteps;
    if (filed("servicepassage")) { stairReceipt(); return; }
    if (!filed("linenroom")) {
      Puzzles.paperPopup("THE STAFF STAIR TALLY", "<p>A strip of tape runs along the step corners. Its measurements were copied to the Linen Room tag. Check the seam on the shelf.</p>");
      return;
    }
    bookPanel("The Staff stair tally", "stair",
      `Each riser is <b>${rise} cm</b> and each tread is <b>${tread} cm</b>. Count the steps from the first rise to the landing. Record the vertical climb and the length of tape laid over the treads and risers.`,
      ["Count the same number of rises and treads on the drawing.", "The climb counts rises only. For the tape add one tread to one riser before multiplying.",
        `There are ${count} steps. Multiply ${count} by ${rise} for the climb and by ${rise + tread} for the tape.`],
      ({ art, form, fail, close }) => {
        form.innerHTML = `<div class="work-inputs two">
          <label>Vertical climb (cm)<input type="number" name="climb" required min="1" max="999" step="1" inputmode="numeric"></label>
          <label>Tape length (cm)<input type="number" name="tape" required min="1" max="999" step="1" inputmode="numeric"></label>
          </div><div class="work-options"><button class="btn small" type="button" data-sweep-step aria-pressed="false">Trace the tape</button>
          <button class="btn small primary" type="submit">Verify the tally</button></div>`;
        const sweep = form.querySelector("[data-sweep-step]");
        const run = Array.from({ length: count }, (_, i) => {
          const x = 115 + i * tread, y = 188 - i * rise;
          return `<g data-transfer-tread><path d="M${x} ${y}v-${rise}h${tread}" fill="none" stroke="#635245" stroke-width="5"/>
            <path d="M${x + 2} ${y - rise + 4}h${tread - 3}" stroke="#b39773" stroke-width="2"/></g>`;
        }).join("");
        function draw(tracing = false) {
          art.innerHTML = SurveyDelivery.paper(`<g font-family="Georgia" fill="#53432d">
            <text x="454" y="84" text-anchor="middle" font-size="23">Stair section</text>
            <text x="454" y="117" text-anchor="middle" font-size="18">One rise · ${rise} cm</text>
            <text x="454" y="146" text-anchor="middle" font-size="18">One tread · ${tread} cm</text>
            <path d="M100 188H330V${188 - count * rise}H${115 + count * tread}" fill="#ae9572" stroke="#7b6248" opacity=".68"/>
            ${run}
            ${tracing ? `<path d="M115 188${(`v-${rise}h${tread}`).repeat(count)}" pathLength="1" fill="none" stroke="#8b4031" stroke-width="2.8"
              ${Settings.get("reducedMotion") ? "" : 'stroke-dasharray="1" stroke-dashoffset="1"'}>${Settings.get("reducedMotion") ? "" : '<animate attributeName="stroke-dashoffset" from="1" to="0" dur=".9s" fill="freeze"/>'}</path>` : ""}
          </g>`, `Section with ${count} equal steps. Each riser is ${rise} centimetres and each tread ${tread} centimetres.`);
        }
        sweep.addEventListener("click", () => {
          const trace = sweep.getAttribute("aria-pressed") !== "true";
          sweep.setAttribute("aria-pressed", String(trace));
          AudioM.woodCatch();
          draw(trace);
        });
        form.addEventListener("submit", event => {
          event.preventDefault();
          if (Number(form.elements.climb.value) !== count * rise) return fail("Use the height of each riser to find the full vertical climb.");
          if (Number(form.elements.tape.value) !== count * (rise + tread)) return fail("The tape touches both faces on every step. Include the tread as well as the riser.");
          save("servicepassage", "The service stair tally matches Mara’s tape. Take the original marks to the transfer book.");
          Rooms.render();
          close();
          stairReceipt();
        });
        draw();
      });
  }

  function stairReceipt() {
    Puzzles.paperPopup("THE STAIR TALLY MATCHES", `<p>The tape ends at the same chalk notch shown in Mara’s tally. It places two more marks in order.</p>${note("servicepassage")}`);
  }

  function book() {
    if (complete()) { dispatch(); return; }
    const records = ["bathroom", "linenroom", "servicepassage"];
    const missing = records.filter(room => !filed(room));
    if (missing.length) {
      Puzzles.paperPopup("THE TRANSFER BOOK", `<p>The leaf needs the original notes from the carrier route.</p><ul>${missing.map(room => `<li>Check ${objects[room].hint}.</li>`).join("")}</ul>`);
      return;
    }
    const order = [];
    const choices = ["linenroom", "diningroom", "gallery", "westbedroom", "bathroom", "servicepassage"];
    bookPanel("Six marks in the transfer book", "book",
      "Put the room stamps in the order Mara handled the original. She left the West Bedroom stamp first and signed it into the Dining Room archive last.",
      ["Use the three notes beneath the stamp controls.", "The linen tag gives two stamps that touch. Use the other notes to place that pair.",
        "Put the West Bedroom at the start and the Dining Room at the end, then check each of the three relations."],
      ({ art, form, fail, clear, close }) => {
        form.innerHTML = `<div class="work-options transfer-stamps" aria-label="Room stamps">
          ${choices.map(id => `<button class="btn small" type="button" data-transfer-stamp="${id}">${plates[id].name}</button>`).join("")}</div>
          <div class="work-options"><button class="btn small" type="button" data-undo-stamp>Lift the last stamp</button>
          <button class="btn small" type="button" data-clear-stamps>Clear all stamps</button>
          <button class="btn small primary" type="submit">File the transfer order</button></div>
          <details class="work-records"><summary>Read the recovered notes</summary>${records.map(note).join("")}</details>`;
        form.parentElement.append(form.querySelector(".work-records"));
        const stamps = [...form.querySelectorAll("[data-transfer-stamp]")];
        const undo = form.querySelector("[data-undo-stamp]");
        const reset = form.querySelector("[data-clear-stamps]");
        function draw() {
          stamps.forEach(button => { button.disabled = order.includes(button.dataset.transferStamp); });
          undo.disabled = order.length === 0;
          reset.disabled = order.length === 0;
          art.innerHTML = SurveyDelivery.paper(`<g font-family="Georgia" text-anchor="middle" fill="#594430">
            ${Array.from({ length: 6 }, (_, i) => {
              const x = 32 + i % 3 * 200, y = 25 + Math.floor(i / 3) * 92;
              const plate = plates[order[i]];
              return `<g transform="translate(${x} ${y})"><path d="M0 0h194v80H0Z" fill="${plate ? "#cbbb96" : "#d4c4a0"}" stroke="#927d59"/>
                <text x="19" y="22" font-size="19">${i + 1}</text>
                ${plate ? `<path d="${plate.mark}" transform="translate(64 3)" fill="none" stroke="#775044" stroke-width="2.4" stroke-linejoin="round"/>` : ""}
                <text x="97" y="67" font-size="19">${plate?.short || "—"}</text></g>`;
            }).join("")}
          </g>`, order.length ? "Transfer order " + order.map(id => plates[id].name).join(", ") + "." : "The six transfer slots are empty.");
        }
        stamps.forEach(button => button.addEventListener("click", () => {
          order.push(button.dataset.transferStamp);
          AudioM.woodCatch();
          clear();
          draw();
        }));
        undo.addEventListener("click", () => { order.pop(); clear(); draw(); });
        reset.addEventListener("click", () => { order.length = 0; clear(); draw(); });
        form.addEventListener("submit", event => {
          event.preventDefault();
          if (order.length !== 6) return fail("File all six stamps.");
          if (order[0] !== "westbedroom" || order[5] !== "diningroom") return fail("The carrier gives the first stamp. The archive signed last.");
          const contradicted = records.find(kind => {
            const { left, right, proper } = relation(kind);
            const distance = order.indexOf(right) - order.indexOf(left);
            return proper === "next" ? distance !== 1 : distance < 1;
          });
          if (contradicted) return fail(`Check the note from ${plates[contradicted].name} against your order.`);
          save("order", "Mara’s six transfers are filed. She left the whole-edge contact print in the Negative Vault.");
          Rooms.render();
          close();
          dispatch();
        });
        draw();
      });
  }

  function dispatch() {
    Puzzles.paperPopup("THE ORIGINAL DISPATCH", `<p>The last stamp matches Mara’s carbon. She left the original photograph under the safelight in the Negative Vault. The left edge carries the address. When the copier trimmed that edge, the office was left with a picture of a house and nowhere to send its report.</p>
      <p class="dim">Mara Hale, 14 November. Keep the contact print whole. Return it to the splice after the test.</p>`);
  }

  function inspect(room) {
    if (!filed("carrier")) return;
    if (room === "diningroom") book();
    else if (room === "servicepassage") stair();
    else paperRecord(room);
  }

  return { pending, objective, journal, checks, openWest, artwork, spots, inspect };
})();
