# Act VI: the public street plate

This finite model starts after the master is running on the public
REMEMBER route. The steel door, basement hatch and front door remain
ordinary passages. The player can walk out before examining CAM 05,
read either gate first, go back downstairs, and return to the porch
without a puzzle attached to any of those doors.

The model separates the three viewed exposures from the false-frame
selection. It then requires both gate measurements, the correct
origin, and the slip whose two stops coincide. The last read of the
carrier uses the film length, the enlargement and the physical end
alignment before the public receipt is filed. A single clicked door,
a preselected frame or a slip with only the right width is not a finish.

Run:
```sh
python3 tests/playtest_simulator.py --seeds 1000 --allow-incomplete \
  --with-live-room-rules --with-live-dream-rules --with-live-act-five-rules
```

All **221** reachable states in this canonical Act VI slice can reach
the modeled public receipt. The full report now includes a partial
slice for every numbered act; it still cannot certify any act's length
or a zero-soft-lock whole campaign. This slice does not model the
sealed-custody or ERASE route or new trap timings. The independent
`node scripts/qa/return-delivery.js` browser checks the actual public
and sealed routes, Continue, wrong commitments, and ERASE. Those use
known answers and cannot substitute for first-time gameplay samples.
