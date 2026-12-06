# Ambient room light cuts

The house can briefly interrupt the main light in the Hallway, Kitchen, Dining
Room, Study, Basement, and Front Bedroom. It rolls a 15% chance per independent
18–37-second eligible checkpoint, not per animation frame. A new room has a
nine-second settling period and a successful effect has a 23-second active
cooldown. Only an already-lit main fixture can drop; the bedroom only uses the
brief version. Ineligible and interrupted intervals never rewrite puzzle light.

The short dip takes 170 ms down and 405 ms back, with a half-cosine easing
curve and a partial dip rather than a full-screen flash. The deeper outage
uses slower 760/860 ms ramps around a 4–5-second hold. The remaining field is
roughly 5–20% of the normal illustrated color at each sample. The dark floor
starts at the room's room-specific ambient baseline. The renderer
projects open doorway centres into the room plane and adds nearby window
falloff, fire (if lit) and CRT/keypad spill where present. Each source falls
off with normalized distance and has its own color. The bulb, bloom and its
named FX beam and dust fade together. The player's separate flashlight,
scene controls and HUD stay available.

Reduced motion (game or system) bypasses these effects. The independent
**Surprise light cuts** toggle turns them off without changing other motion
or accessibility options. Popups, room transitions, menus, hidden tabs and
scripted chases take priority. Nothing about power, progression or inventory is
written to a save. Later effects resume only at a new eligible checkpoint.

Proof: `node --test tests/house_light_cuts.test.js` checks curve, frequency and
spatial decay; `node scripts/qa/house-light-cuts.js` checks real rendering,
fixtures, doorway spill, desktop/touch, interruption, reduced motion and opt-out.
The capture uses the test harness to trigger the same runtime event at a known
time; it does not insert a video effect or represent a typical random interval.

The Study and Front Bedroom also keep their night glass legible. Each opening
has its own screen-plane projection, tint, width, and reached surface.
The Study cast drifts inward over the floor; the bedroom cast drifts toward
the bedside edge during its partial dip. Reflected light affects nearby
material and the sill, but not the opposite wall or unrelated corners.
This is a bounded 2.5D approximation inspired by the opening-size and
shape principle discussed in [Physically Based Rendering: Area
Lights](https://pbr-book.org/4ed/Light_Sources/Area_Lights), not a claim
that the painted scenes are ray-traced. `scripts/qa/moonlight-profiles.js`
measures the direct glass and projected alpha in both desktop and touch views.
