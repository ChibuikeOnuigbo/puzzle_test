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
from the existing abstract map for Acts I–IV. It is not an exhaustive
Act V model, a whole-campaign no-soft-lock result, a 0% Pardon route test,
or a timing measurement. The paired browser check in
`scripts/qa/blind-landing.js` independently uses keyboard and native touch
to complete these branches in both orders and check their saved receipts.
