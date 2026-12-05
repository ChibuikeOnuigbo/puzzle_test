# Basement security bay art

The visual development reference was generated for House 17. The runtime uses eight
small, separate WebP crops from that reference, not the full concept painting.
They provide masonry, concrete, aged metal, teal paint, and four CRT scene
previews. The previews are decoration: selecting a monitor still opens its
actual, stateful recorder and observation puzzle. Nothing in a preview changes
the clue data, timestamps, channel order, or what can be submitted.

The SVG runtime builds all geometry, hardware, shadows, rails and treads, power
states, glass clipping, channel markings, and navigation independently. The
Reels texture sits on the moving door leaf, not the wall. The service stair
textures are clipped behind their jambs. No extra interaction targets were added.

High uses the highest material contrast and a faint moving phosphor sweep
unless reduced motion is requested. Medium uses the material maps with lighter
contrast and no sweep. Low loads no security-bay texture files; all controls,
states, glass outlines and navigation cues still render through SVG.

Checks: `node scripts/qa/basement-layout.js` exercises restored power, CAM 03,
each graphics tier, reduced motion, hotspot separation, six transitions, and
save/reload. Provide `HOUSE17_QA_URL`, and optionally `HOUSE17_CHROMIUM` and
`HOUSE17_BASEMENT_CAPTURE`, as for the other Playwright smoke tests.
