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

## Walkable Service Chime

New Full Survey runs enter the closed service foyer once the soot
rubbing and the stencil have been fitted together. Nothing counts down
until you pull the bell. Compare the joined card with the wear and
return tap of each physical doorway; the original also casts a sill
shadow and draws its jamb thread. The clock pauses while reading the
card or inspecting a sill/jamb, in the pause menu, during room
transitions and while the tab is hidden. The dial is mounted on the
wall, not a separate always-on HUD.

Step through the real threshold to the Linen Landing. Shut and latch
the actual door leaf, go around the heavy press, and take cover behind
its blanket. The door hardware is part of the moving leaf. If the
clock expires or the wrong jamb is crossed, follow the fixed tether.
It returns you to the foyer and the original tools stay filed. The
fixed foyer and original stairs are never cut off. The campaign does
not add a second Service Chime puzzle or increase the timer.

The previous alternate panel is still playable. Select its low console
in the foyer **before** the first ring; the ordinary hatch then invokes
the existing panel. Older Full Survey saves retain the version they
started. Standard Visit and ordinary keyed doors do not change.

The room art is original layered SVG, stable across phone and desktop.
[Science Museum Group’s folding mangle](https://collection.sciencemuseumgroup.org.uk/objects/co49356/folding-mangle)
informed the proportions of the cast rollers only. The
[official Forgotten Hill: Puppeteer guide](https://www.forgotten-hill.com/blog/game-guide-puppeteer-1/)
was a reference for keeping the room dressing visible while a small
clue is examined. Neither game art nor museum images are shipped.
Run `node --test tests/chime_hall.test.js` and
`node scripts/qa/chime-hall.js` with the local browser configuration.

Published evidence: [pinned browser replay](benchmarks/guided-b3f9b58-walkable-service-chime.json), [finite transfer audit](benchmarks/walkable-chime-reachability.json) and [room quality audit](benchmarks/walkable-chime-quality.json).
