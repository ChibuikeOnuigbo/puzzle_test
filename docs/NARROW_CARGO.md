# The Narrow Cargo

The north-window attendance receipt finds two returned households, but
the House counted their trunks as people. In the loading recess, turn
and pull a luggage trolley through two perpendicular stone jambs. The
scuffed boards show where there is room to swing the load. The trolley
can be moved back the way it came, or reset to Etta’s loading mark.

The trolley, stone, target and drag controls use the same projected
floor in each view. The long and short sides have different clearances.
Doors for people remain walkable throughout: this obstruction is for
the luggage, not an arbitrary lock. Reaching the receiving alcove
exposes a folded photograph that the player can keep. The plain
reception beyond remains usable without it. The theatre masonry reuses
the repository’s existing source-checked North Clock material, with a
lightweight fallback; the scratched floor, luggage and hardware are
drawn in code.

`src/engine/NarrowCargo.js` checks overlap using separating axes and
bounds corner travel over each swept interval. Unit tests exercise 500
seeded plans in both directions. Browser coverage uses mouse on High,
landscape touch on Low, and keyboard on Medium, including a blocked
turn, two successful turns, the kept photograph after Continue and
the independent Standard route. This is not a measured first-time
playthrough.

The actual photograph is an original 416×312 archival-style contact print. The bench is empty until the real trolley arrives; its lid stays open after the print is taken. The same artwork appears inside the trunk and in the close-up.
