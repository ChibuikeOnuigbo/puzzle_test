# Nell’s Fly Loft

After filing the understudy slip in the Scenery Dock, an optional stair
room connects the Dock to the Glass Siding. Nothing changes in the
required campaign or Standard Visit. Either ordinary doorway works
without the staff, a note or a change to another room’s gate.

The repaired tip of the cue staff matches one of three brass rests.
Carry it lengthwise up the real stairs and turn it on the upper landing,
where the long end clears the rail. The repair identifies the correct
rest without a color-only code. Resting the staff releases the call slip.
Nell gave the second bell cue; the official record omitted her name.

In the illustrated view, the stair and carrying controls walk the same
collision volumes that the first-person camera uses. On mobile the three
rack details have a close view with larger touch targets. In first person,
drag to look, use the direction controls to walk, and press R or the
turn control to turn the staff. The torch and examine controls work
with the keyboard and touch. If WebGL is unavailable, the illustrated
view can finish the case. Holding a staff is temporary, never takes a
quick-inventory slot, and never consumes it if you leave or set it down.

Once the correct rest clicks, a watcher can follow the real stairs. The
wood, rails and upper deck block its sight; sound carries more quietly
around the stair opening. A lit look holds it, and it gains speed only
after a sustained look away. A capture resets the approach, not the
seated prop or filed record. The two floor exits remain usable refuge
edges. The billboard uses an original asymmetric stride with a low
dragging sole. The shadow lands on the supporting tread or deck, not on
the floor below. Its gait was inspired by the user’s Monster Forge Zombie
family without reusing its uploaded images or code.

The quads, rope brace, ornaments, props and sprites are original project
work. Navigation, fit and relative contact are tested separately from
atmospheric presentation and user controls. This case does not establish
a first-time campaign duration.

## Route-update cost

The stair shell is fixed, so its directed contact graph is reused for each
tested body size. Actor/player position still chooses real swept links into
and out of it. The graph cache is bounded and cannot substitute a narrow
body for a wide one. Ordered route parity is tested against the original
solver in both directions, at both heights. A [local microbenchmark](benchmarks/fly-loft-route-contact.json)
compared four batches of 100 warmed route queries and got identical paths:
approximately 1.47 s before and 0.17 s after per batch on that machine.
To reproduce, run `node scripts/qa/benchmark-fly-routes.js HEAD^` from
this performance change. This does not measure rendering or browser FPS.
