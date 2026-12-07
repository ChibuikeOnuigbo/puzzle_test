# Act III structural reachability

This [finite model result](benchmarks/scoped-act3-structural.json)
starts with the West Bedroom restored. It follows the usual window,
linen and vacancy case checks, The Empty Hammocks, the folded-drawing
carrier, and the original transfer order in the Dining Room.
The bathroom and service-stair evidence and the route to the
original dispatch are part of the modeled path.

The counterweight recovery belongs in the Refuge Loft, not next
to the jammed load on the Balance Walk. We check that no successful
load is permitted while the cradle is jammed, that the player can
walk to the loft to recover, and that neither evidence nor held parts
are taken away on that recovery. The ordinary gallery, bathroom,
linen and service doors are not gated by this puzzle.

The finite search examined **24,993 Act III states**, including
**3,888 with the cradle jammed**, and found an exit from every modeled
state. This is an exhaustive structural result for the described
scope, not an Act III duration estimate. It does not model the
earlier Collector pursuit, every possible world mutation, optional
late branches, or all browser/runtime states. Acts IV–VI still lack
matching structural coverage and no first-play timing is established.

Reproduce from the repository:

```sh
python3 tests/playtest_simulator.py --seeds 1000 --allow-incomplete \
  --with-live-room-rules --with-live-dream-rules
```

## Held in Place

After the contact sleeve, the original return is still available.
A hatch in the Refuge Loft leads down to the Stool Bay. Follow the wear at
the feet, clip the stool, turn away and return, then step up only if it stayed.
Nell moves from below the ledge to the raised deck after a real help action.
The return is still available before and after helping. The room never edits
the player's notebook except for an explicit, separate passage save.

The separate finite-state test covers both left/right layouts, false copies,
unclipping, turning, retreat, and the graph to a successful climb. It does not
add states to the core campaign figure above. The browser test goes through
the real props and Continue using a seeded Act III entry fixture. The exact
guided run also visits this room on the longer campaign path. None establishes
the time a first-time player takes.

Design references: [Blue Prince (Raw Fury)](https://rawfury.com/games/blue-prince/)
describes a house with a floor plan that can reset; [Disillusion (FM Studio)](https://www.fm-studio.net/press/sheet.php?p=6_Forgotten_Hill_Disillusion)
describes an uncanny museum that asks the player to distrust appearances.
House 17 uses those general ideas through physical contact and a deliberate
look away, with original puzzle logic, prop drawings and dialogue.


## Carrier contact
The board width is visible on the real folio only after unfolding it. There
are two felt pads, and their width is part of the physical fit. A tight carrier
stops the board against the pads, while a loose one leaves a clearly drawn gap.
A 0–2 mm free gap per pad lets the centered backing board settle; exactly one
of the three authored frames fits. Trials never consume the backing board or
alter the normal West Bedroom passage. This replaces the earlier number
field, not the succeeding bathroom, linen and service-stair evidence.

## The Soft Landing
After verifying the real Staff Stair tally, a floor hatch leads to a loading
leaf. Study the worn stop, then turn the hinge to seat the board at a safe
height. The painted notch can hold a raised board but leaves a drop. Even on
the right notch, unroll the runner before walking. Open the parcel store on
the far side and see what the House counted as luggage.

None of the failures seals the hatch or consumes the cloth. Both exits from
the story encounter keep the ordinary Linen and Dining connections separate.
The parcel ticket remains available and only enters the selected passage
section of the notebook with an explicit click. This authored detour is
not counted toward the existing finite-state result above.
