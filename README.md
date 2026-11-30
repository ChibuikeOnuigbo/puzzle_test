# HOUSE 17

You are a property inspector sent to recover a red notebook from a vacant house. All four inspection plates agree on one address. At 8:17 PM, a fifth stamp appears outside the frame.

HOUSE 17 is a browser point-and-click horror mystery with **19 playable locations**, two endings, and a hidden street-feed epilogue. Mission Notes keeps the floor plan, collected clues, and hints together. Open it from a puzzle to check your evidence and return to the same attempt. Progress saves in the browser.

- Walk through the West door to start the repeating route. Read the three plates in the Front Bedroom to fix it. The West Bedroom has a second puzzle in the Vacancy Register.
- Power the basement to enter the Projection Booth. Its optional Signal Test has original 2.5D corridors, two relays and light-pulse combat. Use WASD to move, the arrow keys or a pointer drag to turn, E to tune nearby and Space to pulse. It also has on-screen controls.
- Click or tap objects, or use Tab and Enter. In portrait, use **Zoom room** and swipe to look closer. Esc closes a popup. H opens hints, I opens inventory, and P pauses.
- The current investigation reaches both endings. The expanded campaign has a calculated 3–5 hour target that requires more authored chapters and a first-time playtest. [Story and pacing model](docs/STORY_BIBLE.md)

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
| js/bedrooms.js | False door, three witness plates and register deduction |
| js/investigation.js, js/sky-archive.js | CCTV, field evidence, room deletion, routing tray and reel |
| js/annex.js | Service stair, optional proof, projection booth and floor plan |
| js/creature-art.js, js/projection-run.js | Original creatures and optional first-person test |
| data/puzzle-library.jsonl | 1,176 solver-checked puzzle variants for authoring |
| scripts/qa | Browser playthrough, stress and visual checks |

Run these checks while the game is served on port 3000.

~~~sh
npm run check
node scripts/qa/jsdom_check2.js
npm run puzzles:check
HOUSE17_CHROMIUM=/usr/bin/chromium npm run qa
HOUSE17_CHROMIUM=/usr/bin/chromium npm run qa:puzzles
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/investigation.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/annex.js
HOUSE17_CHROMIUM=/usr/bin/chromium node scripts/qa/room-audit.js
~~~

[Room graph](docs/ROOM_GRAPH.md) · [Art and research sources](docs/ASSET_SOURCES.md) · [Room audit](docs/REWORK_AUDIT.md) · [Test plan](docs/TEST_PLAN.md)
