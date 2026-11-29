/* The passages the family used to carry the recording out of the house. */
const Annex = (() => {
  const frames = ["Place", "Name", "Door"];
  const frameOptions = ["Door", "Place", "Name"];
  const frameArt = [
    '<path d="M15 87h84M30 87v22m56-22v22M32 66h45m-44 7h36" fill="none" stroke="#d0ac84" stroke-width="3"/><ellipse cx="55" cy="74" rx="17" ry="5" fill="#d0ac84"/><path d="M79 63h11v11H79Z" fill="#c79269"/>',
    '<path d="M27 26h62v76H27Z" fill="#ccb18b"/><path d="M36 45h40m-40 14h43M38 84q8-25 13-3l5 7 15-13 6 5" fill="none" stroke="#6e4c3a" stroke-width="3"/>',
    '<path d="M31 107V35h52v72Z" fill="#392b23" stroke="#d0ac84" stroke-width="3"/><path d="M31 35l33 13v45l-33 14Z" fill="#9c7454"/><circle cx="56" cy="72" r="2" fill="#e5c598"/>',
  ];
  const clues = {
    place: "The serving marks read: The place goes before the name.",
    door: "The seam reads: The name goes before the door.",
  };
  const film = [
    { id: "family", title: "Family print", left: false, holes: 4 },
    { id: "contact", title: "Contact strip", left: true, holes: 4 },
    { id: "trial", title: "Exposure trial", left: true, holes: 3 },
  ];

  function travel(room, arrival) {
    AudioM.creakDoor();
    Rooms.goto(room, State.flag("visited_" + room) ? null : arrival);
  }

  function visit(room) {
    if (["servicepassage", "linenroom", "projection", "vault"].includes(room) && !State.flag("visited_" + room)) {
      State.setFlag("visited_" + room);
    }
  }

  function readClue(id, title, text) {
    if (!State.flag("annex_" + id)) {
      State.setFlag("annex_" + id);
      State.setCheckpoint(id === "place" ? "Serving order · Place before Name" : "Linen seam · Name before Door");
      AudioM.discover();
    }
    Puzzles.paperPopup(title, `<p>${text}</p><p><strong>${clues[id]}</strong></p>`);
  }

  function orderFrames() {
    if (State.flag("annexVaultOpen")) {
      Puzzles.paperPopup("THE FRAME SELECTOR", projectorResult());
      return;
    }
    const panel = document.createElement("div");
    panel.innerHTML = `
      <p>The cut list needs three frames in the order used that night.</p>
      <p class="dim">The notes on the serving board and the linen seam give the order. A shutter lifts when the order is right.</p>
      <p class="annex-clues">${Object.keys(clues).filter(key => State.flag("annex_" + key)).map(key => clues[key]).join("<br>")}</p>
      <form class="annex-order">
        <div class="annex-slots">${["First", "Second", "Third"].map(position =>
          `<label>${position}<select required><option value="">Choose frame</option>${frameOptions.map(frame => `<option>${frame}</option>`).join("")}</select></label>`).join("")}</div>
        <button class="btn primary small" type="submit">Run the frames</button>
        <p role="status"></p>
      </form>`;
    panel.querySelector("form").addEventListener("submit", event => {
      event.preventDefault();
      const order = Array.from(panel.querySelectorAll("select"), select => select.value);
      const status = panel.querySelector("[role=status]");
      if (new Set(order).size !== frames.length) {
        status.textContent = "Use each frame once.";
        return;
      }
      if (!frames.every((frame, index) => frame === order[index])) {
        AudioM.error();
        status.textContent = "The shutter holds. The serving board and the linen seam give two halves of the order.";
        return;
      }
      State.setFlag("annexVaultOpen");
      State.setCheckpoint("The projection booth opened the negative vault.");
      AudioM.unlock();
      Popups.close(handle);
      Rooms.render();
      Puzzles.paperPopup("THE FRAME SELECTOR", projectorResult());
    });
    const handle = Popups.open({ title: "THE FRAME SELECTOR", bodyEl: panel });
  }

  function projectorResult() {
    return "<p>The shutter lifts. On the wall, three frames hold: a place set, a name signed, a door held open.</p><p>The processing note specifies the uncut contact strip: <strong>four perforations and an intact left edge.</strong> The duplicate hides the signature where its corner was trimmed.</p>";
  }

  function filmArt(strip, x = 0, y = 0) {
    const edge = strip.left ? "M0 0H146V81H0Z" : "M24 0H146V81H0V21Z";
    return `<g transform="translate(${x} ${y})">
      <path d="${edge}" fill="#272827" stroke="#c1a180" stroke-width="2"/>
      <rect x="30" y="12" width="104" height="53" rx="2" fill="#675851"/>
      <path d="M40 58h44m-28 0V26h27v32m27-5V33h10v20" fill="none" stroke="#e2b69a" stroke-width="2"/>
      ${Array.from({ length: strip.holes }, (_, index) => `<rect x="8" y="${(strip.left ? 8 : 23) + index * (strip.left ? 18 : 14)}" width="10" height="8" rx="1.5" fill="#f0bc90"/>`).join("")}
    </g>`;
  }

  function inspectStrip(id) {
    const strip = film.find(candidate => candidate.id === id);
    const detail = strip.left ? "The left edge is intact." : "The upper-left corner has been clipped.";
    Popups.open({
      title: strip.title,
      bodyHTML: `<svg class="annex-film" viewBox="-7 -7 160 95" role="img" aria-label="${detail} ${strip.holes} perforations.">
        ${filmArt(strip)}
      </svg><p>${detail} I count ${strip.holes} perforations.</p>`,
      buttons: [{ label: "Read under the lamp", cls: "primary", onClick(handle) {
        Popups.close(handle);
        if (!strip.left || strip.holes !== 4) {
          AudioM.error();
          Puzzles.paperPopup("UNDER THE LAMP", "<p>The ink line ends before the name. This copy won't give it back.</p><p class='dim'>The projector called for four perforations and an intact left edge.</p>");
          return;
        }
        if (!State.flag("annexProof")) {
          State.setFlag("annexProof");
          State.setCheckpoint("Recovered the visitor’s uncropped signature.");
          AudioM.discover();
          Rooms.render();
        }
        Puzzles.paperPopup("THE UNCROPPED FRAME", "<p>The caption reads: <em>Guest at the fifth place.</em> My initials are here, pressed so hard I could feel them on the reverse.</p><p>Someone pasted a narrow strip over them. When I lift it, the same initials are pencilled on the strip itself.</p><p>The person who covered my name made sure there would be a way to put it back.</p>");
      } }],
    });
  }

  const actions = {
    servicepassage: {
      dining() { travel("diningroom"); },
      linen() { travel("linenroom", "The stair only climbs eight steps. It brings me up a floor all the same."); },
      board() { readClue("place", "THE SERVING BOARD", "A slate with four rows of chalk. Someone fitted a fifth row between the edge and the frame. Under it, two notes in the same hand."); },
      trolley() { Dialogue.say("Four porcelain plates. The spare place was served on tin, so it wouldn't be heard from the other room."); },
    },
    linenroom: {
      service() { travel("servicepassage"); },
      backlanding() { travel("gallery"); },
      cloth() { readClue("door", "THE STITCHED SEAM", "A handsewn label hides inside the fold. Whoever put it there must have known someone would search the seams."); },
      iron() { Dialogue.say("The iron is cold. Its cord has been cut in the same place twice."); },
    },
    projection: {
      basement() { travel("basement"); },
      selector: orderFrames,
      vault() {
        if (!State.flag("annexVaultOpen")) {
          Dialogue.say("The shutter follows the frame selector. There are three slots on its face.");
          return;
        }
        travel("vault", "A safelight burns over three strips. The one I need is the only strip they didn't cut.");
      },
      cans() { Dialogue.say("Each tin has a date and one instruction. NOV 14 is the only date with the instruction KEEP TWO COPIES."); },
    },
    vault: {
      projection() { travel("projection"); },
      family() { inspectStrip("family"); },
      contact() { inspectStrip("contact"); },
      trial() { inspectStrip("trial"); },
      ledger() { Puzzles.paperPopup("THE DUPLICATE LOG", "<p>Master goes in the reel. Copy stays under the lamp. If one is covered, use the other.</p><p>Below that, in a smaller hand: <em>If you come back, you can decide whose name this is.</em></p>"); },
    },
  };

  const entrances = {
    diningroom: { dest: "servicepassage", id: "serviceentry", x: 930, y: 178, width: 65, height: 322, label: "Service Passage", color: "#73523b", arrival: "A service stair climbs behind the dining wall. Someone carried a meal through here without setting foot in the hall." },
    gallery: { dest: "linenroom", id: "linenentry", x: 268, y: 160, width: 112, height: 316, label: "Linen Room", color: "#5f5342", arrival: "Clean sheets on a high shelf. Someone has marked every fold with a date." },
    basement: { dest: "projection", id: "projectionentry", x: 916, y: 148, width: 88, height: 354, label: "Projection Booth", color: "#475351", arrival: "The monitors come from here. There is a separate reel for the pieces somebody cut." },
  };

  function openEntrance(room) {
    if (room !== "basement" || State.flag("basementPower")) {
      const entry = entrances[room];
      travel(entry.dest, entry.arrival);
    } else {
      Dialogue.say("The booth has an electric latch. Its light is out, like the rest of the basement.");
    }
  }

  function door(id, x, y, width, height, label, color, open = false) {
    const center = x + width / 2;
    const floor = y + height;
    return `<g id="v_${id}">
      <path d="M${x - 9} ${floor + 2}V${y - 9}H${x + width + 9}V${floor + 2}" fill="#201915" stroke="#151310" stroke-width="6"/>
      <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${open ? "#181918" : color}"/>
      <path d="M${x + 5} ${floor - 5}V${y + 5}H${x + width - 5}" fill="none" stroke="#c9ad83" opacity=".27" stroke-width="3"/>
      ${open
        ? `<path d="M${x + 12} ${floor}l-38 53h${width + 52}l-35 -53Z" fill="#cc8f66" opacity=".16"/><path d="M${x} ${y}l${width * .22} 24v${height - 29}l-${width * .22} 5Z" fill="${color}"/>`
        : `<rect x="${x + 11}" y="${y + 64}" width="${width - 22}" height="${height - 88}" rx="3" fill="#24211e" opacity=".22"/><circle cx="${x + width - 13}" cy="${y + height * .62}" r="5" fill="#d5aa6a"/>`}
      <rect x="${center - 24}" y="${y + 19}" width="48" height="21" rx="2" fill="#2b2520" stroke="#ba9e80" stroke-width="1"/>
      <text x="${center}" y="${y + 33.5}" text-anchor="middle" fill="#dec8a6" font-size="10" font-family="system-ui, sans-serif">${label}</text>
      <path d="M${x - 6} ${floor}h${width + 12}" stroke="#bb9a7d" stroke-width="3" opacity=".33"/>
    </g>`;
  }

  function entranceArt(room) {
    const entry = entrances[room];
    const leaf = door(entry.id, entry.x, entry.y, entry.width, entry.height,
      { diningroom: "STAFF", gallery: "LINEN", basement: "REELS" }[room], entry.color);
    if (room !== "basement") return leaf;
    return leaf + `<circle cx="${entry.x + entry.width - 14}" cy="${entry.y + 55}" r="4"
      fill="${State.flag("basementPower") ? "#b0c089" : "#5c4c3e"}" stroke="#23221d" stroke-width="2"/>`;
  }

  function entranceHotspot(room, hs) {
    const entry = entrances[room];
    return hs(entry.id, entry.x - 6, entry.y - 3, entry.width + 12, entry.height + 3, entry.label, "v_" + entry.id);
  }

  function scene(palette, back, middle, front, spots, hs) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
      <defs>
        <radialGradient id="annex-wash" cx=".49" cy=".35" r=".78"><stop stop-color="${palette.wall}"/><stop offset="1" stop-color="${palette.dark}"/></radialGradient>
        <linearGradient id="annex-floor" x2="0" y2="1"><stop stop-color="${palette.floor}"/><stop offset="1" stop-color="#141211"/></linearGradient>
        <linearGradient id="annex-lamp" x2="0" y2="1"><stop stop-color="${palette.light}" stop-opacity=".30"/><stop offset="1" stop-color="${palette.light}" stop-opacity="0"/></linearGradient>
      </defs>
      <g id="layer-back">
        <rect width="1280" height="720" fill="${palette.dark}"/>
        <path d="M122 50H1158V510H122Z" fill="url(#annex-wash)"/>
        <path d="M0 0L122 50V510L0 720ZM1280 0L1158 50V510L1280 720Z" fill="${palette.side}"/>
        <path d="M0 720L122 510H1158L1280 720Z" fill="url(#annex-floor)"/>
        <path d="M122 506H1158M91 562H1189M61 616H1219M24 680H1256M310 510l-100 210m330-210-37 210m242-210 49 210m148-210 113 210" stroke="#100e0d" stroke-width="3" opacity=".53"/>
        ${back}
      </g>
      <g id="layer-mid">${middle}</g>
      <g id="layer-front">${front}</g>
      <g id="hotspots">${spots.map(([key, x, y, w, h, label]) => hs(key, x, y, w, h, label, "v_" + key)).join("")}</g>
    </svg>`;
  }

  function sceneLamp(x, y, width, color) {
    return `<g>
      <path d="M${x} 0V${y}" stroke="#201916" stroke-width="5"/>
      <path d="M${x - 30} ${y + 19}l12 -19h36l12 19Z" fill="#2d2620" stroke="#1b1715" stroke-width="3"/>
      <ellipse cx="${x}" cy="${y + 20}" rx="25" ry="5" fill="${color}"/>
      <path d="M${x - 24} ${y + 21}h48l${width} ${550 - y}h-${width * 2 + 48}Z" fill="url(#annex-lamp)"/>
    </g>`;
  }

  const rooms = {
    servicepassage(hs) {
      return scene({ wall: "#6d523e", dark: "#30221a", side: "#3a2c23", floor: "#4b362b", light: "#e3b879" },
        `<path d="M135 176H1150M135 254H1150M135 332H1150M135 410H1150M135 488H1150" stroke="#3f3229" stroke-width="3" opacity=".5"/>
        <path d="M715 492V169h310v323Z" fill="#1e1b17" stroke="#402e24" stroke-width="13"/>
        ${sceneLamp(580, 91, 270, "#ecc183")}`,
        `${door("dining", 150, 174, 135, 333, "DINING", "#6a4833")}
        <g id="v_linen">
          <path d="M744 505L854 253H993L1020 505Z" fill="#604a38" stroke="#241c18" stroke-width="1"/>
          ${Array.from({ length: 8 }, (_, i) => {
            const y = 493 - i * 34;
            const left = 751 + i * 14, right = 1018 - i * 4;
            return `<path d="M${left} ${y}H${right}v14H${left - 7}Z" fill="${i % 2 ? "#815d42" : "#6b4f3b"}" stroke="#241c18" stroke-width="3"/>`;
          }).join("")}
          <path d="M727 456L834 214h134M992 453l-43-234" fill="none" stroke="#ad8862" stroke-width="5"/>
          <rect x="860" y="192" width="105" height="55" fill="#615043"/>
          <path d="M860 192h105v55" fill="none" stroke="#312820" stroke-width="5"/>
          <text x="912" y="225" text-anchor="middle" fill="#e6ceaa" font-size="18" font-family="Georgia">LINEN</text>
        </g>
        <g id="v_board">
          <rect x="365" y="202" width="237" height="165" rx="2" fill="#302925" stroke="#93714f" stroke-width="10"/>
          <path d="M391 250h118m-118 18h100m-100 18h104m-104 18h94m-94 30h110" stroke="#ddcc9b" stroke-width="4" opacity=".74"/>
          <path d="M542 320l23 12 13-23" fill="none" stroke="#ddb27a" stroke-width="3"/>
          <text x="484" y="229" text-anchor="middle" fill="#e3c7a1" font-size="14" font-family="Georgia">SERVING ORDER</text>
        </g>`,
        `<g id="v_trolley">
          <ellipse cx="497" cy="591" rx="163" ry="21" fill="#160f0b" opacity=".55"/>
          <path d="M370 480h247v22H370ZM392 496h10v71h-10ZM592 496h10v71h-10Z" fill="#694d36" stroke="#241b13" stroke-width="5"/>
          <circle cx="396" cy="571" r="11" fill="#1d1b19"/><circle cx="597" cy="571" r="11" fill="#1d1b19"/>
          <path d="M390 539h212" stroke="#795b40" stroke-width="7"/>
          ${[424,467,510,553].map(x => `<ellipse cx="${x}" cy="474" rx="18" ry="5" fill="#c4af91" stroke="#79664e" stroke-width="2"/>`).join("")}
          <ellipse cx="591" cy="474" rx="17" ry="5" fill="#929b94" stroke="#4f5a56" stroke-width="2"/>
        </g>`,
        [["dining",145,169,145,340,"Return to the Dining Room"], ["linen",716,191,312,321,"Climb the stair to the Linen Room"], ["board",358,196,251,176,"Read the serving board"], ["trolley",365,458,257,122,"Inspect the serving trolley"]], hs);
    },
    linenroom(hs) {
      return scene({ wall: "#555851", dark: "#2a2c29", side: "#333b37", floor: "#48433a", light: "#d9bd89" },
        `<path d="M127 94H1153M127 496H1153" stroke="#212820" stroke-width="9"/>
        ${Array.from({ length: 10 }, (_, i) => `<path d="M${143 + i * 105} 110v385" stroke="#b4a88b" stroke-opacity=".11" stroke-width="2"/>`).join("")}
        ${sceneLamp(698, 95, 300, "#e6c99d")}`,
        `${door("service", 152, 174, 135, 333, "STAIR", "#526059")}
        ${door("backlanding", 979, 166, 142, 341, "LANDING", "#5d604d")}
        <path d="M345 149h516v317H345Z" fill="#40382d" stroke="#251f1a" stroke-width="12"/>
        <path d="M349 216h508M349 306h508M349 395h508" stroke="#88765d" stroke-width="13"/>
        ${[198, 288, 377].flatMap((y, row) => Array.from({ length: 5 - (row === 2 ? 1 : 0) }, (_, i) => `<g transform="translate(${369 + i * 91} ${y - (i % 2) * 9})">
          <path d="M0 -42Q33 -47 68 -40l9 8V0H0Z" fill="${["#d7ccad", "#b5b1a0", "#969d85"][row]}" stroke="#665e4f" stroke-width="2"/>
          <path d="M3 -27q37 -4 70 0M4 -10h69" fill="none" stroke="#756d5c" opacity=".47" stroke-width="2"/>
        </g>`)).join("")}`,
        `<g id="v_cloth">
          <ellipse cx="613" cy="610" rx="214" ry="23" fill="#10110f" opacity=".54"/>
          <path d="M419 530h393l31 24H390Z" fill="#8b8166" stroke="#352e25" stroke-width="6"/>
          <path d="M414 559l-12 39m401-41 22 41" stroke="#504333" stroke-width="9"/>
          <path d="M450 484q94 10 175 5l-11 57-157 33-23-13Z" fill="#c3b99c" stroke="#857862" stroke-width="3"/>
          <path d="M450 539q77-12 160-27m-156 38 156-27" fill="none" stroke="#705852" stroke-width="3" stroke-dasharray="5 5"/>
          <path d="M535 534h42v21h-42Z" fill="#e4d2a8" stroke="#88745b" stroke-width="2"/>
          <path d="M541 541h28m-27 6h23" stroke="#8b6156" stroke-width="1.6"/>
        </g>
        <g id="v_iron"><path d="M721 482h74l-8-18-35-10Z" fill="#343b39" stroke="#171b19" stroke-width="4"/><path d="M745 464q5-27 31-15v19" fill="none" stroke="#b09979" stroke-width="6"/><path d="M787 475q36-10 50 7m7 4 24 10" fill="none" stroke="#20221f" stroke-width="4"/></g>`,
        [["service",147,172,146,336,"Down to the Service Passage"], ["backlanding",974,159,154,348,"Return to the Back Landing"], ["cloth",425,479,205,99,"Read the label inside the cloth seam"], ["iron",711,430,90,58,"Inspect the iron"]], hs);
    },
    projection(hs) {
      const open = State.flag("annexVaultOpen");
      return scene({ wall: "#4d5651", dark: "#282d29", side: "#343a34", floor: "#3b4038", light: "#dcb289" },
        `<path d="M0 78H457v81h170" fill="none" stroke="#272c28" stroke-width="23"/>
        <path d="M0 72H464v79h163" fill="none" stroke="#7c7c66" stroke-width="4"/>
        <rect x="348" y="163" width="504" height="263" fill="#231f1b" stroke="#796a50" stroke-width="11"/>
        <rect x="366" y="181" width="468" height="225" fill="${open ? "#bc9d75" : "#696051"}"/>
        ${open ? [0, 1, 2].map(i => `<g transform="translate(${401 + i * 139} 216)"><rect width="116" height="132" fill="#5f4c3b"/>${frameArt[i]}<text x="57" y="121" fill="#edcf9e" text-anchor="middle" font-size="12">${frames[i]}</text></g>`).join("") : `<path d="M439 294H764" stroke="#a48e6b" stroke-width="1" opacity=".5"/>`}`,
        `${door("basement", 151, 164, 130, 343, "STAIRS", "#515d53")}
          ${door("vault", 960, 150, 165, 358, "VAULT", "#57504d", open)}
          <g id="v_cans">
            <path d="M857 421h91v14H857Z" fill="#5b5544" stroke="#302a24" stroke-width="4"/>
            ${[873, 901, 929].map((x, i) => `<ellipse cx="${x}" cy="${416 - i * 2}" rx="14" ry="8" fill="#5d685e" stroke="#333b34" stroke-width="3"/>`).join("")}
          </g>`,
        `<g id="v_selector">
          <ellipse cx="588" cy="660" rx="237" ry="24" fill="#181b17" opacity=".73"/>
          <path d="M423 591h386l-17 24H436Z" fill="#6b5a45" stroke="#221b14" stroke-width="6"/>
          <path d="M457 614v42m319-42v42" stroke="#514435" stroke-width="15"/>
          <path d="M492 495l41-62h178l46 62v94H492Z" fill="#434a42" stroke="#191a16" stroke-width="8"/>
          <path d="M494 509h261" stroke="#89917b" stroke-width="2"/>
          <circle cx="572" cy="483" r="37" fill="#242822" stroke="#a29170" stroke-width="6"/>
          <circle cx="657" cy="480" r="27" fill="#252823" stroke="#a29170" stroke-width="5"/>
          <path d="M570 467v31m-15-15h31m70-15v24m-12-12h24" stroke="#888270" stroke-width="4"/>
          ${[554,624,694].map((x, i) => `<rect x="${x - 27}" y="535" width="55" height="25" rx="2" fill="${open ? "#af8b5e" : "#222b25"}" stroke="#8d8671" stroke-width="2"/><text x="${x}" y="553" font-size="12" text-anchor="middle" fill="#e7d6b2">${open ? frames[i] : "—"}</text>`).join("")}
          <path d="M717 442L825 303M698 430l80-141" stroke="#ebc28a" opacity=".25" stroke-width="2"/>
        </g>`,
        [["basement",147,159,138,345,"Return to the Basement"], ["vault",957,150,170,338,open ? "Enter the Negative Vault" : "The locked vault shutter"], ["selector",483,428,283,162,"Set the selector's three frames"], ["cans",853,401,96,35,"Inspect the dated reel cans"]], hs);
    },
    vault(hs) {
      return scene({ wall: "#67504d", dark: "#332725", side: "#392a29", floor: "#463631", light: "#d99170" },
        `<path d="M334 121H1114V488H334Z" fill="#3c3533" stroke="#302827" stroke-width="13"/>
        <path d="M340 216H1111M340 316H1111M340 416H1111" stroke="#73605b" stroke-width="10"/>
        ${[194, 292, 392].flatMap((y, row) => Array.from({ length: 9 }, (_, i) => `<g transform="translate(${352 + i * 82} ${y - (i % 2) * 7})"><rect width="69" height="24" rx="3" fill="${["#786d60", "#615850", "#92745c"][(i + row) % 3]}"/><rect x="7" y="8" width="29" height="8" fill="#bcb197" opacity=".57"/></g>`)).join("")}
        ${sceneLamp(722, 130, 283, "#e2a079")}`,
        `${door("projection", 151, 173, 133, 332, "BOOTH", "#694f48")}
        <g id="v_ledger">
          <path d="M382 386h100v100H382Z" fill="#b0947b" stroke="#472f25" stroke-width="5"/>
          <path d="M401 412h64m-64 16h60m-60 16h62m-62 16h45" stroke="#71584a" stroke-width="2"/>
          <path d="M415 377h39v18h-39Z" fill="#6f6157"/>
        </g>`,
        `<path d="M493 524h506l62 42v57H458v-57Z" fill="#4f3c31" stroke="#1e1815" stroke-width="7"/>
        <path d="M475 570h570v39H475Z" fill="#a68269" opacity=".3"/>
        <path d="M485 623v41m530-41v41" stroke="#352d28" stroke-width="14"/>
        <path d="M498 545L548 470H953l48 75Z" fill="#b99881" stroke="#675246" stroke-width="6"/>
        ${film.map((strip, index) => `<g id="v_${strip.id}">${filmArt(strip, 515 + index * 158, 473)}</g>`).join("")}
        ${State.flag("annexProof") ? '<path d="M753 382l21 39-68 37-16-41Z" fill="#d6ae90" stroke="#856453" stroke-width="3"/>' : ""}`,
        [["projection",146,167,142,340,"Return to the Projection Booth"], ["family",514,471,149,85,"Inspect the family print"], ["contact",672,471,149,85,"Inspect the contact strip"], ["trial",830,471,149,85,"Inspect the exposure trial"], ["ledger",376,375,111,111,"Read the duplicate log"]], hs);
    },
  };

  function floorPlan() {
    const floors = {
      Outside: ["porch"],
      "Ground floor": ["hallway", "kitchen", "diningroom", "servicepassage"],
      Upstairs: ["landing", "gallery", "study", "childroom", "linenroom", "conservatory", "bathroom", "attic"],
      Basement: ["basement", "projection", "vault", "memory"],
    };
    const current = State.get().room;
    const label = room => room === "memory" && !State.flag("finalOpen") ? "Sealed room" : ROOM_CONFIG[room].name;
    const blocked = {
      childroom: State.flag("roomDeleted_child") && "door missing",
      basement: !State.flag("basementUnlocked") && "hatch locked",
      projection: !State.flag("basementPower") && "needs power",
      vault: !State.flag("annexVaultOpen") && "shutter closed",
    };
    const exitLabel = room => blocked[room] ? `${label(room)} (${blocked[room]})` : label(room);
    return `<details class="house-plan">
      <summary>Floor plan · ${Object.keys(ROOM_CONFIG).length} locations</summary>
      ${Object.entries(floors).map(([floor, ids]) => `<h4>${floor}</h4><ul>${ids.map(room => {
        const exits = HOUSE_GRAPH[room].map(exitLabel).join(" · ");
        const here = room === current ? ' aria-current="location"' : "";
        return `<li${here}><strong>${label(room)}</strong>${here ? " · You are here" : ""}<span>${exits}</span></li>`;
      }).join("")}</ul>`).join("")}
    </details>`;
  }

  function journal() {
    if (!Object.values(entrances).some(entry => State.flag("visited_" + entry.dest))) return "";
    const fragments = Object.keys(clues).filter(key => State.flag("annex_" + key));
    const lead = State.flag("annexProof") ? "I kept a copy of the visitor’s uncropped signature."
      : State.flag("annexVaultOpen") ? "Find the uncut strip in the Negative Vault. Look for four perforations and an intact left edge."
      : "Check the Service Passage and Linen Room. The frame selector is off the powered basement.";
    return `<section class="investigation-journal"><h3>The cut frames</h3>${fragments.map(key => `<p>${clues[key]}</p>`).join("")}<p class="dim">${lead}</p></section>`;
  }

  function ending(kind) {
    if (!State.flag("annexProof")) return "";
    const text = kind === "remember"
      ? "In my coat I have the contact print. This time my name is on the back in my own handwriting. If I ever forget the evening, I know where to look."
      : "The contact print has gone white. I turn it over. The pressure of a pencil is still there, if I trace it with my thumb.";
    return `<p class="body annex-ending">${text}</p>`;
  }

  return { actions, rooms, entranceArt, entranceHotspot, openEntrance, visit, floorPlan, journal, ending };
})();
