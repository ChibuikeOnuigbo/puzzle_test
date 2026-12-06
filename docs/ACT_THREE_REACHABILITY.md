# Act III structural reachability

This [finite model result](benchmarks/scoped-act3-structural.json)
starts with the West Bedroom restored. It follows the usual window,
linen and vacancy case checks, The Empty Hammocks, the half-scale
carrier, and the original transfer order in the Dining Room.
The bathroom and service-stair evidence and the route to the
original dispatch are part of the modeled path.

The counterweight recovery belongs in the Refuge Loft, not next
to the jammed load on the Balance Walk. We check that no successful
load is permitted while the cradle is jammed, that the player can
walk to the loft to recover, and that neither evidence nor held parts
are taken away on that recovery. The ordinary gallery, bathroom,
linen and service doors are not gated by this puzzle.

The finite search examined **24,993 Act III states**, including
**3,888 with the cradle jammed**, and found an exit from every modeled
state. This is an exhaustive structural result for the described
scope, not an Act III duration estimate. It does not model the
earlier Collector pursuit, every possible world mutation, optional
late branches, or all browser/runtime states. Acts IV–VI still lack
matching structural coverage and no first-play timing is established.

Reproduce from the repository:

```sh
python3 tests/playtest_simulator.py --seeds 1000 --allow-incomplete \
  --with-live-room-rules --with-live-dream-rules
```
