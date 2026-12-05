# Ash Annex: behind the screen

Ash Annex was already the optional true-WebGL wing. This change adds a
short search and an optional piece of witness evidence there rather than
making WebGL necessary for the main story.

- Walk around to the **south side** of the timber screen. Coming from the
  exposed side cannot snap the camera through the rail. The old screen
  footprint remains solid; a crouched camera sees real gaps above the
  plank guard, and foreground slats still depth-mask the creature.
- With the creature active and not following a bell, hide behind the
  screen. The creature comes to the scrape, stops on the far side and
  moves off. Stay in cover and take the small brass tag that slides to the
  floor on the inside. The tag is a physical targeted interaction, not a
  new button. **H** (or the existing touch cover control) lets you leave.
  A routine click while crouched will not accidentally stand you up.
- If the creature is suspended it cannot search the screen; a bell takes
  priority. Being caught doesn't delete carried tools or an acquired tag.
  Help and a backgrounded tab pause the encounter. The original
  picture, bell, room exchange and pressure foil still work without
  collecting this extra evidence.
- Bring the existing foil out on the same visit. The tag becomes an
  optional persistent finding in Mission Notes and the final office
  report. A player who leaves early or doesn't have WebGL keeps all
  ordinary routes.

## Visuals and research

The recess uses original grained timber, a low front guard, open slats,
a small brass lamp fixed to the end post, and a warm pool local to the
recess. It's not a fully shadow-casting second light. The flashlight is
lowered while crouched; its on/off preference returns when standing.
Lamp, floor tag and contours are game geometry, not a HUD composite.

Reviewed five supplied Amnesia light stills and six lamp/interior stills
from the private reference collection. The key visual observations:
a real source anchored to a wall, warm highlights close to the source,
and darkness that preserves silhouettes. [The Third Axis](https://www.forgotten-hill.com/game/forgotten-hill-the-third-axis/)
is a reference for locating interactions on spatial objects;
[Frictional's Amnesia: The Bunker](https://frictionalgames.com/2022-12-announcing-amnesia-the-bunker/)
is a reference for action-driven search pressure. [Poly Haven's Weathered
Brown Planks](https://polyhaven.com/a/weathered_brown_planks) informed the
type of edge wear, but this screen's texture and geometry were made in
code. No reference images, sounds, geometry, or texture downloads ship.

## Reproduction

`node --test tests/annex_search.test.js` checks solid cover, reachability,
an actual search path, optional evidence and suspension.
`node scripts/qa/campaign-wing.js` runs both direct routes without the
tag and real embedded keyboard/touch search visits, then tests durable
evidence through reload. `node scripts/qa/annex-creature.js` checks sprite
depth, `node scripts/qa/annex-light.js` checks flashlight masking, and
`node scripts/qa/deleted-wing-model.js` checks the previous graph guards.
The optional scene does not change the guided main campaign time.
