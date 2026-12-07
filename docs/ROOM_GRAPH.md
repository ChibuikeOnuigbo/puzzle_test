# HOUSE 17 — Room graph

Standard Visit has 19 playable locations, including the porch. Fresh Full Survey adds fifteen: the Dispatch Cage, The Street Below, the Night Roster, the Transfer Landing, the Street Index, the Linen Passage, the Bell Stair, the Lantern Cut, the Waiting Room, the Tram Steps, the Refuge Loft, the Balance Walk, the Loading Bay, the Points Gallery, and the Cold Tray. Mission Notes shows the floor plan, current location, and known gates. The runtime graph lives in HOUSE_GRAPH in [js/config.js](../js/config.js).

~~~mermaid
flowchart LR
  Porch <--> Hallway
  Porch <-->|optional side path after first entry| RainBench[The Rain Bench]
  RainBench <--> ChalkYard[The Chalk Yard]
  RainBench <-->|green floor hatch| GreenSill[The Green Sill]
  GreenSill <--> WashAlcove[The Wash Recess]
  GreenSill <-->|unwatched shift and a seated floor bolt| SillWitness[The Night Room]
  SillWitness <-->|filed Green Sill witness| FalseMeridian[The False Meridian]
  FalseMeridian <-->|corrected bearing filed| SurveyUnderprint[Survey Underprint]
  SurveyUnderprint <-->|original sheet recovered| ErasedFootway[The Erased Footway]
  ErasedFootway <-->|yard chain established| UnderprintStep[The Erased Step]
  UnderprintStep <-->|safe near-bank shortcut; no tally needed| ChalkYard
  SillWitness <--> DryingGallery[The Drying Gallery]
  DryingGallery <--> ServiceTurn[The Service Turn]
  DryingGallery <-->|continuous screen cover; return via entry route| BlanketDrop[The Blanket Drop]
  ServiceTurn <-->|felt on grate; return via entry route| BlanketDrop
  ChalkYard <-->|board seated on intact bearings| DryStore[The Dry Store]
  Hallway <--> Kitchen
  Kitchen <--> Dining[Dining Room / Archive]
  Dining <--> Service[Service Passage]
  Service <--> Linen[Linen Room]
  Linen <--> Back[Back Landing]
  Linen <-->|service receipt| Cage[Dispatch Cage]
  Cage <-->|first dispatch filed| Hallway
  Hallway <--> Upper[Upstairs Corridor]
  Upper <--> Back
  Upper <--> Study
  Study <--> Roster[The Night Roster]
  Roster <-->|roster and original office line filed| Transfer[The Transfer Landing]
  Transfer <-->|staff stair released| Basement
  Transfer <-->|open bay after the handoff| Index[The Street Index]
  Upper <--> Attic
  Upper <--> Spare[Spare Bedroom]
  Spare -->|erased seam · new Full Survey| LinenPass[Linen Passage]
  LinenPass <-->|grate / low duct| BellStair[Bell Stair]
  LinenPass -->|soft seam, baffle set| Upper
  BellStair -->|ladder, baffle set| Upper
  Upper <--> Front[Front Bedroom]
  Back <--> Conservatory
  Back <--> Bathroom[Small Bathroom]
  Back -. false west route .-> Front
  Back <-->|witness plates solved| West[West Bedroom]
  West <-->|bedroom returned, West cases filed| Loft[Refuge Loft]
  Loft <--> Walk[Balance Walk]
  Walk -->|cradle lifted, service stair| West
  Hallway <-->|iron key| Basement
  Basement <-->|gate negative filed| Sluice[The Street Below]
  Sluice <-->|grille secured and climbed| Porch
  Porch <-->|after the drain, before the finale| Lantern[The Lantern Cut]
  Lantern <--> Waiting[The Waiting Room]
  Lantern <-->|read flipped lantern and cross from cover| Tram[The Tram Steps]
  Basement <-->|breaker power| Booth[Projection Booth]
  Booth <-->|Ash Annex foil recovered| Study
  Booth <-->|frame selector| Vault[Negative Vault]
  Booth <-->|original frame and Signal Test| Load[Loading Bay]
  Load <--> Points[Points Gallery]
  Points <-->|dummy and original safely routed| Cold[Cold Tray]
  Cold -->|proof recorded, service steps| Booth
  Basement <-->|restoration, keypad and knock| Splice[Splice Room]
~~~

## Entry conditions

| Location | Where to enter | Gate or clue |
| --- | --- | --- |
| Porch | New Game | The note points to the key in the pot outside the lamp's reach. |
| Hallway | Porch | House key on first entry. The latch remains open on a return. |
| Kitchen | Hallway or Dining Room | Counts in shopping-list order open the study-key lockbox. The staged duplicate eventually returns the player to the hall. |
| Dining Room | Kitchen or Service Passage | The Staff door connects the service circuit. The archive appears while the spare bedroom is filed away. |
| Service Passage | Dining Room or Linen Room | The serving board supplies a frame-order clue. The stairs lead to the Linen Room. |
| Linen Room | Service Passage or Back Landing | A folded cloth hides the second frame-order clue. |
| Dispatch Cage | Linen Room or Hallway | The service receipt opens the room. Filing the dispatch opens the Hallway shortcut. Fresh Full Survey only. |
| The Street Below | Basement or Porch | Prove the gate was falsified, tune the coil to the physical gutter, cross while the follower turns away, and latch the grille. The porch grate then works in both directions. Fresh Full Survey only. |
| Beyond the Last Lamp | Open street footpath from the Porch after The Street Below | Optional fresh Full Survey branch. Compare the corrected lamp profile to the real crossing markers; cover is always available and neither Home nor the Waiting Room locks. |
| Upstairs Corridor | Hallway stairs or Back Landing | Study, attic hatch, Spare Bedroom and Front Bedroom branch from this hall. |
| Back Landing | Left bend of Upstairs Corridor or Linen Room | Three normal outlets lead to the linen stairs, bathroom and conservatory. The west door is altered until the front-bedroom puzzle is solved. |
| Study | Upstairs Corridor | The study key comes from the kitchen and opens this door immediately. Its clock pictures and tape open the notebook and establish the knock. |
| The Night Roster | Open alcove off the Study | The split time card and brass shoe fit the punch. Read the mural as the front, mirror to the back, and collect a relief roster that corroborates the office line. Fresh Full Survey only. |
| The Transfer Landing | Beyond the Night Roster alcove | Compare the reflected crease and pin dent to recover the unsigned parcel. The lift stair then connects to the basement in both directions. Fresh Full Survey only. |
| The Street Index | Open bay off the Transfer Landing after the handoff | Optional. Capture the broken panel, ring from the next room, then compare what was restored. A seized press never closes the exit. |
| Spare Bedroom | Upstairs Corridor | Architectural plans give the shelter clue. During deletion, the seam leads out after the fault passes. Archive routing and the return knock restore the doorway. |
| The Collector’s Round | Through the erased bedroom seam while the Collector searches | Temporary fresh Full Survey route. The linen screen and cabinet are refuges. The grate and duct connect the two rooms; the padded baffle permits a safe ladder or soft-seam escape. |
| Front Bedroom | Front door on the Upstairs Corridor or the altered west door on the Back Landing | One of three architectural prints lies. From a normal visit, the exit returns to the Upstairs Corridor. During a live false-route loop, the return goes to the Back Landing. |
| West Bedroom | Back Landing | Resolve the false plate to correct the west route. The Vacancy Register is a second deduction using five clocks and one cutoff. |
| The Empty Hammocks | Open passage beside the West Bedroom register after the restoration | Fresh Full Survey's contact sleeve is under the lifting cradle. Loft and Balance Walk remain connected even after a jam. The service stair opens when the cradle lifts. |
| Conservatory | Back Landing | Gramophone and a recorded pane of sky. |
| Small Bathroom | Back Landing | Sea tracing for the Dining Archive. Cabinet and cracked mirror retain their physical states. |
| Attic | Ceiling hatch in Upstairs Corridor | The closet flashlight lights the room. A dated property print gives optional evidence. |
| Basement | Hallway hatch | The physical iron key opens the hatch immediately. Power the monitors at the breaker. On fresh Full Survey, the receiver comparison needs Mara’s original dispatch, not a second permission to enter the basement. |
| Projection Booth | Basement | Restored power admits the player. Turn the selector’s three drums and pull RUN to unlock the vault. A cleared Signal Test and the contact proof energize the Return Circuit beside the vault. |
| The Blank Track | Open passage left of the Projection Booth stairs, once the original and Signal Test are complete | Fresh Full Survey must route a masked dummy past the training lamp and the original through the cold tray. The loading bay remains safe when the catch bar falls. The service steps reconnect to the Booth. |
| Negative Vault | Projection Booth | Sequence Place, Name, Door using the notes from upstairs. The intact left edge and four perforations reveal the uncropped strip. |
| Splice Room | Sealed Basement door | Return the filed bedroom, match the stopped minute and use the rhythm. Choose what to do with the master reel. |

During the Dining Archive sequence, the Staff door, stairs and Linen Room form an intact route between the archive and Back Landing. The bedroom remains absent until the tracing tray identifies its file and the player knocks through the wallpaper.

The restored bedroom opens the Transfer Book investigation on new Full Survey runs. Revisit the West Bedroom from the Back Landing. The bathroom washstand, Linen Room shelf, and Service Passage tally supply the clues for the book on the restored dining sideboard. Its dispatch clears the Projection Booth latch once the basement has power.

After the Return Circuit, read Mara Hale’s letter in the Dining Room and the witness contact on the restored Spare Bedroom plans. The Study carbon and the basement office line recorder let you reconstruct the filing error. The filed report releases the Splice Room on new Full Survey runs.

After a Full Survey dispatch, playing the master opens the return path from the Splice Room through the Basement and Hallway to the Porch. CAM 05 is on the basement floor. Both gate tags, the delivered envelope and the public plate carrier are on the porch. For sealed custody, carry the authenticated sleeve through the Hallway and Kitchen to the Window Archive drawer in the restored Dining Room.

The optional Ash Annex opens off the Projection Booth after the Return Circuit in fresh Full Survey saves. Its real-time 3D rooms participate in reversible deletion independently of the original campaign's hallways. The physical pressure foil at the end of the safe stair unlocks a lasting Booth–Study shortcut; the house never requires a new credential to use it.

## Cross-room deductions

- The recorder opens Hallway, Kitchen and Study cases in that order. Follow each report to its room and check the plate, clock or ribbon at the source before the next case.
- The receiver's second pass sends the inspector to those three rooms for calibration tags. Each camera exposes the changed prop once. Take the tags back to the receiver to align the local event times.
- The corridor closet supplies the flashlight and spare batteries. The attic’s hatch remains usable in the dark. The false kitchen’s clock displays 7:14 instead of the stopped time in the genuine room.
- The Study tape supplies a return signal. Use it on the upstairs wallpaper and the sealed basement door. Inside the trapped bedroom, wait for the footsteps to recede before using the seam.
- Entry 17 starts when the inspector chooses to stow the Study page in the satchel. After two transitions with the page stowed, recover a pen from the dining sideboard and blank paper from the Spare Bedroom plans or the archive’s NOV box. Use the pen or paper to rewrite the entry.

Standard Visit exposes 19 locations on its initial floor plan. Across modes and route phases, the room audit checks 191 registered scenes; the Full Survey floor plan shows only locations enabled by the current investigation, and inactive or deleted routes remain hidden. Its field files open at the porch door, Study lock, Spare Bedroom plans, return seam, sealed door and master reel. Mission Notes points to the corresponding tools. The archive intake ledger is available while the Dining Room is filed. The West Bedroom register, vault proof and both Projection Booth exposures are required to finish the route. [Video walkthrough and status](../game_walk/PROGRESS.md)

Before the bedroom changes on a new Full Survey, follow the Conservatory demonstration sleeve to the Study rack. The gramophone speed, needle, leader rack, capstan and tape run switch work from the room view.

## The Dresser’s Double

Full Survey: The Unheard Floor landing ↔ The Dresser’s Bench
↔ The Pressure Shoe / The Sorting Niche. The open passage appears
after the tread receipt. Neighboring views and retry states do not
change those connections. See [The Dresser’s Double](DRESSERS_DOUBLE.md).
