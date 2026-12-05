/* The master reel can be stopped without surrendering the only copy of the address. */
const MissingMinute = (() => {
  const scenes = [
    {
      title: "The fifth strike", lead: "Frame 1 / 3 · The stamp falls.",
      objects: [
        ["Paper bed", "Four dry impressions are inside the edge. A damp fifth mark starts on the paper fence."],
        ["Paper fence", "The new strike continues across the brass fence. Nothing past that fence belongs to the sheet."],
        ["Surviving address", "The gate number is still complete on the print below the fence. The strike did not change it."],
      ],
      questions: [
        ["Which mark was never part of the inspection?", ["One of the four dry impressions", "The strike that crosses the fence", "The gate number below the fence"], 1],
        ["Where is the original address at this point?", ["Still on the paper", "Already cut away", "On the fence only"], 0],
      ],
      hint: "Compare the mark to the physical edge of the paper. Ink that crosses onto brass is not another valid inspection.",
      mark: "The fifth strike was a machine test, not a new inspection.",
    },
    {
      title: "The room in the waste tray", lead: "Frame 2 / 3 · The next frame never comes.",
      objects: [
        ["Waste tray", "A narrow cut-off goes into the waste tray. In its outline you can see the missing bedroom and its jamb."],
        ["Return wheel", "The drive is still turning. Every time a cut-off drops, a catch pulls the next frame back under the same blade."],
        ["Address window", "The next frame never reaches the address window. The lens is intact; the blank comes before the lens."],
      ],
      questions: [
        ["Where did the bedroom go?", ["Into the address lens", "Back into the hallway", "Into the cut-off with its doorway"], 2],
        ["What keeps the machine from reaching the next frame?", ["The return catch pulls it back", "The clock is unplugged", "The address lens is broken"], 0],
      ],
      hint: "Watch what the tray receives and what the wheel does immediately after each cut.",
      mark: "The cutter discarded the bedroom, then its return catch fed the damaged record back into the blade.",
    },
    {
      title: "A room beyond the cut", lead: "Frame 3 / 3 · Mara's proof print.",
      objects: [
        ["Loose proof", "In the uncut proof, the gate number and bedroom doorway are both present. A pencil date reads 8:18."],
        ["Clear carrier", "The carrier has four open registrations. It can take a proof without running the damaged master again."],
        ["Empty core", "A scorched film core is empty. A halted machine cannot make a replacement proof from an empty spool."],
      ],
      questions: [
        ["Which piece can carry the address past the old cut?", ["The burnt core", "The loose uncut proof", "The cut-off in the waste tray"], 1],
        ["Which path keeps that evidence without feeding the loop?", ["Back into the cutter", "Into the empty core", "Through the clear carrier"], 2],
      ],
      hint: "Look for a print with both things the machine erased, and for the part that can carry it without using the blade.",
      mark: "Mara left a way to send an intact address forward instead of starting the evening again.",
    },
  ];

  const active = () => State.flag("fullSurvey") === true && State.flag("missingMinuteRequired") === true
    && State.get().room === "memory" && !ReturnDelivery.active() && !State.get().ending;
  const index = () => State.get().investigation.reel;
  const seen = (i, n) => State.flag(`reel-proof-${i}-${n}`) === true;
  const solved = () => State.flag("missingMinuteFiled") === true;
  const objective = () => active() && scenes[index()] ? "Investigate what the master reel did to House 17" : null;

  function art(i, chosen) {
    const pictures = [
      ['<path d="M-41-28H41v56h-82Z" fill="#c4a779"/><path d="M-34 15H32M-34 20H32" stroke="#816644"/><path d="M-29-13h52" stroke="#69543a" stroke-dasharray="7 7" stroke-width="9"/>',
        '<path d="M-43 0h86v26h-86Z" fill="#9a8058"/><path d="M-50 8h100" stroke="#d8b57d"/><ellipse rx="16" ry="14" fill="none" stroke="#973d38" stroke-width="5"/>',
        '<path d="M-40-25H40v49h-80Z" fill="#b69c74"/><text y="11" font-size="29" fill="#4e3828">17</text>'],
      ['<path d="M-48 3h96l-9 26h-77Z" fill="#8f775b" stroke="#4d3f2f" stroke-width="4"/><path d="M-31 5v-24h33V5m-14-4v-13h7V1" fill="none" stroke="#d3ae73" stroke-width="3"/>',
        '<circle r="27" fill="#71685a" stroke="#352c24" stroke-width="5"/><path d="M-20-19L20 19m0-38-40 38" stroke="#bca37e" stroke-width="7"/><path d="M22-31l17 8-7 18" stroke="#934d3f" stroke-width="5" fill="none"/>',
        '<rect x="-42" y="-28" width="84" height="56" fill="#68543b" stroke="#a28a66" stroke-width="4"/><path d="M-27 19h54v-38h-54Z" fill="#28241d"/>'],
      ['<path d="M-45-25H45v50h-90Z" fill="#bba37c"/><path d="M-30 17v-33h22v33" fill="none" stroke="#685137" stroke-width="3"/><text x="17" y="4" font-size="20" fill="#4c3625">17</text>',
        '<rect x="-48" y="-24" width="96" height="48" rx="4" fill="#706858" stroke="#302821" stroke-width="3"/><path d="M-25-12h50v24h-50Z" fill="#a7956f"/><path d="M-36-10v20m72-20v20" stroke="#2e281e" stroke-dasharray="5 10" stroke-width="7"/>',
        '<circle r="27" fill="#4f4537" stroke="#211b14" stroke-width="5"/><path d="M-16-13h32v26h-32Z" fill="#251e17"/><path d="M-24 6l12 13m26-34 10 14" stroke="#7c5d44" stroke-width="3"/>'],
    ][i];
    return `<svg viewBox="0 0 552 124" aria-hidden="true" focusable="false">
      <rect width="552" height="124" fill="#211b15"/><path d="M0 10h552M0 114h552" stroke="#9b8059" stroke-width="5" stroke-dasharray="8 13"/>
      <g text-anchor="middle" font-family="Georgia">
      ${pictures.map((picture, n) => `<g transform="translate(${92+n*184},62)">
        <rect x="-83" y="-42" width="166" height="84" fill="${n === chosen ? "#64513a" : "#3f3224"}"/>
        ${picture}</g>`).join("")}</g></svg>`;
  }

  function open(advance) {
    const i = index(), scene = scenes[i];
    if (!active() || !scene) return false;
    const content = document.createElement("div");
    content.className = "survey-workbench minute-film";
    content.dataset.missingMinute = i;
    content.innerHTML = `<p class="dim">${scene.lead}</p><div data-minute-art></div>
      <div class="work-options" data-minute-objects>${scene.objects.map(([name], n) =>
        `<button type="button" class="btn small" data-minute-object="${n}" aria-pressed="false">${name}</button>`).join("")}</div>
      <p data-minute-reading aria-live="polite">Inspect the three parts of the frame.</p>
      <form class="work-controls" hidden>
        ${scene.questions.map(([question, choices], n) => `<label>${question}<select name="proof${n}">
          <option value="">Choose an answer</option>${choices.map((answer, j) => `<option value="${j}">${answer}</option>`).join("")}</select></label>`).join("")}
        <button type="submit" class="btn small primary">File this frame</button>
      </form><p class="work-response" role="status"></p>`;
    const artSlot = content.querySelector("[data-minute-art]");
    const form = content.querySelector("form");
    const status = content.querySelector("[role=status]");
    const objects = [...content.querySelectorAll("[data-minute-object]")];
    const complete = () => scene.objects.every((_, n) => seen(i, n));
    const show = n => {
      artSlot.innerHTML = art(i, n);
      objects.forEach((button, k) => {
        button.setAttribute("aria-pressed", String(k === n));
        button.dataset.inspected = String(seen(i, k));
      });
      form.hidden = !complete();
    };
    show(-1);
    if (complete()) content.querySelector("[data-minute-reading]").textContent = "The three details are filed. You can review them.";
    objects.forEach((button, n) => button.addEventListener("click", () => {
      if (!active() || index() !== i) return;
      if (!seen(i, n)) State.setFlag(`reel-proof-${i}-${n}`);
      show(n);
      content.querySelector("[data-minute-reading]").textContent = scene.objects[n][1];
      status.textContent = "";
      AudioM.woodCatch();
    }));
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!active() || index() !== i || !complete()) return;
      const correct = scene.questions.every(([, , answer], n) => form.elements[`proof${n}`].value === String(answer));
      if (!correct) {
        status.textContent = "The two answers don't explain the frame. Compare the parts again.";
        AudioM.error();
        return;
      }
      if (i === scenes.length - 1) State.setFlag("missingMinuteFiled");
      State.setCheckpoint(scene.mark);
      AudioM.discover();
      Popups.close(handle);
      advance();
    });
    const handle = Popups.open({ title: scene.title, bodyEl: content, className: "work-panel",
      ...Game.puzzleGuide({ title: scene.title, hints: ["Inspect all three parts of the frame.", scene.hint] }) });
    return true;
  }

  return { active, open, objective, solved };
})();
