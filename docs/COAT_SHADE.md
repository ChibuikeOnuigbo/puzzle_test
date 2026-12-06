# The Room That Kept Its Coat

An optional three-room branch beyond the pin register, opened by filing
the original Punched Pocket. Walk to the gallery, observe where three
sight slits throw light and where the round cable eye sits. Take one
of three coats from the original rail, then hang it on any of the
three hooks. A separate rail handle turns it over. The real cloth
perimeter shades all three points; a good fit still leaves the cable
eye clear. Pull the eye and take Mara's sealed affidavit. Her night
porter was erased as a witness after the staff closed the ward.

The coats are cloth silhouettes, not rune passwords. Wrong attempts
can bring a brief reflection forward with a warning, but do not add
Pardon penalties, discard clothes, or lock a room. Returning from
either scene is always possible. The selected coat, hook, orientation,
released drawer, and filed original survive Continue. The chapter’s
active clock has a named save/export entry. Standard is
unchanged. Reduced Motion removes the coat-turn and reflection easing
without altering the evidence or the outcome.

The official [Forgotten Hill: Fall guide](https://www.forgotten-hill.com/featured/game-guide-forgotten-hill-fall/)
was used for the principle that clues and actions live on separate
objects in the room. The [Met's long-sleeve lined coat](https://www.metmuseum.org/art/collection/search/81729)
was consulted for collar, lining and sleeve placement, not copied as a
texture or puzzle. The distinct silhouette is authored original art;
High and Medium reuse the project’s original local woven textures and
plaster. Low skips those materials, preserving the same actual cut.

`node --test tests/coat_shade.test.js` checks that all four visible
conditions are independently necessary in each of 14 installations and
that bad saves and wrong releases do not forge progress. The local
`scripts/qa/coat-shade.js` uses the drawn shapes and can run on keyboard,
mouse and a real portrait touchscreen. A known-answer guided replay
includes the new room but does not represent active first-time length.

## First-person option

The floor plaque in the Shadow Rail opens a walkable view of the same
room. Approach and aim at a hook, then use the turning lever and the
round cable eye. The original same plane controls sight, with an ear-
clipped cloth cutout and real lit sockets. There is a solid baffle and
drawer; hold a clear path through the rear jamb to return to the
illustrated view. If WebGL is unavailable the original rail remains
intact. The coat and affidavit never belong to the camera save.

`node --test tests/coat_shade_space.test.js` checks that mirrored cloth
does not fill its torn edge, the mounted hardware is reachable, and
over 24,000 collision sweeps stay on the room footprint. Run
`node scripts/qa/coat-shade-native.js` for a first-person wrong reach,
recovery, Continue, filing, walked exit, real touch, and WebGL fallback.
