# The Service Court

An optional Act I outdoor crossing reached from the filed Last Reply.
Wet, broken heels continue to one curb; older scuffs stop short. Push
the cane screen on its existing rail and follow Mara under the shadow.
Under the curb is her torn sash, with her mark for the service latch.
It is a clue about her route, not another lock.

The same perspective-driven panel bounds generate the shadow and
obstruct the watcher. The rule checks the entire crossing segment using
the nearest and farthest bounds and intermediate samples. The rail and
all three routes are physical scene objects, with focusable controls and
equivalent clue labels for screen readers. An exposed attempt produces
a brief ray and backs out, with no loss or wait. A protected wrong route
has no sash; players can return to the rail and keep trying. Board
position, arrival and evidence survive Continue. The return to the
speaking tubes is always available. This does not use or modify the
later Weather Intake, main route, Study key or Standard Visit.

The layout and shadow were built in SVG and JavaScript, following an
original generated yard concept for visual direction: wet slate, warm
lantern, cool exposed stone, near timber and soil traces. No flattened
concept art or borrowed proprietary images ship. High and Medium reuse
tracked licensed plaster and wet-stone maps; Low uses SVG alone.

Verify with `node --test tests/service-court.test.js`, the room placement
scan, and the full keyboard/pointer/touch walkthrough with
`node scripts/qa/turned-place.js --court`. Timing of a solved route does
not count as verified first-time playtime.

The iron gate is an ordinary latch. Once across the yard, one click
lifts it and goes to the porch, even if the sash is still under the
curb. The same gate stays open across Continue. The porch-side return
points to the actual court, and the open gate frames a passive view of
the real porch, not a pasted backdrop. This shortcut is held out of
the separate final-delivery sequence.

## First-person view

Use **Walk the court in 3D** from the small wood stand to enter the
optional native view. The lantern and screen use the same physical
dimensions and ray test as the standard route. The worn stone, solid
control posts, curb, and screen share their geometry with collision.
Follow the ink-blue shadow past the control rail, then take the same
sash at the curb. An exposed footstep returns to the illustrated
shelter; it never removes evidence. Returning to Room view or
Continue carries the exact safe position forward. The illustrated
crossing remains available if WebGL is blocked or lost.

Verify with `node --test tests/service-court-spatial.test.js` and
`node scripts/qa/service-court-native.js`. This is another way to
navigate the same investigation, not an extra verified playtime block.
