# Puzzle art: material and placement pass

The first playable example is the Borrowed Wall’s brass rails and finder. Both
rails use original painted metal and slate inlays, with real depth from a rim,
well and cast shadow. The game draws the changing clue marks on top, so the
image cannot silently change an answer or accessible label. Tablet, mobile and
desktop share the same drag positions and keyboard equivalent. Quality tiers
draw a palette graphic with SVG paths instead of a runtime photograph.

Rebuild from an authorized original painting:
`python scripts/gen/puzzle-patina.py ORIGINAL.png js/borrow-rail-patina.js`.
The artwork source for this rail was generated for House 17. None of the
supplied third-party imagery or Doom/Freedoom game data is bundled.

## Pass order

1. **Archive / Linen:** ground the original optical rail and its moving parts.
2. **Earliest fixtures:** replace the flat porch retainer and Washhouse carrier
   background; preserve their real grips and independent revision states.
3. **Narrative fixtures:** visually deepen the Painted Witness canvas/cube,
   Brass Backplate, and the basement recorder/receiver; compare read distance,
   safe contrast and honest motion before changing mechanics.
4. **Late-game work:** bring the Blank Track and Uncut Carrier mechanisms and
   splice benches up to the same material and quality-tier standard.

Every step is separate: test the original inputs, early/solved/failure
appearances, 360px touch, enlarged text and reduced motion before publishing.
No generic new HUD, and no flattening clue state into artwork.

[id Software’s released Doom renderer](https://github.com/id-Software/DOOM)
is a reference for clear depth order, masked layers and distance-dependent
lighting, not an asset source or a claim that House 17 now uses Doom’s engine.

### Porch Retainer
The signed delivery receipt opens a separate physical mechanism under the porch
pot. Players fit a notched paper leaf and pull the latch itself. The selected
leaf slides up; a failed throw springs back without spending anything. On a
correct throw the jaw lifts, the key leaves the tray, and inventory updates.
SVG artwork is original, responds to quality settings, and needs no image
requests. Real focusable buttons share the paper and lever's hit areas.
The existing receipt condition, ordinary key-to-door action in the current
campaign, and old-save entry paths are unchanged. Verify with
`node scripts/qa/porch-retainer.js` against the game.

### Washhouse Carrier
The wall catch and the carrier now share pitted brass; the pressed receipt
has a real clipped corner, wet folds, and its original changing seal marks.
An inset carrier sits on the wash bench. The fitted receipt appears in this
room view; a wrong feed drops a felt shutter over the actual tray, while a
filed original leaves the tray empty with its copper arm pulled back. The
existing Cold Pantry reset, clue rules, access paths and save flags are
unchanged. The art uses original two-tier SVG material passes without
external textures or clicks on decorative scenery.

### Painted Witness triptych
The three night-shift witnesses now have original House 17 oil portraits.
The room-mounted frame and examination use the same indexed painting.
The density tiers use a single palette per tier, with each witness separated
into an individually removable inlay. The rake light, two valid cast shadows,
and route clues are still authored game geometry. Lifting the forged inlay
exposes scored gesso on the wall instead of leaving a floating overlay.
The cube faces are painted metal with separate high-contrast stamped glyphs;
their indices and accessible color/shape descriptions remain synchronized
during each turn. No assets from the supplied gameplay references ship.

Rebuild from the commissioned original painting with
`python scripts/gen/painted-witness-plates.py ORIGINAL.png js/painted-witness-plates.js`.
