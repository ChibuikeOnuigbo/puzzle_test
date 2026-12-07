# The Relief Clerk

After the West Bedroom settles in Full Survey, part of the familiar Linen
Room opens into the service annex. Mara’s Repair Room letter brings a
recognition scene and changes the journal, not who can open the panel.
Standard Visit and the existing Linen Room departures are unchanged.

The clerk will only cross sideways to the next pocket when the player
signals. Recover the folded linen and both brass clips from the stock
table, then fit them to the cart. The stitching card was written from the
rear: mirror it left to right to find the hanging rail for each bay. The
resulting cloth shelters one rail. Scuffed shoeprints show the second
part of the crossing, which must not be under the inspector’s beam.

Watching explicitly advances the visible sweep. Waiting, selecting a
different rail, reading clues and using the notes carry no penalty or
forced timer. A bad call moves the inspector closer while the clerk
takes the last safe pocket. At the third approach take the side exit
and get behind the blankets. The clerk, saved notes, cart and fixed
way back stay in place. After the second crossing the signed night pass
is an optional story record, with a direct return to the Linen Room.

This is a local illustration-led event, not a real-time escort or a new
global patrol. It does not duplicate the Procession's moving platform,
the Transom's optical latch or the Long Ward's weight-bearing bed. The
lantern paths, three rails, linen, cart, footsteps and figures are
original SVG. Lower graphics settings remove ornamental surface
strokes, not the clues or the inspector. Reduced Motion leaves both
stable safe-pocket poses and beam states visible.

Run `node --test tests/relief_clerk.test.js` and the real browser suite
`node scripts/qa/relief-clerk.js` with the repo served locally. The
model checks 1,000 seeds covering all 96 layouts. Desktop exercises
letter recognition, a real second-bay jam and Continue; 320 × 568
portrait and 568 × 320 landscape exercise the complete route without
needing the letter. These are not first-play measurements.

## Recovery and visual audit

`node scripts/qa/relief-reachability.js` explores the native rule model's
finite state graph, with and without the optional letter. A safe retreat
and successful return were reachable from all 549,120 scoped states
across 96 editions, including all 69,120 states at maximum alert. The
[raw model receipt](benchmarks/relief-clerk-reachability.json) does not
cover the rest of the campaign's runtime or establish its length.

A six-room Chromium snapshot audit counted 712 scene vector shapes on
High, 532 on Medium and 384 on Low. The named control sets and all
three crossing footprints were identical between tiers. These are
[shape counts](benchmarks/relief-clerk-quality.json), not frame rates.

Cart references for plausibility only: the [Science Museum Group
laundry trolley](https://collection.sciencemuseumgroup.org.uk/objects/co8406951/laundry-trolley-bolton-c-1927)
and the [Health Museum washhouse account](https://healthmuseumsa.org.au/2023/09/the-humble-laundry-trolley/).
Both inform caster scale and the choice of a linen workplace; no
photography, visual assets, or original fixture plans were packaged.
