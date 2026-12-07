# The Borrowed Outline

A side turn from *The Unplayed Note* leads to an illustrated lantern
dais and its stencil bay. Either way back is ordinary. The note left
here is optional and doesn't replace or gate the previous instrument,
the next room, Standard mode, or an ending requirement.

The stencil illustrates one head and one raised wrist against two
stitches. In the other room the player moves onto a real flooring slab,
can duck under the low rail and chooses which lantern to leave lit.
Head and wrist share one point-source projection, calculated from
each position on the physical screen plane. The same two sources cast
ground shadow legs; the outline is never an overlay on the room UI.
The screen itself has the scratch marks, not a code to copy or a
separate Inspect action to unlock. One lamp, posture and floor
position line up both marks. The lever releases the note; mismatches
leave all controls and routes available. No waiting or time pressure.

The repaired shadow is Etta's testimony: the office declared an
occupied room empty, so she left a way to show where she had stood.
Only the original short note opens on take. The journal preserves
the context after the return.

The Science Museum Group's
[1870 magic lantern](https://collection.sciencemuseumgroup.org.uk/objects/co3291/magic-lantern)
and
[phantasmagoria lantern](https://collection.sciencemuseumgroup.org.uk/objects/co8001421/phantasmagoria-magic-lantern)
inspired the housing and muslin staging. The art is newly authored
with previously credited House 17 materials; no collection photographs
are used. High and Medium add grain; Low retains the two actual
projected shapes, stitches, floor positions and screen frame.

Checks: `node --test tests/borrowed_outline.test.js` and
`node scripts/qa/borrowed-outline.js` against the browser test server.
The browser follows the visible stitch positions, proves two lit
lamps cannot release the latch, takes the note, and returns through
both doors on mouse/touch/keyboard. This is authored 2.5D, not a
free-walking 3D scene or a first-play duration measurement.
