# Service chime

The Full Survey doubles of the linen door can each mimic one part of Mara's
sight card. Check the sill and return tap, then notice the two separate
tells that only the real door can produce: a threshold shadow and a tug on
the hanging cord. Each is shown and described only after making that
specific observation. Neither audio nor color perception is required.
No added condition applies to a normal key or ordinary door.

Fresh Full Survey starts at 90 active seconds (85 below 25 local Pardon).
The clock holds while the sight card or another panel is open, the tab is
hidden, or the fixture is closed. Choosing the real door does not complete
the encounter; shut its latch and get behind the linen press before the
clock expires. The latch and remaining time persist across Continue.
A rejected door lowers the local Pardon by 20; the timeout does not.
Both fail to a fixed tether that preserves the assembled sight card. Zero
Pardon remains playable. Older Full Survey saves keep their configured
untimed encounter; Standard Visit is unchanged.

This is an illustrated pressure encounter using the protected room graph,
not a real-time 3D enemy chase. The graph copies are local to this fixture;
the passage, Linen Room and player's inventory are not deleted. The
seeded replay and browser test commands are:

```sh
node scripts/qa/service-chime-seeds.js
python3 tests/playtest_simulator.py --seeds 1000 --allow-incomplete --with-live-service-chime
node scripts/qa/service-chime-clock.js
node scripts/qa/service-wing.js
```

The simulator reports model, live-rule, and browser coverage separately.
Synthetic clock inputs test boundaries and recoverability; they say
nothing about first-time duration or the rest of the six-act campaign.
