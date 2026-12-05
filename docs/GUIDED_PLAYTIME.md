# Full Survey playtime evidence

The current goal is **210–240+ minutes of active, first-time play**, not a scripted QA route, the number of puzzle blueprints, or elapsed time with the game paused. The release target in [campaign expansion](CAMPAIGN_EXPANSION.md) calls for a median of at least 210 minutes across five or more uncoached first-time players. No such sample has been recorded.

## Guided regression

These times are benchmarks, not estimates of how long a new person would take. For the current run, a fresh Chromium context starts a Full Survey at the porch and checks the public REMEMBER ending. It includes the mandatory Collector and Transfer Landing. It excludes the optional Ash Annex, Street Index and sealed-custody alternate. High graphics are enabled; fog and tiredness are off. The QA flag keeps the walkthrough’s projection layout repeatable. Menu setup, screenshots and video holds are outside the timing. The guided route still includes some deliberate failed inputs, animation pacing and an explicit QA check of the optional mirror repair, so this is not an optimized speedrun.

Use `npm run benchmark:guided` (with the checkout served and `HOUSE17_CHROMIUM` set). A completed run writes actual wall time, the game's active clock, chapter buckets, commit, both ending receipts and browser errors. It writes no completion receipt after a failed walkthrough. The clocks distinguish pause from active browsing; assigned chapter buckets are not separately timed chapters or evidence of balance.

| Pinned game commit | Wall time | Active game time | Outcome |
| --- | ---: | ---: | --- |
| `ee9f6681140d00e31f3909b92f2e09bb9b2fb9a6` | 4:31.948 | 4:31.743 | Previous public REMEMBER check, before the expanded chase and Transfer Landing |
| `3acd01d0313ffcc6696aa84ea54425b45feddbe1` | 4:42.367 | 4:42.226 | Public REMEMBER, 21/21 survey cases, both receipts, zero browser errors |

[Historical raw receipt](benchmarks/guided-3acd01d.json). That run used a 1440 × 900 viewport and edition 4354. A first attempt did not reach the ending: the walkthrough timed out after clicking the drain shortcut. The successful run waited for an actual click target and completed the reciprocal drain route; the dedicated Street Below test also passed independently. The failed attempt has no credited time.

The later [Cork Walk receipt](benchmarks/guided-7e64210.json) at published
`7e64210` (tree `bb826b77b0880fbd8e9edb14f2787c930638847e`) measured
**337.207 seconds active** / 337.376 seconds elapsed for edition 4344. It is
the latest committed gameplay receipt here; both closing receipts, all
21 cases and no browser errors were required. Use `npm run qa:playtime -- RECEIPT.json`
to classify this evidence. No current receipt qualifies for the 210-minute
guided threshold, and a future three-run guided streak would still not
measure a new person's playtime. Current audit status belongs in [DEV_LOG](../DEV_LOG.md).

Do not use the difference between the two QA runs to infer extra human playtime. The next duration work is more playable exploration and an uncoached timing sample, not lengthening scripted waits.
