# The Turned Place

A small optional Act I investigation off the Contact Glass. The entrance is
usable after the Underpaint has been recovered; return is always usable
during the investigation. It needs no free inventory slot and does not
change the Study key, Washhouse or the main report. Standard Visit has
no link.

Three stools still carry their old four-shoe inspection plates. The rug
shows the pressed near and far rows, including rounds, squares and a
split shoe. The player brings a stool forward, compares both rows, turns
the stool half a turn if necessary, then sits it in the worn rug place.
One of the decoys can match the near row alone. A mismatch rocks and
does not consume anything. All four feet sitting flat trips an old pressure
link under the rug; the spring tray on the bench presents a carbon slip.
Take it to record a second witness to Mara's presence.

Everything is visible in the room. No required Inspect button, numerical
lock, timed threat or arbitrary wrong-answer penalty. Stool and pad shapes
have matching accessible descriptions. All interactions use pointer,
touch or keyboard. Footprints use shape as well as tonal contrast. The
room uses the existing, source-documented plaster on High/Medium;
the lighting, rug weave, furniture, plates and mark geometry are original
local SVG, with no remote references. The return arch sits fully on the
back wall and shows a passive receiving room.

`src/engine/TurnedPlace.js` owns edition, fit and validated saved state.
The stool choice, orientation, released slip and collected slip survive
Continue. The player can safely leave with any of those states.

## Verification and time

- `node --test tests/turned-place.test.js`: 1,000 deterministic edition
  inputs, both orientations, a single fit, invalid-save repair and safe
  retries.
- `node scripts/qa/turned-place.js` against a served local build: routes
  solve from the actual painted/pressed clues and seated patterns,
  not imported answer data; desktop mouse, keyboard, 360px touch,
  saved checkpoints, ordinary Study key and Standard isolation.
- Qualifying uncoached first-time samples: **0**. Automated routes verify
  behavior, not active first-time duration.
