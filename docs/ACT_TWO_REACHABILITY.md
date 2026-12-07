# Act II: second-pass cassette and West Door safety check

This is a structural slice of the existing Full Survey, not all of Act II
and not a new timed chapter. Its start assumes the gate record, drain, hanging docket and first three
Reference cases were filed and the ordinary study and basement entrances had
already been opened with their usual keys. It ends inside the restored
West Bedroom; it does not model the Borrowed Wall, the Collector chase
or the alternate upstairs entrance to the Front Bedroom.

On fresh Full Survey saves, this slice still covers the optional cassette.
The main route to the Collector does not require it; the three physical
anomalies and the West dossier still do. The state count below applies
to the modeled cassette-and-West sequence, not to the shortened route.

The Basement cassette, three field tags, corrected clock alignment and
earliest changed exposure are modeled as distinct actions. A second
sequence installs the linen pad and brass grip, distinguishes the
forged witness under raking light, and reads a physical cube to file the
painting. A false lift or complete wrong seal can add a mark. After three
marks, only wiping the lens frees the blocked actions. Leaving the scene
and returning does not remove marks or completed evidence. The model
keeps the early West Door detour visible until restoration, then proves
the return via the upstairs landing and the entry into the real West
Bedroom remain reachable.

The bounded graph enumerated 14,673 states, including 2,144 with a
clouded lens. Every modeled state retained a route to completion. These
counts do not include all runtime inputs or the rest of the campaign.
Act II deliberately has no simulated completion minutes. Act I's
separately authored action estimates are still not human timing.

```sh
python3 tests/playtest_simulator.py --seeds 1000 --allow-incomplete
python3 -m unittest discover -s tests
node scripts/qa/act-two-slice.js
```

The browser test plays the actual connected slice on desktop and touch
from that explicit checkpoint. It checks corrected exposures, reload,
three bad lifts, leaving and returning with the jam intact, wiping the
lens without losing parts and exiting into the restored room. No
walkthrough answer is supplied for either instrument.
