# The Repair Room

Full Survey continuation from the covered counterweight after the original Lantern Semaphore ledger margin has been kept. Five new locations tell how Mara hid the relief clerk’s escape. Neither the ordinary house route nor any matching physical key gains another condition.

1. Recover the two asymmetric wooden panels and the felt lining from the salvage bench.
2. The side marks in a planer imprint narrow the four rotations of each wooden panel to two. Separate upper stops supply the second axis of evidence. Either witness by itself allows four combined states; both identify one. Use the fold-out tracing if moving back and forth is difficult.
3. Seat both panels, rotate them independently, then line the iron jaw. Pressing is a deliberate commitment. Looking, turning, checking traces and leaving the room cost nothing. Clues use position and shape; comparable text is available for assistive technology.
4. Wrong commitments make the press ring. The silhouette advances behind the wired pane; after the third wrong pull, the press cannot be used until the player takes cover behind the apron. No timer, score penalty, damage, lost pieces or RNG death. The normal return remains open.
5. The correct pressing frees a concealed timber slider. The letter on the other side describes where Mara held it open. Keeping the letter opens a direct return from behind the counterweight. This is a joining mechanism built into concealed furniture, not a keyed-door tax.

This fictional wood-and-felt mechanism uses original SVG geometry. It does not reuse the Echo Joint’s uniform two-axis bearing, the folded stair’s printed versus physical destination, the Docket’s ordered treadles, or the Lantern Semaphore’s projection receivers. The four grooves on each real panel rotate as one part; the interface checks and displays the same port coordinates. Furniture uses the shared bounded projection. Walls, weathering, edges and silhouette are drawn without external assets. Lower quality removes optional surface detail and Reduced Motion removes movement without changing state.

## Verification

Run `node --test tests/repair_room.test.js` and `node scripts/qa/repair-room.js` with the repository served locally. The model checks 512 seeds covering all 16 fitting editions. The browser checks the real room and popup on desktop, 320 × 568 portrait and 568 × 320 landscape. It also checks the room is absent in Standard, a wrong third pull survives Continue, cover releases it, cut positions match the rendered marks, the slider is animated, and the final return remains available. These are guided regressions, not uncoached first-play measurements.

For exhaustive recovery, run `node scripts/qa/repair-room-reachability.js`.
It traverses the production rule model, then proves an exit and a
reachable filed-letter ending from every one of the 34,048 reachable
states across the 16 editions, including all 3,840 jammed states. This
ignores the DOM and unrelated scripts by design. The [raw scoped result](benchmarks/repair-room-reachability.json)
is not a claim of zero soft-locks in the full campaign.

Across the five new illustrated rooms, a Chromium pass counted 788
scene SVG primitives on High, 529 on Medium and 362 on Low,
with an identical set of named targets. [Per-room counts](benchmarks/repair-room-quality.json)
compare geometry submitted, not hardware frame rates.
