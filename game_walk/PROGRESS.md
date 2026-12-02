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

The ten walkthrough clips total **7 minutes 31.213 seconds** at normal speed. The ending receipt logged **7 minutes 21.347 seconds** in the foreground and **42** filed checks, including all four demonstration checks. The run reached **REMEMBER** at the public register. Four in the Frame shows the disc and tape calibration. The Cut Frames shows the two rebuilt circuits, a dodge, a failed exposure, and a successful retry. The full video falls **2 hours 52 minutes 28.787 seconds** short of three hours. [Measured timings](TIMINGS.md)

## Playable workstations

Full Survey uses 21 evidence checks across nine workstations in 19 locations. The demonstration and second pass add four checks each. The transfer book and Mara’s unsent report add five each. Playing the corrected master adds three closing checks on the way back to the porch. New Full Survey runs file the demonstration and second pass before the bedroom changes, the transfer dispatch before entering the booth, and the report before entering the Splice Room. Earlier Full Survey saves can follow these trails before opening the sealed door.

| Chapter | Playable checks |
| --- | --- |
| The Delivery | Rebuild the frontage with brass stops, measure past the porch lamp, and light a pressed carbon leaf from the side. |
| Four in the Frame | Rebuild and weigh the reserve tray, tare the dish, and reproduce the quiet dinner setting. Use the Conservatory gramophone and Study tape to match three contact lengths at one speed. |
| The Reference Frames | Align the initial receiver call and lift the extra impression off the plate. Replay four exposures from each of three rooms, retrieve the three calibration tags, and pin the corrected times to identify the origin of the copy. |
| The West Door | Fit the rotated window tracing, lay out the linen bolt, and file the four original reports beside the separate test. |
| The Room That Goes Missing | Escape via cover, match the three skies, test the bed clearance, and quarantine the duplicate whose reverse lacks raised rings. Mark the Staff route back. |
| The Transfer Book | Fit Mara Hale’s carrier, gather the blotting and linen records, check the eight-step stair tally, and file six original transfers in the reconstructed order. |
| The Cut Frames | Set the physical frame drums and preview their exposures on the projection wall. Read the uncut strip and clear the Signal Test. In the Return Circuit, three shared lamps control the rolling shutter. The starting reading selects one of four relay combinations. |
| The Unsent Report | Recover the letter and witness contact, align the Study carbon on two pins, identify the matching office reel by sound or printed strip, and reproduce the filing error. The alignment and pulse sequence vary between visits. |
| The Splice Room | Trim the test frame, match the whole proof, and send the corrected record to the street register or the sealed evidence sleeve. |
| The Second Delivery | Replay three porch exposures on CAM 05, verify both gate positions, and either align the public plate or authenticate the sealed impression. The two receipts reveal different parts of Mara Hale’s instructions. |

## Work toward a verified three-hour first play

The story bible budgets 203 main-route minutes for the complete expansion. Time unfamiliar players with the chapter receipt. Include reading and deduction time, exclude breaks, and note which clue led to each retry. The solved recording measures the verified route at normal speed. [Pacing budget](../docs/STORY_BIBLE.md#pacing-budget-in-minutes)

- [x] Give the inspector a second, contradictory delivery to verify against the two intact gates. Reuse the porch and the original route card.
- [x] Add a timed sequence of changed reference frames with a paper trail players can cross-check in the rooms. The exposure order varies by save and each reading stays available on demand.
- [x] Use the West and Archive tools to recover the operator’s six original transfers. Three sets of measurements and witness notes vary the route.
- [x] Add the Return Circuit as a second projection chamber. Verify the shutter and saved exit under keyboard and touch.
- [x] Extend the office dispatch into a final playable return to the porch, with a different last clue for each destination.
- [x] Develop Mara’s unsent report into an investigation across the restored room, Study, and original office recordings. Give the inspector evidence to reconstruct why the office lost the address before committing the reel.
- [x] Recover the earlier demonstration records through the Conservatory gramophone and Study tape. Use audible clues with readable transcripts to show what the surveyors measured before the mistaken filing.
- [x] Put the frame selector controls in the Projection Booth and improve both first-person circuits. Verify shutter depth, a completed run after Continue, pulse collision and touch controls.
- [ ] Measure first plays and use the per-chapter times to choose where to add story and puzzles. Keep one uninterrupted solve at normal speed for comparison.

## Reproduce the recording

Run the game on port 3000. The recorder uses Chromium, Playwright, ffmpeg and ffprobe. It drives the ordinary game controls, uses known solutions and repeatable creature placement, and turns fog and tiredness off for the recording.

~~~sh
HOUSE17_CHROMIUM=/usr/bin/chromium npm run walkthrough
~~~
