# HOUSE 17 game reference library

[Curated source list](sources.json) · [House 17 art and code notes](../docs/ASSET_SOURCES.md)

Keep the browser play sessions, source archives, and asset samples as development references. The catalog records official game pages and player links with a short study question for each entry. The collector stores downloadable references under `artifacts/game-references/`, with source URLs, license information and a report of the results.

## Where to start

| Reference | What to examine in House 17 |
| --- | --- |
| [DOOM source release](https://github.com/id-Software/DOOM) · [Freedoom download](https://freedoom.github.io/download.html) | Follow a view across a doorway to see where a wall column stops drawing and a sprite becomes visible. In the projection circuits, repeat the same check while the shutter opens and the player turns or dodges. The original DOOM repository contains the engine. Freedoom provides independently authored data that runs on a compatible engine. |
| [MDN Canvas Raycaster](https://mdn.github.io/canvas-raycaster/canvas-raycaster/) · [Lode’s sprite tutorial](https://lodev.org/cgtutor/raycasting3.html) | Inspect camera projection and sprite depth separately. Compare the width of nearby walls at the edge of the view, the smallest readable sprite, and the order in which a wall masks a creature around a corner. |
| [Forgotten Hill: Fall](https://www.forgotten-hill.com/games/FH_Fall_HTML5/) · [Forgotten Hill: Puppeteer](https://www.forgotten-hill.com/games/FH_Puppeteer_HTML5/) · [Forgotten Hill: Surgery](https://www.forgotten-hill.com/games/FH_Surgery_HTML5/) | Count how many steps it takes to find an object, examine it, and get a response. Apply the same check to the kitchen cabinets, attic trunk, and bedroom repairs. Keep the source of the sound or motion visible where possible. |
| [Forgotten Hill Pico](https://www.forgotten-hill.com/fullscreen/forgotten-hill-pico/) · [They Follow](https://play.js13kgames.com/they-follow/) · [Dawn Breaker](https://play.js13kgames.com/dawn-breaker/) | Check which low-resolution silhouettes stay readable under movement and low light. Use separate cues for a safe direction, an obstacle, and a pursuing shape, then check the scene with sound muted. |
| [Midway of the Hollow](https://uniqueanimate.github.io/midway-of-the-hollow-game/) · [Floor 13](https://floor13-after-hours.onrender.com/) · [Cat Shooter: Ritual Catacombs](https://cat-shooter.vercel.app/) | Compare approach and retreat within short first-person routes. For each encounter, log the first cue, the place a cautious player can retreat to, and what a successful dodge or escape looks like in the scene. |
| [Cube Escape: Seasons](https://www.rustylake.com/room-escape-games/cube-escape-seasons.html) · [Kritsana](https://debuz.itch.io/kritsana) · [I’m on Observation Duty](https://notovia.itch.io/im-on-observation-duty) | Pick a stable anchor, such as the kitchen window or clock, then compare the same viewing angle before and after a change. For anomaly stations, check that a player can name the changed object without opening the reporting form. |
| [PuzzleScript](https://www.puzzlescript.net/editor.html) · [CMU Puzzle Hunt archive](https://puzzlehunt.club.cc.cmu.edu/archive/) · [Project Euler archive](https://projecteuler.net/archives) | Start from visible rules and verify that each logical step excludes a candidate. For a lying-witness puzzle, check the testimony against independent room evidence and show which part of a proposed answer fails. |
| [Poly Haven license](https://polyhaven.com/license) · [ambientCG license](https://docs.ambientcg.com/license/) · [Abandoned House](https://elbolilloduro.itch.io/abandoned-house) · [Kenney Modular Dungeon Kit](https://kenney.nl/assets/modular-dungeon-kit) | Use measured prop sizes, door widths, sightlines, and texture scale to guide original room art. The downloadable samples include wood grain, plaster, and concrete. |

## Browser play and source study

Publisher-hosted HTML games remain available through their official players. A reusable download appears in the collector when the catalog provides a verified public repository or a direct licensed file. Keep the notices included with downloaded source and assets.

Discovery catalogs include [itch.io HTML5 horror](https://itch.io/games/html5/tag-horror), [itch.io HTML5 puzzles](https://itch.io/games/genre-puzzle/html5), and [js13kGames](https://js13kgames.com/games). A game listing can help you find the publisher even when a public source release is unavailable. The game's assets, layout, writing, and puzzles stay with their original author.

## Official Forgotten Hill downloads

FM Studio provides free Windows and macOS builds of the Disillusion and Injustice demos, and free Windows, macOS, Linux and Raspberry Pi builds of Pico. The local samples came through the publisher’s itch.io download buttons with no account or payment. Injustice and Pico offer **No thanks, just take me to the downloads** at the optional payment prompt. The archives are under `artifacts/game-references/publisher-demos/` for local study.

| Saved file | Bytes | SHA-256 | Publisher |
| --- | ---: | --- | --- |
| `Itch - Forgotten Hill Disillusion-Win.zip` | 128,891,038 | `842cbdd31b3467f9f58e17186562feee823b101a01ee8f42b208db7d247b3dbb` | [Disillusion Demo](https://fm-studio.itch.io/forgotten-hill-disillusion-demo) |
| `Forgotten Hill Injustice Demo Win.zip` | 88,713,205 | `e2c11d785ec05091fc2bd7142b3c1386ae46b32cc99ec176003f0bccc38e5bf3` | [Injustice Demo](https://fm-studio.itch.io/forgotten-hill-injustice-demo) |
| `forgottenhillpico_linux.zip` | 671,144 | `8a276d4cc9c827f615f6ae39816b986671417ff26532321b678c03b1525af67d` | [Forgotten Hill Pico](https://fm-studio.itch.io/forgotten-hill-pico) |

## Access check

The December 3, 2026 HTTP check reached 53 of 56 source pages (94.6%), 16 of 17 browser-player URLs, and all five direct download URLs. GitHub returned the expected license for all 19 curated source repositories. Game UI Database and Behance returned HTTP 403. The Portable Puzzle Collection home and Net player returned HTTP 503. The Android port's public information page loaded.
