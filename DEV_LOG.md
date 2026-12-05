# House 17 development log

**Status:** active development. Continue testing and improving after each PR
and measurement milestone. Pause only on Chibuike's explicit instruction.
This log is a coverage and evidence record, not a release certificate.

## Duration and reliability

| Measure | Latest evidence |
| --- | --- |
| First-time active campaign length | **Not measured.** No uncoached sample. No reliable duration estimate yet. Target: **210–240+ minutes**, aiming for at least five fresh comparable first plays. |
| Exact guided main-route benchmark | **5:37.207 active** (5:37.376 wall), at [7e64210](https://github.com/ChibuikeOnuigbo/puzzle_test/commit/7e6421070c412de6af9f28186bb13bbae1700477), tree `bb826b77b0880fbd8e9edb14f2787c930638847e`. Known solutions, 21/21 cases, both closing receipts and zero captured browser errors. [Raw receipt](docs/benchmarks/guided-7e64210.json). |
| Model and content evidence | 1,176 catalog clue entries; not 1,176 individually playable scenes. Seeded unit runs check specified graphs and puzzle rules, not the length or quality of a first play. |
| Consecutive qualified automated duration passes | **0 of 3**. The current automated receipt covers the public REMEMBER path only. It excludes Ash Annex, Street Index, Beyond the Last Lamp, the sealed alternate, setup and capture. Different paths need their own receipts. |
| Critical bugs | None observed on the pinned guided route. No all-route, all-platform, or zero-critical certification. |

Playtime bounds: count active exploration, puzzle attempts and reading,
not time paused or in setup; retain exact source tree, edition, route,
stage splits, tested endings, manual interventions and error scan.
Guided success is necessary regression evidence, not a substitute for
first-time data. Do not add delays, repeated tasks, or forced replay to
increase the number.

## 2026-12-05: QA baseline

- Inventory every tracked file with `npm run qa:audit`. It parses JS
  and Python and JSON/JSONL, parses checked-in HTML and SVG without
  executing uploads, checks direct HTML/CSS and walkthrough playlist references, and probes raster
  and video assets. It does not crawl for every runtime-created URL,
  audit each branch of every script, fetch external links, or replace
  full browser/performance tests. Walkthrough clips and art references
  make up most checkout bytes. A cold Chromium entry reached the fresh
  porch with 107 resource requests, 2,100,147 transferred bytes, zero video
  requests, and zero failing responses in a plain local HTTP run. This is
  not a production/phone performance benchmark. The empty local shell
  bootstrap marker was removed and ignored; it was not used by gameplay.
- Preserved a known-solution browser receipt pinned by its exact tree.
  `npm run qa:playtime -- RECEIPTS...` checks benchmark structure, outcome,
  browser errors, receipts, duplicate files and the 210-minute guided
  streak on the same tree. It cannot issue a full-game/human certificate.
- Reproduced two stale QA harness issues on the previous content: Annex
  assumed only 20 registered rooms; Office Report expected a popup for
  physical Watch Gallery scene captures. Verify graph registration,
  reachability and the intended reciprocal Annex edges instead of a
  total-room literal. Classify explicit room shots as room shots while
  checking all modal bounds. The standalone Vault test now serves the
  real entry tree and detects failed asset loads. Isolated Witness Desk fixtures now model
  the completed Cork Walk prerequisite, or deliberately use a pre-feature save.
- Checked the independent Annex and Office Report browser suites,
  the real standalone Vault and 18 other Node checks, 10 Python tests,
  the scoped 1,000-seed model, and the 400-entry blueprint schema. Those
  400 text entries are not 400 live levels.
- Shipped game checkpoint: Cork Walk's 2-room Hound pursuit, recovered
  quiet-route ledger and original soot/patched appearances; 12 active
  threat roles in the [roster](docs/CREATURE_ROSTER.md).
- Private study stays open. Latest reviewed batch: 35 art files and
  175 video frame views. No third-party reference or account data is
  shipped. Separate findings from game assets and verify licenses.

## Dependency vetting

- The lockfile audit flagged three high findings in development tools:
  `sharp`, `ws`, and `jsdom` through `ws`. They are not production
  dependencies of the static browser game. Upgraded Sharp 0.33.5 → 0.35.6
  and refreshed the locked socket client 8.21.3 → 8.23.1, keeping jsdom
  at 24.1.3. The fresh installed tree's advisory scan reports zero known
  npm findings. That's a scoped registry result, not a security guarantee.
- [Sharp advisory](https://github.com/advisories/GHSA-wq5f-xc86-pv6w) ·
  [ws advisory](https://github.com/advisories/GHSA-37g9-w4hg-h9qr).
  The audit tools now require Node 20.9+ because of the updated image
  library; browser gameplay still uses no Node server. Use a current
  Node LTS, Python 3, FFprobe, and the installed Chromium path for QA.

## Next loop

1. Fetch and inspect the published diff before starting another feature.
   Rerun the audit from a clean tree. Prioritize broken gates and check
   browser-load failures, save migration and 320/360px touch rather than
   asserting everything is covered by one script.
2. Build the promised Golem as a moving physical obstruction: keep
   both exits in a stable view, use a two-piece clearance tool to align
   a safe route, and preserve an alternate return while it moves. Reuse
   graph guards without duplicating the Bell Room swap or adding filler.
3. Run focused, real-entry browser tests plus a full guided regression
   on the exact tree. Separately add coverage receipts for each other
   ending and optional branch. Save the next measured result here in the
   follow-up and in the PR without relabeling an older receipt.
4. After every PR update, review again from the published tree, fix
   confirmed regressions, then take the next related task without
   waiting for design approval. Repeat independently of duration status.

See [benchmark method](docs/GUIDED_PLAYTIME.md) and
[verification layers](docs/OVERHAUL_QA.md).
