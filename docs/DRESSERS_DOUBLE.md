# The Dresser’s Double

This optional Full Survey chapter follows the original tread receipt
in the Unheard Floor. Return to its landing and take the newly
exposed west-side passage. Its ordinary threshold has no new lock.
The illustrated plan and native first-person room agree on which
side of the old Tide exit it occupies. The dressing room and its two
open side rooms can always be left on foot, even with a spoiled sheet
in the tray. Standard Visit is unchanged.

In the pressure-shoe chamber, follow the lifted shoe's scratch on the
station rail. In the sorting niche, follow the dip in the carbon to a
different mark and see which edge of the catch owns the rivet. Neither
view requires an inspection dialog or a second click; the actual
scratches, rail, carbon and tab are visible on entry.

Back at the bench, find the tallest mark on the upper cam's rail and
the shallowest on the lower rail. Both follow the cam profile as the
player turns the real controls. Index the two profiles to the two
observed stations. Flip the lower cam until the rivet faces the same
way as the old catch. Turn the paper crank. The six stations pass on
the same shaft; the rollers ride their profile. The wrong setup
delivers a visibly creased sheet to the tray rather than stealing a
tool or locking a door. Pull it out and try again. The intact sheet
must be picked up separately. It records Nell’s replacement under her
own name; it does not set any other case’s flags.

Drag either cam rim clockwise or counterclockwise, or push sideways
near the axle. Release to settle at a whole notch; touch cancellation
restores the previous setting. Click or tap still advances a notch.
Focus a cam and use Left/Right to index it directly without the mouse.
The rails move while you drag. The lighting, aperture views and room
ambience stay mounted instead of resetting with each adjustment.
Each plate keeps a current-position label for assistive reading. Foreground views retain the visual hints and the retry,
including on Low. Passive views through the fitted doors omit the
station impressions, takeable copy and action targets. Continue
restores both observations, each independent setting, and the
existing tray contents. No wait, death, meter punishment or penalty
for evaluating a clue.

High and Medium reuse audited [wood and metal studies](../art/shut-wind/README.md)
and the [weathered service walls](SERVICE_INTERIORS.md); Low only paints
the forms. The [wax face](../art/dressers-double/README.md) uses original generated material under a hand-authored silhouette. The room design and art are original. Reference material
for cam-driven lifts and moving figures: [Jaquet-Droz automata, Neuchâtel
Museum of Art and History](https://www.mahn.ch/en/expositions/automates-jaquet-droz),
[Art in Motion, The Met](https://www.metmuseum.org/exhibitions/listings/2019/making-marvels-science-splendor/art-in-motion),
[Science Museum Group’s carillon
mechanism](https://collection.sciencemuseumgroup.org.uk/objects/co8414928/carillon-mechanism-carillion-mechanism)
and [the Smithsonian’s water-clock
folio](https://www.si.edu/object/folio-kitab-fi-maarifat-al-hiyal-al-handasiyya-book-knowledge-ingenious-mechanical-devices-automata%3Afsg_F1942.10).
The room-object deductions were informed by the visual staging of
[Forgotten Hill Disillusion](https://www.forgotten-hill.com/game/forgotten-hill-disillusion/),
without copying its puzzles or artwork.

`node --test tests/dressers-double.test.js tests/unheard_floor.test.js`
checks 1,000 editions, clock/roller profile agreement, no one-click
file and the physical split between the two passages.
`node scripts/qa/dressers-double.js` checks visible clues,
recovery, normal door travel and Continue in a live browser;
`--native` walks the same entrance in WebGL; `--motion` checks the spinning cam, fold and advancing paper. This is controlled
regression evidence, not a first-play duration sample.

`node scripts/qa/dresser-dials.js` tests pointer, keyboard and 360px touch
turning, cancellation, room stability and the absence of a second turn
from the browser’s compatibility click.

## Recovery audit

`npm run qa:dresser-recovery` enumerates the reachable reducer states
for all 36 editions after the original dispatch receipt. It then works
backward from the Unheard landing and from the filed record. The first
search uses **only** ordinary room traversal. The second accepts all
legal settings and tray actions. It also restores every reachable save
and separately runs 1,000 deterministic random input walks with regular
JSON round trips. [Pinned results](benchmarks/dresser-recovery-20261206.json)
cover this branch only; they are not a release-wide soft-lock claim or
human timing evidence.
