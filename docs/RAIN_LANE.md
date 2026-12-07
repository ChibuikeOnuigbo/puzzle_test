# The Lane Under Rain

An ordinary new doorway off Outside the Painted Street leads under
an exterior awning. No photo, ticket, release order, or key is
checked at the opening. Standard Visit has no new path. The old
street viewer, hoist, and ordinary exits remain unchanged.

Start under cover and look for which path is beneath the falling
water. In this fictional lane the downpour hides footsteps. A dry
grate rings, and the listener visibly turns toward it. You can always
step back after that warning. Another step deeper into a dry lane
lets the listener reach you and returns you to the awning. The
downspout is a physical swivel that changes which side receives the
water. Cross that side, take the original delivery slip from Etta's
recess, and leave through the ordinary door. The player loses no
inventory, evidence, or saved puzzle state after a catch.

The scene plays without sound: the wet side is shown using water and
ripples, the warning appears in the coat silhouette as well as in a
short caption, and screen reader labels describe the same information.
No reaction window or waiting cycle is required. Reduced Motion holds
the rainfall still; Low uses no textured floor and the same passage,
geometry and attract rules. The artwork and sound effects are
original, and the existing cobblestone reuse is credited in
[The Mile of Rain](MILE_OF_RAIN.md).

The three playable input paths and portrait are scoped QA; known
route answers and modeled trials are not first-time campaign timing.

## First person
The small walk control opens a real 3D courtyard. A continuous
central stone divider physically separates the two grates and the two
spillways. The crossing zones match those surfaces; the player
capsule cannot walk between them through the wall. Catching the
listener's attention produces the same warning and retreat as the
illustrated lane. Walking to the exit behind the awning or changing
view does not reset the signed slip or the downspout.

The downspout, falling water, actual wet floor, and sound calculation
use the same lane selection. The flashlight stops at the divider and
stacked freight. The close-up listener stride uses original hand-drawn
pixel art. This optional 3D view keeps the illustrated path when WebGL
is disabled. Rain motion, background detail, and damp stone trim are
tiered; the physical clue and hit areas remain the same.

Run `node scripts/qa/rain-lane-native.js` against the local game to
exercise physical keyboard, direct phone controls, and WebGL fallback.
The spatial model tests different time-step sizes; the browser test
checks real frame upload against the mesh budget and deliberately
exercises a noisy catch without loss. Neither is a long human playtest.
