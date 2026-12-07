# House 17 creature roster

This source audit lists **35 tracked playable threat roles**. A role is
an authored encounter in which a creature moves to pursue, intercept,
or materially change a route. Different camera modes, costumes, poses
and replays of the same encounter do not add roles. Reused visual art
can appear in different encounters with different ways to survive.
The count is not a species count or an all-route playtest. The
stationary and warning-only cases below are tracked separately.

| Role | Where the player encounters it | Count rule |
| --- | --- | --- |
| Crawler / bedroom Retriever | [Spare Bedroom and the projection grid](../js/projection-run.js) | The bedroom and projection share the crawler art family; count once. |
| Wraith fault | [Signal/Return projection grid](../js/projection-run.js) | Distinct movement and hit volume. Prints and replay images are not extra enemies. |
| Collector | [Linen Passage and Bell Stair](../js/collector-run.js) | One role across two spaces. |
| Dispatch Cage clerk | [First service circuit](../js/dispatch-cage.js) | Freezes in the lamp and contests the press. |
| Sluice guardian | [The Street Below](../js/sluice-escape.js) | The previous humanoid guard is now the scorpion; same route role, not an extra independent AI. |
| Training figure | [Blank Track](../js/blank-track.js) | Follows the dummy and can block the crossing. |
| Folding Court watcher | [Folded Stair sequence](../js/fold-stair.js) | Occupies the shifting route and can cut off a wrong crossing. |
| Living gallery watcher | [Watch Gallery](../js/office-gallery.js) | The repeating clerk film is not a second creature. |
| Copper-thread watcher | [Weighing Junction and Bell Room](../src/engine/WeightJunction.js) | The same marked entity leaves and returns. |
| Crossing watcher | [Beyond the Last Lamp](../js/lantern-cut.js) | Optional; checks the marked route and cover. |
| Porcelain searcher | [Ash Annex](../src/preview/hunt.js) | Optional real-WebGL hunt. The standalone rehearsal doll is not a campaign enemy. |
| Hound | [Cork Walk](../src/engine/CorkWalk.js) | Two original coat variants, one sound-reactive role. Holds the walk until the player breaks contact behind the crates. |
| Attendant | [The Lintel Survey](../src/engine/LintelSurvey.js) | Live searcher follows acoustic paths through the open bypass and freezes only when in view and illuminated. The original hinged skeleton evokes forms 6 and 18; this is one role and one appearance. |
| Case carrier | [Second Bell Exchange](../src/engine/BellExchangeActors.js) | An original low Imp-inspired figure follows the actual tower’s acoustic graph. A removed archive holds the actor with its exact occupied room and running search intact. One independent role. |
| Draped watcher | [Transom Watch](../src/engine/TransomActors.js) | Original eight-angle pixel figure. Close contact in the dark will drive the player back from a disturbed witness bench. The movable screen and walls block actual sight. One role, not an additional Monster Forge port. |
| Tether patrol | [Tether Court](../src/engine/TetherCourt.js) | An original floor patrol reacts to a wrong shift, stops on the lower rail and sends the exposed player back to the fixed crossing. Erasing its occupied bay preserves the actual pose, travel phase and clock. One role, not a Monster Forge port. |
| Ward ceiling figure | [The Long Ward](../src/engine/LongWard.js) | Original large silhouette seen through fixed foreground bars. Its lower patrol displaces an exposed player to the bed; real cover and a paused clock change that result. Inspired by the Giant archetype, not an exact uploaded appearance. |
| Ash Return watcher | [The Ash Return](../src/preview/ash-return.js) | Distinct from the Annex search. Follow real stone bends while holding the figure in the beam. |
| Eye watcher | [The Listening Vault](../src/preview/listening-room.js) | Finds unlit exposed players. The bell lure does not replace the beam. |
| Ear listener | [The Listening Vault](../src/preview/listening-room.js) | Independent second actor follows a footstep or distant bell. Light does not freeze it. |
| Cinder porter | [The Cinder Court](../src/preview/cinder-court.js) | Moves through a real mask-dependent lane and can reset an exposed approach. Not the stationary Stone Hoist porter. |
| Rail watcher | [Hand Signal Ward](../src/preview/hand-ward.js) | Hunts through the passing rail; a truly folded lane preserves its occupant. |
| Absent Caller | [The Absent Caller](../src/engine/AbsentCaller.js) | Follows a sound through multiple actual rooms and searches the booth when led there. |
| Docket climber | [The Hanging Docket](../src/engine/HangingDocket.js) | Travels on a high creature rail after a bad committed load. The felt return can redirect it. |
| Short crawler | [Etta’s Under-Shelf crossing](../src/engine/UnderShelf.js) | Another low-creature role: its body fits where a person cannot, and the trolley occludes its route. Not a replacement for the bedroom/Projection Crawler. |
| Unheard keeper | [The Unheard Floor](../src/engine/UnheardFloor.js) | Tracks a last known target around real walls. The player can shelter under the short lip. |
| Hem keeper | [The Hem Exchange](../src/engine/HemExchange.js) | Dry aisle and opening side change sight and sound; the watcher can hold one route while the player takes the other. |
| Reflected keeper | [The Glass Siding](../src/engine/GlassSiding.js) | Distinct pursuit built around the real two-leg reflection, with the Hem art reused. Illustrated and native modes share one role. |
| Horned relief porter | [The Empty Shift](../src/engine/EmptyShift.js) | Follows physical footfall impulses instead of sight. Its weight presses an actual shoe that releases the opposite case. |
| Ceiling strand keeper | [The Tension Shelf](../src/engine/TensionShelf.js) | Follows a real loaded thread or drops onto the exposed rail; the cloth retreat restores cover without erasing the witness. One original Forge-inspired eight-leg role. |
| Countervoice caretaker | [The conservatory](../src/engine/Countervoice.js) | Original golem-inspired active pursuit, one role. |
| Dressing Loft usher | [Nell’s Dressing Loft](../src/engine/DressingLoft.js) | One shared actor and collision system, regardless of view. |
| The Drag | [Nell’s Fly Loft](../src/engine/FlyLoftSpace.js) | An original slow shambler follows the real stairs and is held by a lit look. Shared illustrated/native role, not a raw Monster Forge port. |
| The Mouther | [Prompter’s Pit](../src/engine/PitMouther.js) | Original nine-segment low figure under local sound and torch rules. The visible sprite and movement draw on the user’s Centipede cadence, not a copied Forge appearance. One pursuit shared across cameras. |
| The Hushed Usher | [The theatre passages](../src/engine/UsherPlay.js) | Reacts to the actual bell cue and follows the connected rooms. The curtain, native view and illustrated view are one threat role. Detached drops and their prints are visual only. |

## Other creature pressure and set dressing

- [Service Court watcher](../src/engine/ServiceCourtSpatial.js): a fixed
  sightline still has a consequence. It returns an exposed player from
  the crossing; it does not run a chase or change its room.
- [Margin watcher](../src/engine/MarginOfError.js) and the
  [Returned Hem copy](../src/engine/NellPassage.js) advance in visible
  stages on committed mistakes. Both have real recovery but neither
  chases the player continuously through rooms.
- The Stone Porter changes a passage; the Breath Register copy reacts
  to committed seals. Training recordings and the standalone rehearsal
  are not independent campaign enemies.
- The Street Below rats are non-hostile cues. They move away from the
  scorpion and return as it leaves. They do not chase or damage the
  player. There is one Sluice guardian, not a rat or scorpion pack.
- The Silt Nursery's rat follows the routed gutters and can recover the
  spindle. It is a non-hostile live puzzle creature, not a pursuit role.

## Monster Forge input

The owner's provided HTML was inspected as text, not executed or committed.
It declares **12 archetypes** and produces **25 deterministic forms** in a
cyclic sequence. These are variants, not 25 different behaviors. The file
has no literal rat or scorpion archetype. Keeping these families separate
from the encounter count is necessary to track porting honestly.

| Forge archetype | Indexed variations | Adaptation status / distinct future use |
| --- | ---: | --- |
| Wraith | 1, 13, 25 | Existing projection Wraith is a related role; the three Forge variants are not individually ported. Plan noisy drift, false contact, silent drift as variants. |
| Hound | 2, 14 | Adapted as the Cork Walk’s soot and patched appearances. One authored sound-pressure role, not an exact art port or two independent enemies. |
| Ape | 3, 15 | The original Docket climber adapts the low brow and long arm rhythm. Neither source variant is an exact port. |
| Golem | 4, 16 | The original Stone Porter uses the architectural-blocker idea. Neither source variant is an exact art port; the porter is a mechanical obstacle, not a new autonomous searcher. |
| Horned | 5, 17 | The Empty Shift uses an original sound-following porter with curled horns. Neither authored source variant is an exact port. |
| Skeletal | 6, 18 | The Lintel Attendant is one original hinged-skeleton interpretation and one active role. Neither supplied variation has been reproduced as a distinct playable form. |
| Giant | 7, 19 | The Long Ward Giant is an original directional giant with foreground bars and a height-limited patrol. Neither source variant is an exact port. |
| Crawler | 8, 20 | Existing crawler is a related role; neither uploaded form is counted as an exact port. |
| Centipede | 9, 21 | Multi-joint motion informed the Sluice scorpion and the original Mouther’s phase and legs; source variants not ported. |
| Imp | 10, 22 | One original crouched, case-carrying interpretation in the Second Bell Exchange. No individual uploaded appearance was copied. |
| Zombie | 11, 23 | The Fly Loft uses an original drag gait derived from the timing idea, not either raw visual form. |
| Spider | 12, 24 | Articulated stance informed the Sluice scorpion. The Tension Shelf adds one original eight-leg ceiling keeper using the Forge stride/bob proportions; neither uploaded visual form was copied. |

Numbers are the author's generated gallery order, beginning at 1. This is
a migration ledger, not a promise that art-only variants are playable.

## The Street Below update

The Sluice is reached through the basement after Gate Negative on Full
Survey. The guardian has eight articulated-looking legs, a plated tail,
and distinct guarding, diverted, and close-strike poses in original SVG.
The old draw/cross/latch state machine still governs it. The grate renders
in front of the near body when it reaches the ladder. New damp mortar and
shell scoring help the highlights read against the dark.

The iron shoe now shows the worn rail instead of stating it by default.
Fit the loose coil by clicking the shoe with the exposed edge you observed.
Trace the separate wall plate, then operate the engraved gutter sockets
directly. Optional Help duplicates the visual evidence for accessible play.
A wrong committed route leads to the established low recess and retry.
The safe gutter still connects basement and porch; no key lock or save
requirements changed. The native first-person variant uses the same role
and route logic, not a second scorpion. Its movement, bridge and closing
grille operate in actual depth. The illustrated route remains available.

Private research: examined five additional Scorn stills for hard/soft
surface contrast and 27 one-second samples from the supplied Rise of Pico
video, 08:55–09:21. At 09:05–09:21 the creature remains grounded at the
bottom of successive rooms and responds to a carried object. The new scene
uses a resonant tool and rat movement to show the guardian has turned; it
does not copy a character, source art, layout, item, puzzle or solution.
[FM Studio walkthrough directory](https://www.forgotten-hill.com/videos/).
