# Scoped dream collision and route checks

From a checked-out copy of House 17:

```sh
python3 tests/playtest_simulator.py --seeds 1000 --seed-start 1000 \
  --allow-incomplete --with-live-room-rules --with-live-dream-rules
```

The [saved model result](benchmarks/scoped-dream-rules-1000.json)
runs the original finite Act model, five existing room rules, and
two current 3D rule modules. Of the two additions, Etta’s route checks
sampled a moving trolley position, verified a continuous return,
checked real footprint overlap, and challenged visible versus hidden
changes. The Hand Signal Ward checks an alternate path, occupied
threshold protection, required evidence, reversed angles, and a
creature’s suspension and restoration. Each module used seeds
1000 to 1999 inclusive and passed all 1,000 cases in that interval.

These are checks of specific behavior in the shipped model code,
not browser runs and not attempts to estimate human play time.
The finite Act data still lacks full coverage of Acts III–VI.
This report does not certify every puzzle, all possible
soft-locks, or the game's first-time length.
