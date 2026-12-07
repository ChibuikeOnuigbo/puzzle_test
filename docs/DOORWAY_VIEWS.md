# Illustrated doorway views

The Hallway looks onto the actual kitchen render, the landing looks
onto the actual gallery window and runner, the conservatory glass looks
into its actual plant room, and the open chime return shows the service
stair it leads to. Decorative directions without an opening and closed
unseen destinations are not given a fabricated view.

The receiving room is drawn without a second set of hit targets, game
ticks, inherited animations or one-shot state changes. A calibrated
off-axis view uses the door's angle from the fixed stage eye, keeps the
horizon level, and crops enough of the actual scene for the opening.
The yaw adjusts horizontal foreshortening and the nearer jamb has a
deeper reveal. This is an SVG projection of the illustrated angle,
not six-degree-of-freedom 3D or a true reflection. Each preview still
needs a scene-specific entrance calibration.

The internal air is clipped to the aperture or the twin panes. Its
layer is below the reveals, frames, leaf, handle and current room.
High uses a small fractal noise field; Medium uses a softer simpler
veil; Low uses no added atmosphere. Only the kitchen's explicitly
active stove-and-open-sash draught has a separate current-room plume.
It starts just below the sill, falls off in opacity and moves toward
the middle of the view without painting over the jamb. Reduced motion
freezes these overlays. Fog Off retains the actual view and removes
both internal atmosphere and emitted draught.

The first wall pass adds the same credited [Poly Haven Damaged Plaster](https://polyhaven.com/a/damaged_plaster)
bitmap already shipped with the Blind Landing. The wall-plane masks and
low contrast apply to the Hallway, Kitchen and Gallery, not across
furniture and trim. Low omits it. [Three.js’s official portal example](https://threejs.org/examples/webgl_portal.html)
and [SVG clipping and masking](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorials/SVG_from_scratch/Clipping_and_masking)
inform the ordering, not copied rendering code. No footage or outside
frames are shipped.

Test the focused browser route with `node scripts/qa/doorway-view.js`
on a running local server, and source math with `node --test tests/doorway_view.test.js`.
Next: carry the same physical opening approach into other rooms, choose
dedicated wet-wall materials, then improve the plumbing and food assets.

Published [pinned fresh replay](benchmarks/guided-298f647-doorways.json), known solutions.

## Return views

- Looking out of the West Bedroom after the painting route is corrected
  shows the actual Back Landing. The West leaf opens inward and carries
  its plate, hardware and hinges; the model, fog and far room stay behind it.
  The ordinary Front Bedroom exit remains solid.
- During the Second Delivery, the ajar Splice Room leaf shows the actual
  basement monitor bank and power state. It does not create a basement
  passage earlier in the campaign or overwrite the existing connection
  to the Minute Rack.
- Both use the same room projection and source-jamb overlay. The actual
  travel handlers, target controls, story gates and three quality settings
  are unchanged. Neither opening emits fog across its sill.

Run `node scripts/qa/doorway-return-views.js` to check desktop and
touch travel, layer order, mounted hardware, and the closed variants.

## Frontal wall placement

The Underpaint arches previously straddled the joins between the rear
and side walls. The painting was remounted and given separate full-wall
bays on both sides. The Glass Room shares its grounded arch geometry.
The Cold Pantry and Washhouse now use broad single-plane walls with
properly separated door frames, and the narrow Tide-to-Unheard arch
has been widened. The Porter’s Register bench now clears the Hem doorway,
whose sill has been dropped to its floor line. Existing transit and ordinary key behavior are
unchanged.

`node scripts/qa/door-placement-scan.js` renders the registered
illustrated rooms and reports measurable frame proportions and active
receiving projections. It verifies wall-pier clearance and sill position
where an authored frontal wall is declared; `--scope` runs the eight
focused layouts. Legacy art without a declared wall and native 3D
portals are not falsely certified by those frontal-wall measurements.

The separate mounted-sign scan distinguishes the real leaf in the
current room from the scenery projected through it. Fixed plaques, such
as the Rain Bench sign attached to the Chalk Yard steps, are marked as
fixed and tested separately. The scan still checks moving labels in
closed, mid-swing, and open poses and across Continue and reduced-motion
touch operation.
