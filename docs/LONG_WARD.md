# The Long Ward

Enter beyond the preserved Tether Court ledger. The rubbed surface and the
physical hinge describe two views of the same cradle stop. A patient’s bed
can make the original path support weight again. The fixed entry still
connects to both evidence rooms, the linen gantry and the exit.

- Examine the rubbing, check the direction of the real hinge, and join
  the hinged slat and felt strap. Use the assembled cradle to place the
  bed over the correct support. Its footsteps, clearance and position
  are visible at the marked stops instead of an unrelated password.
- In the optional first-person view walk with W/S, turn with the arrows
  or a drag, and examine with E. C or the crouch button lowers the
  camera. Under the mattress, the real clearance prevents standing;
  the bed cannot sweep through a player. Look at its rail to drag
  or use Q/R. The same save, three positions and closed lower aisle
  are used in the illustrated version.
- The original silhouette is read through fixed foreground bars when
  approaching the lower ward. Crouch out of view rather than waiting
  for a timer. If it sees you too long, the supported approach remains
  ready and the old evidence is retained.
- The real PardonMeter powers the local ward test, one credited courtesy
  and three physical attempts. A grounded retry is possible at zero.
  Hidden, paused and inspecting time does not progress the new threat.
  This is not a campaign-wide Pardon conversion.
- The ward assignment goes into the original report. Standard and older
  Full Survey saves remain usable. The browser can still solve the ward
  without WebGL, and a lost context restores the same position and puzzle
  choices in the illustrated route.
- The original bed and figure are procedural. No game-reference art,
  video frame, raw Monster Forge upload, or third-party media is included.

Run `node --test tests/long_ward_*.test.js` for the 1,000-layout model,
save restoration and physical clearance. On the development HTTP
server, run `node scripts/qa/long-ward.js` for live route tests.

## The Giant's directional sprite

The first-person Giant no longer reuses one forward-facing cutout.
Its code-drawn, textured pixels form eight actual viewing directions
and three gait poses (24 small canvases, cached on first use).
The WebGL view picks the camera's bearing relative to the walker's
heading. Both shoulders and boots have side volumes so the profile
does not collapse into a line. Its walk interpolates the same four
patrol stops continuously, including the instant the lower aisle
first sees it. Pardon, hiding, capture, and the protected return rules
are unchanged. Reduced motion selects idle sprite poses without
making the creature stop moving through the room.

Tests compare all generated atlas frames, exercise a live texture
change in desktop and 360 px touch WebGL, check contact and patrol
boundaries, and force loss of the graphics context. The existing
illustrated lower view is not claimed to have this 3D sprite atlas.

### Porcelain and apron material

The native Giant’s eight viewing angles and existing three steps now
carry a dented ward cap, chipped porcelain mouth guard, blood along
the mouth seam, and a wet cuff that moves with the hand. The High
atlas adds apron staining, a separate bead on the passing step,
cracks, and fabric stitches. Medium keeps the principal cuts. Low
retains the silhouette and mouth mark but skips pixel grain and drip
details. The quality-specific frames share the original dimensions
and contact; Reduced Motion uses the corresponding idle frame. An
original generated material study informed these details. The game
ships procedural sprites, not the generated reference board.
