# The Lintel Survey

In fresh Full Survey, Nell's mended tab opens the small stair in the Blind
Landing. A protected threshold, gauge bay, screened recess, far aisle and
blackened plate form a connected route. Older Full Survey saves may explore
it without making it mandatory; Standard Visit does not show this route.

- The cap and split collar form a two-part optical/linkage tool. Examine the
  collar's eccentric cut and the track from different rooms. Only one pose
  makes the narrow projected beam and the worn indentation coincide. The
  relationship is readable in shape, placement and accessible descriptions,
  without sound or color. The bay close-up is behind a baffle.
- The Attendant is a live searcher, not a scripted countdown or a cutscene.
  It freezes only when visible in the frustum **and** lit. When both are not
  true the last sighting still drives its movement. The near stair is always
  protected. Being caught in the bay returns you to the threshold without losing
  any parts, marks or the seated instrument. Opening a full-screen panel or
  using the baffle close-up never advances the actor.
- A disconnected pipe's knock has no path. Once seated, the pipe connects
  the distant bypass through a real acoustic edge; use the curtain before
  sending the false knock. The grille moves and provides a screen-reader cue
  only when the Attendant actually reaches the bypass. This is not a timed
  speed-input challenge. Three deliberate wrong commits jam the shutter,
  but the same reachable pipe shakes it free. Pause, examine and rotate
  without penalties. Use the fixed aisle after the shutter is seated.
- The rear plate establishes what Nell saw before the line went live. Both
  notes and Mara's report preserve the exact finding. No new lock, guess or
  inspection is attached to an ordinary matching key.

The campaign renderer is the illustrated 2.5D view; no WebGL is required.
The moving Attendant is a projected sprite driven by EntityAI's graph and
coordinates, not an independent camera in these rooms. The separate Ash
Annex WebGL view is unchanged. No private images, footage or generator HTML
are checked in. We reuse the credited CC0 plaster tile from the Blind
Landing. The original geometry uses granular material and a fixed practical
light to make the empty doorway and the actor read in the same view.

Design study: [Looking Glass's publicly released postmortem](https://www.gamedeveloper.com/design/postmortem-i-thief-the-dark-project-)
describes room-based sound propagation; [Creative Assembly's public GDC
session](https://gdcvault.com/play/1021852/Building-Fear-in-Alien) discusses
a horror creature whose senses support the scene. Neither game's assets
or solutions are used.

## Checks

The rule tests cover 1,000 editions and an extra 128 failed-alignment/save
and recovery cases. Run `node scripts/qa/lintel-survey.js` with
`HOUSE17_QA_URL` and `HOUSE17_CHROMIUM` for desktop keyboard and 320/360px
native touch, muted, safe retreat, three-strike recovery after reload,
actual graph gating, Standard and legacy. Whole-route guidance records
Lintel as its own bucket. Guided timing is regression evidence, not human
discovery time.
