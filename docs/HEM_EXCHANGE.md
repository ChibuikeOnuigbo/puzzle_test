# The Hem Exchange

An optional investigation off the Porter’s Register, after the Button
Ledger is filed. This is a playable room system, not an alternate
requirement for the Rain or Transom route.

The entry shelf holds a torn guide. In the guarded rack, compare the
jagged edges of the mounted strips with the guide. Bring the right
half back to the shelf; the joined signature enters the journal.
A capture does not take either half away. Both return aisles stay
open, even when the acoustic screen drops. That screen interrupts
sight, but it also interrupts the player’s ability to hold the keeper
with the beam. A low lintel, the return roof and the archive canopy give the player
physical cover. None is tall enough for the keeper to follow. The short
unroofed gap between the canopy and the return makes the timing matter.

The native renderer draws the same floor rectangles, solid volumes
and cloth plane used by movement and light checks. The door back to
the Porter’s Register is never locked. When WebGL is unavailable,
the mapped view uses the same evidence, route edges, save state,
capture rules, and screen. It turns the lamp toward the keeper
during a mapped move instead of asking for a simultaneous aim gesture.

The keeper’s lank, stitched silhouette is original pixel artwork
inspired by the wraith archetype in the owner-supplied Monster Forge
study; no uploaded file, source code, or sprite has been redistributed.
The displayed wall layout and torn edges are procedural House 17 art.

### Keeper frames

The native keeper uses eight view angles with four distance-driven
poses. The pose does not reset when the beam freezes it. The selected
foot, sleeve, and blood bead hold until the creature actually moves;
only the viewpoint can change its angle. The Medium and High pixel
rig adds old stitch marks, damaged wax, opposing limbs and moving
fabric. Low retains the smaller sprite and a simple mouth stain.
The room’s collision, capture range, hearing and recovery are unchanged.
No raw Monster Forge material ships.

`node scripts/qa/hem-keeper-art.js` draws all angles and phases from
the live game and checks the frame and tier boundaries. The native
Hem Exchange replay also verifies the still pose and return after
the player looks away.
