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
