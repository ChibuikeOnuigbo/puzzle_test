# Act V: Nell's two ways out

After the Blind Landing, the two investigations are independent. The
original coat hem proves the ward was not empty. The Far Face proves
Nell could see the memorial being moved. One of these receipts must not
become a made-up prerequisite for opening the other path.

The [scoped rule report](benchmarks/act5-live-recovery.json) checks 1,000
seeded runs of each of the three live JavaScript modules:

- **Blind Landing:** misalignment, the door still being observed, a
  player or critical shutter inside the proposed deletion, reload,
  both deterministic tells and a return to the stair.
- **Returned Hem:** reverse face versus contact face, a wrong bay,
  a three-strike jam that survives reload, recovery behind the
  curtain, reopening by lever or 17 active seconds, and an
  unchanged shadow pose on return.
- **Far Face:** line of sight and occluded sound, capture without losing
  the fitted parts, a pause during the lure, the cleared grille,
  a three-strike jam through reload, a second knock and safe return.

Run `python3 tests/playtest_simulator.py --seeds 1000 --allow-incomplete --with-live-act-five-rules`
from the repository root. The report keeps this live-rule sample separate
from the structural campaign map. It is not a whole-campaign
no-soft-lock result, a 0% Pardon route test, or a timing measurement. The paired browser check in
`scripts/qa/blind-landing.js` independently uses keyboard and native touch
to complete these branches in both orders and check their saved receipts.

## Connected structural slice

The development model now starts in the Quiet Ward, follows the mended
tab through the authentic recess, and joins Returned Hem and Far Face
in the same search. Both entrances require the tab, but neither
requires the other branch’s evidence. The simulation goal files both
receipts and reaches the rear plate; that QA goal is not a new lock.

This is a canonical mirrored layout, with the authentic recess on one
side and the copy on the other. It models losing access to the copy
after the appropriate action, preserving the original floor and the
stair, and recovering both three-strike jams in adjacent cover rooms.
It does not model the optional thaw countdown during the escort, all
camera/frustum angles, the rest of the act, or a puzzle's human
completion time. Live rules and browser checks below the model cover
concrete editions and recovery details separately.

The reverse-reachability search checked **13,076** distinct states in
this slice and found a route to both receipts from all of them. It
includes **531** held hem hooks and **810** jammed lintel frames.
An intentional mutation that closes the real sill after the fold
produces dead states, so the test checks more than a scripted clear.
The full simulator is still partial and cannot issue a release certificate.
