# HOUSE 17
*A small mystery about a house that remembers.*

A complete, hand-crafted browser point-and-click mystery. You were paid to retrieve one red
notebook from a house that has been empty for eleven years. The house disagrees about the
"empty" part.

- **Playtime:** The current investigation is playable through both endings. The expanded 3–5 hour campaign remains in development. [Campaign plan and pacing model](docs/STORY_BIBLE.md)
- **Explore:** 17 playable locations, including the porch and 16 interior rooms. The floor plan is in Mission Notes.
- **Endings:** 2 main endings + 1 secret epilogue (find all six optional discoveries and choose REMEMBER)
- **Saves:** automatic (localStorage) — close the tab, come back, continue
- **Controls:** mouse / tap, or Tab and Enter for room interactions. `Esc` closes windows, `H` opens hints, `I` inventory, `P` pause.
- **No account, no downloads, no external assets**

## Run locally
Any static server works:
```bash
npx serve .        # then open http://localhost:3000
```

## Deploy to Vercel
This is a pure static site — no build step.
```bash
npm i -g vercel
vercel            # accept defaults; vercel.json is already configured
```
Or just import the repo in the Vercel dashboard (Framework preset: **Other**).

## Why single-player?
Vercel's serverless platform cannot host persistent Socket.IO/WebSocket servers, so a
multiplayer mode deployed there would break. The game was therefore designed to be excellent
single-player (the design docs cover how a co-op layer could be added later behind a
NetworkAdapter without touching gameplay code).

## Project layout
```
index.html          shell, menus, SEO metadata
css/style.css       design system (one palette, one visual language)
js/config.js        ALL tunables: puzzle answers, hints, objectives, room config
js/audio.js         AudioManager — every sound synthesized live via WebAudio
js/core.js          state/save, popup z-manager, custom cursor+ripple, dialogue, stage scaling
js/rooms.js         6 hand-authored SVG scenes + hotspot system (visual ≠ interaction bounds)
js/puzzles.js       close-up puzzles (keypad, dial lock, knock door) + all room actions
js/investigation.js CCTV reports, field evidence, missing-room encounter, master reel
js/sky-archive.js   window tracings, routing tray, archive restoration
js/annex.js         service stair, projection rooms, optional frame-order puzzle, floor plan
js/main.js          game controller: HUD, hints, settings, act transitions, endings
scripts/qa/         Playwright harnesses: shoot.js (full playthrough) & break.js (bug hunter)
docs/               design, asset sources, known issues, test plan
artifacts/visual-qa screenshots produced by the QA harnesses
```

## QA
```bash
npm i               # installs playwright-core (dev only)
npx playwright@1.49.0 install chromium
node scripts/qa/shoot.js   # plays the ENTIRE game start→ending, screenshots every screen
node scripts/qa/break.js   # spam clicks, refresh/continue, nested popups, wrong answers, restart
```
The browser harnesses exit non-zero on console or page errors. To use system Chromium, set `HOUSE17_CHROMIUM=/usr/bin/chromium`. Run `node scripts/qa/investigation.js` with the same browser setup for focused recorder, recovery, and ending checks. The optional `HOUSE17_QA_LOW_MOTION=1` starts the full and stress harnesses with low scene quality, reduced motion, and fog disabled.

## Basement investigation

After opening the notebook, use its iron key on the hallway hatch and raise the basement breaker. Open any monitor and compare the current and reference frames. File the change by category, then visit the affected object. Mission Notes keeps the report and field evidence. The fourth channel points to a room that can disappear with you inside. After escaping, check the Dining Archive. Reconstruct its routing slip from three window tracings, then use the welcome knock to bring back the room. The current room, evidence, and tray layout are saved between sessions.

The Staff door in the dining room leads through the Service Passage and Linen Room to the Back Landing. Follow the serving board and stitched label to the Projection Booth, whose latch gets power from the basement breaker. The Negative Vault holds an optional clue that adds a coda to either ending.

The ending receipt records time by chapter. It excludes the main menu, pause menu, and background tabs.
