# HOUSE 17

You are a property inspector sent to recover a red notebook from a vacant house. All four inspection plates agree on one address. At 8:17 PM, a fifth stamp appears outside the frame.

HOUSE 17 is a browser point-and-click horror mystery with **19 playable locations** in Standard Visit (20 in fresh Full Survey), two endings, and a hidden street-feed epilogue. Mission Notes keeps the floor plan, collected clues, and hints together. Open it from a puzzle to check your evidence and return to the same attempt. Progress saves in the browser.

Choose **Full Survey** to recover the original demonstration on the Conservatory gramophone and Study tape, investigate the camera changes, and trace Mara Hale’s transfers from the West Bedroom to the Dining Room. Work the Projection Booth’s frame drums, clear both live circuits, then reconstruct Mara’s unsent report. Play the corrected reel and either pin the public plate on the porch or deliver the authenticated sleeve to the Window Archive. **Standard Visit** follows the shorter notebook investigation. [Video walkthrough](game_walk/index.html) · [Written walkthrough](game_walk/WALKTHROUGH.md)

- Walk through the West door to start the repeating route. Read the three plates in the Front Bedroom to fix it. The West Bedroom has a second puzzle in the Vacancy Register.
- Power the basement to enter the Projection Booth. Set the shutter and relay timing on the booth’s drums. In the two live circuits, use WASD to move, arrows or a drag to turn, **left click** or **Space** to pulse, **hold right click** to aim, **E** to tune, and **Shift** to dodge. Both circuits have on-screen controls.
- Use **1–6** or tap a quick slot to equip an item. Select it again to lower it. **E** or **Use** works the held item. Find the optional satchel under the Study desk to unlock the backpack panel with **I**. The flashlight and a spare set of batteries are in the upstairs closet.
- Click or tap objects, or use Tab and Enter. In portrait, use **Zoom room** and swipe to look closer. Esc closes a popup. H opens hints and P pauses.
- Both routes reach the ending decision. The expanded campaign targets 3–5 hours. A first-time playtest still needs to verify that duration. [Measured video time](game_walk/TIMINGS.md) · [Story and pacing model](docs/STORY_BIBLE.md)
- At the ending, expand **Time by chapter** to download a local JSON playtest receipt with the chapter times, ending and check counts.

## Run locally

~~~sh
npm ci
npm start
~~~

Open [the local game](http://localhost:3000).

The project is a static site with no build step. Vercel can serve the repository with the Other framework preset and the existing configuration.

## Development

| File | Purpose |
| --- | --- |
| js/rooms.js, js/room-art.js | Vector rooms, physical props, door geometry and garden windows |
| js/flashlight.js | Saved cell charge, switch, beam and spare batteries |
| js/bedrooms.js | False door, three witness plates and register deduction |
| js/investigation.js, js/sky-archive.js | CCTV, field evidence, room deletion, routing tray and reel |
| js/reference-replay.js | Second-pass CCTV, physical calibration tags and the timing ledger |
| js/operator-trail.js | Carrier fitting, service stair tally and the transfer book |
| js/demo-records.js | Gramophone calibration, audio contacts, and Study tape controls |
| js/office-report.js | Witness contact, carbon alignment, office recordings and filing proof |
| js/annex.js | Service stair, optional proof, projection booth and floor plan |
| js/creature-art.js, js/projection-run.js | Original creatures, rendering and first-person controls |
| js/projection-plans.js | Floor plans, equipment and starting readings for both exposures |
| js/survey.js, js/survey-*.js | Full Survey workstations and filed evidence |
| js/return-delivery.js | Street footage and the closing gate and dispatch checks |
| js/street-carrier.js, js/window-custody.js | Porch scale carrier and Dining Room archive drawer |
| data/puzzle-library.jsonl | 1,176 solver-checked puzzle variants for authoring |
| scripts/qa | Browser playthrough, stress and visual checks |

Run these checks while the game is served on port 3000.

~~~sh
npm run check
node scripts/qa/jsdom_check2.js
npm run puzzles:check
HOUSE17_CHROMIUM=/usr/bin/chromium npm run qa
HOUSE17_CHROMIUM=/usr/bin/chromium npm run qa:puzzles
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/hotbar.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/flashlight.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/investigation.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/annex.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/timing-console.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/room-audit.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/return-circuit.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/projection-render.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/projection-encounter.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/projection-mouse.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/vault-bench.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/splice-controls.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/playtest-receipt.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/return-delivery.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/street-carrier.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/window-custody.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/reference-replay.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/operator-trail.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/office-report.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/demo-records.js
~~~

[Room graph](docs/ROOM_GRAPH.md) · [Art and research sources](docs/ASSET_SOURCES.md) · [Room audit](docs/REWORK_AUDIT.md) · [Test plan](docs/TEST_PLAN.md)

Run `npm run research:games` to find public game references and save licensed downloads. [Game research guide](research/README.md)
