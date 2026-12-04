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
HOUSE17_CHROMIUM=/usr/bin/chromium npm run benchmark:guided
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

### Guided playtime benchmark

Serve the checkout as above and run `npm run benchmark:guided` with `HOUSE17_CHROMIUM` set to your Chromium executable. This plays a known QA route from New Full Survey to the public REMEMBER ending, including the Collector chase and Transfer Landing. It verifies the 21 survey cases and both public receipts and writes `artifacts/walkthrough-visuals/guided-benchmark.json` only on success. The JSON records the exact Git commit, active and wall clock, chapter splits, browser errors, and excluded optional routes. Set `HOUSE17_BENCHMARK_OUTPUT` to choose another output path.

This is a regression benchmark, not a speedrun, blind human playtest, or three-hour certification. No video, screenshot, or recording holds run during the benchmark. Ordinary interaction pacing and deliberate QA error paths remain; the optional mirror repair is checked with its QA trigger. The optional Ash Annex, Street Index and sealed-custody alternate are not timed here. See [measured playtime evidence](docs/GUIDED_PLAYTIME.md) for the latest pinned result.

### Ash Annex (3D in Full Survey)

After the Return Circuit sends the original contact frame, use **ASH ANNEX** in the Projection Booth. The main campaign opens the actual Deleted Wing scene, not a recording. Cross the safe stair and take Mara’s pressure foil to return through the Study. The foil goes into Mission Notes and opens a saved two-way Study–Projection shortcut. Leaving early restarts just the unfinished hunt. Standard Visit and older saves keep their original route; the annex can also be skipped if the browser lacks WebGL.

### The Deleted Wing (standalone 3D rehearsal)

Start the local server, then open `/src/preview/?hunt=1`. The main campaign and the original Vault rehearsal are unchanged. For an offline single file, run `node scripts/gen/deleted-wing-standalone.js House-17-The-Deleted-Wing.html` and open the resulting HTML in a WebGL browser.

WASD or the touch pad moves. Arrow keys or drag turn the camera. Aim and click or press E to take a prop or work a fixture. H (or the screen icon) hides you beside the screened alcove. The creature searches through adjacent rooms; the picture viewer does not pause it. Only the Help panel pauses the hunt.

Take the torn image from the entry and the pin frame from the green Workshop. Match the tree branch and notch in the picture viewer to get the room-exchange tool. Ring a present room, wait until the creature enters it, and delete that room from the hub. Swapping restores the previously deleted room, including anything trapped there. A deleted room returns automatically after 24 seconds of active time, or immediately if you work the return winch in the hub with R. The House protects the occupied doorway, the Workshop until its critical frame is found, and the exit stair. Captures restart you at the entry without taking away the clues or tool.

`node scripts/qa/deleted-wing-model.js` checks seeded graph operations. Run `HOUSE17_CHROMIUM=/path/to/chromium node scripts/qa/deleted-wing.js` with the local server for browser playback checks. This is a separately playable rehearsal, not a three-hour campaign claim. The environment-first clues draw on [Cyan’s Riven](https://cyan.com/games/riven/) and the use of fragments on [Frictional Games’ design notes](https://frictionalgames.com/2010-03-storytelling-through-fragments-and-situations/). The room textures, picture and creature were generated for House 17.
