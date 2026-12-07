# The Unheard Floor

An optional Full Survey chapter beyond the completed Tide Cabinet.
The porter hid his original dispatch receipt after the office
recorded Nell as cargo. Both the entry arch and the ordinary Tide
return remain open before and after the dispatch is found.

## Read the floor

The dispatch plaque carries one to three raised bars. In the far
witness bay, step on Ring, Notch, and Fork to hear the three treads.
Each tread lights its own matching counter with the same number of
bars, which also remain visible on the tread. The pattern does not
rely on color, hearing, a dialog, or an extra Inspect action. Bring
the mark whose count matches the plaque back to the dispatch
selector. The selector accepts a correction without erasing
evidence or adding a timer.

## Physical room rules

The two stone tracks are part of one native floor plan, with the same
dimensions used for rendering, body clearance, and line of sight.
The north path has a low section that fits the player but is too
short for the keeper. The south path is taller and clearer. A chain
can reroute the empty passage; it never closes around the keeper or
the player, and a graph check keeps the witness bay and its return
connected. The other track remains usable when a shutter drops.

The keeper searches from its last known target, follows a physically
valid route, stops in the player's lit field of view, and quickens
after two continuous seconds without observation. A capture returns
the player safely to the landing, with all recorded treads intact.
The original illustration and directed map can complete the same
story without WebGL. Continue keeps the physical position, gate,
and recorded evidence; Standard has no new door.

- `node --test tests/unheard_floor.test.js` checks 384 editions,
  protected route shifts, collision, line of sight, and pursuit timing.
- `node scripts/qa/unheard-floor.js` exercises the encounter in the
  actual browser with desktop, touch, and a forced WebGL fallback.

The keeper and props are original procedural graphics. The door
and floor tests use the same small-step, physical-clearance ideas
documented in the existing DOOM collision study. No third-party
game media ships with the chapter. A guided playthrough cannot
establish first-time duration.

### Walk directly from Tide

In first person, the east wall of the Tide Cabinet stays solid and
opaque until the receipt is filed. Then an actual stone doorway opens.
Walking through it reaches the landing in the Unheard Floor without
closing to a map. The same passage works in reverse. Crossing keeps the
direction, eye angle, lateral position and flashlight setting.
A reduced-motion room transition stays reduced, and unavailable WebGL
leaves a usable illustrated arrival instead of a blank view.

`node scripts/qa/tide-bridge.js` verifies both directions, body contact
with the closed wall, touch entry from the earlier Tide Gallery,
unchanged facing and beam state, and the illustrated fallback.

### Room lamps

The lamp housings and their light pools use the same world centers.
Medium adds steady local warmth. High adds a soft, bounded variation
to the three downlights, disabled by reduced motion. Low keeps the
original readable ambient and torch without the extra shader. Light
from the south track does not leak into the separate north track.
These lamps do not change the glyphs, keeper's flashlight rule, or
route access.

`node scripts/qa/unheard-light.js` checks and captures the actual
composed first-person canvas with the torch switched off in each
graphics tier.
