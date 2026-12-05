# Bathroom housekeeping

The toilet uses one room projection for its plinth, seat, lid, flush lever and water. The base remains at stage y=641. The rim is about 90 stage pixels above that floor point (formerly 59); the towel rail is higher and the three tap targets do not touch. Flush and lid state still work independently, with the same saves and original reduced-motion behavior.

The House can clear the loose cloth and wipe the wall and floor during the player's first continuous absence of 17 active seconds. The cleaned state stays until the player sees it, even if they reload or pursue another room. On a later 17-second absence the marks and discarded cloth return once. A short trip, time spent paused or hidden, and looking at the scene do not advance the event. Cleaning changes only decorative art; exits, water, clues, inventory and all other prop states retain their existing rules.

`tests/house_reactions.test.js` exercises the offscreen-only state machine. `scripts/qa/bathroom-housekeeping.js` checks the fixture geometry and actual room travel, allows paused time on a virtual clock, reloads the saved transformed room, and verifies the finishing state via keyboard and touch.
