# The Shut Wind

An optional Act II investigation beyond the ordinary passage from the
Neighbour’s Shelter. The resident does not need to have crossed first,
and the staircase back stays open. This is an illustrated 2.5D room,
not a second traversal of an existing chapter and not an added lock
on the West Bedroom or any other ordinary door.

Walk the Rain Intake and the Dry Return. Their small brass stamps show
different shapes. The wet station marks the actual incoming duct.
The dry lip shows where it has to go, a turn away from the inlet.
All four forms are stamped into the fixed floor rim. Inspecting the
room is enough to see each clue; neither clue uses a popup or sound.

Work the vane from the fixed apron. Its unchanging nose arrow and
hinged elbow belong to the turning wing. Turn the nose to the inlet and
reverse the elbow if it curves away from the dry lip. The side step
skims outside the swept radius at every bearing. No turning control
is in the witness pocket. There the cloth hangs when the inlet does
not meet the wing and pushes outward if the correct inlet is connected
to the wrong outlet. The authentic draft pulls the cloth inward and
unfolds Mara’s witness strip. Take it directly from the guide slot.
A wrong setup is reversible; there is no meter penalty for exploring.

The quarter-turn artwork updates the same blade endpoints used for
contact and keeps the identifying pointer attached. Only settled
cardinals save. Reduced motion and Low skip interpolation; both keep
the same cloth shapes and physical route. Passive looks through the
fitted openings hide the stamps, hotspots, and witness strip.

Design references: [Van Kannel’s folding-wing pivot patent](https://patents.google.com/patent/US641563A/en)
for the fixed spindle and planted trim, and [Cyan’s Riven](https://cyan.com/games/riven/)
for clue placement in different views of an environment. Material
credits are in [the asset ledger](../art/shut-wind/README.md).

Run `node --test tests/shut-wind.test.js` and, with the game served
locally, `node scripts/qa/shut-wind.js`. The controlled browser plays
all eight editions across keyboard, mouse, 320/360 touch, and checks the
ordinary exits and both saved draft states. These runs are not evidence
of uncoached campaign duration.

### Field view

The Wind hub also has an optional first-person view. Its stone room,
plinth and shelf share the bounds used for movement and picking. The
fixed handwheels will not turn the wing while a player stands within
its swept area. A side aisle lets the player reach the cloth and strip
without crossing that area; a turn never teleports the player. Both
views use the same settings, clues and witness strip. Continue
preserves the camera only when it is clear of the current geometry.
If WebGL cannot initialize, the illustrated route still plays.

Test collision, depth picking and resume with
`node --test tests/shut-wind-spatial.test.js`; the live desktop,
360px touch and WebGL-unavailable cases are in
`node scripts/qa/shut-wind-native.js`.
