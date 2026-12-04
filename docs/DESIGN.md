# HOUSE 17 — Design

HOUSE 17 is a point-and-click mystery about a present-day property survey. A copying test crossed out a valid address at 8:17 PM and the building now repeats the minute before its corrected record was due. The player arrives for the red notebook and uncovers the fault through physical evidence. [Story and campaign plan](STORY_BIBLE.md)

## Player loop

Explore → notice a contradiction → check a physical object → make a deduction → inspect what the house changes.

The first route teaches light, visible counts, time, and sound. A baseline and live camera frame show that something changed. A field check explains where the new impression came from. Recorded geometry gives the player a point of comparison in the Dining Archive and at the West Door.

## Place clues where an inspector would need them

- The shopping list supplies order. The refrigerator, bread board, bowl and drawer supply quantities. A new save can have a different combination.
- Every photographed clock can be read before entering the notebook symbols.
- The stopped minute appears in more than one scene. The Vacancy Register offers an independent correction from displayed times.
- A tape gives the knock by sound and transcription. The seam recalls it during recovery.
- Single-statement errors in the West Door case are checkable even if the player visits before the recorder.
- The two frame-order notes can be collected while travelling either way through the service route. The vault has one physical strip with the requested edge and perforations.

Mouse, touch or Tab and Enter can activate room hotspots. Failed answers give a reason or directional hint. Reduced Motion uses the resting states for prop animations. Sound has text or a physical cue when it carries an answer. The optional Signal Test accepts keyboard and pointer input and has on-screen movement buttons.

## Surfaces and motion

Windows have exterior layers, glass, woodwork and separate effects. Weather travels behind the pane and condensation inside its outline. Foliage can move at its own depth. A moving light has a fixture or an opening. Floors take shadows from surfaces in contact with them. Cabinet hinges, sash handles and furniture legs should describe how an object is built and where it can move.

Room geometry uses a 1280 × 720 stage. Travel apertures with both sides drawn should read at a credible proportion. Off-frame arrows continue the view past its edge. Objects can carry scripted changes such as broken glass, a closed latch or missing contents through refresh. Ambient toggles affect indoor flies, window rain and lighting. The creature's line of sight and the player's escape are separate from these effects. [Room graph](ROOM_GRAPH.md)

## Under the hood

Local saves store inventory, room gates, evidence, side discoveries, checkpoints and visible playtime by chapter. Mission Notes reads the same room graph as travel. The popup manager handles Escape and releases temporary encounters on close. Pure SVG covers the exploration rooms. Canvas renders the booth's optional low-resolution first-person test with depth-sorted creatures and wall occlusion. Web Audio synthesizes impact, hinge, pulse and clue sounds.

Six optional discoveries unlock the street-feed epilogue after REMEMBER. The restored address from the vault gives additional evidence in either ending. The full room count and each entrance are in the floor plan.

### The chair that puts itself back

The Back Landing chair is optional environmental storytelling, not a hazard gate. Looking at it starts an active-game clock. With the player still on the landing, the back rail splits after 17 seconds and the chair folds after another 17. The player can always leave; a full 17 active seconds continuously away restores it. Returning sooner leaves the damage visible and resets the away interval on the next departure. Pause, hidden tabs and 3D Help do not accrue time. The save carries both the pose and its deadline, so reload does not reset or fast-forward it.

The interval follows the existing hallway mirror's 17-second cadence and the main game's saved active clock, but doesn't change the mirror’s rules. The character notices the split, collapse and restored tack in separate lines through the existing speech log, with no line interrupted and no repeat farm. The crack and the wood edge rotate together; the fallen pose remains visible when animation is disabled. Doors, items and the Spare Bedroom's hiding bed are unaffected. Add only noncritical props to this system and give each an inspectable still pose and safe repair.
