# Basement service bays

The entrance wall now has three stations: left Reels bay, center surveillance bench, right wire and steel service wall. The masonry piers and shared slab joint establish where the doorframes meet the structure. The Wire Stair’s treads recede through its arch; the lower Sluice and Transfer routes sit inside the floor plane. Transfer only appears after it has been filed. Reels still opens from its own door; the connected steel keypad still operates only the metal door. The cropped left staircase and existing navigation arrow both return to the hallway.

Nothing about routing, puzzle flags, save data or unlocks changed. The fixture action IDs were kept. Room hitboxes were tightened against their visible props, not against a shared generic “interact” zone. The exposed stepped lug now sits on a wall bracket next to the keypad; the recorder glass shelf is mounted above the camera line instead of sharing room with the access paths.

## Retesting

Run from the repository root with a running local web server:
```sh
HOUSE17_QA_URL=http://127.0.0.1:3000 HOUSE17_CHROMIUM=/path/to/chromium \
  HOUSE17_BASEMENT_CAPTURE=/tmp/house17-basement node scripts/qa/basement-layout.js
```
The check exercises actual DOM pointer/touch input at 1280×800/high, 760×405/medium, and 360×800/low. It rejects intersecting hit targets and inaccessible target centers, then travels through Reels, Wire Stair, Sluice, Transfer, hallway and the final metal door. It resumes the basement from a saved game. `scripts/qa/direct-keys.js`, `scripts/qa/hanging-docket.js`, `scripts/qa/brass-reader.js` and `scripts/qa/camera-contact.js` cover the underlying puzzle suites separately.
