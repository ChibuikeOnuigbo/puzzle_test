# Full Survey playtime evidence

The current goal is **210–240+ minutes of active, first-time play**, not a scripted QA route, the number of puzzle blueprints, or elapsed time with the game paused. The release target in [campaign expansion](CAMPAIGN_EXPANSION.md) calls for a median of at least 210 minutes across five or more uncoached first-time players. No such sample has been recorded.

The offline first-play checker can now accept the full chapter ledger rather
than rejecting a thorough player at 100 named chapters. Its tests exercise
all currently registered names on both finishes and in-progress checkpoints.
That fixture is synthetic; it is not a player sample.

## Witness Tape and Receiving replay, 2026-12-07

The [Witness Tape receipt](benchmarks/guided-witness-tape-sealed.json)
records exact source tree `b006ffdd50edf5bce1d3436bbb06db5dc89d94bd`,
published as `279c9c42c4016dac0a33a5da08013eb5135622e9`. The local commit
recorded by the benchmark has the byte-identical source tree.
A fresh guided Full Survey recovered the Receiving and Witness Tape
receipts, then reached sealed-custody REMEMBER in **14:38.565 active /
14:39.777 wall**. It verified **512** observed runtime responses and
passed **21 survey cases**, five closing checks and no browser errors.

The [Receiving comparison](benchmarks/guided-receiving-refresh-sealed.json)
uses earlier published commit `76a4e99f85d57bbddd32a448bc25c41f50380a82`
with **14:35.102 active / 14:35.973 wall**, 506 source responses, 21
cases, five closing checks and no browser errors. It does not include
Witness Tape. Differences measured across the two runs are not a human
first-play duration or a per-chapter time estimate.

Reproduce from the matching code with
`node scripts/qa/shoot.js --benchmark --sealed --witness-tape`.
Both runs used known solutions; the 210–240+ minute goal remains unverified.

## The Cold Glass sealed replay, 2026-12-06

The [unaltered browser receipt](benchmarks/guided-cold-glass-sealed.json)
matches public commit `9b36e720b7815614d244e538687d889937cbd163`
by its exact served tree `f473e0927f1d7c26069b49381a950964a3d96471`.
A fresh guided Full Survey reached REMEMBER in **12:46.081 active /
12:46.907 wall**, with **479 served sources checked**, all **21 survey
cases**, five closing checks and no browser errors. It used the ordinary
bath exit, fitted the original spacer, used the correct feed and kept
the two-sided print. The serving wagon and Dry Stair evidence were
also filed in the same run.

To reproduce, serve the pinned checkout and run
`node scripts/qa/shoot.js --benchmark --sealed`. The separate
first-person and direct-wipe upgrades were validated on their own trees.
This is a known-answer regression of one route, not a measure of
first-time play or an all-game release certificate.

## Three Servings Returned sealed replay, 2026-12-06

The [unaltered browser receipt](benchmarks/guided-three-servings-sealed.json)
matches published commit `33ae166e84bd7ff895147853792ad6a3dc398665`
by its exact source tree `23d9292c1a439d272a6f230acd03c9f65ad2aed0`.
A fresh known-answer Full Survey reached REMEMBER in **13:00.593
active / 13:01.584 wall**. It used both original grease outlines, rolled
through the two guides, filed the untouched meal tally and retained all
21 survey cases and five closing checks. The harness verified 473 served
source responses and found no browser errors.

Reproduce on that checkout with `node scripts/qa/shoot.js --benchmark --sealed`.
This predates the separate 3D wagon and bathroom-lighting passes. It is an
exact regression for one ending, not a speedrun, uncoached trial, or an
estimate of the length of the campaign.

## Refreshed sealed-custody replay, 2026-12-06

The [unaltered browser receipt](benchmarks/guided-604a046-sealed-after-dream.json)
pins public commit `604a046876afa900ed42ae954002ba82484a529e`.
It reached REMEMBER in **9:45.284 active / 9:45.959 wall**, verified
**240 served source responses**, all **21 survey cases**, all **five
sealed closing checks**, both receipts, and a masked street number
with no browser errors. It includes The Waiting Signal and The
Undelivered, took the illustrated sluice route, and predates the
Button Ledger. The separate native sluice and room tests do not
add time to this receipt.

Reproduce on that pinned checkout with
`node scripts/qa/shoot.js --benchmark --sealed --waiting-signal --undelivered`.
This is a scripted known-answer regression for one ending. It is
not the older public route, a speedrun, or a first-time sample.

## Joined public REMEMBER replay, 2026-12-06

The [unaltered raw browser result](benchmarks/guided-e251b7f-etta-service-rail.json)
pinned `e251b7fc57efee3ff9259e24f0835fad00b635b2` and completed in **17:46.150 active**.
It verified **248 served source responses**, all **21 survey cases**,
three closing checks, both receipts and the street frame. The complete
route includes the two Ash visits, Warm Copy, Etta’s Service Rail,
Waiting Signal and The Undelivered. The physical stair is present;
the later texture pass and Hand Signal Ward are not in this build.
Board and contact tests for those later changes are tracked separately.

Reproduce on the pinned commit: start its local server and run
`node scripts/qa/shoot.js --benchmark --ash-return --waiting-signal --etta-rail --undelivered`.
This follows known answers and must not be treated as a first-play timing.

## Guided regression

These times are benchmarks, not estimates of how long a new person would take. For the current run, a fresh Chromium context starts a Full Survey at the porch and checks the public REMEMBER ending. It includes the mandatory Collector and Transfer Landing. It excludes the optional Ash Annex, Street Index, Beyond the Last Lamp and sealed-custody alternate. High graphics are enabled; fog and tiredness are off. The QA flag keeps the walkthrough’s projection layout repeatable. Menu setup, screenshots and video holds are outside the timing. The guided route still includes some deliberate failed inputs, animation pacing and an explicit QA check of the optional mirror repair, so this is not an optimized speedrun.

Use `npm run benchmark:guided` (with the checkout served and `HOUSE17_CHROMIUM` set). A completed run writes actual wall time, the game's active clock, chapter buckets, commit, both ending receipts and browser errors. It writes no completion receipt after a failed walkthrough. The clocks distinguish pause from active browsing; assigned chapter buckets are not separately timed chapters or evidence of balance.

| Pinned game commit | Wall time | Active game time | Outcome |
| --- | ---: | ---: | --- |
| `ee9f6681140d00e31f3909b92f2e09bb9b2fb9a6` | 4:31.948 | 4:31.743 | Previous public REMEMBER check, before the expanded chase and Transfer Landing |
| `3acd01d0313ffcc6696aa84ea54425b45feddbe1` | 4:42.367 | 4:42.226 | Public REMEMBER, 21/21 survey cases, both receipts, zero browser errors |

[Historical raw receipt](benchmarks/guided-3acd01d.json). That run used a 1440 × 900 viewport and edition 4354. A first attempt did not reach the ending: the walkthrough timed out after clicking the drain shortcut. The successful run waited for an actual click target and completed the reciprocal drain route; the dedicated Street Below test also passed independently. The failed attempt has no credited time.

The later [Cork Walk receipt](benchmarks/guided-7e64210.json) at published
`7e64210` (tree `bb826b77b0880fbd8e9edb14f2787c930638847e`) measured
**337.207 seconds active** / 337.376 seconds elapsed for edition 4344.
The later [QA baseline](benchmarks/guided-b8d0faf.json) and
[development-toolchain retest](benchmarks/guided-4687c60.json) measured
338.042 and 338.709 seconds active, respectively. Both closing receipts,
all 21 cases and no browser errors were required. The [Stone Hoist receipt](benchmarks/guided-6693bbf.json) measured 355.670 seconds active and traversed the new physical crossing. The [Breath Register](benchmarks/guided-bc1b1f9.json) and [Blind Landing](benchmarks/guided-ca904f4.json) runs measured 359.988 and 358.467 seconds active with their actual new routes. Raw differences include edition and environment variation, not human playtime.

The [Collector watched-shelf receipt](benchmarks/guided-collector-watched-shelf.json)
took **554.625 s active / 555.118 s wall** to reach public REMEMBER
with both receipts, 21/21 cases, three closing checks, and no browser errors.
The local run and public commit `44dc8a7` have identical tree
`b0c2a975f8ed4fb69ac952f454ec99b2ca1cff9b`. The source checker verified 218 responses.
A short known-route run is regression evidence only; neither the subsequent
Rain Bench nor uncoached exploration is timed by this receipt.

For the early side route, use `npm run benchmark:guided -- --chalk-yard`.
The harness enters normally, returns through the front threshold, handles the
Rain Bench and Chalk Yard objects, files both pieces of evidence, and then
continues to the usual ending. It records their separate active chapter
splits; the route flag changes coverage, not the definition of first play.

The [fresh Chalk Yard route](benchmarks/guided-chalk-yard-full-route.json) reached
public REMEMBER with the Rain Bench sleeve and Dry Store card both filed. The
run recorded **547.647 s active / 548.115 s wall**, including
**2.155 s** in the Rain Bench and **2.970 s** in the Chalk Yard and Dry Store.
Both ending receipts, 21/21 survey cases, three closing checks and no browser
errors were verified. The tested published commit is `9b244cd` with tree
`29712d0fa83f765a95b28958cb45a4ba68572218`. There were 221 verified responses.
This is a known-answer full-route check, not a first-play sample.

Use `npm run qa:playtime -- RECEIPT.json` to read the evidence. These V1
receipts remain valid smoke tests, not qualifying reports. New runs
include a unique run identifier and UTC start/end. Run
`npm run qa:playtime -- --require-duration FIRST.json SECOND.json THIRD.json`
in chronological order from the release checkout if using it as a gate. The
strict check requires receipts from the current tree. A short run,
failed run, duplicate, overlap, or a changed release tree cannot form
part of the same qualifying streak. No current receipt qualifies for
the 210-minute guided threshold. Even a qualifying guided streak would
not measure a new person's playtime. The timestamps are local diagnostic
records, not cryptographic attestation. Current audit status belongs
in [DEV_LOG](../DEV_LOG.md).

Do not use the difference between the two QA runs to infer extra human playtime. The next duration work is more playable exploration and an uncoached timing sample, not lengthening scripted waits.

### Sealed custody route

Run `npm run benchmark:guided -- --sealed` to start a separate fresh
Full Survey, seal the original for custody rather than file it publicly,
and complete the reflected carrier at the window archive. It writes its
own receipt only after the real ending, all 21 survey cases, all five
closing checks, both custody receipts, a withheld street address and a
clean browser error scan. This is a known-answer alternate, not
first-play evidence and not part of the three-pass public duration gate.

### Beyond the Last Lamp

Run `npm run benchmark:guided -- --last-lamp` for another fresh route.
At the genuine street exit the runner walks the Lantern Cut, reads the
reversed lamp, uses cover, records the tram tracks and comes back
through the real drain before completing public REMEMBER. It requires
the optional proof in addition to both regular receipts. Its evidence
does not count for the plain public-route duration gate.

### Street Index

Run `npm run benchmark:guided -- --street-index` for a separate fresh
route. At Transfer Landing it joins the fork and skin, prints the
cracked state, rings the chime from outside, compares the mended
impression, and files the correct drawer’s unclaimed departure record.
Its receipt requires that filed proof as well as both public receipts.
It is not part of the plain public duration gate.

### Ash Annex

Run `npm run benchmark:guided -- --ash-annex` for a fresh public route
with the optional embedded WebGL challenge. The run enters through
the Projection Booth, retrieves both parts, fits the picture, swaps
rooms, rings the other bell and takes the physical pressure foil.
It directly uses the same movement inputs and verifies both the
study return and the open shortcut. The benchmark uses the built-in
QA aiming aid and records that in its receipt. It does not measure
human aiming time or count toward the plain public duration gate.


### ERASE

Run `npm run benchmark:guided -- --erase-reel` for the intentional
loss of the original. A good run files all 21 investigative cases and
sees the stopped-dispatch ending without a returned proof, public street
frame, or closing audit. This outcome is regression evidence only.

### Pin the served source

Guided receipts now take the Git commit and tree **before** starting.
The head cannot change during the run, and tracked runtime paths must
be clean at both ends. Loaded same-origin HTML, JavaScript, and CSS
responses are checked against the original commit's blobs, including
code loaded again or by a later route. A stale server, mid-run change
to a loaded file, or wrong checkout fails the run without emitting a
new receipt. Use a dedicated immutable local worktree for each replay.

Schema 3 adds the browser response count and source digest. Schema 1
and 2 receipts still count as historical regression evidence, but not
toward the new three-run time gate. It verifies served code, not each
image byte, independent players, or human playtime.

### Play the three chapters in story order

`npm run benchmark:guided -- --relief-clerk` follows the ordinary
public story, then takes the optional Lantern Semaphore, Repair Room and
Relief Clerk detour after the West Bedroom. It solves from actual
observations, never injects a starting save or moves flags, and returns
to the normal ending. The receipt needs all three chapter records,
including that the clerk really recognized the letter. It is a
different known-answer route, not qualifying 210-minute evidence.

### Two Tines sealed regression on the exact illustrated release

Observed browser route: active **12 min 14.846 s**, wall **12 min 15.518 s**.
The script already knew the answers and never substitutes for an uncoached
sample. It confirmed Two Tines, Cold Glass, Three Servings Returned, 21 survey
checks, five closing checks and REMEMBER; no browser errors. Observed sources:
485 exact HTML/CSS/JavaScript responses, at Merkle-equivalent Git tree
`98a18627c6689f00cb59e0a3059c928537f9ddbd`. See
[the unmodified machine receipt](benchmarks/guided-two-tines-sealed.json).
This is not a measurement of the native view or a playtime certificate.

## Cold Pantry stair replay, 2026-12-07

The [source-checked receipt](benchmarks/guided-cold-pantry-grounding-sealed.json)
follows published branch commit `eb48b45f4960da5f6cd25636a2a227cd4d54b9be`
via its exact source tree `a0ea654035ab378054ae9157c242f0ec3a0774fe`.
It reached sealed-custody REMEMBER in **11:24.565 active / 11:25.235 wall**,
with 523 verified runtime responses, 21/21 survey cases, five closing checks and
no browser errors. It includes Washhouse and Witness Tape, not the optional
stage cases. This is a known-answer browser regression, not first-play length.
