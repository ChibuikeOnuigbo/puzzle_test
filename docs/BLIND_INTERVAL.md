# The Blind Interval

An optional Full Survey chapter entered from the Night Tally after it has been
read. The original route back to the Fixed Landing still works immediately.
Standard Visit, older flags and public ending requirements are unchanged.

The press advances or rewinds a five-stop strip. The brass floor sill lines up
with the deck at an early stop, but the shutter only clears at a later stop.
The three steel braces match different recesses. Test them against the recess
etched into the mounted socket: only the matching profile can carry the raised
shutter. It then stays seated while the press rewinds and the deck comes level.
The far doorway and the stop must both be usable at the same time. No raw code,
inventory slot, expendable item, arbitrary confirmation or countdown is used.

The workers’ shelter has handprints, a worn blanket the player can touch, and
a note that explains why the space exists. Reading it adds a journal entry.
The shelter always leads back to the press and the press always leads back to
the tally, even if playback is interrupted or the player tries a wrong brace.
After crossing, the player can advance again; the route is still recoverable.
Only a settled playback stop is saved. Reduced Motion updates the same five
states without travelling frames. Accessible labels describe the same etched
profiles, elevation and latch state that the art exposes.

The industrial parts and handprints are original drawn SVG. The two upper
quality tiers reuse the repository's credited wet-stone/linen materials, with
no dependency on a third-party host; Low keeps the silhouettes and all clues.
The publisher's [Braid description](https://store.steampowered.com/app/26800/Braid/)
suggested a design principle: visibly change time while a particular object
follows a different rule. Its puzzle layouts and assets were not reused.

QA: `node --test tests/blind-interval.test.js` explores every reachable state of
all 18 distinct editions. `node scripts/qa/blind-interval.js` uses actual
browser interactions and a fixture at the existing tally. It is not a new
first-time campaign timing or a claim about human difficulty.

## Walkable version

The room-view plate opens a first-person perspective on the same saved puzzle.
A pit is actually lower than the floor on both banks. A moving deck is drawn
over it, not painted on the regular floor. At a wrong stop the shutter and
deck can be seen but cannot be crossed. A facing ray is required to operate a
press or brace. The note can be read at the bench; camera collision uses the
same footprint as the furniture. The two practical ceiling fixtures supply
warm and cooler localized light independently of the flashlight.

`tests/blind-interval-walk.test.js` checks all editions, 37,000 seeded body
moves, interaction occlusion and the moving mesh budget. The native browser
test starts from an existing valid tally fixture, then walks and uses real
controls. Both views save the same puzzle stop, brace and shelter note.
