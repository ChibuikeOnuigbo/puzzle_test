# The Return Pump

A new Full Survey uses Mara's restored stop-strip to follow the live return line. Read the scorched collar beneath the original bell, then take the newly visible arch in the Ledger Recess. The old ledge back to the Junction stays open. No ordinary door, key, ending choice, or older save is changed.

1. Use the scorching to distinguish the live bell feed from the other lines.
2. Seat the loose leather gasket in the iron draw handle. Neither component alone can hold a draw.
3. In the pump's glass bed, trace the stamped line around the other pipes to determine its exit height. The pipes use different stroke patterns as well as colors; Help describes all three runs without naming the live one.
4. Set the inlet and exit height separately. Pull the handle only after both physical sources have been inspected and the handle is sealed. There are 18 editions and exactly one effective pair in any edition.
5. Drain the hatch, cross from the Pump to the Bell Room, and keep Mara's finding. This opens a real, persistent two-way route between the Pump and the Bell Room. It doesn't teleport or remove the watcher from the previous encounter. The original report uses the crossing: the prints show that someone made it out of the test path.

The behind-hatch pressure reaction only advances on a complete wrong draw. On strike three, the pump is held shut. The nearby bleed wheel clears pressure and preserves the parts, readings, settings and normal exit. Leaving, inspecting, or reloading does not drain pressure or consume a strike. The safe Ledger edge never depends on pump state. The new report requirement is opted in only for saves created as Full Survey on this version.

## Art and references

All room art, casework and markings are original SVG. Staging uses a low practical lamp, copper and wet stone, and visible water against the same sill before and after opening. There is no animation required to see whether the crossing works and no new WebGL or audio requirement. [Cyan's Riven](https://cyan.com/games/riven/) was a reference for observations in different physical spaces that only make sense together. [Frictional's Amnesia: The Bunker announcement](https://frictionalgames.com/2022-12-announcing-amnesia-the-bunker/) informed pressure triggered by a deliberate action. No asset or solution is taken from those games.

## Reproduction

- `node --test tests/return_pump.test.js tests/weighing_junction.test.js` tests uniqueness over 1,000 seeds, recovery after a saved jam, both graph edges, and the original swap.
- `node scripts/qa/return-pump.js` against the local game exercises three desktop keyboard and three native 360 px touch editions, the retained jam after reload, airlock before/after, the report receipt, older Full Survey, Standard and pre-restoration absence.
- `npm run benchmark:guided` records a fresh browser clear including the crossing, not a first-time player estimate. Do not treat authored editions, modeled paths or guided splits as first-play time.

## Direct manipulation redesign

The pump now has etched, selectable inlet collars built into the left end of
the glass and three outlet caps on the right, in true top-to-bottom height
order. The player clicks the physical endpoints and the draw lever. Individual
labels and button states are still exposed to assistive technology. Engraved
line-count on the outlet caps works without color, and the paths differ in
stroke pattern. The single visible cue sets context without naming the
answer. The written route descriptions remain under Help. The layout keeps
native keyboard use, pointer/touch, focus, and the existing save format.
It does not alter the route, clues, pressure math, or chapter duration rules.

Reference viewing: in FM Studio's [Love Beyond](https://www.forgotten-hill.com/videos/love-beyond/),
around 04:44–05:12 in the studied copy, the player handles the electrical
fixture directly in its close-up; its output lights show a state change and
the normal room reflects the outcome. In the [Playground](https://www.forgotten-hill.com/videos/playground/)
sequence around 01:16–01:40, the player turns the mounted plates themselves,
then returns to the room to collect the result. The Return Pump takes the
interaction principle of operating the object rather than a form. It does
not reuse either layout, puzzle solution, frame, or artwork.

The subdued cast-iron texture is original generated material, optimized to
480 px WebP. Control marks, lighting streaks and pipe geometry are authored
for this game. No image from the research collection is shipped.

Candidate assets for a later **3D room pass**, not used here:

- [Poly Haven Weathered Brown Planks](https://polyhaven.com/a/weathered_brown_planks) lists CC0; useful for irregular wide boards with sparse edge wear.
- [OpenGameArt Horror Texture Pack](https://opengameart.org/content/horror-texture-pack) lists CC0 on the creator’s catalog page; the package has not been downloaded for this change.
- [MaX3Dd’s wooden chair on Sketchfab](https://sketchfab.com/3d-models/old-wooden-chair-low-poly-2a61dd227db34fa4b400fb6bccb34937) is indexed as CC Attribution; verify on the item or package before import.
- [Daniel Jurys’s PSX Derelict Furniture](https://daniel-jurys.itch.io/psx-derelict-furniture) lists CC0. The broken chair and stained mattress are candidates, not committed assets.
