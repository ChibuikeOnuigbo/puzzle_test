# House 17 experimental Act engine

The playable game still runs from the original `index.html` and `js/`. These separate modules do not yet control its camera, rooms or soundtrack. Avoid importing them into the shipped route until a complete browser scene exercises their boundaries.

- `engine/HouseDirector.js` validates an entire room-graph change before committing it. Its trap state machine is separate from the live clock and UI. Protect a currently-needed clue with `preservedRooms`, and pass `solved` for checks on currently open routes. Its optimistic reachability does not replace the finite-state audit. Trap returns expose the nominal, Pardon-adjusted and allotted times; a clamped trap is an authoring warning, not evidence that the nominal timer is fair.
- `engine/PardonMeter.js` accepts an explicit elapsed gameplay time and deliberate game events. It must not receive raw clicks, elapsed time in a paused menu, safe reading time, or accessibility-repeat events. A documented clue recovery can restore a retry, so three strikes do not permanently lock progress.
- `engine/EntityAI.js` separates the camera frustum, light cone, and occlusion; the mounted scene supplies collision, door-state audio routing and movement. A heard event leaves a last-known position, not continuous knowledge of the player.
- `data/acts_1_to_6.json` describes structural slices, not a playable campaign. The opening tracks the porch lamp key, Kitchen stock wheels, Study contact strip, and direct key use, with an optional Washhouse route. Later slices abstract trap and room-shift rules; separate browser and live-rule checks cover behavior outside that model. Authored seconds are not human playtest timings.

From the repository:

~~~sh
node --test tests/engine_rules.test.js
python3 -m unittest discover -s tests -p test_playtest_simulator.py
python3 tests/playtest_simulator.py --seeds 1000 --allow-incomplete
python3 tests/playtest_simulator.py --seeds 1000
~~~

The last command is a release gate and must remain nonzero while Acts or evidence are missing. Scoped success means only the modeled states and policies passed. It prints the exhaustive state count, action totals, seeded policies, timing scope and release blockers. It cannot certify the live renderer, human playtime, or the 400-puzzle campaign.

## Standalone WebGL vault

Serve the repository root (for example, `python3 -m http.server 8000`), then open `http://localhost:8000/src/preview/`. Walk with W/A/S/D, look with the arrow keys or right-drag, and use E or point and click to operate the shutter. On touch, drag the view, use the direction buttons, and tap the reticle action. The vault fills the viewport by default. The expand icon requests native fullscreen; the question-mark icon opens a short controls guide. These changes are limited to the standalone preview.

This scene exercises real perspective, freely turning movement, procedural low-poly geometry, nearest-neighbor textures, an eight-direction billboard and an in-world shutter pick. Dynamic shadows and persistent campaign inventory are not part of the preview. Use `HOUSE17_CHROMIUM=/path/to/chromium node --test tests/vault_preview.test.js` for the software-rendered browser checks.

### Optional trap rehearsal

Use the **play icon** inside the vault, or choose **Start at 0 Pardon** from the controls guide to try the lower timer. Accept the invitation. The shutter scene stays separate from the campaign; the rehearsal adds a real state change, not a filmed demo.

Aim the reticle at a jamb to check the floor shadow (**Q**) and knock for an echo (**R**). Captions give the result even with sound muted. Use **F** to toggle the flashlight; the doll freezes only while the viewport and an unobstructed beam both see it. To escape, choose the solid passage, close its door behind you, and move farther into cover. Taking the void, being caught, or running out of time gives you an immediate retry.

This is one fixed practice trap with a repeatable solution. It does not implement six Acts, dynamic campaign lighting/shadows, or a measured 30-minute chapter.

The vault HUD uses [Font Awesome Free 6.7.2](https://github.com/FortAwesome/Font-Awesome/tree/6.7.2) icons by Fonticons, Inc., under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The unmodified paths are bundled as a local SVG sprite so the preview does not need a network font or CDN.
