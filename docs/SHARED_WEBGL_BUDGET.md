# Shared first-person render work

Second Bell Exchange, Transom Watch and the Long Ward share the same
small WebGL renderer. This change keeps their geometry, nearest-neighbor
sprites, shader, camera, depth test and context-loss fallback.

During a stable scene it now:

- Resolves uniform and attribute locations once per shader program.
- Allocates positions once; updates only the existing actor and shadow
  coordinate buffers. Sprite UVs and shadow colors stay on the GPU.
- Updates the viewport only when the canvas size changes, and keeps an
  occasional driver-error probe rather than polling every frame.
- Reuses texture storage when directional frames have matching dimensions.

A real Transom-browser regression recorded the following per frame:
12 uniform lookups, 6 attribute lookups, 4 buffer reallocations, 1
viewport call and 1 error probe before; none of those steady-frame
calls in the compared window after, with 2 position sub-updates.
The comparison sampled 22 and 17 frames respectively in one software
renderer setup. The 1,024×576 captures were pixel-identical (all
589,824 pixels), not just visually close. No physical-device FPS,
battery or universal latency gain is claimed from call counts.

`scripts/qa/shared-webgl-budget.js` drives the actual game. Run against
the current tree with the normal local HTTP and Chromium settings. For
a before comparison point `HOUSE17_QA_URL` at the prior branch and
set `HOUSE17_RENDER_EXPECT=baseline`. The test also changes desktop
to a real portrait canvas size, loses the graphics context, and checks
that the room position and screen state survive.

## Flashlight dust

Transom Watch and the Long Ward can draw a sparse field of tiny motes
inside the player's flashlight cone. Their positions come from the
actual room footprint, are uploaded once per geometry change, and stay
anchored as the player turns. Depth testing against walls, grilles and the
opaque part of each sprite remains enabled. Motes do not write depth or
alter visibility or collision. When enabled it is one pass with up to 176
points; it adds no per-frame buffer upload. Low graphics, reduced motion,
and a switched-off flashlight issue no particle draw. Existing illustrated
fallbacks and room saves are unchanged.

In the Transom fixture, native backbuffer sampling before and after the
point draw changed 16 pixels at desktop and 360 px touch; this is an
observed visual delta, not a recommended device frame rate.
`scripts/qa/torch-motes.js` checks the actual rendered points, depth and
blend state, lamp toggle and context-loss recovery. The original reduced
motion WebGL budget check continues to run without the cosmetic pass.
