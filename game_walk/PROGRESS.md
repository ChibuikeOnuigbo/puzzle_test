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

The seven clips total **5 minutes 33.804 seconds** at normal speed. The receipt logged **5 minutes 23.604 seconds** in the foreground, all **21** cases, and the **REMEMBER** ending with the street-feed epilogue. The video falls **2 hours 54 minutes 26.196 seconds** short of three hours. [Measured timings](TIMINGS.md)

## Starting point

The existing route reaches two endings across 19 locations. It already has three recorder reports, an action-led bedroom escape, the Dining Archive, two bedroom deductions, and a two-relay projection test. The story bible allocates 203 minutes for an expanded first play. That figure is a planning budget. The walkthrough ledger will record measured video and play time separately.

## Implemented in this pass

- Full Survey uses the existing house graph and adds seven field files. Each file has three deductions checked against records gathered at physical objects. The route includes the West Bedroom register, uncropped vault strip, and a successful Signal Test.
- The actual Spare Bedroom changes from vector art to a dithered pixel copy when its doorway vanishes. The Collector can catch a second attempt at the seam. Retry returns to the point of deletion, and the view below the bed gives a separate glimpse of the search.
- The Signal Test uses wall collision for both movement and dodging. Faults can end an exposure. Retrying returns the player to the booth entrance, with their house investigation intact.

## Work toward a verified three-hour first play

The planned first-play budget is 203 minutes. Use the measured run in this folder to check the route and media. Time unfamiliar players separately with the chapter receipt, include time spent reading clues and exclude time away from the game, and track which clues led to retries. A solved walkthrough and a blind first play measure different things.

1. Make the Delivery calculations playable on the actual route card. Let the player compare the carbon impression with the two intact gates in a close-up.
2. Give the kitchen a scale and movable reserve tray. Let the original serving slip settle the tin-setting question in the Dining Room.
3. Run the receiver correction against a sequence of frames and a recorded call, then have the player go back to the matching device.
4. Make the rotated West print and the linen cut lengths manipulable alongside the witness rail and register.
5. Give the Archive a second physical sorting pass with a verifiable duplicate. Retain the Staff exit and the bedroom retry in every arrangement.
6. Add a film bench with transmitted light and a second projection chamber with a distinct relay circuit. Check an exit route under keyboard and touch.
7. Use the whole contact print at the splice and add a dispatch decision whose consequence appears in the final street feed.

## Reproduce the recording

Run the game on port 3000. The recorder uses Chromium, Playwright, ffmpeg and ffprobe. It drives the ordinary game controls, uses known solutions and repeatable creature placement, and turns fog and tiredness off for the recording.

~~~sh
HOUSE17_CHROMIUM=/usr/bin/chromium npm run walkthrough
~~~
