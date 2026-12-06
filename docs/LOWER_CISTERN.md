# The Lower Cistern

The Service Turn gains a full-wall, open cistern doorway after the
Blanket Drop has been passed on the Full Survey route. The existing
passage and exit still work. Standard Visit does not gain this branch.
The original quiet route need not be repeated on return.

## What the player actually does

1. Read the two sight glasses. The shape of the brass stops establishes
   the goal: empty narrow vessel, exact marked level in the wide one.
2. Use the top taps to fill either vessel, bottom valves to drain them,
   and opposing cross-feed valves to transfer water. A transfer stops
   when its source empties or its receiving vessel fills.
3. Once both stops match, take the exposed roster from above the leak.
   Etta's note exposes erased names described as water damage.

Fill and drain change the total; transfers conserve it. The capacities
and marker vary over five authored layouts, each reflected left-to-right
on alternate starts. The shortest paths from two empty vessels take
seven to nine moves. No possible legal state can strand the player.
There is no strike penalty or hint required for correct operation.
The workbench itself contains the clues; numbers in accessible names
give equivalent readings. Escape is always available, including during
a transfer. Leaving before a valve settles restores the last committed
levels. Excess scene animation is disabled by reduced-motion settings;
Low does not load the plaster map.

## Reference and proof

Real-world sight glass reference: [Science Museum Group's boiler
water-level gauge](https://collection.sciencemuseumgroup.org.uk/objects/co206315/boiler-water-level-gauge).
Puzzle model reference: [University of Illinois CS 374, water-jug
state space](https://courses.grainger.illinois.edu/cs374/sp2020/B/hw/hw_08_extra.pdf).
The layout and fixtures are original art; the plaster is an existing
House 17 material.

`tests/lower-cistern.test.js` exhausts each vessel-volume state,
validates transfers and checks mid-pour save boundaries.
`scripts/qa/lower-cistern.js` reads the game’s markings to solve
through native mouse, touch and keyboard input. The model and these
guided sessions do not measure a first-time player’s duration.
