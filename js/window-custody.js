/* The window archive takes the verified sleeve on a reflected pin carrier. */
const WindowCustody = (() => {
  const names = ["Dawn", "Rain", "Sea"];
  const editions = [
    { width: 72, pins: [8, 22, 55], rail: 1 },
    { width: 84, pins: [11, 36, 68], rail: 0 },
    { width: 96, pins: [14, 33, 76], rail: 2 },
  ];
  const edition = () => editions[(Number(State.get().counts?.code) || 0) % editions.length];
  const active = () => ReturnDelivery.active() && State.flag("returnDeliveryProof") === "sleeve";
  const carried = () => State.flag("windowCustodyTaken") === true;
  const seated = () => State.flag("windowCustodySeated") === true;
  const filed = () => State.flag("windowCustodyFiled") === true;
  const ready = () => active() && carried();
  const windowFacing = () => State.flag("windowCustodyFacing") === true;
  const selected = () => names.includes(State.flag("windowCustodyRail")) ? State.flag("windowCustodyRail") : names[0];
  const indexSeen = () => State.flag("windowCustodyIndexRead") === true;
  const dining = () => ready() && State.get().room === "diningroom";
  const reflected = ({ width, pins }) => pins.map(pin => width - pin).reverse();

  function rails(spec) {
    const mirror = reflected(spec);
    const shifted = [mirror[0], mirror[1] + 1, mirror[2]];
    const readings = [mirror, spec.pins, shifted];
    return names.map((name, i) => ({ name, pins: readings[(i + names.length - spec.rail) % names.length] }));
  }

  function note() {
    const { width, pins } = edition();
    return `<p>Mara’s note sends the sealed original to the window archive in the Dining Room sideboard.</p>
      <p>“I measured three edge pins from the sleeve's marked seam. The archive index starts at the opposite edge. Turn the carrier to the window before you seat my copy.”</p>
      <p><b data-custody-width="${width}">${width} mm</b> across the sleeve. From the marked seam, its pins lie at <b data-custody-pins="${pins.join(",")}">${pins.join(" / ")} mm</b>.</p>`;
  }

  function take() {
    if (!active() || carried() || State.get().room !== "porch") return;
    State.setFlag("windowCustodyTaken");
    State.setCheckpoint("Took Mara’s sealed impression for the Window Archive.");
    AudioM.pickup();
    Rooms.render();
    Game.refreshHUD();
    Dialogue.say("The inside of this envelope has stayed dry. The Window Archive drawer in the Dining Room sideboard is waiting for it.");
  }

  function lead() {
    if (!ready()) return null;
    const room = State.get().room;
    if (room === "porch") return "Carry the sealed sleeve inside toward the Dining Room";
    if (room === "hallway") return "Carry the sealed sleeve through the Kitchen";
    if (room === "kitchen") return "Carry the sealed sleeve into the Dining Room";
    if (room !== "diningroom") return "Take the sealed sleeve to the Dining Room sideboard";
    if (seated()) return "Close the Window Archive drawer to file Mara’s original";
    if (!indexSeen()) return "Read the brass rail index beside the sideboard";
    return "Find the window-side rail and seat the sealed sleeve in the drawer";
  }

  function journal() {
    if (!ready()) return "";
    const readings = indexSeen() ? `<p>Window-side rails · ${rails(edition()).map(({ name, pins }) =>
      `${name} ${pins.join(" / ")}`).join(" · ")} mm.</p>` : "";
    return `${note()}${readings}${seated() ? "<p>The sleeve sits flush. Close the drawer to file it.</p>" : ""}`;
  }

  function readIndex() {
    if (!dining()) return;
    if (!indexSeen()) {
      State.setFlag("windowCustodyIndexRead");
      State.logEvent("survey", "Read the Window Archive rail index");
      AudioM.pickup();
      Game.refreshHUD();
    }
    const spec = edition();
    const title = "WINDOW ARCHIVE · RAIL INDEX";
    Popups.open({
      title,
      bodyHTML: `<p>The pins on each rail are measured from the <b>window edge</b>, in millimetres.</p>
        <dl>${rails(spec).map(({ name, pins }) => `<div data-custody-option="${name}" data-custody-pins="${pins.join(",")}">
        <dt><b>${name}</b></dt><dd>${pins.join(" / ")} mm</dd></div>`).join("")}</dl><details><summary>Read Mara’s note again</summary>${note()}</details>`,
      ...Game.puzzleGuide({ title, hints: [
        "The sleeve and rail start their numbers at opposite edges.",
        `Subtract each seam reading from the sleeve’s full width of ${spec.width} mm. Read those new positions from the window edge.`,
        "Find the rail with all three positions, turn the carrier toward the window, and seat the sleeve.",
      ] }),
    });
  }

  function rotateRail() {
    if (!dining() || seated()) return;
    State.setFlag("windowCustodyRail", names[(names.indexOf(selected()) + 1) % names.length]);
    AudioM.woodCatch();
    Rooms.render();
    Dialogue.say(`The selector rests at ${selected()}.`);
  }

  function turnCarrier() {
    if (!dining() || seated()) return;
    State.setFlag("windowCustodyFacing", !windowFacing());
    AudioM.woodCatch();
    Rooms.render();
    Dialogue.say(windowFacing() ? "The carrier’s zero now points toward the window." : "The sleeve’s marked seam is back at zero.");
  }

  function seat() {
    if (!dining() || seated()) return;
    if (!indexSeen()) { Dialogue.say("Read the sideboard’s rail index before fitting the packet."); return; }
    if (!windowFacing()) { Dialogue.say("The carrier is still on the seam scale. Turn it toward the window edge."); return; }
    const spec = edition();
    const rail = rails(spec).find(entry => entry.name === selected());
    const match = reflected(spec).every((pin, i) => rail.pins[i] === pin);
    if (!match) { Dialogue.say(`The pins on the ${selected()} rail hold the sleeve above its bed. Check the window-side readings.`); return; }
    State.setFlag("windowCustodySeated");
    State.setCheckpoint(`Seated Mara’s sleeve in the ${selected()} rail.`);
    AudioM.unlock();
    Rooms.render();
    Game.refreshHUD();
    Dialogue.say("All three pins pass. The wax is still whole. Close the drawer on the impression.");
  }

  function closeDrawer() {
    if (!dining()) return;
    if (!seated()) { Dialogue.say("Seat the sealed sleeve on its archive rail before closing the drawer."); return; }
    if (!filed()) {
      State.setFlag("windowCustodyFiled");
      State.setCheckpoint(`The Window Archive received the original in its ${selected()} rail.`);
      AudioM.woodCatch();
    }
    Game.ending("remember");
  }

  function art() {
    if (!ready()) return "";
    const position = selected();
    const phase = filed() ? "filed" : seated() ? "seated" : "open";
    const facing = windowFacing() ? "window" : "seam";
    const spec = edition();
    const rail = rails(spec).find(entry => entry.name === position);
    const xAt = pin => 121 + 137 * pin / spec.width;
    const datum = windowFacing() ? 115 : 263;
    const pieces = seated() ? `<g>
      <path d="M111 35h149l4 18H104Z" fill="#d3b98b" stroke="#755b40" stroke-width="1.2"/>
      <path d="M112 35l72 11 74-11" fill="none" stroke="#93714d"/>
      <circle cx="185" cy="46" r="4" fill="#8e5043" stroke="#b97a5f" stroke-width=".7"/>
      ${rail.pins.map(pin => `<circle cx="${xAt(pin)}" cy="30" r="2.9" fill="#d0bf90"/>`).join("")}</g>` : "";
    return `<g id="v_custody-index" transform="rotate(-3 1136 434)">
      <path d="M1119 421h43v30h-43Z" fill="#282016" opacity=".72"/>
      <path d="M1117 419h42v29h-42Z" fill="#958052" stroke="#463728" stroke-width="1.4"/>
      <path d="M1123 432h29m-29 5h22m-22 5h27" fill="none" stroke="#4f402d" stroke-width=".9"/>
      <text x="1138" y="428" text-anchor="middle" fill="#e1c495" font-family="monospace" font-size="6">INDEX</text>
    </g><g id="v_custody-drawer" transform="translate(904 491)" role="img"
      aria-label="Window Archive. ${position} rail, carrier points ${facing === "window" ? "toward the window" : "to the marked seam"}. ${seated() ? "The sealed sleeve is seated." : "The drawer is open."}"
      data-custody-rail="${position}" data-custody-facing="${facing}" data-custody-phase="${phase}">
      <path d="M90 12h187l12 70H23Z" fill="#130f0b" opacity=".65"/>
      <path d="M105 5h158v30H105Z" fill="#201a13" stroke="#65523c" stroke-width="2.8"/>
      <path d="M120 19h128l39 46H19Z" fill="#69563b" stroke="#33271a" stroke-width="3.2"/>
      <path d="M117 23h138l22 34H50Z" fill="#423b2d" stroke="#896e48" stroke-width="1.4"/>
      <path d="M108 26h149m-165 13h173m-188 14h198" fill="none" stroke="#9d8561" stroke-width="1" opacity=".66"/>
      ${rail.pins.map(pin => `<path d="M${xAt(pin)} 27v11" stroke="#e1c38d" stroke-width="2"/>`).join("")}
      ${pieces}<path d="M${datum} 42v12" stroke="#d7ad70" stroke-width="2.5"/>
      <text x="${datum}" y="59" fill="#e8c78e" text-anchor="middle" font-family="monospace" font-size="7">0</text>
      <path d="M20 61h268v40H20Z" fill="#453629" stroke="#2c2118" stroke-width="3"/>
      <path d="M24 64h259m-259 33h259" stroke="#816443" stroke-width="1.3"/>
      ${key("rail", 26, 66, 61, position.toUpperCase(), seated())}
      ${key("turn", 92, 66, 61, facing.toUpperCase(), seated())}
      ${key("test", 158, 66, 61, seated() ? "SEATED" : "SEAT", seated())}
      ${key("close", 224, 66, 58, "CLOSE", false)}
    </g>`;
  }

  function key(id, x, y, width, label, lit) {
    return `<g id="v_custody-${id}"><rect x="${x}" y="${y + 3}" width="${width}" height="25" rx="4" fill="#231a14"/>
      <rect x="${x}" y="${y}" width="${width}" height="23" rx="4" fill="${lit ? "#4d6150" : "#544638"}" stroke="#9b835b" stroke-width="1.2"/>
      <text x="${x + width / 2}" y="${y + 16}" fill="#f0d6a2" text-anchor="middle" font-family="monospace" font-size="10">${label}</text></g>`;
  }

  function hotspots(hs) {
    if (!ready()) return "";
    const spot = (id, x, y, width, height, label) => hs(`custody-${id}`, x, y, width, height, label, `v_custody-${id}`);
    return spot("index", 1106, 407, 64, 48, "Read the Window Archive rail index") + (seated() ? "" :
      spot("rail", 928, 550, 64, 45, `Turn the archive rail selector. ${selected()} rail.`) +
      spot("turn", 994, 550, 64, 45, `Turn the carrier. ${windowFacing() ? "Window" : "Seam"} edge at zero.`) +
      spot("test", 1060, 550, 64, 45, "Seat the sleeve on the selected rail")) +
      spot("close", 1126, 550, 64, 45, "Close the Window Archive drawer");
  }

  return { carried, seated, filed, note, take, lead, journal, readIndex, rotateRail, turnCarrier, seat, closeDrawer, art, hotspots };
})();
