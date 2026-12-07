# Repeatable tests for six live room rules

Run from the repo root:

```sh
python3 tests/playtest_simulator.py --seeds 1000 --seed-start 0 --allow-incomplete --with-live-room-rules
```

The Python output has two distinct sections:

- **Campaign model:** the current modeled opening slice through the service receipt,
  Dispatch Cage, accepted Gate Negative and the actual street drain. The modeled
  threshold treats the chosen correct latch-and-cover route as one
  transition. The separate engine replay covers failure, timing holds
  and recovery; the explicit release blockers still apply.
- **Live room rules:** actions against the actual Service Chime, Tether
  Court, Aperture Ward, Absent Caller, Printmaker Survey and Under-Shelf Route JavaScript. Each scenario
  completes with its own seeded exceptions and counters. It does not
  boot the browser, rate clue quality, or measure first-play duration.

Specific sequences cover the Service Chime's expiry, false threshold,
pause and zero Pardon; Tether Court's three-strike recovery, 17 active
seconds behind cover, safe dropped proof, and a synthetic full-bag
variant; Aperture Ward's alternate part order and hot-frame reload; and
the Absent Caller's muted-compatible deduction, forced retreat, exact
held actor and veto against deleting a room containing the original.
The synthetic Tether bag is a stress input to that room's rules, not a
claim that the whole browser game uses a six-item inventory limit.
The Printmaker replay mixes which clue and part is handled first,
continues a held press and a dropped original after reload, and proves
unguarded reprinting cannot sever the last route to that original.
The Under-Shelf replay uses the actual room state reducer and doorway
eligibility. It enumerates every reachable cart/approach state for each
seed, then checks variable moves, failed cover, serialization and exit.
The same ten states recur across six layout editions. The replay proves
that each scoped state can reach the wax and leave the ordinary passage;
it is not a claim about unmodeled chapters, inventory or monsters.

Omit `--allow-incomplete` for an intentionally failing release check
while coverage is partial. Previous automation using
`--with-live-service-chime` still returns just that one module.
