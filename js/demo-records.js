/* Reconstruct the earlier inspection from the Conservatory disc and Study tape. */
const DemoRecords = (() => {
  const editions = [
    { turns: 12, ticks: [2, 4, 6], leaders: [[4, 8, 11], [6, 12, 18], [12, 6, 18]] },
    { turns: 13, ticks: [3, 1, 5], leaders: [[6, 2, 11], [4, 12, 20], [12, 4, 20]] },
    { turns: 14, ticks: [4, 2, 3], leaders: [[8, 4, 6], [6, 8, 4], [12, 6, 8]] },
  ];
  const recordSpeeds = [66, 72, 78, 84];
  const tapeSpeeds = [8, 12, 16];
  const leaderNames = ["A", "B", "C"];
  const checks = () => ["sleeve", "groove", "card", "filed"].filter(filed).length;
  const available = () => Survey.enabled() && !State.flag("finalOpen");
  const pending = () => available() && State.flag("demonstrationRequired") === true && !filed("filed");
  const edition = () => editions[(Number(State.get().counts?.code) || 0) % editions.length];
  const position = (key, values) => values.includes(State.flag("demo-" + key)) ? State.flag("demo-" + key) : values[0];
  const recordSpeed = () => position("record-speed", recordSpeeds);
  const tapeSpeed = () => position("tape-speed", tapeSpeeds);
  const leader = () => position("leader", leaderNames);
  const account = "The original 8:16 leader records all four inspections as vacant. The porch plate still reads 17. The fifth position is reserved for a later test.";
  let playback = [];

  function filed(key) { return State.flag("demo-" + key) === true; }
  function nextLead() {
    if (!filed("sleeve")) return "Read the demonstration sleeve in the Conservatory";
    if (!filed("groove")) return "Set the Conservatory gramophone from the sleeve and lower the needle";
    if (!filed("card")) return "Read the tape rack calibration card in the Study";
    return "Fit the calibrated leader beneath the Study tape recorder";
  }
  function objective() {
    if (!pending()) return null;
    const unlocked = State.flag("studyUnlocked") || State.flag("tapePlayed");
    return (filed("sleeve") && !filed("groove")) || unlocked ? nextLead() : null;
  }
  function mark(key, note) {
    if (filed(key)) return;
    State.setFlag("demo-" + key);
    State.setCheckpoint(note);
    Game.refreshHUD();
  }
  function stopPlayback() {
    playback.forEach(clearTimeout);
    playback = [];
  }
  function playTicks() {
    stopPlayback();
    const room = State.get().room;
    let after = 160;
    AudioM.tapeStart();
    for (const group of edition().ticks) {
      for (let tick = 0; tick < group; tick++) {
        playback.push(setTimeout(() => {
          if (State.get().room !== room) { stopPlayback(); return; }
          AudioM.reportPulse(1);
        }, after + tick * 250));
      }
      after += group * 250 + 420;
    }
  }
  function adjust(key, choices, current) {
    stopPlayback();
    const next = choices[(choices.indexOf(current) + 1) % choices.length];
    State.setFlag("demo-" + key, next);
    AudioM.woodCatch();
    Rooms.render();
    return next;
  }
  function journal() {
    if (!filed("sleeve") && !filed("card")) return "";
    const spec = edition();
    return `<section class="investigation-journal"><h3>The demonstration record</h3>
      <p>${checks()} of 4 checks filed.</p>
      ${filed("sleeve") ? `<p>Conservatory sleeve · ${spec.turns} turns in 10 seconds.</p>` : ""}
      ${filed("groove") ? `<p>Disc contact groups · ${spec.ticks.join(" / ")} ticks, in order.</p>` : ""}
      ${filed("card") ? `<p>Study tape · a tick is ¼ second. From the notched end, A reads ${spec.leaders[0].join(" / ")}, B ${spec.leaders[1].join(" / ")}, and C ${spec.leaders[2].join(" / ")} cm.</p>` : ""}
      ${filed("filed") ? `<p>${account}</p>` : ""}</section>`;
  }
  function sleeve() {
    mark("sleeve", "Logged the gramophone’s 10-second revolution count.");
    const spec = edition();
    Puzzles.paperPopup("MARA’S RECORD SLEEVE", `<p>Use the regulator’s marked speed. Lower the needle into the calibration band inside the song. The replayed contacts come in three groups.</p>
      <p><b>Count from start to finish</b><br><span data-demo-turns="${spec.turns}">${spec.turns} complete turns in 10 seconds.</span> The regulator is engraved in revolutions per minute.</p>
      ${filed("groove") ? `<p><b>Contact rubbing</b><br><span data-demo-ticks="${spec.ticks.join(",")}">${spec.ticks.join(" / ")} ticks, from outer band to inner.</span>
        The recorded pulses give the same groups. Use the contact lengths to find the original leader in the Study.</p>`
        : '<p class="dim">The needle has not exposed the marks in the inner band yet.</p>'}`);
  }
  function regulator() {
    const speed = adjust("record-speed", recordSpeeds, recordSpeed());
    toast(`Gramophone regulator · ${speed} rpm`);
  }
  function stylus() {
    if (!filed("sleeve")) { Dialogue.say("A calibration disc. The paper sleeve beside the table should give its speed."); return; }
    if (recordSpeed() * 10 !== edition().turns * 60) {
      stopPlayback();
      AudioM.error();
      Dialogue.say("The sound stretches and the inner groove skips. Check the turns per minute on the sleeve.");
      return;
    }
    mark("groove", "Recovered three contact groups from the gramophone’s inner band.");
    Rooms.render();
    playTicks();
    toast("Inner band recovered · its contact rubbing is on the sleeve");
  }
  function calibration() {
    mark("card", "Logged the three unlabelled tape leaders and the cassette scale.");
    const paper = edition().leaders.map((lengths, i) => `<tr data-demo-leader="${leaderNames[i]}" data-demo-lengths="${lengths.join(",")}">
      <th scope="row">${leaderNames[i]}</th>${lengths.map(length => `<td>${length} cm</td>`).join("")}</tr>`).join("");
    Puzzles.paperPopup("THE TAPE RACK CARD", `<p>Measure from the notched end. Dark emulsion means the contact was closed. One tick lasts <b>¼ second</b>. Divide each measured length by the capstan speed to get the time in seconds. The three bursts must match, in order.</p>
      <table style="margin:.7em auto;border-spacing:.8em .25em"><thead><tr><th scope="col">Leader</th><th scope="col">First</th><th scope="col">Second</th><th scope="col">Third</th></tr></thead><tbody>${paper}</tbody></table>
      <p>Use the rack to seat a leader in the reel dock. Set the capstan to <b data-demo-speeds="${tapeSpeeds.join(",")}">8, 12 or 16 cm/s</b>, then press the recorder’s green run key.</p>`);
  }
  function leaderRack() {
    const name = adjust("leader", leaderNames, leader());
    toast(`Tape rack · leader ${name} seated notch first`);
  }
  function capstan() {
    const speed = adjust("tape-speed", tapeSpeeds, tapeSpeed());
    toast(`Study capstan · ${speed} cm/s`);
  }
  function runTape() {
    stopPlayback();
    if (filed("filed")) {
      playTicks();
      Puzzles.paperPopup("THE ORIGINAL DEMONSTRATION", `<p>${account}</p><p class="dim">Mara held this reference back when the filing guide began obscuring the address.</p>`);
      return;
    }
    if (!filed("groove") || !filed("card")) { Dialogue.say(nextLead() + "."); return; }
    const lengths = edition().leaders[leaderNames.indexOf(leader())];
    if (!lengths.every((length, i) => length * 4 === edition().ticks[i] * tapeSpeed())) {
      AudioM.error();
      Dialogue.say(`Leader ${leader()} at ${tapeSpeed()} cm/s does not match all three groups from the disc.`);
      return;
    }
    mark("filed", "Restored the untouched demonstration leader · four original inspections, address 17.");
    Rooms.render();
    playTicks();
    Puzzles.paperPopup("THE ORIGINAL DEMONSTRATION", `<p>${account}</p>
      <p>Mara hears the plate being reset at the end. She marks the splice by hand and leaves this leader in the Study for comparison.</p>`);
  }

  function gramophoneArt() {
    if (!available()) return "";
    const speed = recordSpeed();
    const angle = -56 + recordSpeeds.indexOf(speed) * 37;
    return `<g id="v_demo-sleeve">
      <path d="M1033 575l15-10 38 4v39l-45 8Z" fill="#1c1913" opacity=".7"/>
      <path d="M1032 569l9-8 42 4v37l-43 8Z" fill="#aca17d" stroke="#675740" stroke-width="1.3"/>
      <path d="M1046 574h29m-28 4h20m-19 6h18" stroke="#625840" fill="none"/>
      <circle cx="1068" cy="592" r="5" fill="#946b51"/>
    </g><g id="v_demo-regulator" data-demo-rpm="${speed}">
      <path d="M1083 578h56v36h-56Z" fill="#504532" stroke="#272119" stroke-width="2"/>
      <circle cx="1101" cy="596" r="13" fill="#9f845b" stroke="#201d17" stroke-width="2"/>
      <path d="M1096 591h10m-9 10h8" stroke="#665640" fill="none"/>
      <path d="M1101 596v-9" stroke="#33271b" stroke-width="2.5" transform="rotate(${angle} 1101 596)"/>
      <text x="1124" y="599" text-anchor="middle" font-family="monospace" font-size="9" fill="#f1d8a7">${speed}</text>
    </g><g id="v_demo-stylus">
      <path d="M1151 583h51v28h-51Z" fill="#52432c" stroke="#241d17" stroke-width="2"/>
      <path d="M1163 599q10-15 20-6l-6 9-12 3Z" fill="#a88a5c" stroke="#383025" stroke-width="1.2"/>
      <circle cx="1192" cy="596" r="3" fill="${filed("groove") ? "#a1b17c" : "#372e23"}"/>
      <path d="M1168 579q-9-28-28-25l-11 8" stroke="#9d835d" stroke-width="3" fill="none"/>
      <circle cx="1129" cy="562" r="2" fill="#dfc49c"/>
    </g>`;
  }
  function gramophoneHotspots(hs) {
    if (!available()) return "";
    return hs("demo-sleeve", 1018, 543, 62, 73, "Read the demonstration record sleeve", "v_demo-sleeve") +
      hs("demo-regulator", 1081, 576, 63, 63, `Turn the gramophone regulator · ${recordSpeed()} rpm`, "v_demo-regulator") +
      hs("demo-stylus", 1145, 576, 66, 63, "Lower the gramophone needle into the calibration band", "v_demo-stylus");
  }
  function studyArt() {
    if (!available()) return "";
    return `<path d="M910 459h130v74H910Z" fill="#353025" stroke="#211b14" stroke-width="3"/>
    <path d="M907 530h139v8H907Z" fill="#493b29"/>
    <g id="v_demo-leader" data-demo-loaded="${leader()}">
      <path d="M916 465h41v58h-41Z" fill="#65553c" stroke="#211b14" stroke-width="2"/>
      <path d="M921 475h31v18h-31Z" fill="#302925"/>
      <path d="M923 475h22l7 4v6h-29Z" fill="#bfad85"/>
      <text x="937" y="484" text-anchor="middle" font-family="monospace" font-size="9" fill="#31281f">${leader()}</text>
      <path d="M922 502h28m-28 6h28m-28 6h28" stroke="#af9465" fill="none"/>
    </g><g id="v_demo-capstan" data-demo-cms="${tapeSpeed()}">
      <path d="M961 465h36v58h-36Z" fill="#6f624b" stroke="#2d261c" stroke-width="2"/>
      <circle cx="979" cy="484" r="11" fill="#918773" stroke="#342c22" stroke-width="2"/>
      <path d="M979 484v-8" stroke="#373029" stroke-width="2.6" transform="rotate(${-49 + tapeSpeeds.indexOf(tapeSpeed()) * 49} 979 484)"/>
      <text x="979" y="511" text-anchor="middle" font-family="monospace" font-size="11" fill="#eee0b7">${tapeSpeed()}</text>
    </g><g id="v_demo-run">
      <path d="M1003 465h30v58h-30Z" fill="#4a4c3d" stroke="#26271d" stroke-width="2"/>
      <circle cx="1018" cy="480" r="4" fill="${filed("filed") ? "#c6d19a" : "#635534"}"/>
      <rect x="1010" y="492" width="16" height="14" rx="3" fill="#75896a" stroke="#313c31"/>
      <path d="M1014 495l8 4-8 4Z" fill="#dee0ad"/>
    </g><g id="v_demo-card">
      <path d="M1049 483l12-26h61l15 26Z" fill="#3f3326" stroke="#251e17" stroke-width="2"/>
      <path d="M1051 484h83v7h-83Z" fill="#574631"/>
      <path d="M1057 489v47m71-47v47" stroke="#413221" stroke-width="6"/>
      <path d="M1066 459h48l11 19h-67Z" fill="#b8a985" stroke="#6f6148"/>
      <path d="M1071 464h38m-40 4h25m-27 4h47" stroke="#675a42" fill="none"/>
    </g>`;
  }
  function studyHotspots(hs) {
    if (!available()) return "";
    return hs("demo-leader", 906, 465, 53, 68, `Seat the next tape leader · ${leader()} fitted`, "v_demo-leader") +
      hs("demo-capstan", 959, 465, 41, 68, `Turn the tape capstan · ${tapeSpeed()} cm/s`, "v_demo-capstan") +
      hs("demo-run", 1000, 465, 44, 68, "Run the selected tape leader", "v_demo-run") +
      hs("demo-card", 1046, 449, 91, 83, "Read the tape rack calibration card", "v_demo-card");
  }

  return { pending, objective, checks, journal, sleeve, regulator, stylus, calibration, leaderRack, capstan, runTape,
    gramophoneArt, gramophoneHotspots, studyArt, studyHotspots };
})();
