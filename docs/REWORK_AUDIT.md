# HOUSE 17 overhaul audit

The overhaul starts from the clean checkout at `8fbeb91` and lives on `codex/house17-haunted-house-overhaul`. Runtime is a static site on a 1280 × 720 logical SVG stage. No service, engine, or build is needed.

| Implementation | Responsibility |
| --- | --- |
| `index.html`, `css/style.css` | Logical stage, HUD, menu, rotate prompt, overlays, focus and scaled layouts |
| `config.js` | Rooms, graph, edge arrows, keys, objectives, settings, codes and discoveries |
| `core.js` | State and localStorage, settings, controls, popups, cursor, dialogue, stage, mirror return |
| `rooms.js` | Thirteen SVG builders, visual targets and ordered hit areas, pointer parallax, navigation |
| `puzzles.js` | Locks and puzzle close-ups, RoomActions, HouseTricks, room timers, missions |
| `main.js` | Inventory, hints, checkpoints, menus, transitions between acts, endings |
| `audio.js`, `fx.js`, `fog.js`, `birds.js`, `anim-registry.js` | Synthesized sound, room ambience, settings-gated motion |
| `scripts/gen`, `uploads`, `scripts/qa` | Source references and art generators, jsdom checks, offline SVG rasterization and Playwright |

The original brief from M. is to retrieve the red notebook. At the porch, a note points to the pot outside the light. The hallway clock sticks at 8:17. The kitchen's per-run counts open the study-key box. The study's dated scenes order the notebook dials and the tape teaches two short knocks and a long knock. Opening the notebook reveals the iron hatch key and adds the fifth silhouette to the family photograph. The basement's four recordings show different moments of the same evening. The keypad and knock sequence reach the reel and the visitor, who is the protagonist as a child. The original final choice runs or destroys the recording. The unplugged street feed pays off the optional discoveries.

The navigation path is porch ↔ hall ↔ kitchen ↔ dining, hall ↔ basement ↔ fifth room, hall ↔ landing ↔ study / child room / attic / back landing, back landing ↔ conservatory / bathroom. See the [room graph](ROOM_GRAPH.md) for gates and objects. The dining-to-gallery passage in older history is gone. The false kitchen already exists as a bounded duplicate. The child door already changes into wallpaper while dining becomes the archive. The child's room flags survive the change. Previously, doorway deletion only happened with the player outside the room. The satchel's Entry 17 can already be lost and rewritten. The mirror and attic give additional environmental evidence. Six secrets are defined in code, while older docs still say five.

Protect the intersecting clue paths, the synth audio, the contrast between warm room interiors and the cold exterior, layered window motion, scene-scale hotspot geometry, optional object interactions, and quiet narration. The existing text-only CCTV popups describe an investigation the player cannot undertake. The final choice resets the save and the fresh porch visit has no immediate checkpoint. A malformed save can reach rendering with an invalid room or inventory. Knock delays accept extra clicks and can resolve after closing the panel. The false-kitchen flag can survive its unsaved timer across reload. Stale QA expects a removed inventory control, a former settings page count, and an old eave opacity. The still renderer hard-codes a prior machine's checkout path. The latest known-issues notes already distinguish portrait rotation, low-end parallax, dialogue queues, audio gesture constraints, readable clock close-ups, nondeterministic QA, and mid-dialogue restoration.

## Baseline checks

- `npm_config_cache=/tmp/puzzle-test-npm npm ci --include=dev` installed the lockfile. npm warned about the deprecated whatwg-encoding and sharp install-script policy.
- `npm run check` exited 0 and printed `ALL CHECKS PASSED`. jsdom logged its canvas getContext limitation.
- `node scripts/qa/jsdom_check2.js` exited 1 with `FAILURES: porch: eave shadow softened`. The first gradient stop was 0.84 and the test expected 0.5.
- `npm run render -- porch /tmp/house17-baseline-porch.png` wrote the porch PNG. `node scripts/qa/render_still.mjs porch /tmp/house17-baseline-still.png` failed with ENOENT for `/home/user/puzzle_test/index.html`.
- `NODE_OPTIONS=--require=/tmp/house17-chromium.cjs npm run qa` exited 2 at missing `#bag-btn` after the loose page. `NODE_OPTIONS=--require=/tmp/house17-chromium.cjs node scripts/qa/break.js` exited 2 at hidden `#wipe` after two Next clicks. That run sampled the room as porch just before the delayed hallway transition persisted. The first QA invocation returned `net::ERR_EMPTY_RESPONSE` until the previous static server was restarted.

Only the master prompt was attached. Monster Forge was absent. Local comparison files were the hand-authored mirror and stairs HTML and the existing SVG/canvas animation work. HTTPS reads of the requested research and asset sites were denied by the cloud proxy. The implementation uses original in-repo art and synthesized audio.

The work starts with save and QA repairs. It then adds the visual monitor and persistent cases, extends the child room and archive, and finishes with the final decision and visual review. Campaign scope and timing live in the [story bible](STORY_BIBLE.md).
