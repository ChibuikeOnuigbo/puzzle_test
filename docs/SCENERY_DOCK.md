# Scenery Dock

After taking Nell’s schedule in the optional Full Survey Dressing Loft, use
the west backstage doorway. The Scenery Dock is the first quiet space after
the chase, not another pressure timer. Both return routes remain ordinary:
walk back through the loft or down to the Glass Siding. No key or evidence is
needed to leave. Standard Visit and the required ending path are unchanged.

The back of the brass projector bears the same stamped marks as three slips
in a slot rack. Switch the projector on. Push either brass end of the flat
along the steel rails; its real cutout sends light across the rack. Lift the
slip with the corresponding mark when its edge is lit. The other slips are
painted blanks. Nell signed as understudy during the second bell; someone
filed the genuine slip facing the wall. This is another witness to the
altered performance record, not a detached lock code.

## Mechanics

- Illustrated view: click or tap the actual switch, either brass end of the
  scenery flat, the desired slip, or the visible exit. The player walks to
  the object's floor position before interacting; while moving, the stop
  control returns input without resetting the prop. The illustrated animation
  and controls work without WebGL.
- First person: W/A/S/D or the touch controls, look by dragging; examine the
  switch/slip with E or the hand control. Walk against the brass end with the
  rail running ahead of you to push it. Pushing at the broad face, remote
  clicks, changing modes, or a save reload don't move it.
- The same tagged floor geometry, optical ray model and save values drive
  both views. The contact push moves the player and flat together in swept
  increments. Rails stop short of the wall. The solid rear obstruction,
  floor receiver, and both walks are tested at 1,000 cart positions.
- Lit mark visibility is geometric: lamp rays from the four moving cutout
  corners intersect the fixed receiving backdrop. Four sampled slip corners
  must actually be within that patch. Light off, incorrect focus, wrong
  slip, and unreachable interaction all leave the evidence where it was.
- Cold reflected light by the side exit stays on when the projector is off.
  All graphics tiers retain the same geometry and clues. Higher quality adds
  wall flecks, joinery, floor scratches and paint chips without extra assets.
  No QR marks, one-click navigation locks, new paid assets, or standalone
  art downloads.

## References and evidence

The floor seam rhythm and chipped green/tan panel were studied using the
official CC0 [Old Wood Floor](https://polyhaven.com/a/old_wood_floor) and
[Worn Planks](https://polyhaven.com/a/worn_planks) reference photographs.
No texture data or third-party game assets were shipped with this room.
The official [Forgotten Hill Disillusion](https://www.fm-studio.net/forgotten-hill/forgotten-hill-disillusion/)
museum brief and [Puppet Combo’s Murder House](https://store.steampowered.com/app/1064460/Murder_House/)
informed the use of object-first silhouettes and quiet intervals; their
content, clues, props, and code were not copied. A generated concept study
was reviewed for loose steel caster contact, chipped teal wood and amber
backstage lighting. The shipped room is original geometry and code.

Run `node --test tests/scenery_dock.test.js` for physical and optical
invariants. Browser fixture `scripts/qa/scenery-dock.js` uses real scene
interaction after setting the pre-room progression flags for setup. A timed
guided test after that setup is not uncoached first-play duration.

## Optional stage dressing

The rolling backdrop still solves the slip; the old costume cabinet is an
independent detail. Lift its hanging cloth and the stain beneath resolves into
a handprint. Art on item surfaces follows the same cabinet and lower-tray
geometry in both views. The cloth retracts onto the fixed bar; it never
rotates sideways or moves into the aisle. A rapid return preserves how the
player left it; after 17 active seconds elsewhere the House can lower it again.
The result does not touch the scenery position, clues, Pardon or the exits.
Original material geometry follows the internally reviewed generated
backstage reference; no source image is requested by the game.
