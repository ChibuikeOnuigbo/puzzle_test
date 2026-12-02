# HOUSE 17 walkthrough and production log

[Chapter player](index.html) · [Written walkthrough](WALKTHROUGH.md) · [Measured timings](TIMINGS.md)

## Deliverables

- [x] Record a continuous Full Survey playthrough from the menu to the ending and split it into chapters.
- [x] Capture the bedroom deletion, hiding under the bed, escape, archive restoration, and both failure and recovery in the pixel encounter.
- [x] Add trackable field cases that use details in the nineteen existing locations.
- [x] Record the running time of each clip and sum the clips at normal speed.
- [x] Compare the recorded time with 180 minutes and keep the remaining first-play work here.
- [ ] Verify a three-hour first play with players who have neither solved the game nor seen the walkthrough.

## Recorded result

The eight walkthrough clips total **6 minutes 19.139 seconds** at normal speed. The ending receipt logged **6 minutes 8.899 seconds** in the foreground, all **21** field cases, all **4** second-pass checks, all **3** closing checks, and **REMEMBER** at the public register. The Reference Frames now runs **56.672 seconds**, up **21.003 seconds** from the previous recording. Other chapters moved faster in this run. The full video falls **2 hours 53 minutes 40.861 seconds** short of three hours. [Measured timings](TIMINGS.md)

## Playable workstations

Full Survey uses 21 evidence checks across nine workstations in the same 19 locations. The second pass adds four checks at the receiver. Playing the corrected master adds three closing checks on the way back to the porch. Existing Full Survey saves can play the second pass from the receiver before reaching the Splice Room. New Full Survey runs file it before the bedroom changes.

| Chapter | Playable checks |
| --- | --- |
| The Delivery | Rebuild the frontage with brass stops, measure past the porch lamp, and light a pressed carbon leaf from the side. |
| Four in the Frame | Rebuild and weigh the reserve tray, tare the empty dish, and reproduce the quiet dinner setting from the serving slip. |
| The Reference Frames | Align the initial receiver call and lift the extra impression off the plate. Replay four exposures from each of three rooms, retrieve the three calibration tags, and pin the corrected times to identify the origin of the copy. |
| The West Door | Fit the rotated window tracing, lay out the linen bolt, and file the four original reports beside the separate test. |
| The Room That Goes Missing | Escape via cover, match the three skies, test the bed clearance, and quarantine the duplicate whose reverse lacks raised rings. Mark the Staff route back. |
| The Cut Frames | Read the uncut strip under transmitted light and clear the Signal Test. In the Return Circuit, three shared lamps control the rolling shutter. The starting reading selects one of four relay combinations. |
| The Splice Room | Trim the test frame, match the whole proof, and send the corrected record to the street register or the sealed evidence sleeve. |
| The Second Delivery | Replay three porch exposures on CAM 05, verify both gate positions, and either align the public plate or authenticate the sealed impression. The two receipts reveal different parts of Mara Hale’s instructions. |

## Work toward a verified three-hour first play

The story bible budgets 203 main-route minutes for the complete expansion. Time unfamiliar players with the chapter receipt. Include reading and deduction time, exclude breaks, and note which clue led to each retry. The solved recording measures the verified route at normal speed. [Pacing budget](../docs/STORY_BIBLE.md#pacing-budget-in-minutes)

- [x] Give the inspector a second, contradictory delivery to verify against the two intact gates. Reuse the porch and the original route card.
- [x] Add a timed sequence of changed reference frames with a paper trail players can cross-check in the rooms. The exposure order varies by save and each reading stays available on demand.
- [ ] Use the West and Archive tools for a longer follow-up about the operator’s route. Let the player recover the order of the original print transfers from several physical sources.
- [x] Add the Return Circuit as a second projection chamber. Verify the shutter and saved exit under keyboard and touch.
- [x] Extend the office dispatch into a final playable return to the porch, with a different last clue for each destination.
- [ ] Measure first plays and use the per-chapter times to choose where to add story and puzzles. Keep one uninterrupted solve at normal speed for comparison.

## Reproduce the recording

Run the game on port 3000. The recorder uses Chromium, Playwright, ffmpeg and ffprobe. It drives the ordinary game controls, uses known solutions and repeatable creature placement, and turns fog and tiredness off for the recording.

~~~sh
HOUSE17_CHROMIUM=/usr/bin/chromium npm run walkthrough
~~~
