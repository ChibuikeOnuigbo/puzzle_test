# alwaysDo.md — standing rules for every creation in HOUSE 17

**Read this before adding or changing ANY scene, room, window, object or
ambient effect.** Each rule is a promise the game already keeps everywhere; a
new creation that breaks one is a bug. Rules are written as
`Action / when / how / where it lives / how to check`.

---

## 1. Show birds moving — for every window created

| | |
|---|---|
| **Action** | Birds must be seen flying past behind the glass. |
| **When** | Every time a window (or any glass that looks OUT of the house: a pane, a round porthole, a glass wall, a far window seen through a doorway) is created or redrawn. |
| **How** | Call `windowBirds(id, glass, opt)` from `js/rooms.js` **inside the glass clip and BEFORE the mullions/frame** so the bars pass in front of the birds. `glass` is `{x,y,w,h}` or `{cx,cy,r}` for a round window. Use `count` 2–5, `flock:true` on at least one bigger window per floor, `band` to keep them in the sky part of the view, `color` to fit the sky (pale for a daylight sky). Birds flap (wings foreshorten + sweep, then glide), ride a curved path, and wait off-glass between passes. |
| **Where it lives** | `js/rooms.js → windowBirds()`; registry id `windowBirds` ("Birds at windows") in `js/anim-registry.js`. |
| **Check** | Render the room (`node scripts/qa/render_still.mjs <room> out.png`) — the stats line must list the window id with a bird count, e.g. `{"wb":["kwin:3"]}`. With motion off (`AnimReg.set('windowBirds', false)`) exactly ONE still bird hangs in the pane, off the centre mullion. |

Windows currently covered: `cwin` (child room), `dwin` (dining dawn),
`gwin` (gallery), `kwin` (kitchen), `hkwin` (kitchen window seen from the
hallway doorway), `lwin` (landing daylight), `awin` (attic porthole), `swin`
(study), `bwin` (bathroom sea), `cons` (conservatory glass walls).
The porch's outside windows (`v_win1/v_win2`) are looked INTO, not out of —
no birds there; the porch has the full canvas bird engine instead.

## 2. Wet glass gets real drops — when the weather touches a window

| | |
|---|---|
| **Action** | Water that is touching the pane must be drawn ON the glass, over everything behind it. |
| **When** | Any window in rain, or any glass described as wet/sweating/condensing. |
| **How** | `glassDrops(id, {x,y,w,h})` from `js/rooms.js`, placed AFTER the frame/mullions (it sits on the inside face of the glass). Beaded lens droplets (dark foot, transparent centre, pale rim, pin highlight) + heavier drops that swell, run with a side wobble, leave a wet trail, fade. No blur filters. Falling rain (in the air, behind the glass) stays in the FX layer (`js/fx.js buildRain`). |
| **Where it lives** | `js/rooms.js → glassDrops()`; registry id `drips` ("Condensation"). |
| **Check** | Render stats must show `drops:["cwin:48/6"]` (beads/runners; 30/4 on medium, 16/2 on low). |

## 3. The view changes with the graphics tier — for every window view

| | |
|---|---|
| **Action** | What is seen THROUGH a window must respond to Settings → Graphics quality (high / medium / low), not just lose its blur. |
| **When** | Every window view and every ambient garden/sky scene. |
| **How** | Read `quality()` in `rooms.js`. HIGH = full scene (layered leaf lobes, gust, loose leaves, soft far edges, ground mist). MEDIUM = flat leaf discs, no gust, no soft edges. LOW = paper-cut silhouettes on a plain sky, fewer birds and drops. Reference implementation: `bedroomGarden()`. |
| **Check** | Render the room with `"Settings.set('quality','low')"` as the pre-script and compare to high; they must be visibly different scenes, not just sharper/blurrier. |

## 4. Wind is real — trees and foliage seen through glass move

| | |
|---|---|
| **Action** | Every tree/plant visible through a window sways; near planes move more than far planes; the whole view gusts now and then. |
| **How** | Grow real limbs with `TreePerches.growTree` (the same grower as the porch trees) and paint them as tapered quadratic paths; nest `animateTransform rotate` about each limb's root pivot; far treeline ±0.35° / 13 s, middle rank ±0.7–1.2° / 7–10 s, near limbs per-branch. One gust every ~11 s (skewX + translate) on high. Honour registry id `trees`. |
| **Check** | `AnimReg.on('trees')` false ⇒ no `animateTransform` in the view. |

## 5. No mist, fog or blur used as a "shadow"

Shadows are dark, crisp and graded, with wavy/curved (never straight)
lower edges that differ left vs right and MORPH slowly. Mist is light and
additive; never use it to darken. See `eaveShadow()`.

## 6. Everything ambient is switchable

Every new ambient motion gets an id in `js/anim-registry.js` with a one-line
plain-language description, is gated by `animOn(id)` in the renderer, and
draws a sensible still frame when off. Gameplay motion is never registered.

## 7. Nothing is loaded — everything is drawn

No runtime images. Reference art may be used at generator time only (see
`scripts/gen/`), and the game ships the vector approximation.

## 8. Verify before you hand over

Run `node scripts/qa/jsdom_check.js` (must print `ALL CHECKS PASSED`) and
render every room you touched with `scripts/qa/render_still.mjs`, then look
at the picture. Note anything that couldn't be verified in
`docs/KNOWN_ISSUES.md`.

## Ordinary locks and their keys

A matching physical key opens and passes through its ordinary door on the first interaction. No filing check, second click, unrelated riddle, or remotely solved room comes after a valid key. Put puzzle work at the source of the key, the machine that needs evidence, or an optional discovery instead. Genuine security readers can ask for a meaningful credential the player can learn; a keyhole is not a security questionnaire. Audit this on each progression change and test with the exact key already in hand and the unrelated records still empty.

## Dream rooms: impossible connections, consistent contact

The house can change which spaces connect, but movement in a visible room
must agree with the rendered walls, furniture and doorframes. Share their
dimensions in the renderer and movement rules. Test both sides of an open
jamb, a closed or deleted doorway, and a low fixture that blocks knees but
not a look over it. Check the player and watcher with their own body widths.
Leave a valid route around any deliberate obstacle and verify it on keys
and touch. Do not substitute a new invisible wall for a visual mismatch.

## Door signs and moving surface attachments

A sign painted or bolted to a door, sticker, number, pinned note, handle, decal, or crack belongs inside the moving surface group. Use `RoomArt.hinge` for hinged parts and `RoomArt.doorCaption` for door plaques. It must travel, foreshorten, and be clipped or hidden on the hidden face with its surface. Only deliberately wall-mounted or jamb-mounted fixtures stay fixed. Do not move screen-reader labels or navigation controls with artwork. Apply the same rule to cabinets, shutters, sashes and moving props. Check closed, mid-swing, open, and reduced-motion poses on a browser whenever a leaf or its art changes. Run `scripts/qa/door-labels.js` as well as the normal room checks.

For a horizontal hinge facing the camera (toilet lids, hatches, lift-up covers), project rotation about the real hinge pin line. Do not use unilateral sideways screen skew to fake depth. Preserve both hinge anchors across the swing, test the edge-on frame, and check that the handle and nearby controls remain clear. Reduced motion uses the same correct end pose. `scripts/qa/plumbing-fixtures.js` checks a live example.

## Keep the room view clear

Put progress summaries in Mission notes, not in a permanent objective banner.
Only show occupied quick slots, preserving their original control numbers, and
show Use only when a tool is equipped. New room UI should not repeat labels
already available in the scene, inventory, or notebook. Preserve visible
danger, item state, and clues, and give icon controls accessible names. Check
desktop and a 320 px touch viewport with enlarged text using
`node scripts/qa/hotbar.js`.

Use one short live room notice for actions needing feedback. Let the artwork,
tool readout, dialogue, or open panel speak for itself instead of adding a
second message. Save checkpoint detail to the notebook without announcing it.
Offer nudges in Hints on request. Do not remove puzzle evidence, essential
warnings, captions, or keyboard and touch controls to make the screen quieter.

### Art first in puzzle close-ups

Show the clue and feedback on the object: relief, slots, shadows, arrows, loaded parts, broken catches, and stamped shapes. Don't repeat a puzzle title, a name, or a paragraph beside a fixture that already tells the player what it does. Keep concise, useful actions; put expanded directions and clue descriptions in collapsed Help or the notes. It must still be possible to understand and solve the puzzle with color-blind settings, muted sound, keyboard, touch, and assistive technology. Don't hide genuinely actionable warnings, consequences or labels without giving players an equivalent signal. Inspect a real 360px run before shipping.

An art-first close-up still gets one short visible nudge when the controls
or the next step are not self-evident. Let it follow the current puzzle stage.
Don't name the puzzle again or give away the answer; keep full directions
and accessible descriptions in Help. Never make Help the only way to spot a jam.

On portrait phones, recommend landscape without locking orientation or
covering game controls. Keep portrait playable; the suggestion belongs on
the title screen or the standalone 3D entrance, not in the middle of a puzzle.

Keep title animation short and decorative. Make the menu live as soon as
it is ready, and leave controls at fixed locations while artwork settles.
Respect OS and in-game Reduced Motion; never delay play for a decorative reveal.

An arched door is a single built assembly: casing, recessed jamb,
sill and matching curved leaf drawn from one opening profile. The
hinge axis stays on the jamb at every pose. Put the lever and lock
plate on the leaf's free edge, never near the hinge or on the wall.
Recessed leaves clip to the inner opening and visibly clear the
threshold. Keep a genuinely open masonry arch leafless; keep an
intended grating in front of the creature behind it. Audit the
clear aperture, not the outside trim. Test both handednesses at a
closed, partly open and open pose, and verify the same opening
still responds to touch and keyboard.

## Visible clues, simple controls (December 5 rating)
Use the Kitchen count-and-order puzzle as the benchmark for a medium puzzle:
the player sees the objects and deduces what someone meant, then performs a
simple action at the answer. Paint clues directly on the relevant object or
room; don't hide an immediately visible marking behind a separate Inspect
button or require a modal to prove that the player looked at it. Interaction
with the actual note, object, or sightline is still appropriate. A voluntary
zoom or accessible description can supplement, but not replace, the art.
Vary the route: diary/history interpretation, visual arrangement, sound with
an equivalent visual tell, and grabbing a meaningful item in a watched space.
Keep dense, multi-rail machines rare. A watcher starts with creeping movement
when unseen, becomes fast only after roughly two continuous seconds unseen,
and visibly freezes when watched. Break and restore sightlines fairly;
don't use teleporting or excessive pursuit speeds as difficulty.

### Front-facing illustrated doors

A front-facing door belongs to one continuous wall plane. Do not
paste a front-facing frame onto a perspective corner or across the
line where two walls meet. Recompose the wall and its furniture
instead of squeezing the doorway into leftover space. Where the
scene declares a frontal wall, use a clear stage-space wall and
frame box, keep real masonry on both sides, seat the sill at the
floor line, and check a human-scale width-to-height ratio. Keep
the destination image clipped inside that same opening and move
the hit area with the frame. A side-facing doorway needs its own
consistent perspective rather than a tilted frontal stamp.
