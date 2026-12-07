# Transom Watch

The Washed Record Shed opens back onto the Lantern Crossing. The two
pieces of evidence and the two parts of the lantern can be discovered
in either order. The slit in the glass and the rubbed-out figure in
the draped workroom refer to different physical rails, not a password.
Couple the waxed cord with the hinged hood, aim the beam through the
surviving slit, and pull the screen across the false shadow. Then pull
the latch and pass behind the raised catch to keep the witness imprint.
The letter in the adjacent recess is an optional account of why the
lamp was kept low.

- Three bad committed pulls hold the latch; observing, moving the
  lantern, and using hints do not accrue strikes. Recover under either
  worktop. This clears the approach immediately and preserves the pieces
  and readings. Center rail closure does not sever the draped bypass.
- The illustrated route draws the same beam and screen position and
  visits the same six logical spaces as first person. Its approach
  controls deliberately resolve movement as steps. It does not simulate
  first-person approach distance or use a false 3D overlay.
- First person has W/S or touch movement, A/D strafe, arrow/drag turn,
  F flashlight and E examine. Face the screen to drag it horizontally
  or use Q/R. The rail only moves within reach, and cannot sweep through
  a player or the watcher. Protected approaches cannot be cut off by a
  catch. The ordinary drawn room stays playable without WebGL; losing
  the render context returns to the same safe room and tool state.
- The same floor boxes govern perspective walls and physical collision.
  Two narrow raised optical slits admit the side beams without making
  crawlable gaps. Entity observation uses the camera and flashlight,
  while exclusion from the protected routes is separate from being
  observable in the light. First-person pressure can drive the player
  back from a disturbed bench; the illustrated version uses the same
  latch and cover recovery without a time-dependent route lock.
- Standard remains unchanged. A fresh Full Survey adds the testimony
  to the final report's route. Saves created without the new requirement
  can visit the passage optionally after the original Rain proof.
- The original fixtures use procedural masonry, patina, and pixel
  sprites, with the existing CC0 Rain cobblestone derivative in the
  illustrated backdrop. No supplied reference images or enemy artwork
  are included.

Reproduce the rules with `node --test tests/transom_*.test.js`. On a
local HTTP server run `node scripts/qa/transom-watch.js` using the
`HOUSE17_QA_URL` and `HOUSE17_CHROMIUM` set for the other browser tests.
`npm run benchmark:guided` is a known-answer public REMEMBER path, not
evidence of how long an uncoached first attempt takes.

### Watcher pacing
The live watcher uses the same actual visibility cone, physical screen,
and lamp test as before. It starts at 34% of its normal chase pace and,
after two continuous seconds out of that lit gaze while it has a target,
ramps up over 0.65 seconds. It never exceeds its former top speed. One
clear look freezes its world position and resets the creep window. Paused
or hidden tabs do not add unseen time. The other House actors still use
their previous speed. Refuge and the alternate route are unchanged.

### A turn you have to make
In the optional 3D view, two solid storage partitions split the workbench
room. One ends at the near side and the next at the far side, so clearing
both requires steering around their ends. They block actual player
movement and the flashlight's sightline, not just the rendered view.
The watcher can plan around the same ends; it cannot move or see through
them. The original way out through the draped annex still works.

Backpedal with S to keep the flashlight on the watcher. Hold Shift while
moving forward to run, or use the run control on touch. Backpedaling is
slower and never counts as sprinting. A covering wall breaks the watched
state; the slow start and two-second acceleration still apply.

`scripts/qa/record-transom-chase.js` captures actual WebGL from an unlocked
Transom checkpoint. It uses real keys and view drags and asserts camera
movement with a stationary lit watcher, offscreen creature movement
through creep and pursuit, and a sprint round both physical partitions.
No character is repositioned by the demo once gameplay begins. The
illustrated scene and older saves remain playable without WebGL.

### The real raised slits

The native watcher's sight used to test flat walkable floor. It therefore
treated the drawn openings as opaque even when the flashlight reached the
watcher's chest through an open one. Sight now traces the true 3D segment
through the open room volumes and the two limited-height openings. The
same wall, cabinet and screen dimensions are used by rendering and sight.
The aim reticle uses those bounds too. The body continues to use its old
floor and clearance logic, so the slit never becomes an escape shortcut.
A ray from too high, too low, off the opening, or through the wool stays
blocked. Cover and optional lamp puzzles are unchanged.
