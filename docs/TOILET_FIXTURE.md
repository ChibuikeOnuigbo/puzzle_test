# Bathroom fixture

The bathroom has the only mounted, interactive toilet in House 17. It is an
optional prop, not a puzzle lock. The existing seat and flush hotspots,
accessible names, seat pivot, saved seat position, and sounds stay in place.
No fixture is a source of progression items.

- **Ceramic:** All qualities draw the grounded bowl, trap pedestal, tank,
  hardware and the clipped waterline. Medium adds the exposed inlet, sculpted
  trapway and glaze shading. High adds fixture-specific ceramic crazing,
  discoloration and base fastenings. Art is authored SVG, with no new downloads.
- **Flush:** The visible rim flow builds first. The bowl widens and rises,
  recedes to a low point, then fills back to the idle waterline over about
  1.9 seconds. A fixed escutcheon holds the momentary lever; only the lever
  moves. Closed lids hide the bowl. Repainting while water is still flowing
  resumes the current phase rather than restarting it. Reload saves the seat,
  not the flush. No additional dialogue covers the interaction.
- **Reduced motion:** Either the game setting or the operating-system setting
  replaces the animated flush with a still ripple for the cycle. The sound
  remains unless audio is disabled. The still uses the same basin clipping.

From a locally served build, run:

```sh
HOUSE17_QA_URL=http://127.0.0.1:3000 \
HOUSE17_CHROMIUM=/path/to/chromium \
HOUSE17_PLUMBING_CAPTURE=/path/for/screenshots \
node scripts/qa/plumbing-fixtures.js
```

The test starts through the actual title menu; it selects the Bathroom and
Kitchen for focused interaction tests. It exercises keyboard, mouse, touch,
saved seat position, all three quality tiers and OS reduced motion. In desktop
Chromium it checks the actual SVG water width at the surge, drain and refill,
and the actual lever angle during the return. This is authored 2D projection and
timing, not a fluid or plumbing simulation.

Published [pinned fresh replay](benchmarks/guided-25a65cc-toilet.json), known solutions.
