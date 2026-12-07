# Optional chapter recovery checks

The browser game and its puzzle models are not the same test scope.
The simulator can call these five runtime rule modules directly:

- Held in Place: real/copied stool, unfastened or untested foothold.
- The Soft Landing: false notch, too-high lip, and bare board.
- The Second Pair: loose treads and early shutter release.
- A Cold Stroke: unsupported rod, cooled main cylinder and false return.
- A Point That Moved: misregistered plates and sighting a fixed point.

For each requested seed, explore distinct legal states and their
reversible mistakes. Round-trip each state through its save model, then
trace the graph backwards from the ordinary entrance and from kept
evidence. Every reachable state needs both an exit and a way to finish.
The number of state visits includes repeated configurations across
different seeds; it is not a count of globally unique game states.
A separate shortest-path check counts puzzle actions (travel and
reload cost zero). A seed that accepts evidence in fewer than three
actions fails. The negative tests cut the roof return or mark proof
complete at entry; both must fail.

```sh
python3 tests/playtest_simulator.py --seeds 1000 --allow-incomplete \
  --with-live-room-rules --with-live-dream-rules \
  --with-live-act-five-rules --with-live-optional-rules
```

This does not sample production movement, browser layouts, every puzzle,
or elapsed first-time play. The existing Act I model still supplies only
a scoped timing estimate. Act II to VI canonical models remain structural;
the new optional results are a separate group, with browser and human
trial counts explicitly zero. A missing completion, plus seeded software
checks, is not permission to issue a release certificate.
