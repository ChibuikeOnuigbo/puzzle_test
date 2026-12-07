/* The service route used to carry prints between storeys. */
const Annex = (() => {
  const serviceSteps = 8;
  const frames = ["Place", "Name", "Door"];
  const frameOptions = ["Empty", "Door", "Place", "Name"];
  const slotCenters = [537, 624, 711];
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
    { id: "family", title: "Cropped print", left: false, holes: 4 },
    { id: "contact", title: "Contact strip", left: true, holes: 4 },
    { id: "trial", title: "Exposure trial", left: true, holes: 3 },
  ];

  function travel(room, arrival) {
    AudioM.creakDoor();
    Rooms.goto(room, State.flag("visited_" + room) ? null : arrival);
  }

  function visit(room) {
    if (["servicepassage", "linenroom", "dispatchcage", "projection", "vault"].includes(room) && !State.flag("visited_" + room)) {
      State.setFlag("visited_" + room);
    }
  }

  function readClue(id, title, text) {
    if (!State.flag("annex_" + id)) {
      State.setFlag("annex_" + id);
      State.setCheckpoint(id === "place" ? "Serving order · Place before Name" : "Linen seam · Name before Door");
      AudioM.discover();
    }
    const map = id === "place" && State.flag("archiveReturnMap") ? SurveyArchive.stairClue() : "";
    Puzzles.paperPopup(title, `<p>${text}</p><p><strong>${clues[id]}</strong></p>${map}`);
  }

  function selectorHelp() {
    if (State.flag("annexVaultOpen")) {
      Puzzles.paperPopup("THE FRAME SELECTOR", projectorResult());
      return;
    }
    const notes = Object.keys(clues).filter(key => State.flag("annex_" + key));
    Puzzles.paperPopup("SELECTOR INSTRUCTIONS", `<p>Turn the three slot drums to load the frames. The wall shows which frames are seated. Pull RUN to test the order.</p>
      <p class="dim">The serving board and the linen seam give the cut order.</p>
      ${notes.map(key => `<p class="annex-clue">${clues[key]}</p>`).join("")}`);
  }

  function selectorSlots() {
    if (State.flag("annexVaultOpen")) return frames;
    const saved = State.flag("annexFrameSlots");
    return slotCenters.map((_, index) => frameOptions[saved?.[index]] || frameOptions[0]);
  }

  function turnSlot(index) {
    const slots = selectorSlots().map(frame => frameOptions.indexOf(frame));
    slots[index] = (slots[index] + 1) % frameOptions.length;
    State.setFlag("annexFrameSlots", slots);
    AudioM.woodCatch();
    Rooms.render();
  }

  function runSelector() {
    const order = selectorSlots();
    if (order.includes("Empty") || new Set(order).size !== frames.length) {
      AudioM.error();
      Dialogue.say("Seat each frame once. The feed wheel kicked back.");
      return;
    }
    if (!frames.every((frame, index) => frame === order[index])) {
      AudioM.error();
      Dialogue.say("The shutter holds. The serving board and linen seam give the cut order.");
      return;
    }
    State.setFlag("annexVaultOpen");
    RoomArt.trigger("vault-leaf");
    State.setCheckpoint("The selector opened the vault. Load the contact print with four holes and an intact left edge.");
    AudioM.unlock();
    Game.refreshHUD();
    Rooms.render();
    Dialogue.say("The shutter lifted. The wall specifies four perforations and an intact left edge.");
  }

  function projectorResult() {
    return "<p>The shutter lifts. On the wall, three frames hold: a place set, a name signed, a door held open.</p><p>The processing note specifies the uncut contact strip: <strong>four perforations and an intact left edge.</strong> The duplicate loses the address where its corner was trimmed.</p>";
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

  function recoverContact() {
    if (State.flag("annexProof") || DarkroomBypass.pending()) return;
    State.setFlag("annexProof");
    State.setCheckpoint("Recovered the uncropped print marked VACANT.");
    AudioM.discover();
    Game.refreshHUD();
    Rooms.render();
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
          Puzzles.paperPopup("UNDER THE LAMP", "<p>The ink line ends before the address. This copy won't give it back.</p><p class='dim'>The projector called for four perforations and an intact left edge.</p>");
          return;
        }
        recoverContact();
        Puzzles.paperPopup("THE UNCROPPED FRAME", "<p>The caption reads <em>Property 17 · Vacant.</em> The original stamp has pressed a shallow square into the reverse.</p><p>The cropped copy starts exactly where the street number ends. I can lay this strip over it and read the address again.</p><p>The spare print establishes that number 17 was a real address before the faulty resurvey.</p>");
      } }],
    });
  }

  function openReturnCircuit() {
    if (BlankTrack.pending()) return BlankTrack.gate();
    if (State.flag("signalRunComplete") && State.flag("annexProof")) {
      ProjectionRun.open("return");
      return;
    }
    Popups.open({ title: "RETURN CIRCUIT", bodyHTML: `<p>The return circuit sends the uncut contact frame to the splice. Three lamps control its shutter.</p>
      ${State.flag("signalRunComplete") ? "" : "<p>Clear the Signal Test on the left console to energize the circuit.</p>"}
      ${State.flag("annexProof") ? "" : "<p>Recover the whole contact frame in the Negative Vault to load the return copy.</p>"}` });
  }

  const actions = {
    dispatchcage: DispatchCage.actions,
    loventry: LouverRoom.actions,
    lovrack: LouverRoom.actions,
    lovcatwalk: LouverRoom.actions,
    lovwitness: LouverRoom.actions,
    lovbench: LouverRoom.actions,
    lovrecess: {...LouverRoom.actions,...RepairWing.fromHome},
    repairbench: RepairWing.actions,
    repairrack: RepairWing.actions,
    repairwall: RepairWing.actions,
    repairscreen: RepairWing.actions,
    repairletter: RepairWing.actions,
    nellstair: NellRoom.actions,
    nellwork: NellRoom.actions,
    nellwest: NellRoom.actions,
    nelleast: NellRoom.actions,
    nellcover: NellRoom.actions,
    reliefentry: ReliefWing.actions,
    reliefstock: ReliefWing.actions,
    reliefrub: ReliefWing.actions,
    reliefwalk: ReliefWing.actions,
    reliefshelter: ReliefWing.actions,
    reliefexit: ReliefWing.actions,
    lovproof: LouverRoom.actions,
    hdentry: DocketRoom.actions,
    hdunder: DocketRoom.actions,
    hdlanding: DocketRoom.actions,
    hdpress: DocketRoom.actions,
    hdrecess: DocketRoom.actions,
    hdproof:{...DocketRoom.actions,"ls-enter":LowShelfRoom.actions["ls-enter"]},
    sightloft:LowShelfRoom.actions,lowshelf:LowShelfRoom.actions,
    movest: MarginRoom.actions,
    mohandoff: MarginRoom.actions,
    mofoil: MarginRoom.actions,
    mobench: MarginRoom.actions,
    morecess: MarginRoom.actions,
    moproof: MarginRoom.actions,
    sluice: SluiceEscape.actions,
    rainbench: {...RainBench.actions,"chalk-to-yard":ChalkYard.actions["chalk-arrive"],"sill-entry":GreenSillRoom.actions["sill-entry"]},
    greensill: GreenSillRoom.actions,
    sillalcove: GreenSillRoom.actions,
    sillwitness: {...GreenSillRoom.actions,"drying-entry":DryingPassageRoom.actions["drying-entry"],"fm-in":FalseMeridianRoom.actions["fm-in"],"cot-in":EmptyCotRoom.actions["cot-in"]},
    cotward:EmptyCotRoom.actions,cotwash:{...EmptyCotRoom.actions,"warm-enter":ColdHandoffRoom.actions["warm-enter"]},
    warmreturn:ColdHandoffRoom.actions,warmahandoff:ColdHandoffRoom.actions,
    falsemeridian: {...FalseMeridianRoom.actions,"up-entry":SurveyUnderprintRoom.actions["up-entry"]},
    surveyunderprint: {...SurveyUnderprintRoom.actions,"ef-entry":ErasedFootwayRoom.actions["ef-entry"]},
    erasedfootway: ErasedFootwayRoom.actions,underprintstep: ErasedFootwayRoom.actions,
    neighbourlanding: NeighbourRoom.actions,
    neighbourrefuge: {...NeighbourRoom.actions,"sw-entry":ShutWindRoom.actions["sw-entry"]},
    windapron:ShutWindRoom.actions, windintake:ShutWindRoom.actions, windreturn:ShutWindRoom.actions, windpocket:ShutWindRoom.actions,
    dryinggallery: DryingPassageRoom.actions,
    dryingservice: {...DryingPassageRoom.actions,"lc-enter":LowerCisternRoom.actions["lc-enter"]},
    lowercistern: {...LowerCisternRoom.actions,"sn-in":SiltNurseryRoom.actions["sn-in"]},
    siltnursery: SiltNurseryRoom.actions,
    dryingdrop: {...DryingPassageRoom.actions,"un-enter":UnplayedNoteRoom.actions["un-enter"]},
    unplayednote: {...UnplayedNoteRoom.actions,"dg-in":DutyGearRoom.actions["dg-in"],"ol-in":BorrowedOutlineRoom.actions["ol-in"]},
    outlineward:BorrowedOutlineRoom.actions,outlinemount:BorrowedOutlineRoom.actions,
    dutygear: {...DutyGearRoom.actions,"cp-in":CountercopyRoom.actions["cp-in"]},
    countercopy:CountercopyRoom.actions,copywash:{...CountercopyRoom.actions,"sc-entry":SecondHeadcountRoom.actions["sc-entry"]},
    norththreshold:SecondHeadcountRoom.actions,northclock:{...SecondHeadcountRoom.actions,"wp-entry":WaitingPlatformRoom.actions["wp-entry"],"wp-turn":WaitingPlatformRoom.actions["wp-turn"],"nc-entry":NarrowCargoRoom.actions["nc-entry"],"bp-from-clock":BlindPassageRoom.actions["bp-from-clock"]},
    cargobay:NarrowCargoRoom.actions,cargoalcove:{...NarrowCargoRoom.actions,"st-entry":SpeakingTubeRoom.actions["st-entry"]},
    tubeloft:SpeakingTubeRoom.actions,tubeend:{...SpeakingTubeRoom.actions,"tl-entry":ThirdLandingRoom.actions["tl-entry"]},
    thirdlanding:ThirdLandingRoom.actions,casefreight:{...ThirdLandingRoom.actions,"sp-entry":StitchedPlanRoom.actions["sp-entry"]},
    plancloset:StitchedPlanRoom.actions,stitchtable:{...StitchedPlanRoom.actions,"bp-open":BlindPassageRoom.actions["bp-open"],"bp-entry":BlindPassageRoom.actions["bp-entry"]},
    behindreturns:{...BlindPassageRoom.actions,"ot-entry":ReturnTicketRoom.actions["ot-entry"]},
    returnbench:{...ReturnTicketRoom.actions,"wx-entry":WaxWitnessRoom.actions["wx-entry"]},
    cylinderroom:{...WaxWitnessRoom.actions,"rc-entry":ReleaseCageRoom.actions["rc-entry"]},
    releasecage:{...ReleaseCageRoom.actions,"ps-entry":PaintedStreetRoom.actions["ps-entry"]},
    paintedstreet:{...PaintedStreetRoom.actions,"rl-entry":RainLaneRoom.actions["rl-entry"]},
    rainlane:RainLaneRoom.actions,
    waitplatform:WaitingPlatformRoom.actions,
    chalkyard: {...ChalkYard.actions,"ef-to-step":ErasedFootwayRoom.actions["ef-to-step"]},
    chalkstore: {...ChalkYard.actions,"ss-entry":StoneStayedRoom.actions["ss-entry"]},
    stonecutaway:StoneStayedRoom.actions,stonebond:StoneStayedRoom.actions,dryrefuge:StoneStayedRoom.actions,
    lanterncut: LanternCut.streetActions,
    waitingroom: LanternCut.waitingActions,
    tramsteps: LanternCut.tramActions,
    nightroster: {...NightRoster.actions,...PressureArchive.leads.nightroster,"ns-entry":NameSidingRoom.actions["ns-entry"]},
    namegallery:NameSidingRoom.actions,namedepot:NameSidingRoom.actions,nameoffice:{...NameSidingRoom.actions,"ss-entry":SecondShadowRoom.actions["ss-entry"]},
    shadowlanding:SecondShadowRoom.actions,shadowoblique:SecondShadowRoom.actions,shadowbench:{...SecondShadowRoom.actions,"lt-entry":LevelTableRoom.actions["lt-entry"]},
    levelvest:LevelTableRoom.actions,levelmarks:LevelTableRoom.actions,levelbench:{...LevelTableRoom.actions,"pp-entry":PinPocketRoom.actions["pp-entry"]},
    pinvest:PinPocketRoom.actions,pinwall:{...PinPocketRoom.actions,"coat-entry":CoatShadeRoom.actions["coat-entry"]},pindesk:PinPocketRoom.actions,
    coatrack:CoatShadeRoom.actions,coatglass:CoatShadeRoom.actions,coatrail:CoatShadeRoom.actions,
    stockpantry:{...WashReceipt.pantryActions,"returns-entry":ReturnedServingsRoom.actions["returns-entry"]},
    creasedpress:CreasedAddressRoom.actions,creasedstock:{...CreasedAddressRoom.actions,"rt-entry":ReceivingTurntableRoom.actions["rt-entry"]},
    receivinggallery:ReceivingTurntableRoom.actions,receivingalcove:{...ReceivingTurntableRoom.actions,"tape-entry":ReceivingWitnessTapeRoom.actions["tape-entry"]},
    tapevestibule:ReceivingWitnessTapeRoom.actions,tapesurvey:ReceivingWitnessTapeRoom.actions,
    countervoice:CountervoiceRoom.actions,
    tinesbay:TwoTinesRoom.actions,tinesledger:TwoTinesRoom.actions,
    coldglassbay:ColdGlassRoom.actions,coldglassprep:ColdGlassRoom.actions,
    returnservingfront:ReturnedServingsRoom.actions,returnservingrail:ReturnedServingsRoom.actions,returnservingback:ReturnedServingsRoom.actions,
    stockwash: {...WashReceipt.washActions,"stock-underpaint":UnderpaintRoom.actions["stock-underpaint"]},
    underpaintstudio: UnderpaintRoom.actions,
    underpaintglass: UnderpaintRoom.actions,
    turnedplace: UnderpaintRoom.actions,
    lastreply: UnderpaintRoom.actions,
    servicecourt: {...UnderpaintRoom.actions,"kb-enter":KeeperBoltRoom.actions["kb-enter"]},
    keeperbolt:KeeperBoltRoom.actions, keeperback:KeeperBoltRoom.actions, undershelf:{...UnderShelfRoom.actions,"bm-enter":BorrowedMinuteRoom.actions["bm-enter"]},
    borrowedminute:{...BorrowedMinuteRoom.actions,"es-enter":EmptyShiftRoom.actions["es-enter"]},
    emptyshift:EmptyShiftRoom.actions,
    minuterack: MinuteCarrier.rackActions,
    minutegantry: MinuteCarrier.gantryActions,
    minutemouth: MinuteCarrier.mouthActions,
    foldcourt: FoldStair.courtActions,
    foldrelay: FoldStair.relayActions,
    foldlobby: FoldStair.lobbyActions,
    foldstair: {...FoldStair.stairActions,"offset-entry":OffsetRoom.actions["offset-entry"]},
    offsetprint: OffsetRoom.actions,
    offsetwindow: OffsetRoom.actions,
    signalawning: WaitingRoom.actions,
    signalbooth: WaitingRoom.actions,
    signalstreet: WaitingRoom.actions,
    trackload: BlankTrack.loadActions,
    trackpoints: BlankTrack.pointsActions,
    trackreceive: BlankTrack.receiveActions,
    refugeloft: {...Refuge.loftActions,"hs-enter":HeldStoolRoom.actions["hs-enter"]},
    stoolbay:HeldStoolRoom.actions, stoollanding:HeldStoolRoom.actions,
    refugewalk: Refuge.walkActions,
    handoff: {...SurveyHandoff.actions,"hoist-entry":HoistRoom.enter,"unfired-entry":UnfiredPlateRoom.actions["unfired-entry"],...PressureArchive.leads.handoff},
    sootbay:UnfiredPlateRoom.actions,ceramicrack:UnfiredPlateRoom.actions,coldrange:{...UnfiredPlateRoom.actions,"shift-entry":ShiftDummyRoom.actions["shift-entry"]},
    shiftbay:ShiftDummyRoom.actions,shiftclock:ShiftDummyRoom.actions,shiftlistener:{...ShiftDummyRoom.actions,"orchard-entry":OrchardRunoffRoom.actions["orchard-entry"]},
    orchardrunoff:OrchardRunoffRoom.actions,
    stonehoist: HoistRoom.hubActions,
    hoistapron: HoistRoom.apronActions,
    starplates:MovingPointRoom.actions,secondsky:MovingPointRoom.actions,roofwitness:MovingPointRoom.actions,
    engineplates:ColdStrokeRoom.actions,enginecold:ColdStrokeRoom.actions,enginebay:ColdStrokeRoom.actions,
    hoistledger: {...HoistRoom.ledgerActions,"cs-entry":ColdStrokeRoom.actions["cs-entry"],"br-entry":BreathRoom.enter},
    breathhall: BreathRoom.actions,
    breathward: BreathRoom.actions,
    breathregister: BreathRoom.actions,
    quietward: {...BreathRoom.actions,"blind-entry":BlindRoom.enter},
    blindlanding: {...BlindRoom.actions,"np-enter":NellRoom.enter,"lintel-enter":LintelRoom.actions["lintel-enter"]},
    lintelthreshold: LintelRoom.actions,
    lintelbay: LintelRoom.actions,
    lintelrecess: LintelRoom.actions,
    lintelhall: LintelRoom.actions,
    lintelplate: {...LintelRoom.actions,"cinder-entry":CampaignWing.openCinder,"procession-enter":ProcessionRoom.actions["procession-enter"]},
    processiongallery: ProcessionRoom.actions,
    processionanchor: ProcessionRoom.actions,
    processionbrake: ProcessionRoom.actions,
    processionport: ProcessionRoom.actions,
    processionstarboard: ProcessionRoom.actions,
    processionloading: {...ProcessionRoom.actions,"bell-enter":BellRoom.actions["bell-enter"]},
    belltower: BellRoom.actions,
    bellbench: BellRoom.actions,
    bellstairs: {...BellRoom.actions,"rain-enter":RainRoom.actions["rain-enter"]},
    bellwash: {...BellRoom.actions,"rain-enter":RainRoom.actions["rain-enter"]},
    belldry: {...BellRoom.actions,"rain-enter":RainRoom.actions["rain-enter"]},
    raingallery: RainRoom.actions,
    rainworkshop: RainRoom.actions,
    raingutter: RainRoom.actions,
    rainwest: RainRoom.actions,
    raineast: RainRoom.actions,
    rainbasin: RainRoom.actions,
    rainarchive: {...RainRoom.actions,"transom-enter":TransomRoom.actions["transom-enter"],"button-entry":ButtonLedgerRoom.actions["button-entry"]},
    buttonhooks: ButtonLedgerRoom.actions,
    buttondesk: {...ButtonLedgerRoom.actions,"hem-entry":HemExchangeRoom.actions["hem-entry"]},
    hemhall: {...HemExchangeRoom.actions,"tide-entry":TideCabinetRoom.actions["tide-entry"]},
    tidegallery: TideCabinetRoom.actions,
    tidecabinet: {...TideCabinetRoom.actions,"tide-unheard":UnheardFloorRoom.actions["tide-unheard"]},
    unheardfloor: {...UnheardFloorRoom.actions,"dd-entry":DressersDoubleRoom.actions["dd-entry"]},
    dresserbench:DressersDoubleRoom.actions, dressershoe:DressersDoubleRoom.actions, dressersorting:{...DressersDoubleRoom.actions,"gs-entry":GlassSidingRoom.actions["gs-entry"]},
    glasssiding:GlassSidingRoom.actions,dressingloft:DressingLoftRoom.actions,scenerydock:SceneryDockRoom.actions,flyloft:FlyLoftRoom.actions,audiencegallery:AudienceGalleryRoom.actions,prompterpit:PrompterPitRoom.actions,ghostapron:GhostApronRoom.actions,quietmask:QuietMaskRoom.actions,hushedusher:HushedUsherRoom.actions,unclaimedrow:UnclaimedRow.actions,
    transomcross: TransomRoom.actions,
    transomglass: TransomRoom.actions,
    transombench: TransomRoom.actions,
    transomdrapes: TransomRoom.actions,
    transomsill: {...TransomRoom.actions,"tether-enter":TetherRoom.actions["tether-enter"],"reel-enter":StilledReelRoom.actions["reel-enter"]},
    reelbooth: StilledReelRoom.actions,
    reelbay: {...StilledReelRoom.actions,"ba-in":BacklitAlibiRoom.actions["ba-in"]},
    backlitalibi: {...BacklitAlibiRoom.actions,"ts-in":TensionShelfRoom.actions["ts-in"]},
    tensionshelf: TensionShelfRoom.actions,
    transomletter: TransomRoom.actions,
    tethercross: TetherRoom.actions,
    tetherupper: TetherRoom.actions,
    tetherlower: TetherRoom.actions,
    tetherfit: {...TetherRoom.actions,...ClaimRoom.actions},
    tetherdispatch: {...TetherRoom.actions,...ClaimRoom.actions,"lw-enter":LongWardRoom.actions["lw-enter"]},
    claimroom: ClaimRoom.actions,
    tetherstairs: TetherRoom.actions,
    tetherretort: TetherRoom.actions,
    tetherstacks: TetherRoom.actions,
    tethertrolley: TetherRoom.actions,
    longward: LongWardRoom.actions,
    longrub: LongWardRoom.actions,
    longhinge: LongWardRoom.actions,
    longlinen: LongWardRoom.actions,
    longbed: LongWardRoom.actions,
    longshadow: LongWardRoom.actions,
    longrecord: {...LongWardRoom.actions,"wq-enter":WitnessRoom.actions["wq-enter"],"rs-entry":ReturnShuntRoom.actions["rs-entry"]},
    shuntworks: ReturnShuntRoom.actions, shunteast: ReturnShuntRoom.actions,
    shuntwest: ReturnShuntRoom.actions, shuntcover: ReturnShuntRoom.actions,
    chimefoyer: ChimeRoom.actions,
    chimehall: ChimeRoom.actions,
    chimelanding: ChimeRoom.actions,
    chimepress: ChimeRoom.actions,
    chimetether: ChimeRoom.actions,
    whjunction: HandoffRoom.actions,
    whshop: HandoffRoom.actions,
    whwest: HandoffRoom.actions,
    wheast: HandoffRoom.actions,
    whcover: HandoffRoom.actions,
    wqcross: WitnessRoom.actions,
    wqwork: WitnessRoom.actions,
    wqcloth: WitnessRoom.actions,
    wqpantry: WitnessRoom.actions,
    wqrecess: WitnessRoom.actions,
    wqtable: WitnessRoom.actions,
    wqrecord: {...WitnessRoom.actions,"wh-enter":HandoffRoom.enter,"ej-enter":EchoJointRoom.actions["ej-enter"]},
    ejland: EchoJointRoom.actions,
    ejbench: EchoJointRoom.actions,
    ejrub: EchoJointRoom.actions,
    ejduct: EchoJointRoom.actions,
    ejreturn: EchoJointRoom.actions,
    ejadjust: EchoJointRoom.actions,
    ejwalk: EchoJointRoom.actions,
    ejarchive: {...EchoJointRoom.actions,"ap-enter":ApertureRoom.actions["ap-enter"]},
    ejlook: EchoJointRoom.actions,
    apland: ApertureRoom.actions,
    apstore: ApertureRoom.actions,
    apinspect: ApertureRoom.actions,
    apwell: ApertureRoom.actions,
    apgantry: ApertureRoom.actions,
    aprecess: ApertureRoom.actions,
    aprecord: {...ApertureRoom.actions,"ab-enter":CallerRoom.actions["ab-enter"]},
    abstair: CallerRoom.actions,
    aboffice: CallerRoom.actions,
    abvent: CallerRoom.actions,
    abbooth: CallerRoom.actions,
    abswitch: CallerRoom.actions,
    absump: {...CallerRoom.actions,"pm-enter":PrintmakerRoom.actions["pm-enter"]},
    abecho: CallerRoom.actions,
    pmstair: PrintmakerRoom.actions,
    pmatelier: PrintmakerRoom.actions,
    pmledger: PrintmakerRoom.actions,
    pmgantry: PrintmakerRoom.actions,
    pmplate: PrintmakerRoom.actions,
    pmhold: PrintmakerRoom.actions,
    pmdry: PrintmakerRoom.actions,
    pmwet: PrintmakerRoom.actions,
    pmarchive: {...PrintmakerRoom.actions,"fl-entry":FixedLandingRoom.actions["fl-entry"]},
    fixedlanding: FixedLandingRoom.actions,landingwitness: {...FixedLandingRoom.actions,"bi-entry":BlindIntervalRoom.actions["bi-entry"]},
    blindinterval: BlindIntervalRoom.actions,intervalshelter: {...BlindIntervalRoom.actions,"tf-entry":ThirdFootfallRoom.actions["tf-entry"]},
    rookeryglass: FalseRookeryRoom.actions,rookerygarden: FalseRookeryRoom.actions,rookeryrecess: FalseRookeryRoom.actions,
    quietthroat: QuietCircuitRoom.actions,quietbend: QuietCircuitRoom.actions,quietpress: QuietCircuitRoom.actions,
    thirdfootfall: ThirdFootfallRoom.actions,footfallward: ThirdFootfallRoom.actions,



    blindrecessleft: BlindRoom.actions,
    blindrecessright: BlindRoom.actions,
    footstepfloor:FootstepWitnessRoom.actions,footstepwindow:FootstepWitnessRoom.actions,footstepstore:FootstepWitnessRoom.actions,
    officegallery: {...OfficeGallery.actions,"fw-entry":FootstepWitnessRoom.actions["fw-entry"],...PressureArchive.leads.officegallery,...StillLifeWorkshop.leads.officegallery,"corner-entry":CornerDepositionRoom.actions["corner-entry"]},
    cornerstudio:CornerDepositionRoom.actions,cornerproof:CornerDepositionRoom.actions,cornerstock:{...CornerDepositionRoom.actions,...WitnessLiningRoom.actions},
    lininghoop:WitnessLiningRoom.actions,liningsample:{...WitnessLiningRoom.actions,...DryStairWitnessRoom.actions},
    drystairjunction:DryStairWitnessRoom.actions,drystairrail:DryStairWitnessRoom.actions,drystairshutter:DryStairWitnessRoom.actions,
    impressionarchive: {...PressureArchive.actions,...StillLifeWorkshop.leads.impressionarchive},
    stillworkshop: StillLifeWorkshop.actions,
    weightjunction: WeightRoom.hubActions,
    weightbell: {...WeightRoom.bellActions,...PumpRoom.bellActions},
    weightledger: {...WeightRoom.ledgerActions,...PumpRoom.ledgerActions},
    returnpump: PumpRoom.actions,
    corkbench: CorkRoom.benchActions,
    corkwalk: CorkRoom.runActions,
    streetindex: StreetIndex.actions,
    collectorpassage: CollectorRun.passageActions,
    collectorstair: CollectorRun.stairActions,
    softlanding:SoftLandingRoom.actions,softstore:SoftLandingRoom.actions,
    servicepassage: {
      "sf-enter":SoftLandingRoom.actions["sf-enter"],
      dining() { travel("diningroom"); },
      linen() { travel("linenroom", `The stair only climbs ${serviceSteps} steps. It brings me up a floor all the same.`); },
      "transfer-book"() { OperatorTrail.inspect("servicepassage"); },
      board() { readClue("place", "THE SERVING BOARD", "A slate with four rows of chalk. Someone fitted a fifth row between the edge and the frame. Under it, two notes in the same hand."); },
      "service-proof"() { ServiceWing.hatch(); },
      trolley() { if (ServiceWing.capture("rubbing")) return; Dialogue.say("Four porcelain plates. The spare place was served on tin, so it wouldn't be heard from the other room."); },
    },
    windowcountcourt:WindowLedgerRoom.actions, windowcountdesk:WindowLedgerRoom.actions,
    measurewell:LandingMeasureRoom.actions, measureloft:{...LandingMeasureRoom.actions,"duty-entry":WindowLedgerRoom.actions["duty-entry"]},
    tallyshelf: {...SplitTallyRoom.actions,"measure-entry":LandingMeasureRoom.actions["measure-entry"]}, tallybench: SplitTallyRoom.actions,
    linenroom: {
      "tally-entry": SplitTallyRoom.actions["tally-entry"],
      "rel-enter": ReliefWing.enter,
      "paint-pad": PaintedWitness.pad,
      "cage-entry"() { DispatchCage.enter(); },
      "transfer-book"() { OperatorTrail.inspect("linenroom"); },
      service() { travel("servicepassage"); },
      backlanding() { travel("gallery"); },
      cloth() { readClue("door", "THE STITCHED SEAM", "A handsewn label hides inside the fold." + (Survey.enabled()
        ? " The stitched timing reads Place 24 frames, Name 36 frames, total 90 frames."
        : " Whoever put it there must have known someone would search the seams.") + NegativeSpace.captureLinen()); },
      "service-receipt"() { ServiceWing.receipt(); },
      iron() { if (ServiceWing.capture("mask")) return; Dialogue.say("The iron is cold. Its cord has been cut in the same place twice."); },
    },
    projection: {
      "wing-hatch": CampaignWing.open,
      basement() { travel("basement"); },
      selector: selectorHelp,
      "selector-1"() { turnSlot(0); },
      "selector-2"() { turnSlot(1); },
      "selector-3"() { turnSlot(2); },
      "selector-run": runSelector,
      diagnostic: ProjectionRun.open,
      returncircuit: openReturnCircuit,
      "track-entry": BlankTrack.enter,
      timingpanel() { Survey.work("timing"); },
      "timing-drum-1"() { SurveyFilm.adjustTiming(0); },
      "timing-drum-2"() { SurveyFilm.adjustTiming(1); },
      "timing-test"() { SurveyFilm.testTiming(); },
      vault() {
        if (!State.flag("annexVaultOpen")) {
          Dialogue.say("The shutter follows the frame selector. There are three slots on its face.");
          return;
        }
        travel("vault", "A safelight burns over three strips. The one I need is the only strip they didn't cut.");
      },
      cans() {
        Dialogue.say(Survey.enabled()
          ? ["The NOV 14 tin reads KEEP TWO COPIES. Projection runs at twelve frames per second.",
            "Relay A fires at the start. B follows two seconds later. The gate checks one second after B."]
          : "Each tin has a date and one instruction. NOV 14 is the only date with the instruction KEEP TWO COPIES.");
      },
    },
    warmvestibule: WarmRoom.actions,
    warmyard: WarmRoom.actions,
    warmroom: WarmRoom.actions,
    warmrecess: WarmRoom.actions,
    vault: {
      "warm-entry": WarmRoom.actions["warm-entry"],
      projection() { travel("projection"); },
      family() { if (Survey.enabled()) SurveyFilm.mount("family"); else inspectStrip("family"); },
      contact() { if (Survey.enabled()) SurveyFilm.mount("contact"); else inspectStrip("contact"); },
      loupe() { Survey.work("loupe"); },
      "loupe-load"() { SurveyFilm.loadNext(); },
      "loupe-lamp"() { SurveyFilm.switchLight(); },
      "loupe-left"() { SurveyFilm.feed(-1, Dialogue.say); },
      "loupe-right"() { SurveyFilm.feed(1, Dialogue.say); },
      "loupe-read"() { SurveyFilm.readScene(); },
      trial() { if (Survey.enabled()) SurveyFilm.mount("trial"); else inspectStrip("trial"); },
      ledger() { Puzzles.paperPopup("THE DUPLICATE LOG", "<p>Master goes in the reel. Copy stays under the lamp. If one is covered, use the other.</p><p>Below that, in a smaller hand: <em>Return the numbered print to its envelope after the test.</em></p>"); },
    },
  };

  const entrances = {
    diningroom: { dest: "servicepassage", id: "serviceentry", ...RoomArt.layout.staff, label: "Service Passage", color: "#73523b", arrival: "A service stair climbs behind the dining wall. Someone carried a meal through here without setting foot in the hall." },
    gallery: { dest: "linenroom", id: "linenentry", ...RoomArt.layout.linen, label: "Linen Room", color: "#5f5342", arrival: "Clean sheets on a high shelf. Someone has marked every fold with a date." },
    basement: { dest: "projection", id: "projectionentry", ...RoomArt.layout.projection, label: "Projection Booth", color: "#475351", arrival: "The monitors come from here. There is a separate reel for the pieces somebody cut." },
  };

  function openEntrance(room) {
    if (room === "basement" && OperatorTrail.pending()) {
      Puzzles.paperPopup("THE REEL CABINET", `<p>The operator left a direction on the latch. <em>Find the dispatch that identifies the original before you touch the cutter.</em></p>
        <p>${OperatorTrail.objective()}.</p>`);
      return;
    }
    if (room !== "basement" || State.flag("basementPower")) {
      const entry = entrances[room];
      travel(entry.dest, entry.arrival);
    } else {
      Dialogue.say("The booth has an electric latch. Its light is out, like the rest of the basement.");
    }
  }

  function serviceStairArt() {
    const tier = Settings.get("quality") || "high";
    // Both sides recede toward the same top opening. Each front edge is level;
    // foreshortening, rather than tilted risers, gives the run its depth.
    const edge = i => [748 + 13 * i - .3 * i*i, 1016 - 12 * i + .25 * i*i, 506 - 35 * i + .95 * i*i].map(Math.round);
    const [topL, topR, topY] = edge(serviceSteps);
    const textured=tier==="medium"||tier==="high";
    const aperture={x:topL+3,y:198,width:topR-topL-6,height:topY-198};
    let grainId=0; // ids are layout indices, never player data
    const tex=(shape,x,y,w,h,kind)=>{
      if(!textured)return "";
      const id="staff-stair-material-"+grainId++;
      return `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs>
        <image href="art/service-stair/worn-pine-${tier}.webp" x="${x}" y="${y}" width="${w}" height="${h}"
          preserveAspectRatio="none" clip-path="url(#${id})" data-stair-surface="${kind}"
          opacity="${kind==="tread"?".64":".43"}" pointer-events="none"/>`;
    };
    return `<g data-service-stair-tier="${tier}">
      <path d="M${topL-9} ${topY}V198H${topR+9}V${topY}Z" fill="#302a24" stroke="#241c17" stroke-width="7"/>
      ${DoorwayView.slot("linenroom",aperture,{stageX:(topL+topR)/2})}
      <path d="M${topL-4} 204l18 12h${topR-topL-29}l13-12" fill="none" stroke="#85735e" stroke-width="3"/>
      <path d="M${topL} ${topY}l18-17h${topR-topL-31}l13 17Z" fill="#6b5240"/>
      <g data-stair-sign-mount="fixed-header">
        <path d="M${(topL+topR)/2-27} 178h54v16h-54Z" fill="#534333" stroke="#9e8260" stroke-width="1.3"/>
        <circle cx="${(topL+topR)/2-22}" cy="186" r="1.25" fill="#211b17"/><circle cx="${(topL+topR)/2+22}" cy="186" r="1.25" fill="#211b17"/>
        <text x="${(topL+topR)/2}" y="189" text-anchor="middle" fill="#d0b692" font-size="8.5" font-family="Georgia">LINEN</text>
      </g>
      <path d="M735 510L${topL} ${topY+1}M1027 510L${topR+1} ${topY}" fill="none" stroke="#31231c" stroke-width="8"/>
      ${Array.from({length: serviceSteps}, (_, i) => serviceSteps - i - 1).map(i => {
        const [l,r,y] = edge(i), [nl,nr,ny] = edge(i+1);
        const split = Math.round(y - (y-ny)*.55);
        const ml = Math.round((l+nl)/2), mr = Math.round((r+nr)/2);
        const riser=`M${l} ${y}h${r-l}l${mr-r} ${split-y}H${ml}Z`;
        const tread=`M${ml} ${split}H${mr}l${nr-mr} ${ny-split}H${nl}Z`;
        const mid=(l+r)/2;
        return `<g data-service-step="">
          <path d="${riser}" fill="#38291f" stroke="#261c17" stroke-width="1.3"/>
          <path d="${tread}" fill="${i%2 ? "#866144" : "#755639"}" stroke="#403126" stroke-width="1.3"/>
          ${tex(riser,l,split,r-l,y-split,"riser")}${tex(tread,ml,ny,mr-ml,split-ny,"tread")}
          <path d="M${l+3} ${y-1}H${r-3}" stroke="#211713" stroke-width="2.1" opacity=".68"/>
          <path d="M${mid-(r-l)*.19} ${split-2}h${(r-l)*.38}" stroke="#bd9465" stroke-width="1.5" opacity=".51"/>
          <path d="M${ml} ${split}H${mr}" stroke="#9b7452" stroke-width="1.9"/>
          ${tier === "low" ? "" : `<path data-stair-grain="" d="M${l+22} ${y-4}q${Math.round((r-l)*.3)}-4 ${Math.round((r-l)*.62)}-2" stroke="#b0855c" stroke-width="1" opacity=".54" fill="none"/>`}
          ${tier !== "high" ? "" : `<path data-stair-grain="" d="M${l+62} ${y-8}q24-4 67-1" stroke="#2d211d" stroke-width="1" opacity=".53" fill="none"/>`}
        </g>`;
      }).join("")}
      <path data-staff-rail-surface="wall-mount" d="M${topL-6} 233v27m${topR-topL+13}-27v27" stroke="#362922" stroke-width="5"/>
      <path d="M731 433L${topL-6} 233M1028 433L${topR+7} 233" fill="none" stroke="#32251d" stroke-width="11"/>
      <path d="M731 430L${topL-6} 230M1028 430L${topR+7} 230" fill="none" stroke="#967254" stroke-width="3"/>
      <path d="M731 431v76M1028 431v76" stroke="#5b412f" stroke-width="8"/>
    </g>`;
  }

  function door(id, x, y, width, height, label, color, ajar = false, moving = false) {
    return RoomArt.door(id, { x, y, width, height }, { label, color, ajar, moving });
  }

  function entranceArt(room) {
    const entry = entrances[room];
    const leaf = room === "basement" ? RoomArt.door(entry.id, entry, {label:"REELS",color:entry.color,
      leafFinish: BasementArt.texture("reel-panel","paint",`M12 55h${entry.width-24}v${entry.height-76}H12Z`,
        12,55,entry.width-24,entry.height-76,.66)})
      : door(entry.id, entry.x, entry.y, entry.width, entry.height, { diningroom: "STAFF", gallery: "LINEN" }[room], entry.color);
    if (room !== "basement") return leaf;
    return leaf + `<circle data-jamb-fixture="latch-light" cx="${entry.x + entry.width + 6}" cy="${entry.y + 55}" r="4"
      fill="${!State.flag("basementPower") ? "#5c4c3e" : OperatorTrail.pending() ? "#c49c60" : "#b0c089"}" stroke="#23221d" stroke-width="2"/>`;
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

  function sceneLamp(name, x, y, width, enamel) {
    return FixtureLight.hang(name,x,y+20,{enamel,wide:.92,spill:[x,568,width]});
  }

  const rooms = {
    windowcountcourt:WindowLedgerRoom.scene, windowcountdesk:WindowLedgerRoom.scene,
    measurewell:LandingMeasureRoom.scene, measureloft:LandingMeasureRoom.scene,
    tallyshelf: SplitTallyRoom.scene, tallybench: SplitTallyRoom.scene,
    dispatchcage: DispatchCage.scene,
    loventry: LouverRoom.scene,
    lovrack: LouverRoom.scene,
    lovcatwalk: LouverRoom.scene,
    lovwitness: LouverRoom.scene,
    lovbench: LouverRoom.scene,
    lovrecess: LouverRoom.scene,
    repairbench: RepairWing.scene,
    repairrack: RepairWing.scene,
    repairwall: RepairWing.scene,
    repairscreen: RepairWing.scene,
    repairletter: RepairWing.scene,
    nellstair: NellRoom.scene,
    nellwork: NellRoom.scene,
    nellwest: NellRoom.scene,
    nelleast: NellRoom.scene,
    nellcover: NellRoom.scene,
    reliefentry: ReliefWing.scene,
    reliefstock: ReliefWing.scene,
    reliefrub: ReliefWing.scene,
    reliefwalk: ReliefWing.scene,
    reliefshelter: ReliefWing.scene,
    reliefexit: ReliefWing.scene,
    lovproof: LouverRoom.scene,
    hdentry: DocketRoom.scene,
    hdunder: DocketRoom.scene,
    hdlanding: DocketRoom.scene,
    hdpress: DocketRoom.scene,
    hdrecess: DocketRoom.scene,
    hdproof: DocketRoom.scene,
    sightloft:LowShelfRoom.scene,lowshelf:LowShelfRoom.scene,
    movest: MarginRoom.scene,
    mohandoff: MarginRoom.scene,
    mofoil: MarginRoom.scene,
    mobench: MarginRoom.scene,
    morecess: MarginRoom.scene,
    moproof: MarginRoom.scene,
    sluice: SluiceEscape.scene,
    rainbench: RainBench.scene,
    chalkyard: ChalkYard.yardScene,
    greensill: GreenSillRoom.courtScene,
    sillalcove: GreenSillRoom.bayScene,
    sillwitness: GreenSillRoom.witnessScene,
    cotward:EmptyCotRoom.ward,cotwash:EmptyCotRoom.wash,
    warmreturn:ColdHandoffRoom.scene,warmahandoff:ColdHandoffRoom.scene,
    falsemeridian: FalseMeridianRoom.scene,
    surveyunderprint: SurveyUnderprintRoom.scene,
    erasedfootway: ErasedFootwayRoom.scene,underprintstep: ErasedFootwayRoom.yardScene,
    neighbourlanding: NeighbourRoom.landing,
    neighbourrefuge: NeighbourRoom.refugeScene,
    windapron:ShutWindRoom.scene, windintake:ShutWindRoom.scene, windreturn:ShutWindRoom.scene, windpocket:ShutWindRoom.scene,
    dryinggallery: DryingPassageRoom.gallery,
    dryingservice: DryingPassageRoom.annex,
    lowercistern: LowerCisternRoom.scene,
    siltnursery: SiltNurseryRoom.scene,
    dryingdrop: DryingPassageRoom.drop,
    unplayednote: UnplayedNoteRoom.scene,
    outlineward:BorrowedOutlineRoom.scene,outlinemount:BorrowedOutlineRoom.wash,
    dutygear: DutyGearRoom.scene,
    countercopy:CountercopyRoom.scene("countercopy"),copywash:CountercopyRoom.scene("copywash"),
    norththreshold:SecondHeadcountRoom.scene("norththreshold"),northclock:SecondHeadcountRoom.scene("northclock"),
    behindreturns:BlindPassageRoom.scene,
    returnbench:ReturnTicketRoom.scene,
    cylinderroom:WaxWitnessRoom.scene,
    releasecage:ReleaseCageRoom.scene,
    paintedstreet:PaintedStreetRoom.scene,
    rainlane:RainLaneRoom.scene,
    waitplatform:WaitingPlatformRoom.scene,
    plancloset:StitchedPlanRoom.scene("plancloset"),stitchtable:StitchedPlanRoom.scene("stitchtable"),
    thirdlanding:ThirdLandingRoom.scene("thirdlanding"),casefreight:ThirdLandingRoom.scene("casefreight"),
    tubeloft:SpeakingTubeRoom.scene("tubeloft"),tubeend:SpeakingTubeRoom.scene("tubeend"),
    cargobay:NarrowCargoRoom.scene("cargobay"),cargoalcove:NarrowCargoRoom.scene("cargoalcove"),
    chalkstore: ChalkYard.storeScene,
    stonecutaway:StoneStayedRoom.scene,stonebond:StoneStayedRoom.scene,dryrefuge:StoneStayedRoom.scene,
    lanterncut: LanternCutArt.street,
    waitingroom: LanternCutArt.waitingRoom,
    tramsteps: LanternCutArt.tramSteps,
    nightroster: NightRoster.scene,
    namegallery:NameSidingRoom.scene("namegallery"),namedepot:NameSidingRoom.scene("namedepot"),nameoffice:NameSidingRoom.scene("nameoffice"),
    coatrack:CoatShadeRoom.scene("coatrack"),coatglass:CoatShadeRoom.scene("coatglass"),coatrail:CoatShadeRoom.scene("coatrail"),
    pinvest:PinPocketRoom.scene("pinvest"),pinwall:PinPocketRoom.scene("pinwall"),pindesk:PinPocketRoom.scene("pindesk"),
    levelvest:LevelTableRoom.scene("levelvest"),levelmarks:LevelTableRoom.scene("levelmarks"),levelbench:LevelTableRoom.scene("levelbench"),
    shadowlanding:SecondShadowRoom.scene("shadowlanding"),shadowoblique:SecondShadowRoom.scene("shadowoblique"),shadowbench:SecondShadowRoom.scene("shadowbench"),
    stockpantry: WashReceiptArt.pantry,
    tapevestibule:ReceivingWitnessTapeRoom.scene("tapevestibule"),tapesurvey:ReceivingWitnessTapeRoom.scene("tapesurvey"),
    receivinggallery:ReceivingTurntableRoom.scene("receivinggallery"),receivingalcove:ReceivingTurntableRoom.scene("receivingalcove"),
    creasedpress:CreasedAddressRoom.scene("creasedpress"),creasedstock:CreasedAddressRoom.scene("creasedstock"),
    countervoice:CountervoiceRoom.scene,
    tinesbay:TwoTinesRoom.scene("tinesbay"),tinesledger:TwoTinesRoom.scene("tinesledger"),
    coldglassbay:ColdGlassRoom.scene("coldglassbay"),coldglassprep:ColdGlassRoom.scene("coldglassprep"),
    returnservingfront:ReturnedServingsRoom.scene("returnservingfront"),returnservingrail:ReturnedServingsRoom.scene("returnservingrail"),returnservingback:ReturnedServingsRoom.scene("returnservingback"),
    stockwash: WashReceiptArt.wash,
    underpaintstudio: UnderpaintRoom.scene,
    underpaintglass: UnderpaintRoom.scene,
    turnedplace: UnderpaintRoom.scene,
    lastreply: UnderpaintRoom.scene,
    servicecourt: UnderpaintRoom.scene,
    keeperbolt:KeeperBoltRoom.scene, keeperback:KeeperBoltRoom.scene, undershelf:UnderShelfRoom.scene,borrowedminute:BorrowedMinuteRoom.scene,emptyshift:EmptyShiftRoom.scene,
    minuterack: MinuteCarrierArt.rack,
    minutegantry: MinuteCarrierArt.gantry,
    minutemouth: MinuteCarrierArt.mouth,
    foldcourt: FoldStairArt.court,
    foldrelay: FoldStairArt.relay,
    foldlobby: FoldStairArt.lobby,
    foldstair: FoldStairArt.stair,
    offsetprint: OffsetRoom.bay,
    offsetwindow: OffsetRoom.view,
    signalawning: WaitingRoom.awning,
    signalbooth: WaitingRoom.desk,
    signalstreet: WaitingRoom.street,
    trackload: BlankTrackArt.loading,
    trackpoints: BlankTrackArt.points,
    trackreceive: BlankTrackArt.receiving,
    refugeloft: RefugeArt.loft,
    stoolbay:HeldStoolRoom.scene, stoollanding:HeldStoolRoom.scene,
    refugewalk: RefugeArt.walk,
    handoff: SurveyHandoff.scene,
    sootbay:UnfiredPlateRoom.scene("sootbay"),ceramicrack:UnfiredPlateRoom.scene("ceramicrack"),coldrange:UnfiredPlateRoom.scene("coldrange"),
    shiftbay:ShiftDummyRoom.scene("shiftbay"),shiftclock:ShiftDummyRoom.scene("shiftclock"),shiftlistener:ShiftDummyRoom.scene("shiftlistener"),orchardrunoff:OrchardRunoffRoom.room,
    stonehoist: HoistRoom.scene,
    hoistapron: HoistRoom.scene,
    hoistledger: HoistRoom.scene,
    starplates:MovingPointRoom.scene,secondsky:MovingPointRoom.scene,roofwitness:MovingPointRoom.scene,
    engineplates:ColdStrokeRoom.scene,enginecold:ColdStrokeRoom.scene,enginebay:ColdStrokeRoom.scene,
    breathhall: BreathRoom.scene,
    breathward: BreathRoom.scene,
    breathregister: BreathRoom.scene,
    quietward: BreathRoom.scene,
    blindlanding: BlindRoom.scene,
    lintelthreshold: LintelRoom.scene,
    lintelbay: LintelRoom.scene,
    lintelrecess: LintelRoom.scene,
    lintelhall: LintelRoom.scene,
    lintelplate: LintelRoom.scene,
    processiongallery: ProcessionRoom.scene,
    processionanchor: ProcessionRoom.scene,
    processionbrake: ProcessionRoom.scene,
    processionport: ProcessionRoom.scene,
    processionstarboard: ProcessionRoom.scene,
    processionloading: ProcessionRoom.scene,
    belltower: BellRoom.scene,
    bellbench: BellRoom.scene,
    bellstairs: BellRoom.scene,
    bellwash: BellRoom.scene,
    belldry: BellRoom.scene,
    raingallery: RainRoom.scene,
    rainworkshop: RainRoom.scene,
    raingutter: RainRoom.scene,
    rainwest: RainRoom.scene,
    raineast: RainRoom.scene,
    rainbasin: RainRoom.scene,
    rainarchive: RainRoom.scene,
    buttonhooks: ButtonLedgerRoom.scene,
    buttondesk: ButtonLedgerRoom.scene,
    hemhall: HemExchangeRoom.scene,
    tidegallery: TideCabinetRoom.scene,
    tidecabinet: TideCabinetRoom.scene,
    unheardfloor: UnheardFloorRoom.scene,
    dresserbench:DressersDoubleRoom.scene, dressershoe:DressersDoubleRoom.scene, dressersorting:DressersDoubleRoom.scene,
    glasssiding:GlassSidingRoom.scene,dressingloft:DressingLoftRoom.scene,scenerydock:SceneryDockRoom.scene,flyloft:FlyLoftRoom.scene,audiencegallery:AudienceGalleryRoom.scene,prompterpit:PrompterPitRoom.scene,ghostapron:GhostApronRoom.scene,quietmask:QuietMaskRoom.scene,hushedusher:HushedUsherRoom.scene,unclaimedrow:UnclaimedRow.scene,
    transomcross: TransomRoom.scene,
    transomglass: TransomRoom.scene,
    transombench: TransomRoom.scene,
    transomdrapes: TransomRoom.scene,
    transomsill: TransomRoom.scene,
    reelbooth: StilledReelRoom.scene,
    reelbay: StilledReelRoom.scene,
    backlitalibi: BacklitAlibiRoom.scene,
    tensionshelf: TensionShelfRoom.scene,
    transomletter: TransomRoom.scene,
    tethercross: TetherRoom.scene,
    tetherupper: TetherRoom.scene,
    tetherlower: TetherRoom.scene,
    tetherfit: TetherRoom.scene,
    tetherdispatch: TetherRoom.scene,
    claimroom: ClaimRoom.scene,
    tetherstairs: TetherRoom.scene,
    tetherretort: TetherRoom.scene,
    tetherstacks: TetherRoom.scene,
    tethertrolley: TetherRoom.scene,
    longward: LongWardRoom.scene,
    longrub: LongWardRoom.scene,
    longhinge: LongWardRoom.scene,
    longlinen: LongWardRoom.scene,
    longbed: LongWardRoom.scene,
    longshadow: LongWardRoom.scene,
    longrecord: LongWardRoom.scene,
    shuntworks: ReturnShuntRoom.scene("shuntworks"), shunteast: ReturnShuntRoom.scene("shunteast"),
    shuntwest: ReturnShuntRoom.scene("shuntwest"), shuntcover: ReturnShuntRoom.scene("shuntcover"),
    chimefoyer: ChimeRoom.scene,
    chimehall: ChimeRoom.scene,
    chimelanding: ChimeRoom.scene,
    chimepress: ChimeRoom.scene,
    chimetether: ChimeRoom.scene,
    whjunction: HandoffRoom.scene,
    whshop: HandoffRoom.scene,
    whwest: HandoffRoom.scene,
    wheast: HandoffRoom.scene,
    whcover: HandoffRoom.scene,
    wqcross: WitnessRoom.scene,
    wqwork: WitnessRoom.scene,
    wqcloth: WitnessRoom.scene,
    wqpantry: WitnessRoom.scene,
    wqrecess: WitnessRoom.scene,
    wqtable: WitnessRoom.scene,
    wqrecord: WitnessRoom.scene,
    ejland: EchoJointRoom.scene,
    ejbench: EchoJointRoom.scene,
    ejrub: EchoJointRoom.scene,
    ejduct: EchoJointRoom.scene,
    ejreturn: EchoJointRoom.scene,
    ejadjust: EchoJointRoom.scene,
    ejwalk: EchoJointRoom.scene,
    ejarchive: EchoJointRoom.scene,
    ejlook: EchoJointRoom.scene,
    apland: ApertureRoom.scene,
    apstore: ApertureRoom.scene,
    apinspect: ApertureRoom.scene,
    apwell: ApertureRoom.scene,
    apgantry: ApertureRoom.scene,
    aprecess: ApertureRoom.scene,
    aprecord: ApertureRoom.scene,
    abstair: CallerRoom.scene,
    aboffice: CallerRoom.scene,
    abvent: CallerRoom.scene,
    abbooth: CallerRoom.scene,
    abswitch: CallerRoom.scene,
    absump: CallerRoom.scene,
    abecho: CallerRoom.scene,
    pmstair: PrintmakerRoom.scene,
    pmatelier: PrintmakerRoom.scene,
    pmledger: PrintmakerRoom.scene,
    pmgantry: PrintmakerRoom.scene,
    pmplate: PrintmakerRoom.scene,
    pmhold: PrintmakerRoom.scene,
    pmdry: PrintmakerRoom.scene,
    pmwet: PrintmakerRoom.scene,
    pmarchive: PrintmakerRoom.scene,
    fixedlanding: FixedLandingRoom.scene,landingwitness: FixedLandingRoom.witness,
    blindinterval: BlindIntervalRoom.scene,intervalshelter: BlindIntervalRoom.witness,
    rookeryglass: FalseRookeryRoom.scene("rookeryglass"),rookerygarden: FalseRookeryRoom.scene("rookerygarden"),rookeryrecess: FalseRookeryRoom.scene("rookeryrecess"),
    quietthroat: QuietCircuitRoom.throat,quietbend: QuietCircuitRoom.bend,quietpress: QuietCircuitRoom.press,
    thirdfootfall: ThirdFootfallRoom.scene,footfallward: ThirdFootfallRoom.witness,



    blindrecessleft: BlindRoom.scene,
    blindrecessright: BlindRoom.scene,
    footstepfloor:FootstepWitnessRoom.scene,footstepwindow:FootstepWitnessRoom.scene,footstepstore:FootstepWitnessRoom.scene,
    officegallery: OfficeGallery.scene,
    drystairjunction:DryStairWitnessRoom.scene("drystairjunction"),drystairrail:DryStairWitnessRoom.scene("drystairrail"),drystairshutter:DryStairWitnessRoom.scene("drystairshutter"),
    lininghoop:WitnessLiningRoom.scene("lininghoop"),liningsample:WitnessLiningRoom.scene("liningsample"),
    cornerstudio:CornerDepositionRoom.scene("cornerstudio"),cornerproof:CornerDepositionRoom.scene("cornerproof"),cornerstock:CornerDepositionRoom.scene("cornerstock"),
    impressionarchive: PressureArchive.scene,
    stillworkshop: StillLifeWorkshop.scene,
    weightjunction: WeightRoom.scene,
    weightbell: WeightRoom.scene,
    weightledger: WeightRoom.scene,
    returnpump: PumpRoom.scene,
    corkbench: CorkRoom.scene,
    corkwalk: CorkRoom.scene,
    streetindex: StreetIndex.scene,
    collectorpassage: CollectorRun.passageScene,
    collectorstair: CollectorRun.stairScene,
    softlanding:SoftLandingRoom.scene,softstore:SoftLandingRoom.scene,
    servicepassage(hs) {
      return scene({ wall: "#6d523e", dark: "#30221a", side: "#3a2c23", floor: "#4b362b", light: "#e3b879" },
        `<path d="M135 176H1150M135 254H1150M135 332H1150M135 410H1150M135 488H1150" stroke="#3f3229" stroke-width="3" opacity=".5"/>
        <path d="M715 492V169h310v323Z" fill="#1e1b17" stroke="#402e24" stroke-width="13"/>
        ${sceneLamp("service-pendant",580,91,270,"#645045")}`,
        `${door("dining", 150, 174, 135, 333, "DINING", "#6a4833")}
        <g id="v_linen">
          ${serviceStairArt()}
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
        </g>${OperatorTrail.artwork("servicepassage")}${ServiceWing.art()}${SoftLandingRoom.homeArt()}`,
        [["dining",145,169,145,340,"Return to the Dining Room"], ["linen",716,191,312,321,"Climb the stair to the Linen Room"], ["board",358,196,251,176,"Read the serving board"], ["trolley",365,458,257,122,"Inspect the serving trolley"], ...OperatorTrail.spots("servicepassage"), ...ServiceWing.spots(), ...SoftLandingRoom.homeSpots()], hs);
    },
    linenroom(hs) {
      return scene({ wall: "#555851", dark: "#2a2c29", side: "#333b37", floor: "#48433a", light: "#d9bd89" },
        `<path d="M127 94H1153M127 496H1153" stroke="#212820" stroke-width="9"/>
        ${Array.from({ length: 10 }, (_, i) => `<path d="M${143 + i * 105} 110v385" stroke="#b4a88b" stroke-opacity=".11" stroke-width="2"/>`).join("")}
        ${sceneLamp("linen-pendant",698,95,300,"#536052")}`,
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
        <g id="v_iron"><path d="M721 482h74l-8-18-35-10Z" fill="#343b39" stroke="#171b19" stroke-width="4"/><path d="M745 464q5-27 31-15v19" fill="none" stroke="#b09979" stroke-width="6"/><path d="M787 475q36-10 50 7m7 4 24 10" fill="none" stroke="#20221f" stroke-width="4"/></g>${OperatorTrail.artwork("linenroom")}${ServiceWing.receiptArt()}${DispatchCage.linenArt()}${PaintedWitness.linenArt()}${ReliefWing.entrance()}${SplitTallyRoom.entryArt()}`,
        [["service",147,172,146,336,"Down to the Service Passage"], ["backlanding",974,159,154,348,"Return to the Back Landing"], ["cloth",425,479,205,99,"Read the label inside the cloth seam"], ["iron",711,430,90,58,"Inspect the iron"], ...OperatorTrail.spots("linenroom"), ...ServiceWing.receiptSpots(), ...DispatchCage.linenSpots(), ...PaintedWitness.linenSpots(), ...ReliefWing.entranceSpots(), ...SplitTallyRoom.entrySpots()], hs);
    },
    projection(hs) {
      const open = State.flag("annexVaultOpen");
      const order = selectorSlots();
      const returnLight = State.flag("signalReturnComplete") ? "#b4c9a1"
        : State.flag("signalRunComplete") && State.flag("annexProof") ? "#cfaa73" : "#62523f";
      return scene({ wall: "#4d5651", dark: "#282d29", side: "#343a34", floor: "#3b4038", light: "#dcb289" },
        `<path d="M0 78H457v81h170" fill="none" stroke="#272c28" stroke-width="23"/>
        <path d="M0 72H464v79h163" fill="none" stroke="#7c7c66" stroke-width="4"/>
        <rect x="348" y="163" width="504" height="263" fill="#231f1b" stroke="#796a50" stroke-width="11"/>
        <rect x="366" y="181" width="468" height="225" fill="${open ? "#bc9d75" : "#696051"}"/>
        ${order.map((frame, index) => `<g transform="translate(${401 + index * 139} 216)"><rect width="116" height="132" fill="#5f4c3b"/>
          ${frameArt[frames.indexOf(frame)] || '<path d="M34 66h48" stroke="#9a8665"/>'}<text x="57" y="121" fill="#edcf9e" text-anchor="middle" font-size="15">${frame}</text></g>`).join("")}
        ${open ? '<text x="600" y="380" text-anchor="middle" fill="#392c20" font-size="18" font-family="monospace">CONTACT · 4 HOLES · LEFT EDGE INTACT</text>' : ""}`,
        `${door("basement", 151, 164, 130, 343, "STAIRS", "#515d53")}
          ${door("vault", 960, 150, 165, 358, "VAULT", "#57504d", open, RoomArt.consume("vault-leaf"))}
          <g id="v_cans">
            <path d="M857 421h91v14H857Z" fill="#5b5544" stroke="#302a24" stroke-width="4"/>
            ${[873, 901, 929].map((x, i) => `<ellipse cx="${x}" cy="${416 - i * 2}" rx="14" ry="8" fill="#5d685e" stroke="#333b34" stroke-width="3"/>`).join("")}
          </g>
          <g id="v_returncircuit">
            <path d="M892 336v32q0 8 9 8h39q10 0 10 10v49" fill="none" stroke="#292d27" stroke-width="5"/>
            <rect x="872" y="217" width="69" height="120" rx="4" fill="#272b26" opacity=".75"/>
            <rect x="869" y="213" width="69" height="120" rx="4" fill="#4e554a" stroke="#272c25" stroke-width="3"/>
            <path d="M873 217h60" stroke="#8d8d75" opacity=".68"/>
            <rect x="878" y="228" width="51" height="38" rx="2" fill="#303a31" stroke="#756e56"/>
            <text x="903.5" y="243" fill="#dbbf93" text-anchor="middle" font-family="monospace" font-size="9">RETURN</text>
            <path d="M885 252h37" stroke="#82775a" opacity=".72"/>
            <path d="M884 279h37m-37 17h37m-37 17h37" stroke="#323c31" stroke-width="2"/>
            ${[886, 904, 921].map((x, i) => `<circle cx="${x}" cy="${276 + i * 16}" r="4" fill="${returnLight}" stroke="#2b2b22"/>`).join("")}
            <path d="M878 326h52" stroke="#252c25" stroke-width="2"/>
          </g>`,
        `<g id="v_diagnostic">
          <path d="M302 503h134l19 13H285Z" fill="#665542" stroke="#241e17" stroke-width="4"/>
          <path d="M307 516h9v42h-9Zm111 0h9v42h-9Z" fill="#534436"/>
          <path d="M305 451h116l16 20v36H305Z" fill="#363e35" stroke="#242821" stroke-width="4"/>
          <path d="M315 456h91l12 15H315Z" fill="#746653"/>
          <rect x="315" y="477" width="108" height="20" fill="#212922" stroke="#625847"/>
          <text x="369" y="491" text-anchor="middle" fill="#d6c49e" font-size="11" font-family="monospace">SIGNAL TEST</text>
          <circle cx="418" cy="464" r="4" fill="${State.flag("signalRunComplete") ? "#9dc2a3" : "#cfa178"}"/>
        </g>
        <g id="v_selector">
          <ellipse cx="588" cy="660" rx="237" ry="24" fill="#181b17" opacity=".73"/>
          <path d="M423 591h386l-17 24H436Z" fill="#6b5a45" stroke="#221b14" stroke-width="6"/>
          <path d="M457 614v42m319-42v42" stroke="#514435" stroke-width="15"/>
          <path d="M473 495l60-62h178l64 62v98H473Z" fill="#434a42" stroke="#191a16" stroke-width="8"/>
          <path d="M477 509h294" stroke="#89917b" stroke-width="2"/>
          <circle cx="572" cy="483" r="37" fill="#242822" stroke="#a29170" stroke-width="6"/>
          <circle cx="657" cy="480" r="27" fill="#252823" stroke="#a29170" stroke-width="5"/>
          <path d="M570 467v31m-15-15h31m70-15v24m-12-12h24" stroke="#888270" stroke-width="4"/>
          ${slotCenters.map((x, index) => `<g id="v_selector-${index + 1}" font-family="monospace" text-anchor="middle">
            <rect x="${x - 38}" y="518" width="76" height="42" rx="4" fill="${open ? "#8d7350" : "#252d26"}" stroke="#a29776" stroke-width="2"/>
            <text x="${x}" y="535" fill="#bbad8b" font-size="10">${index + 1}</text>
            <text x="${x}" y="552" fill="#efe2c1" font-size="16">${order[index]}</text></g>`).join("")}
          <g id="v_selector-run"><rect x="560" y="566" width="128" height="22" rx="4" fill="${open ? "#65774d" : "#735040"}" stroke="#b49f7c"/>
            <text x="624" y="582" font-size="13" text-anchor="middle" fill="#f3dfb9" font-family="monospace">${open ? "SHUTTER OPEN" : "RUN"}</text></g>
          <path d="M717 442L825 303M698 430l80-141" stroke="#ebc28a" opacity=".25" stroke-width="2"/>
        </g>
        ${Survey.enabled() ? SurveyFilm.timingArt() : ""}
        ${CampaignWing.boothArt()}${BlankTrackArt.boothArt()}`,
        [["basement",147,159,138,345,"Return to the Basement"], ["vault",957,150,170,338,open ? "Enter the Negative Vault" : "The locked vault shutter"], ["selector",486,427,275,85,"Read the frame selector plate"], ["cans",853,401,96,35,"Inspect the dated reel cans"], ["diagnostic",299,442,146,88,Survey.enabled() ? "Run the Signal Test" : "Run the optional Signal Test"], ["returncircuit",856,202,94,146,"Run the Return Circuit"],
          ...(open ? [] : [...slotCenters.map((x, index) => [`selector-${index + 1}`, x - 41, 513, 82, 50, `Turn frame slot ${index + 1}. ${order[index]}`]), ["selector-run", 550, 564, 148, 31, "Run the loaded frames"]]),
          ...(Survey.enabled() ? SurveyFilm.timingSpots() : []), ...CampaignWing.boothSpots(), ...BlankTrackArt.boothSpots()], hs);
    },
    warmvestibule:WarmRoom.vestibule,
    warmyard:WarmRoom.yard,
    warmroom:WarmRoom.workroom,
    warmrecess:WarmRoom.recess,
    vault(hs) {
      const survey = Survey.enabled();
      const mounted = survey ? SurveyFilm.mountedId() : null;
      const holders = film.map((strip, index) => ({ strip, x: (survey ? 546 : 515) + index * (survey ? 153 : 158) }));
      return scene({ wall: "#67504d", dark: "#332725", side: "#392a29", floor: "#463631", light: "#d99170" },
        `<path d="M334 121H1114V488H334Z" fill="#3c3533" stroke="#302827" stroke-width="13"/>
        <path d="M340 216H1111M340 316H1111M340 416H1111" stroke="#73605b" stroke-width="10"/>
        ${[194, 292, 392].flatMap((y, row) => Array.from({ length: 9 }, (_, i) => `<g transform="translate(${352 + i * 82} ${y - (i % 2) * 7})"><rect width="69" height="24" rx="3" fill="${["#786d60", "#615850", "#92745c"][(i + row) % 3]}"/><rect x="7" y="8" width="29" height="8" fill="#bcb197" opacity=".57"/></g>`)).join("")}
        ${sceneLamp("vault-pendant",722,130,283,"#5f4541")}`,
        `${door("projection", 151, 173, 133, 332, "BOOTH", "#694f48")}
        ${WarmRoom.entry()}
        <g id="v_ledger">
          <path d="M382 386h100v100H382Z" fill="#b0947b" stroke="#472f25" stroke-width="5"/>
          <path d="M401 412h64m-64 16h60m-60 16h62m-62 16h45" stroke="#71584a" stroke-width="2"/>
          <path d="M415 377h39v18h-39Z" fill="#6f6157"/>
        </g>`,
        `<path d="M493 524h506l62 42v57H458v-57Z" fill="#4f3c31" stroke="#1e1815" stroke-width="7"/>
        <path d="M475 570h570v39H475Z" fill="#a68269" opacity=".3"/>
        <path d="M485 623v41m530-41v41" stroke="#352d28" stroke-width="14"/>
        <path d="M498 545L548 470H953l48 75Z" fill="#b99881" stroke="#675246" stroke-width="6"/>
        ${holders.map(({ strip, x }) => `<g id="v_${strip.id}">${survey
          ? `<g transform="translate(${x} 452)">
            <path d="M0 0h126v69H0Z" fill="#796253" stroke="#48362c" stroke-width="3"/>
            ${mounted === strip.id ? '<path d="M12 9h103v44H12Z" fill="#43352e" stroke="#aa8967" stroke-dasharray="3 3"/><text x="63" y="35" text-anchor="middle" fill="#d9bf99" font-size="10" font-family="monospace">ON THE GLASS</text>' : `<g transform="translate(10 5) scale(.73 .62)">${filmArt(strip)}</g>`}
            <text x="63" y="64" text-anchor="middle" fill="#ecd1ac" font-size="11" font-family="Georgia">${strip.title}</text></g>`
          : filmArt(strip, x, 473)}</g>`).join("")}
        ${survey ? SurveyFilm.loupeArt() : ""}
        ${State.flag("annexProof") ? '<path d="M753 382l21 39-68 37-16-41Z" fill="#d6ae90" stroke="#856453" stroke-width="3"/>' : ""}`,
        [["projection",146,167,142,340,"Return to the Projection Booth"], ["ledger",376,375,111,111,"Read the duplicate log"],
          ...holders.map(({ strip, x }) => [strip.id, x, survey ? 448 : 471, survey ? 127 : 149, survey ? 74 : 85,
            `${survey ? "Mount" : "Inspect"} the ${strip.title.toLowerCase()}`]),
          ...(survey ? SurveyFilm.loupeSpots() : []), ...WarmRoom.entries()], hs);
    },
  };

  function floorPlan() {
    const current = State.get().room;
    const canMapTramSteps = LanternCut.complete() || current === "tramsteps";
    const floors = {
      Outside: ["porch"],
      "Ground floor": ["hallway", "kitchen", "diningroom", "servicepassage"],
      Upstairs: ["landing", "gallery", "study", "childroom", "frontbedroom", "westbedroom", "linenroom", "conservatory", "bathroom", "attic"],
      Basement: ["basement", "projection", "vault", "memory"],
    };
    if (RainBench.available()) floors.Outside.push("rainbench");
    floors.Outside.push(...WaitingRoom.listed());
    floors.Outside.push(...ChalkYard.listed(),...StoneStayedRoom.listed(),...GreenSillRoom.listed(),...EmptyCotRoom.listed(),...ColdHandoffRoom.listed(),...FalseMeridianRoom.listed(),...SurveyUnderprintRoom.listed(),...ErasedFootwayRoom.listed(),...DryingPassageRoom.listed(),...UnplayedNoteRoom.listed(),...BorrowedOutlineRoom.listed(),...CountercopyRoom.listed(),...SecondHeadcountRoom.listed(),...NarrowCargoRoom.listed(),...SpeakingTubeRoom.listed(),...ThirdLandingRoom.listed(),...StitchedPlanRoom.listed(),...BlindPassageRoom.listed(),...DutyGearRoom.listed(),...LowerCisternRoom.listed(),...SiltNurseryRoom.listed());
    if (LanternCut.available() || LanternCut.active()) floors.Outside.push("lanterncut","waitingroom", ...(canMapTramSteps ? ["tramsteps"] : []));
    if (DispatchCage.available()) floors.Upstairs.push("dispatchcage");
    floors.Upstairs.push(...SplitTallyRoom.listed(),...LandingMeasureRoom.listed(),...WindowLedgerRoom.listed(),...MovingPointRoom.listed());
    floors.Upstairs.push(...MarginRoom.listed(),...DocketRoom.listed(),...LowShelfRoom.listed(),...LouverRoom.listed(),...RepairWing.listed(),...ReliefWing.listed());
    if (SluiceEscape.available()) floors.Basement.push("sluice");
    if (NightRoster.available()) floors.Upstairs.push("nightroster");
    if (SurveyHandoff.available()) floors.Upstairs.push("handoff");
    floors.Basement.push(...UnfiredPlateRoom.listed(),...ShiftDummyRoom.listed(),...OrchardRunoffRoom.listed());
    if (OfficeGallery.available()) floors.Upstairs.push("officegallery",...PressureArchive.roomName(),...CornerDepositionRoom.listed(),...WitnessLiningRoom.listed(),...DryStairWitnessRoom.listed(),...FootstepWitnessRoom.listed());
    if (StillLifeWorkshop.available() || StillLifeWorkshop.owns(State.get().room)) floors.Upstairs.push("stillworkshop");
    floors.Upstairs.push(...WeightRoom.listed(),...PumpRoom.listed(),...CorkRoom.listed(),...HoistRoom.listed(),...ColdStrokeRoom.listed(),...BreathRoom.listed(),...BlindRoom.listed(),...NellRoom.listed(),...LintelRoom.listed(),...ProcessionRoom.listed(),...BellRoom.listed(),...RainRoom.listed(),...ButtonLedgerRoom.listed(),...HemExchangeRoom.listed(),...TideCabinetRoom.listed(),...UnheardFloorRoom.listed(),...DressersDoubleRoom.listed(),...GlassSidingRoom.listed(),...DressingLoftRoom.listed(),...SceneryDockRoom.listed(),...FlyLoftRoom.listed(),...AudienceGalleryRoom.listed(),...PrompterPitRoom.listed(),...GhostApronRoom.listed(),...QuietMaskRoom.listed(),...HushedUsherRoom.listed(),...UnclaimedRow.listed(),...TransomRoom.listed(),...StilledReelRoom.listed(),...BacklitAlibiRoom.listed(),...TensionShelfRoom.listed(),...TetherRoom.listed(),...ClaimRoom.listed(),...LongWardRoom.listed(),...WitnessRoom.listed(),...HandoffRoom.listed(),...EchoJointRoom.listed(),...ApertureRoom.listed(),...CallerRoom.listed(),...PrintmakerRoom.listed(),...FixedLandingRoom.listed(),...BlindIntervalRoom.listed(),...ThirdFootfallRoom.listed());
    floors.Basement.push(...QuietCircuitRoom.listed());
    floors.Upstairs.push(...FalseRookeryRoom.listed(),...NameSidingRoom.listed(),...SecondShadowRoom.listed(),...LevelTableRoom.listed(),...PinPocketRoom.listed(),...CoatShadeRoom.listed(),...ReturnShuntRoom.listed());
    if (StreetIndex.available()) floors.Upstairs.push("streetindex");
    floors.Upstairs.push(...NeighbourRoom.listed(),...ShutWindRoom.listed());
    if (Refuge.available()) floors.Upstairs.push("refugeloft", "refugewalk");
    floors.Upstairs.push(...HeldStoolRoom.listed());
    floors["Ground floor"].push(...SoftLandingRoom.listed());
    floors.Upstairs.push(...ColdGlassRoom.listed(),...TwoTinesRoom.listed(),...CountervoiceRoom.listed(),...CreasedAddressRoom.listed(),...ReceivingTurntableRoom.listed(),...ReceivingWitnessTapeRoom.listed());
    if (WashReceipt.canVisit() || WashReceipt.active()) floors["Ground floor"].push("stockpantry", "stockwash",...ReturnedServingsRoom.listed());
    floors["Ground floor"].push(...UnderpaintRoom.listed(),...KeeperBoltRoom.listed(),...UnderShelfRoom.listed(),...BorrowedMinuteRoom.listed(),...EmptyShiftRoom.listed());
    if (MinuteCarrier.available()) floors.Basement.push("minuterack","minutegantry",
      ...(MinuteCarrier.phase()==="through"?["minutemouth"]:[]));
    floors.Basement.push(...OffsetRoom.listed(),...WarmRoom.listed());
    if (FoldStair.available()) floors.Basement.push("foldcourt","foldrelay",
      ...(FoldStair.mode()==="paper"?["foldlobby"]:FoldStair.mode()==="open"?["foldstair"]:[]));
    if (BlankTrack.showEntry() || BlankTrack.active()) floors.Basement.push("trackload","trackpoints",...(BlankTrack.crossed()?["trackreceive"]:[]));
    if (CollectorRun.active()) floors.Upstairs.push("collectorpassage", "collectorstair");
    const label = room => room === "memory" && !State.flag("finalOpen") ? "Sealed room" : ROOM_CONFIG[room].name;
    const chimeRooms=ChimeRoom.listed();
    if(chimeRooms.length)floors["Ground floor"].push(...chimeRooms);
    const blocked = {
      childroom: State.flag("roomDeleted_child") && "door missing",
      basement: !State.flag("basementUnlocked") && "hatch locked",
      projection: OperatorTrail.pending() ? "dispatch pending" : !State.flag("basementPower") && "needs power",
      vault: !State.flag("annexVaultOpen") && "shutter closed",
      westbedroom: !State.flag("portraitSorted") && "door repeats",
    };
    const exitLabel = room => blocked[room] ? `${label(room)} (${blocked[room]})` : label(room);
    return `<details class="house-plan">
      <summary>Floor plan · ${Object.values(floors).flat().length} locations</summary>
      ${Object.entries(floors).map(([floor, ids]) => `<h4>${floor}</h4><ul>${ids.map(room => {
        const exits = HOUSE_GRAPH[room].filter(exit => {
          if ((room === "projection" && exit === "study") || (room === "study" && exit === "projection")) return CampaignWing.shortcut();
          if (exit === "collectorpassage" || exit === "collectorstair") return CollectorRun.active();
          if (exit === "streetindex") return StreetIndex.available();
          if (UnderShelfRoom.owns(room) || UnderShelfRoom.owns(exit)) return UnderShelfRoom.linked(room,exit);
          if (EmptyShiftRoom.owns(room)||EmptyShiftRoom.owns(exit)) return EmptyShiftRoom.linked(room,exit);
          if (BorrowedMinuteRoom.owns(room)||BorrowedMinuteRoom.owns(exit)) return BorrowedMinuteRoom.linked(room,exit);
          if (KeeperBoltRoom.owns(room) || KeeperBoltRoom.owns(exit)) return KeeperBoltRoom.linked(room,exit);
          if (UnderpaintRoom.owns(room) || UnderpaintRoom.owns(exit)) return UnderpaintRoom.linked(room,exit);
          if (ReceivingWitnessTapeRoom.owns(room)||ReceivingWitnessTapeRoom.owns(exit))return ReceivingWitnessTapeRoom.linked(room,exit);
          if (ReceivingTurntableRoom.owns(room)||ReceivingTurntableRoom.owns(exit))return ReceivingTurntableRoom.linked(room,exit);
          if (CreasedAddressRoom.owns(room)||CreasedAddressRoom.owns(exit))return CreasedAddressRoom.linked(room,exit);
          if (CountervoiceRoom.owns(room)||CountervoiceRoom.owns(exit))return CountervoiceRoom.linked(room,exit);
          if (TwoTinesRoom.owns(room)||TwoTinesRoom.owns(exit))return TwoTinesRoom.linked(room,exit);
          if (ColdGlassRoom.owns(room)||ColdGlassRoom.owns(exit))return ColdGlassRoom.linked(room,exit);
          if (ReturnedServingsRoom.owns(room)||ReturnedServingsRoom.owns(exit))return ReturnedServingsRoom.linked(room,exit);
          if (WashReceipt.owns(room) || WashReceipt.owns(exit)) return WashReceipt.linked(room,exit);
          if (MinuteCarrier.owns(room) || MinuteCarrier.owns(exit)) return MinuteCarrier.linked(room,exit);
          if (WaitingRoom.owns(room)||WaitingRoom.owns(exit)) return WaitingRoom.linked(room,exit);
          if (WarmRoom.owns(room)||WarmRoom.owns(exit)) return WarmRoom.linked(room,exit);
          if (OffsetRoom.owns(room) || OffsetRoom.owns(exit)) return OffsetRoom.linked(room,exit);
          if (FoldStair.owns(room) || FoldStair.owns(exit)) return FoldStair.linked(room,exit);
          if (exit === "trackload" || exit === "trackpoints") return BlankTrack.showEntry() || BlankTrack.active();
          if (exit === "trackreceive") return BlankTrack.crossed();
          if (room === "trackreceive" && exit === "projection") return BlankTrack.done();
          if(FootstepWitnessRoom.owns(room)||FootstepWitnessRoom.owns(exit))return FootstepWitnessRoom.link(room,exit);
          if(SoftLandingRoom.owns(room)||SoftLandingRoom.owns(exit))return SoftLandingRoom.link(room,exit);
          if(HeldStoolRoom.owns(room)||HeldStoolRoom.owns(exit))return HeldStoolRoom.linked(room,exit);
          if (exit === "refugeloft" || exit === "refugewalk") return Refuge.available();
          if (room === "refugewalk" && exit === "westbedroom") return Refuge.has("lifted");
          if(FlyLoftRoom.own(room)||FlyLoftRoom.own(exit))return FlyLoftRoom.linked(room,exit);
          if(SceneryDockRoom.own(room)||SceneryDockRoom.own(exit))return SceneryDockRoom.linked(room,exit);
          if(WindowLedgerRoom.own(room)||WindowLedgerRoom.own(exit)) return WindowLedgerRoom.linked(room,exit);
          if(LandingMeasureRoom.own(room)||LandingMeasureRoom.own(exit)) return LandingMeasureRoom.link(room,exit);
          if(SplitTallyRoom.owns(room)||SplitTallyRoom.owns(exit)) return SplitTallyRoom.linked(room,exit);
          if(DressingLoftRoom.own(room)||DressingLoftRoom.own(exit))return DressingLoftRoom.linked(room,exit);
          if (GlassSidingRoom.owns(room)||GlassSidingRoom.owns(exit)) return GlassSidingRoom.linked(room,exit);
          if (DressersDoubleRoom.owns(room)||DressersDoubleRoom.owns(exit)) return DressersDoubleRoom.linked(room,exit);
          if (ShutWindRoom.owns(room)||ShutWindRoom.owns(exit)) return ShutWindRoom.linked(room,exit);
          if (NeighbourRoom.owns(room)||NeighbourRoom.owns(exit)) return NeighbourRoom.linked(room,exit);
          if (SiltNurseryRoom.owns(room)||SiltNurseryRoom.owns(exit)) return SiltNurseryRoom.linked(room,exit);
          if (LowerCisternRoom.owns(room)||LowerCisternRoom.owns(exit)) return LowerCisternRoom.linked(room,exit);
          if (WaitingPlatformRoom.own(room)||WaitingPlatformRoom.own(exit)) return WaitingPlatformRoom.linked(room,exit);
          if (RainLaneRoom.own(room)||RainLaneRoom.own(exit)) return RainLaneRoom.linked(room,exit);
          if (PaintedStreetRoom.own(room)||PaintedStreetRoom.own(exit)) return PaintedStreetRoom.linked(room,exit);
          if (ReleaseCageRoom.own(room)||ReleaseCageRoom.own(exit)) return ReleaseCageRoom.linked(room,exit);
          if (WaxWitnessRoom.own(room)||WaxWitnessRoom.own(exit)) return WaxWitnessRoom.linked(room,exit);
          if (BlindPassageRoom.owns(room)||BlindPassageRoom.owns(exit)) return BlindPassageRoom.linked(room,exit);
          if (StitchedPlanRoom.owns(room)||StitchedPlanRoom.owns(exit)) return StitchedPlanRoom.linked(room,exit);
          if (ThirdLandingRoom.owns(room)||ThirdLandingRoom.owns(exit)) return ThirdLandingRoom.linked(room,exit);
          if (SpeakingTubeRoom.owns(room)||SpeakingTubeRoom.owns(exit)) return SpeakingTubeRoom.linked(room,exit);
          if (NarrowCargoRoom.owns(room)||NarrowCargoRoom.owns(exit)) return NarrowCargoRoom.linked(room,exit);
          if (SecondHeadcountRoom.owns(room)||SecondHeadcountRoom.owns(exit)) return SecondHeadcountRoom.linked(room,exit);
          if (CountercopyRoom.owns(room)||CountercopyRoom.owns(exit)) return CountercopyRoom.linked(room,exit);
          if (DutyGearRoom.owns(room)||DutyGearRoom.owns(exit)) return DutyGearRoom.linked(room,exit);
          if (BorrowedOutlineRoom.owns(room)||BorrowedOutlineRoom.owns(exit)) return BorrowedOutlineRoom.linked(room,exit);
          if (UnplayedNoteRoom.owns(room)||UnplayedNoteRoom.owns(exit)) return UnplayedNoteRoom.linked(room,exit);
          if (DryingPassageRoom.owns(room)||DryingPassageRoom.owns(exit)) return DryingPassageRoom.linked(room,exit);
          if (ErasedFootwayRoom.owns(room)||ErasedFootwayRoom.owns(exit)) return ErasedFootwayRoom.linked(room,exit);
          if (SurveyUnderprintRoom.owns(room)||SurveyUnderprintRoom.owns(exit)) return SurveyUnderprintRoom.linked(room,exit);
          if (FalseMeridianRoom.owns(room)||FalseMeridianRoom.owns(exit)) return FalseMeridianRoom.linked(room,exit);
          if(ColdHandoffRoom.own(room)||ColdHandoffRoom.own(exit))return ColdHandoffRoom.linked(room,exit);
          if (EmptyCotRoom.owns(room)||EmptyCotRoom.owns(exit)) return EmptyCotRoom.linked(room,exit);
          if (GreenSillRoom.owns(room)||GreenSillRoom.owns(exit)) return GreenSillRoom.linked(room,exit);
          if(StoneStayedRoom.owns(room)||StoneStayedRoom.owns(exit))return StoneStayedRoom.linked(room,exit);
          if (ChalkYard.owns(room)||ChalkYard.owns(exit)) return ChalkYard.linked(room,exit);
          if (RainBench.owns(room)||RainBench.owns(exit)) return RainBench.linked(room,exit);
          if (exit === "lanterncut") return LanternCut.available() || LanternCut.active();
          if (exit === "tramsteps") return canMapTramSteps;
          if (DryStairWitnessRoom.owns(room)||DryStairWitnessRoom.owns(exit))return DryStairWitnessRoom.linked(room,exit);
          if (WitnessLiningRoom.owns(room)||WitnessLiningRoom.owns(exit)) return WitnessLiningRoom.linked(room,exit);
          if (CornerDepositionRoom.owns(room)||CornerDepositionRoom.owns(exit)) return CornerDepositionRoom.linked(room,exit);
          if (OrchardRunoffRoom.owns(room)||OrchardRunoffRoom.owns(exit)) return OrchardRunoffRoom.linked(room,exit);
          if (ShiftDummyRoom.owns(room)||ShiftDummyRoom.owns(exit)) return ShiftDummyRoom.linked(room,exit);
          if (UnfiredPlateRoom.owns(room)||UnfiredPlateRoom.owns(exit)) return UnfiredPlateRoom.linked(room,exit);
          if (room === "handoff" && exit === "basement") return SurveyHandoff.done();
          if (exit === "handoff") return room === "basement" ? SurveyHandoff.done() : SurveyHandoff.available();
          if (StillLifeWorkshop.owns(exit) || StillLifeWorkshop.owns(room)) return StillLifeWorkshop.linked(room,exit);
          if (exit === "impressionarchive" || room === "impressionarchive") return PressureArchive.hereLink(room,exit);
          if (exit === "officegallery") return OfficeGallery.available();
          if (ChimeRoom.owns(room) || ChimeRoom.owns(exit)) return ChimeRoom.linked(room,exit);
          if (ReliefWing.owns(room) || ReliefWing.owns(exit)) return ReliefWing.linked(room,exit);
          if (RepairWing.owns(room) || RepairWing.owns(exit)) return RepairWing.linked(room,exit);
          if (LouverRoom.owns(room) || LouverRoom.owns(exit)) return LouverRoom.linked(room,exit);
          if(LowShelfRoom.own(room)||LowShelfRoom.own(exit))return LowShelfRoom.linked(room,exit);
          if (DocketRoom.owns(room) || DocketRoom.owns(exit)) return DocketRoom.linked(room,exit);
          if (MarginRoom.owns(room) || MarginRoom.owns(exit)) return MarginRoom.linked(room,exit);
          if (CoatShadeRoom.owns(room)||CoatShadeRoom.owns(exit)) return CoatShadeRoom.linked(room,exit);
          if (PinPocketRoom.owns(room)||PinPocketRoom.owns(exit)) return PinPocketRoom.linked(room,exit);
          if (LevelTableRoom.owns(room)||LevelTableRoom.owns(exit)) return LevelTableRoom.linked(room,exit);
          if (SecondShadowRoom.owns(room)||SecondShadowRoom.owns(exit)) return SecondShadowRoom.linked(room,exit);
          if (NameSidingRoom.owns(room)||NameSidingRoom.owns(exit)) return NameSidingRoom.link(room,exit);
          if (FalseRookeryRoom.owns(room)||FalseRookeryRoom.owns(exit)) return FalseRookeryRoom.link(room,exit);
          if (QuietCircuitRoom.owns(room)||QuietCircuitRoom.owns(exit)) return QuietCircuitRoom.linked(room,exit);
          if (ThirdFootfallRoom.owns(room)||ThirdFootfallRoom.owns(exit)) return ThirdFootfallRoom.linked(room,exit);
          if (BlindIntervalRoom.owns(room)||BlindIntervalRoom.owns(exit)) return BlindIntervalRoom.linked(room,exit);
          if (FixedLandingRoom.owns(room)||FixedLandingRoom.owns(exit)) return FixedLandingRoom.linked(room,exit);
          if (PrintmakerRoom.owns(room) || PrintmakerRoom.owns(exit)) return PrintmakerRoom.linked(room,exit);
          if (CallerRoom.owns(room) || CallerRoom.owns(exit)) return CallerRoom.linked(room,exit);
          if (ApertureRoom.owns(room) || ApertureRoom.owns(exit)) return ApertureRoom.linked(room,exit);
          if (EchoJointRoom.owns(room) || EchoJointRoom.owns(exit)) return EchoJointRoom.linked(room,exit);
          if (HandoffRoom.owns(room) || HandoffRoom.owns(exit)) return HandoffRoom.linked(room,exit);
          if (WitnessRoom.owns(room) || WitnessRoom.owns(exit)) return WitnessRoom.linked(room,exit);
          if (ReturnShuntRoom.owns(room) || ReturnShuntRoom.owns(exit)) return ReturnShuntRoom.linked(room,exit);
          if (LongWardRoom.owns(room) || LongWardRoom.owns(exit)) return LongWardRoom.linked(room,exit);
          if (room===ClaimRoom.room || exit===ClaimRoom.room) return ClaimRoom.links(room,exit);
          if (TetherRoom.owns(room) || TetherRoom.owns(exit)) return TetherRoom.linked(room,exit);
          if (TensionShelfRoom.owns(room)||TensionShelfRoom.owns(exit)) return TensionShelfRoom.linked(room,exit);
          if (BacklitAlibiRoom.owns(room)||BacklitAlibiRoom.owns(exit)) return BacklitAlibiRoom.linked(room,exit);
          if (StilledReelRoom.owns(room) || StilledReelRoom.owns(exit)) return StilledReelRoom.linked(room,exit);
          if (TransomRoom.owns(room) || TransomRoom.owns(exit)) return TransomRoom.linked(room,exit);
          if (UnheardFloorRoom.owns(room) || UnheardFloorRoom.owns(exit)) return UnheardFloorRoom.linked(room,exit);
          if (TideCabinetRoom.owns(room) || TideCabinetRoom.owns(exit)) return TideCabinetRoom.linked(room,exit);
          if (HemExchangeRoom.owns(room) || HemExchangeRoom.owns(exit)) return HemExchangeRoom.linked(room,exit);
          if (ButtonLedgerRoom.owns(room) || ButtonLedgerRoom.owns(exit)) return ButtonLedgerRoom.linked(room,exit);
          if (RainRoom.owns(room) || RainRoom.owns(exit)) return RainRoom.linked(room,exit);
          if (BellRoom.owns(room) || BellRoom.owns(exit)) return BellRoom.linked(room,exit);
          if (ProcessionRoom.owns(room) || ProcessionRoom.owns(exit)) return ProcessionRoom.linked(room,exit);
          if (LintelRoom.owns(room) || LintelRoom.owns(exit)) return LintelRoom.linked(room,exit);
          if (NellRoom.owns(room) || NellRoom.owns(exit)) return NellRoom.linked(room,exit);
          if (BlindRoom.owns(room) || BlindRoom.owns(exit)) return BlindRoom.linked(room,exit);
          if (BreathRoom.owns(room) || BreathRoom.owns(exit)) return BreathRoom.linked(room,exit);
          if(MovingPointRoom.owns(room)||MovingPointRoom.owns(exit))return MovingPointRoom.linked(room,exit);
          if(ColdStrokeRoom.owns(room)||ColdStrokeRoom.owns(exit))return ColdStrokeRoom.link(room,exit);
          if (HoistRoom.owns(room) || HoistRoom.owns(exit)) return HoistRoom.linked(room,exit);
          if (CorkRoom.owns(room) || CorkRoom.owns(exit)) return CorkRoom.linked(room,exit);
          if (PumpRoom.owns(room) || PumpRoom.owns(exit)) return PumpRoom.linked(room,exit);
          if (WeightRoom.owns(room) || WeightRoom.owns(exit)) return WeightRoom.linked(room,exit);
          if (exit === "nightroster") return NightRoster.available();
          if (exit === "sluice") return SluiceEscape.available() && (room !== "porch" || SluiceEscape.done());
          if (room === "sluice" && exit === "porch") return SluiceEscape.done();
          if (exit === "dispatchcage") return DispatchCage.available() && (room !== "hallway" || DispatchCage.done());
          return room !== "dispatchcage" || exit !== "hallway" || DispatchCage.done();
        }).map(exitLabel).join(" · ");
        const here = room === current ? ' aria-current="location"' : "";
        return `<li${here}><strong>${label(room)}</strong>${here ? " · You are here" : ""}<span>${exits}</span></li>`;
      }).join("")}</ul>`).join("")}
    </details>`;
  }

  function journal() {
    if (!Object.values(entrances).some(entry => State.flag("visited_" + entry.dest))) return "";
    const fragments = Object.keys(clues).filter(key => State.flag("annex_" + key));
    const lead = State.flag("annexProof") ? "I kept the uncropped print stamped VACANT."
      : State.flag("annexVaultOpen") ? "Find the uncut strip in the Negative Vault. Look for four perforations and an intact left edge."
      : "Check the Service Passage and Linen Room. The frame selector is off the powered basement.";
    const returnNote = State.flag("signalReturnComplete") ? "The contact frame reached the splice through the Return Circuit."
      : BlankTrack.pending() ? "Use the Loading Bay passage to put the original on the cold rail."
      : State.flag("signalRunComplete") && State.flag("annexProof") && !State.flag("finalOpen")
        ? "The right-hand console in the Projection Booth can send the contact frame through the Return Circuit." : "";
    return `${DispatchCage.done() ? '<section class="investigation-journal"><h3>First dispatch</h3><p>Mara’s carbon preserved gate 17 before the test impression. The room behind the Linen press now opens into the Hallway.</p></section>' : ""}
      <section class="investigation-journal"><h3>The cut frames</h3>${fragments.map(key => `<p>${clues[key]}</p>`).join("")}<p class="dim">${lead}</p>
      ${returnNote ? `<p>${returnNote}</p>` : ""}</section>`;
  }

  function ending(kind) {
    if (!State.flag("annexProof")) return "";
    const text = kind === "remember"
      ? "In my coat I have the contact print. The full address is clear in the corner. I have a copy to hand over when the office opens."
      : "The contact print has gone white. I turn it over. The pressure of a pencil is still there, if I trace it with my thumb.";
    return `<p class="body annex-ending">${text}</p>`;
  }

  return { actions, rooms, entranceArt, entranceHotspot, openEntrance, visit, floorPlan, journal, ending,
    negatives: film, filmArt, recoverContact, serviceSteps };
})();
