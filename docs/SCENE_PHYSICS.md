# House 17 scene physics and visibility

House 17 has two scene paths. The main rooms are illustrated 2.5D with SVG
draw order and scripted interaction. The Ash Annex uses WebGL world geometry,
a cell-level room graph, and separate movement and line-of-sight checks.
A 3D test does not certify the illustrated rooms.

| Element | World behavior | Regression check |
| --- | --- | --- |
| Doors | Match the leaf to the jamb opening. Collision is the opening and the solid frame, not the leaf's image. A hinged sign, handle, or stain moves with its leaf. A matching physical key opens and traverses one time. | Closed, partly open, fully open and reduced motion; empty survey flags with the correct key. |
| Windows | A sill, jamb, and top lintel must frame the opening. Fixed grime/sash is in front of the exterior. Attached detail follows the moving sash. An ordinary closed window is not a route. | Compare neighboring door and window bounds, glass vs exterior ordering, near/far weather. |
| Thin foreground geometry | Draw opaque solids, then submit alpha-tested actor pixels against the same depth buffer. Open air between iron slats stays open; bars in front mask the actor; bars behind do not. Transparent sprite corners write no depth. In illustrated rooms, make a separate foreground mask or group rather than assigning all furniture a larger global z-index. | Test the same actor unobstructed and behind the frame, including gaps and closed partitions. |
| Walking | Advance the creature gait only from displacement that passed collision. Camera turn changes the viewing angle, not actor heading. Feet and shadow share the actor's floor position. | Stable heading when stationary; distinct walking and pursuing run poses; no animation clock advance while paused. |
| Light | The WebGL lamp cone samples distance and angle per fragment from an offset near the viewer, not from interpolated vertex angles. Its footprint follows the view through the same depth-tested scene. It does not make thin solid objects transparent. Logic and rendered brightness are different signals. | Check a large wall and floor, turn across a doorway, view the actor both in and out of the beam. |
| Deleted room | Deleting a room removes both its visible geometry and walkable destination. Suspend its occupant without teleporting it into another room; resume it on restore. | Bell lure, suspend, swap, manual restore, automatic restore and original exit. |

## Ash Annex creature pass

Original code-only 128×128 frames rendered as an eight-angle cutout with
nearest-neighbor sampling. Poses have a planted step, swung limb, chest weight,
and separate walking and pursuing tempos. Chipped porcelain, darker recessed
features and damaged fabric replace the previous flat doll silhouette in the
Annex only. Lamp-test dolls keep their own familiar art. The contact patch is
an inexpensive grounded cue, not a full dynamic projection of the body.

I reviewed the supplied Monster Forge HTML as source: its seeded archetypes,
joint chains, and different walk/run tempos informed the speed-based poses.
It is not executed or copied into the game. The [FM Studio Disillusion gallery](https://www.forgotten-hill.com/game/forgotten-hill-disillusion/)
was used as visual reference, not as a texture source. The
[Poly Haven rusted shutter](https://polyhaven.com/a/rusted_shutter) is a CC0
window-material candidate; no third-party files are shipped in this pass.

This pass does not add jumps, weapons, projectile physics, moving window
geometry, or volumetric dust. Existing collision boundaries and puzzle logic
are unchanged outside the slatted screen. Its visual bounds now also block
physical passage, with a clear route around it. Any future jump, swing or
projectile needs a matching world hit test, not a cosmetic motion or a screen
overlay.

### Ash Annex flashlight

The held lamp is a modeled brass bezel, ribbed grip and luminous rim. It lives
outside the reticle and does not take pointer input. Landscape and portrait
position both the visible rim and the beam origin together. F and the lamp icon
switch it on or off; this is a visual tool, not a new enemy stun mechanic.

World-space dust uses stable two-unit cell seeds, a hard draw budget of 48
small quads, and the same distance/angle mask as the beam. Opaque walls and
slats are submitted first; depth testing blocks any mote behind them. An
additive pass does not write depth. Reduced motion keeps illuminated specks
still, and Help pauses their drift. This is small depth-tested scatter, not
a volume simulation or a claim that every surface casts a flashlight shadow.
The original Vault rehearsal keeps its own visibility gameplay and controls.

Run `node scripts/qa/annex-light.js` with the preview served to check real
keyboard and 360 px touch, the on/off state, Help and reduced motion, and
pixel-identical frame comparisons for behind-wall and off-cone samples.

The Weighing Junction uses two authored positions for the same Ledger
Recess opening. Its interaction bounds follow the opening; the empty frame
has no travel hotspot. HouseDirector checks the replaced edge and the
return path before the authored scene changes.


## Kitchen to Cold Pantry

This route goes down, so its kitchen entrance is a floor stair instead of
an ungrounded doorway above the worktop. Its steel collar, labels, fasteners,
and inset treads use the shared floor projection. The lip is outside the
kitchen table, spill, fridge and side-navigation silhouettes. Looking the
other way from the pantry shows a grounded ascending stair and a visible
upper landing. Existing route availability and both actions are unchanged.

## Scenery Dock and Fly Loft threshold

The open bay uses the adjoining room’s real static stair, rails, workbench
and floor faces rather than a black panel close behind the jamb. Room
basis vectors map the differently oriented doorways without changing
travel state. The near wall and its returns hold the real depth test in
first person. The illustrated peek casts through the actual aperture
planes and projects onto the doorway before the frame is drawn, rather
than laying a whole-room image over the wall. A bounded dim tint belongs
on the destination geometry. Actors, clues and moving controls do not
appear projected into another room.
