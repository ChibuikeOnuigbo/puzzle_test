# HOUSE 17 walkthrough and production log

[Chapter player](index.html) · [Written walkthrough](WALKTHROUGH.md) · [Measured timings](TIMINGS.md)

## Deliverables

- [x] Record a continuous Full Survey playthrough from the menu to the ending and split it into chapters.
- [x] Record the sealed ending from the saved dispatch choice in the Splice Room.
- [x] Capture the bedroom deletion, hiding under the bed, escape, archive restoration, and both failure and recovery in the pixel encounter.
- [x] Add trackable field cases that use details in the nineteen existing locations.
- [x] Record the running time of each clip and sum the clips at normal speed.
- [x] Compare the recorded time with 180 minutes and keep the remaining first-play work here.
- [ ] Verify a three-hour first play with players who have neither solved the game nor seen the walkthrough.

## Recorded result

The ten public-register clips total **7 minutes 42.403 seconds** at normal speed. The ending receipt logged **7 minutes 32.679 seconds** in the foreground and **42** filed checks. The run reached **REMEMBER** at the public register. The full recording falls **2 hours 52 minutes 17.597 seconds** short of three hours. [Measured timings](TIMINGS.md)

The **33.667-second** alternate clip starts at the saved dispatch choice in the Splice Room. It authenticates the sleeve, visits the Dining Room, and files all five closing checks by latching the window archive drawer. Its duration is measured independently of the public run. [Alternate clip](alternates/sealed-window-archive.mp4) · [Alternate timing](alternates/timings.json)

## Playable workstations

Full Survey uses 21 evidence checks across nine workstations in 19 locations. The demonstration and second pass add four checks each. The transfer book and Mara’s unsent report add five each. Playing the corrected master adds three checks on the public route or five on the sealed route. New Full Survey runs file the demonstration and second pass before the bedroom changes, the transfer dispatch before entering the booth, and the report before entering the Splice Room. Earlier Full Survey saves can follow these trails before opening the sealed door.

| Chapter | Playable checks |
| --- | --- |
| The Delivery | Rebuild the frontage with brass stops, measure past the porch lamp, and light a pressed carbon leaf from the side. |
| Four in the Frame | Rebuild and weigh the reserve tray, tare the dish, and reproduce the quiet dinner setting. Light the attic with the picked-up flashlight, then use the Conservatory gramophone and Study tape to match three contact lengths at one speed. |
| The Reference Frames | Align the initial receiver call and lift the extra impression off the plate. Replay four exposures from each of three rooms, retrieve the three calibration tags, and pin the corrected times to identify the origin of the copy. |
| The West Door | Fit the rotated window tracing, lay out the linen bolt, and file the four original reports beside the separate test. |
| The Room That Goes Missing | Escape via cover, match the three skies, test the bed clearance, and quarantine the duplicate whose reverse lacks raised rings. Mark the Staff route back. |
| The Transfer Book | Fit Mara Hale’s carrier, gather the blotting and linen records, check the eight-step stair tally, and file six original transfers in the reconstructed order. |
| The Cut Frames | Set the frame drums, mount and align the strip on the light box, then set the shutter and relay contacts on the booth console. Faults in the circuits can hear a pulse and search its source. The Return Circuit’s starting lamps select one of four relay combinations. |
| The Unsent Report | Recover the letter and witness contact, align the Study carbon on two pins, identify the matching office reel by sound or printed strip, and reproduce the filing error. The alignment and pulse sequence vary between visits. |
| The Splice Room | Move the cutting head in 12- and single-frame steps. Fit the whole print, choose the gear and hand-crank turns, then send the corrected record to the street register or the sealed evidence sleeve. |
| The Second Delivery | Replay three porch exposures on CAM 05, verify both gate positions, then pin the public plate with the porch carrier or authenticate the sealed impression. |
| The Window Archive | Carry the verified sleeve to the Dining Room, match its three pins to a rail measured from the opposite edge, and close the archive drawer. |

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
- [x] Put the lamp, mount and carriage on the Negative Vault light box, and move trim and proof onto the Splice Room bench.
- [x] Add a downloadable timing receipt with chapter splits, hints and check counts. Save foreground time when the tab is hidden or the page is left.
- [x] Give the sealed delivery a physical custody drawer in the Dining Room so Mara’s original reaches the window archive through a player action.
- [x] Put the public plate scale and carriage on the porch, and refresh room-specific guidance as each room appears.
- [x] Move shutter and relay timing to the Projection Booth’s room controls.
- [x] Test the six equipment slots, optional backpack, flashlight battery, and mouse aiming in the projection circuits.
- [x] Light the corridor turns and the opening under the Return Circuit shutter. Verify that both faults show a visible windup at attack distance.
- [ ] Measure first plays and use the per-chapter times to choose where to add story and puzzles. Keep one uninterrupted solve at normal speed for comparison.

## Reproduce the recording

Run the game on port 3000. The recorder uses Chromium, Playwright, ffmpeg and ffprobe. It drives the ordinary game controls, uses known solutions and repeatable creature placement, and turns fog and tiredness off for the recording. The public run saves just before dispatch. The recorder resumes that save for the alternate clip in `alternates/`.

~~~sh
HOUSE17_CHROMIUM=/usr/bin/chromium npm run walkthrough
~~~
