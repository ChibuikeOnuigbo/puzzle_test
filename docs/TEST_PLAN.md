# TEST PLAN & RESULTS

Browser tests use Chromium through Playwright against a local server. Harnesses live in `scripts/qa/`. The DOM and puzzle library checks also run from the checkout.

## Clue-led playtest and UI checks

- `npm run qa:puzzles` follows the route from the porch to REMEMBER. It derives the kitchen combination from the displayed list and inspected counts, sorts the Study evidence by time, and reads the sealed-door time and knock pattern from the tape. It tries wrong answers and cancels a pending keypad entry before retrying.
- The same run keeps a partly entered combination through a trip to Mission Notes, checks that keyboard focus stays in the active popup, and verifies that inspecting a clue makes it available after Continue. It uses an 844 × 390 touch viewport with enlarged text to check that the prompt, feedback and keypad stay visible together. Settings tests cancel a pending key rebind and erase a test profile.
- The investigation and annex tests derive unique matches for the archive tags and the three projection frames. The bedroom audit derives the sole liar from the three visible statements and the test strip from the printed clock errors. Fixtures cover wrong choices, save recovery and both endings.
- A separate Chromium check compared the four rendered item counts for each of the 144 possible kitchen combinations.
- Screenshots and logs for the clue-led pass are in `artifacts/puzzle-ui/`.

## Automated: full playthrough (`shoot.js`) — PASSING, 0 console/page errors
- menu → settings (page 1, page 2) → new game
- porch: note popup, wrong pot, correct pot (key), doormat secret, enter house
- hallway: photo popup, clock secret, locked study feedback
- kitchen: list, all four counting objects, drawer open, teacup secret,
  lockbox wrong code then the correct per-visit combination, take study key
- study: unlock, all three photos, tape (with knock audio), dated-photo secret,
  notebook dial wrong→correct (☀★☾), act-2 transition
- hallway act 2 (changed photo, keyhole), basement dark → breaker → monitors,
  CAM 03/CAM 05, keypad 817, knock ●●━, Splice Room, ending (REMEMBER)
- all six discoveries trigger the secret epilogue
- mobile viewport (390×844) menu renders

## Automated: bug hunter (`break.js`) — PASSING, 0 errors
1. rapid menu open/close spam
2. 12 random wild clicks mid-scene + Esc spam
3. same-hotspot spam (response variation, no crash, no duplicate pickups)
4. mid-game refresh → Continue restores exact room/state
5. 3-deep nested popups (pause→settings→erase-confirm): z-indexes strictly increasing
   (1000,1010,1020); 3×Esc unwinds cleanly to zero overlays
6. wrong keypad codes ×3 then correct; wrong knock patterns ×2 then correct
7. restart via nested confirm → clean porch state
8. resize 700×500→1600×1000 mid-game → hotspots still aligned (regression test for
   the interaction-priority fix)
9. localStorage setItem throwing → tolerated, no crash

## Bugs found & fixed during QA
- `window.RoomActions` undefined (top-level `const`) → every hotspot silently dead. Fixed.
- Large door hotspot swallowed the smaller note hotspot → generic fix: hotspots re-sorted
  so smaller areas always sit on top.
- Apple bowl showed 3-visually-countable apples for a "count 4" puzzle → art fixed.
- Objective text stale after unlocking study → fixed.
- Keypad input locked 600ms after a wrong code → immediate reset.
- "the study" label collided with HUD buttons → moved.

## Manual/visual review
Screens inspected as images: menu, porch, note, hallway (act 1 & 2), kitchen (before/after
fix), study, basement (dark/on), CAM 03, knock door, Splice Room, choice, ending, mobile menu,
nested popups. Composition, palette, focal points and readability checked per screen.

## Investigation regression coverage

Run from the checkout over a static server on port 3000. Set `HOUSE17_CHROMIUM=/usr/bin/chromium` if using the cloud image's system browser.

- `npm run check` and `node scripts/qa/jsdom_check2.js` load the app's actual script list. They cover fog, rain scene composition, navigation and inventory plus the authored kitchen flood and room timers.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/hotbar.js` checks number keys and touch slots, locking and equipping, a full row with spare gear, storage and retrieval, Entry 17, older saves, and navigation at 320 pixels wide with 140% text.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/flashlight.js` uses the closet pack and attic ladder. It checks drain during active play, pause and hidden tabs, low-charge dimming, reduced motion, restored charge after Continue, and fitting the spare cells.
- `npm run qa` starts a new run, completes the original puzzles and side route for Entry 17, compares and confirms three cases, recovers from the deleted room, and reaches REMEMBER and the six-discovery epilogue. The final assertion checks the ending and epilogue text. The harness also captures the portrait main menu.
- `node scripts/qa/investigation.js` starts from a powered basement checkpoint. It verifies a wrong report, camera map and all channels, the advancing clock across a reload, actual object confirmations, pursuit and cover, archive substitution, the missing doorway on resume, wrong and right knocks, Spare Bedroom evidence retention, the pixel reel resume, both endings and the invalid-room fallback.
- `node scripts/qa/room-audit.js` measures 23 drawn apertures across 19 registered locations. It tests window and refrigerator motion, a dropped frame, a cabinet crack across refresh, both bedroom puzzles, repeated routing, and keyboard and pointer pulses. The same harness solves a two-relay route in the simulation and verifies that a wall stops movement and pulses.
- `npm run puzzles:check` verifies the 1,176 stored cases and their unique solutions against regeneration.
- `node scripts/qa/break.js` covers repeat clicks, actual hallway save restore, three popup levels and Escape, wrong keypad and knocks, restart, resized hotspots, storage failure, and bounded dialogue.
- `npm run render -- porch /tmp/house17-porch.png` and `node scripts/qa/render_still.mjs childroom /tmp/house17-childroom.png` exercise offline SVG rendering. The portable still renderer accepts a test setup expression for alternate room states.

### Visual review

Rendered and inspected scenes include Porch, Hallway, Kitchen, Study, Spare Bedroom, Landing, Dining/Archive, Basement, and the Splice Room. Outputs are under `artifacts/investigation-qa/`, with the contact sheet at `room-contact-sheet.png`. Browser captures document the camera clock and paper, the Retriever's placement behind the foreground furniture, the archive shelves, reinstated doorway, early and late pixel scales, and the ending receipts. The Hallway capture exposed dialogue covering the floor hatch. The narration panel was moved left in that room to free the hit area. The longer ending now fits at the baseline desktop size. High-quality room stills verify art composition. Scripted browser runs exercise interactive hotspots and the low-motion sequence.

Campaign pacing is a production budget. Automated runs following known solutions and using saved checkpoints are not first-player timing data.

### Verified results

| Command | Result |
| --- | --- |
| `npm_config_cache=/tmp/puzzle-test-npm npm ci --include=dev` | Exit 0. Installed 80 locked packages. |
| `npm run check` | Exit 0. 35 passing assertions, including re-entry with a spent porch key. |
| `node scripts/qa/jsdom_check2.js` | Exit 0. 66 passing assertions. |
| `HOUSE17_CHROMIUM=/usr/bin/chromium HOUSE17_QA_LOW_MOTION=1 npm run qa` | Exit 0. Porch to Remember, all six discoveries, epilogue, 0 errors captured. |
| `HOUSE17_CHROMIUM=/usr/bin/chromium HOUSE17_QA_LOW_MOTION=1 node scripts/qa/break.js` | Exit 0. All ten stress sections ran, 0 errors. |
| `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/investigation.js` | Exit 0. All three coverage groups passed, including the restored ending and no browser errors. |
| `npm run render -- porch /tmp/house17-porch.png` and `node scripts/qa/render_still.mjs childroom /tmp/house17-childroom.png` | Exit 0. Additional stills rendered for nine rooms. |

Targeted Chromium probes also passed older-save loading, the whole mirror return, canceling a valid keypad attempt before it commits, and reporting a camera change using touch at 844 × 390. The campaign timing arithmetic checks to 203 main-route minutes plus 72 optional minutes in the expanded plan.

### 17-room expansion

- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/annex.js` exited 0 with zero browser errors. It counted the 17 registered locations, walked the new connections both ways, entered through the dining archive, verified the power and shutter gates, tried invalid frame orders and two wrong strips, and reloaded all four rooms. It also verified that the recovered print adds a coda and survives Continue.
- `npm run check` passed 35 assertions. `node scripts/qa/jsdom_check2.js` passed 66.
- `HOUSE17_CHROMIUM=/usr/bin/chromium HOUSE17_QA_LOW_MOTION=1 npm run qa` exited 0 after reaching the original secret epilogue with zero captured errors.
- `render_still.mjs` rendered all four new rooms and the changed dining, gallery and basement interiors. The visual review included the powered latch, open shutter, dining archive entrance and distinct projected images for the three frames. Browser captures and stills are in `artifacts/annex-qa/`.

### Where Things Go

- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/investigation.js` passed the blocked wall, missing and incorrect fits, all three window tracings, tray resume, restored letter, and both endings with zero browser errors.
- `HOUSE17_CHROMIUM=/usr/bin/chromium HOUSE17_QA_LOW_MOTION=1 npm run qa` reached the secret epilogue from the porch with zero captured errors. It used the service stair on the return to the Dining Archive.
- `npm run check` passed 35 assertions. `node scripts/qa/jsdom_check2.js` passed 66.
- A Chromium touch probe filed the correct slip and confirmed the chapter clock recorded time at 844 × 390. The archive tray, restored dining sideboard, sea view, routing slip on the reel case, and mobile close-up were rendered or captured under `artifacts/sky-archive-qa/`.

### Room footage and scaling

- The recorder walkthrough checks full room art, separate reference and current SVGs, the Hallway stamp count, and synchronized zoom and keyboard pan. It opens the transcript on request and files each anomaly through the usual report and field confirmation.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/reference-replay.js` verifies the three cassette orders, checks for one altered exposure on each channel, rejects a normal frame and uncorrected seconds, then files the calibrated ledger. It tests touch navigation at 390 × 844, the new-run bedroom requirement, Continue, and older Full Survey saves.
- A focused Chromium layout pass checked the three channel tabs and the playback and ledger controls at 1280 × 800, 390 × 844, and 844 × 390. At 320 × 568 with large text, the ledger remained reachable by scrolling the popup. Room stills and camera captures are under `artifacts/reference-replay/`.
- `npm run qa:puzzles` checks whether the camera and report controls fit at 844 × 390, then rotates to 390 × 844, files a report by touch, and starts the game from the portrait menu. Captures are in `artifacts/puzzle-ui/`.
- The stills under `artifacts/recorder-visuals/` cover Porch, Hallway, Kitchen, Study, Dining Room, and the Archive. The DOM checks cover older dining saves with the retired cleanup flags.

- The portrait walkthrough tests a near-miss key pickup, a swipe that starts on the door, keyboard panning, and zoom reset across travel and rotation. It solves the kitchen lockbox from the visible counts using touch and selects the photo and lens separately in the Study.
- It checks that a long dialogue line scrolls at 320 × 568 with large text and that the next-line button advances one line after a swipe.

### Full Survey and pixel encounters

- The recording gathers visible records and uses the nine workstations to file all 21 checks. Verify actual slider travel, the stable tare, the clock alignment, paper rotation, a failed negative check, and the register dispatch at the ending.
- Open a workbench before collecting its records and verify it names the missing objects. File one check, then Continue after a reload and verify the next check is ready. Inspect wrong placements, corrected feedback, portrait overflow, and keyboard range control.
- The Spare Bedroom checks the copied canvas and physical cover. A second exposed attempt at the seam is saved as a loss. Retry, cover, and escape resume it without losing earlier evidence.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/demo-records.js` compares the three calibration variants from visible evidence. It checks the wrong disc and tape speeds, the unique leader and speed in each visit, audio pulses, the readable rubbing, saved dial positions and the original Study return knock. It also verifies bedroom access from earlier Full Survey saves and Standard Visit.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/annex.js` drives the projector’s scene controls, rejects repeated and reversed frames, reloads a half-loaded selection, and checks the projected contact specification and unlocked vault.
- Touch checks also opened the vault with the physical frame drums at 320 × 568 using room zoom and at 844 × 390 in the full room view.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/operator-trail.js` verifies the three carrier and stair measurements, rejects a contradictory stamp order, and checks that each set of notes has one valid ordering. It verifies the booth gate, the saved dispatch, older saves, and 390 × 844 touch travel. Room stills and puzzle captures are under `artifacts/transfer-trail/`.
- A focused touch pass verified the transfer book’s notes, stamp, undo, and filing controls with large text at 320 × 568 and 844 × 390. Validation is visible next to the filing button.
- The Signal Test is played through the canvas and ordinary movement controls. The capture schedules a dodge during a visible attack, returns after a fatal exposure, scatters both faults, tunes both relays, and reaches the exit.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/projection-render.js` checks that the canvas reveals the lower opening while the shutter is still rising and that its copper guides stay visible. It samples both creatures at strike distance to verify the visible windup, finishes a circuit by activating the on-screen Forward button with the keyboard, and verifies the clear after Continue.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/projection-mouse.js` checks left-click pulses, right-hold aiming, firing while aiming, drag-to-turn, and loss of focus.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/timing-console.js` uses the two booth timing drums and test switch. It checks wrong settings, required evidence, a reload, the enlarged view, and both file checks at desktop and portrait and landscape touch sizes.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/projection-encounter.js` checks hearing around a bend, acoustic cover, the last-known position, search expiry, and actual dodge, failure and retry controls.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/vault-bench.js` exercises the unlit lamp, both invalid prints, the missing record gate, keyboard and touch feed, saved settings, and the enlarged loupe on an old proof save. It verifies the selector stays clickable with the equipment bar and entry narration visible.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/splice-controls.js` checks early and unverified cuts, wrong gearing, the missing contact, desktop and portrait touch, saved settings and the enlarged controls. The real route files the proof and continues to the dispatch.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/playtest-receipt.js` verifies the timer across hiding, pause, reload and the ending. It downloads and checks the JSON receipt in Chromium.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/return-circuit.js` verifies a unique relay setting for each of four starting readings. It completes the Return Circuit with keyboard movement and pointer aim, then with mobile touch controls. It attempts to move through the closed shutter, verifies that firing leaves the lamps as they were, reverses a switch, and checks that Continue retains the clear. Dodge fits on screen in the tested 320 × 568, 390 × 844, 640 × 360, and 844 × 390 layouts.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/office-report.js` verifies three unique carbon alignments and matching reels, then files each report on desktop or touch. It rejects a wrong notch, reel, source, mask, or destination and a stale filing proof. It checks interrupted playback against the printed strip, a letter read before the circuit, Continue after collecting the clues and before using the sealed door, and compatibility with older Full Survey saves.
- The same office report test revisits the restored plans with Entry 17’s pen and verifies it can collect the blank sheet, retain Mara’s witness clue after Continue, and rewrite the page through the inventory.
- A touch layout check with enlarged text at 320 × 568 and 844 × 390 verified reel selection, printed strips, filing controls, and access to validation with vertical scrolling. Room stills and workbench captures are under `artifacts/office-report/`.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/return-delivery.js` plays the three street exposures, rejects the slip with shifted endpoints, and files both destinations. It checks room-entry guidance, the seated sleeve after Continue, the masked plate, the distinct chapter timing, the older three-check sealed ending, and ERASE. The room stills and Chromium captures are under `artifacts/second-delivery/`.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/street-carrier.js` tests the porch carrier’s reversible shift, correct scale, both wrong-setting responses, saved measurements and synchronized enlarged controls. It uses a keyboard and 320 × 568 touch.
- `HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/window-custody.js` derives the unique reflected rail for each of three visits. It tries a wrong fit and early latch, reloads the carried and seated sleeve, and files the masked end at 1280 × 800 and on touch at 390 × 844, 320 × 568 and 844 × 390. The drawer remains clickable during enlarged narration with equipment carried.
- The media pass checks the split clips with ffprobe. The ending receipt gives the foreground game time separately. [Walkthrough folder](../game_walk/PROGRESS.md)

### Green Sill browser regression

Serve the pinned build and run `npm run benchmark:guided -- --green-sill`.
This variant also completes the Rain Bench and Chalk Yard before
resuming the main route. The [archived replay](benchmarks/guided-green-sill-full-route.json)
shows a guided playthrough with the answers known. It is not a first-play
duration. Run `node scripts/qa/green-sill.js` separately for wrong-jamb recovery,
load and input coverage, and the optional night-slate appendix.

### Blanket Drop browser regression

Run `node scripts/qa/drying-passage.js` for both ways to reach and return from
the drop, including unsafe attempts, ordinary key travel, saves, and input
coverage. The `npm run benchmark:guided -- --blanket-drop` variant adds the
quiet branch to the other three early investigations and the main campaign.
The [archived run](benchmarks/guided-blanket-drop-full-route.json) follows
known answers. Neither route test measures uncoached first-play time.

For save migration, serve the previous and candidate Git revisions under
distinct URL paths on one origin; run `node scripts/qa/drying-migration.js`
with `HOUSE17_BASELINE_URL` and `HOUSE17_QA_URL`. This covers prior Full Survey
on mouse and touch, and prior Standard on mouse, without touching personal
saves. The first-play export regression also checks that the four early
optional chapters survive pause, reload and local timing-receipt export.
