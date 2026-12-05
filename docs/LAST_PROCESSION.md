# The Last Procession

Nell's blackened plate establishes what happened before the public
announcement. The service gallery below it establishes where the
memorial went. In fresh Full Survey this is upstream of the unsent
report. Older saves can visit without a new requirement and Standard
Visit is unchanged.

The player collects a braided cord and iron hook, examines the
abrasion at the anchor station and the crossed or straight pulley at
the brake. Splicing makes a weighted witness line. The anchor arrow is
drawn from the loading-room side: the second diagram tells whether the
sightline reverses. Rotate between three lengths and compare both
non-color-dependent engraved notches. Then commit the rail that can
actually carry the load. Room and instrument controls work by touch,
mouse and keyboard, and both notch positions have text alternatives.

A wrong rail **or** wrong length trips the safety brake, putting the
player into a connected side station instead of a void or a reload.
The correct pull is only available while leaning down with the portals
out of view. It removes the empty platform, raises the loaded path,
and permits a real walk to the casting. The model rejects any shift
of an occupied platform, a critical object left there, or a move that
would sever the only route. Release from the protected brake to restore
the room; the physical proof stays filed. No standing waits, arbitrary
key-door step, or replay is needed.

The stationary gallery overview is rendered with a true perspective
WebGL camera, depth tested surfaces and point-sampled pixels. It has an
SVG fallback generated from the **same** room and bridge geometry. The
fallback works without GPU support and takes over on context loss without
changing a solution, the loaded orientation or the save. The overview
uses a fixed viewpoint; this is not game-wide free movement or a new Ash
Annex. Asset sources are original mesh and shaders with reused credited
CC0 plaster. No outside media or implementation was incorporated.

Research: [Rundisc's Chants of Sennaar](https://www.rundisc.io/chants-of-sennaar/)
explains puzzle deduction through observation rather than numeric
clues. A fixed wide view keeps dry ground and moved channels legible in
the reference. [Jason Roberts' GDC design
talk](https://www.gdcvault.com/play/1024960/-Gorogoa-The-Design-of)
discusses linking perspective and visual clues. The original House 17
interpretation is a weighed track, sightline inversion and a fixed safe
brake. None of the source symbols, art, layouts or solutions are reused.

Run `node --test tests/{last_procession,procession_geometry}.test.js` and
`node scripts/qa/last-procession.js` with the shared QA URL/Chromium. The
tests check 1,000 editions, both projected bridge positions, wrong
orientation and length, jammed reload, room safety/restoration, native
320/360px touch with WebGL unavailable, and the desktop GPU/context-loss
path. The entire guide separately checks report integration and the
known-answer REMEMBER ending.
