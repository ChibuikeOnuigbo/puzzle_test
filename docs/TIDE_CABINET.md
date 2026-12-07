# The Tide Cabinet

After filing the signed hem, the existing Hem Exchange vestibule opens
onto a small tide gallery and the room where the porter tested the
house's flood warning. The open apertures project the actual receiving
room, clipped behind the near jamb rather than drawn as black panels.
The Hem return uses a perspective illustration of its entry shelf, not
the overhead map you see when stepping out of first person. Return doors have no new lock. This is an
optional 2.5D investigation, not a new mandatory destination or a
claim of extra measured playtime.

- The mounted plates are visible without opening a puzzle window. Each
  shows a complementary set of rows. The same lane shapes appear on the
  plates, the physical cabinet, and the catch bowl; the solution never
  relies on distinguishing colors. The plates also have screen reader
  descriptions.
- The porcelain witness in the gallery and the sprung cradle in the
  workshop go together. At the cabinet each of six deflectors sends the
  bead one physical lane sideways. A crossed drop on either plate removes
  that route. The bead must reach the central catch bowl, not merely the
  bottom row. Room layouts differ by edition; either plate alone leaves
  multiple plausible routes.
- An ordinary adjustment never counts as a guess. Three failed releases
  jam the bowl, which can be emptied without losing the pieces or the
  deflector settings. Both the jam and its recovery survive Continue.
  The bead's landing is shown even with reduced motion enabled. The
  returned ribbon identifies the record the office erased.
- Run `node --test tests/tide_cabinet.test.js` for the edition and save
  invariants. With a development HTTP server and Chromium available,
  `node scripts/qa/tide-cabinet.js` solves the board from its rendered
  evidence, including a wrong route, a recoverable jam, a reload and an
  open return, with keyboard and touch. Standard remains isolated.

Reference study: sampled the supplied recordings of [FM Studio's
Mementoes: Playground walkthrough](https://www.youtube.com/watch?v=dYv54nC4n2U)
and [Little Cabin in the Woods](https://www.forgotten-hill.com/videos/),
and a mobile playthrough of [Rundisc's Chants of Sennaar](https://www.rundisc.io/chants-of-sennaar/).
The design takes only the general idea of clues belonging to the objects
and rooms that teach them. No footage, art, source code, puzzle solution,
or private Drive link is shipped.

## First-person visit

The same two rooms can be walked in WebGL. The stone separator, jamb,
floor, cabinet and trays use the same dimensions for drawing and body
collision. The narrow opening is a real passage with room for the
shoulders, not an image laid over a blocked wall. The plates and board
use the same lane order as in the illustrated view. The bead travels
in front of the cabinet with depth testing. The same jam, parts, clues
and ending persist when changing view. Continue can restore a position
in either chamber, and the illustrated route still works without
WebGL. The native visit is an alternate presentation of the same story,
not another timed chapter.
