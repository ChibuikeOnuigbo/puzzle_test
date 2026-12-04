# House 17 experimental Act engine

The playable game still runs from the original `index.html` and `js/`. These separate modules do not yet control its camera, rooms or soundtrack. Avoid importing them into the shipped route until a complete browser scene exercises their boundaries.

- `engine/HouseDirector.js` validates an entire room-graph change before committing it. Its trap state machine is separate from the live clock and UI. Protect a currently-needed clue with `preservedRooms`, and pass `solved` for checks on currently open routes. Its optimistic reachability does not replace the finite-state audit. Trap returns expose the nominal, Pardon-adjusted and allotted times; a clamped trap is an authoring warning, not evidence that the nominal timer is fair.
- `engine/PardonMeter.js` accepts an explicit elapsed gameplay time and deliberate game events. It must not receive raw clicks, elapsed time in a paused menu, safe reading time, or accessibility-repeat events. A documented clue recovery can restore a retry, so three strikes do not permanently lock progress.
- `engine/EntityAI.js` separates the camera frustum, light cone, and occlusion; the mounted scene supplies collision, door-state audio routing and movement. A heard event leaves a last-known position, not continuous knowledge of the player.
- `data/acts_1_to_6.json` currently describes only the playable Full Survey opening through the first basement entry. This model intentionally has no live traps or room shifts. Its three earned keys permanently open their respective doors after consumption. Its time inputs are estimates, not human playtest timings.

From the repository:

~~~sh
node --test tests/engine_rules.test.js
python3 -m unittest discover -s tests -p test_playtest_simulator.py
python3 tests/playtest_simulator.py --seeds 1000 --allow-incomplete
python3 tests/playtest_simulator.py --seeds 1000
~~~

The last command is a release gate and must remain nonzero while Acts or evidence are missing. Scoped success means only the modeled states and policies passed. It prints the exhaustive state count, action totals, seeded policies, timing scope and release blockers. It cannot certify the live renderer, human playtime, or the 400-puzzle campaign.
