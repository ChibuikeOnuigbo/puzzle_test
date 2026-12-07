# The Underpaint

An optional Act I investigation beyond the filed Washhouse Receipt.
The Kitchen's existing Cold Pantry door stays available after filing,
so the player can return to it without taking or using the Study key.
The matching Study key still opens and crosses its ordinary door on
the first use. Standard doesn't gain the painted-room passage.

Raise the low lamp and watch where the raking light catches the
fresh varnish. The contact glass shows the originals on its reverse
face: its chipped corner trades sides. Match the objects each figure
is holding, not the figure's position. Two figures have fresh paint;
two slots lack pressed footsteps; only one figure has both. A damp
cloth from the glass room lifts that figure's overpaint to expose
Mara's hidden note. Set layers are not damaged by a wrong wipe.

The painting, lamp, glass plate, and cloth are actual room props.
There is no popup or required Inspect action. Both clues have
accessible descriptions, the figures use silhouettes as well as
hue, and the wipe can be an actual swipe or a keyboard/touch
activation. A partially lifted layer survives Continue. The normal
exit is open regardless of the puzzle outcome.

- `node --test tests/underpaint.test.js` checks all 576 editions for
  a single solution and verifies reversible progress.
- `node scripts/qa/underpaint.js` uses the displayed clues, tests a
  real swipe, reloads a partial wipe, and opens the Study door with
  its physical key in the browser.
- `node scripts/qa/wash-receipt.js` rechecks the earlier washhouse
  latch, recoverable errors, and both original Kitchen and Study
  doors.

The deduction and props are original to House 17. FM Studio’s
[official Fall guide](https://www.forgotten-hill.com/featured/game-guide-forgotten-hill-fall/)
is a reference for a clue in one room making an object in another
room meaningful; [Debuz Studio’s lighting notes](https://debuz.itch.io/kritsana/devlog/1703227/devlog-is-that-movement-just-a-flickering-bulb-or-something-else-behind-the-scenes)
are a reference for using light as evidence. The Underpaint uses a
steady lamp; recognition never depends on a flicker.

The CC0 wall surface is Poly Haven’s
[Painted Plaster Wall](https://polyhaven.com/a/painted_plaster_wall)
diffuse, resized and desaturated at `art/underpaint/damp-plaster.webp`.
The original portraits were produced with the built-in image generator
and are saved as `art/underpaint/household-high.webp` and
`art/underpaint/household-low.webp`. The prop shapes and wipe animation
remain procedural. No third-party game frame or artwork is shipped.

<details>
<summary>Portrait generation prompt</summary>

Create one original painterly bitmap texture sheet for the fictional horror puzzle game House 17. Exactly 2 by 2 equal square cells, four aligned portraits, full image square. Each cell is a COMPLETE independent bust painted on burnt umber linen, with the center of each head horizontally centered inside its cell (at 25% / 75% of full width) and heads vertically centered around 22% and 72% of full height. Keep shoulders and forearms inside their cell. Four different fictional adult household workers circa 1910: upper left, lean older man with high-collared olive work coat; upper right, older woman in plum shawl and collar; lower left, middle-aged woman with bottle-green work jacket; lower right, melancholy young adult man in cinnamon/ochre jacket. No props, hands, words, letters, frames, borders, or cards. Slightly oblique faces, moody but legible in amber lamplight, muted original oil-paint texture, visible brushwork, restrained period horror, worn cracked varnish, old painted household inventory group. No blood or graphics, no existing character or game reference. This will be cut into four small separate wall portraits; logos and watermarks prohibited.

</details>

This adds a playable investigation, not a measured number of first-time minutes.
